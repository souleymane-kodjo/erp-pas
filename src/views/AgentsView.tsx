import { useState } from 'react';
import { TableView } from '../components/table/TableView';
import { plain, badge, entityActions, type Column, type Row } from '../components/table/types';
import { Modal } from '../components/Modal';
import { EntityForm, type FieldDef } from '../components/EntityForm';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { SuccessPanel } from '../components/SuccessPanel';
import { LoadingState, ErrorState, InlineRefreshHint } from '../components/LoadingState';
import { getAgents, createAgent, updateAgent, deleteAgent, type ApiAgent } from '../api/agents';
import { SN_REGIONS } from '../data/regions';
import type { Agent } from '../data/mock';
import { statusColor } from '../theme';
import { filterRows } from '../utils/filterRows';
import { useCollection } from '../hooks/useCollection';
import type { TableFilters } from '../hooks/useTableFilters';

const PAGE_SIZE = 8;

const COLUMNS: Column[] = [
  { label: 'Nom', width: 'minmax(140px,1fr)' },
  { label: 'Région', width: 110 },
  { label: 'Fonction', width: 170 },
  { label: 'Disponibilité', width: 120 },
  { label: 'Statut', width: 100 },
  { label: 'Actions', width: 120 },
];

const FONCTIONS = ['Agent de saisie', 'Superviseur', 'Coordinateur régional'];
const DISPO_OPTIONS = ['Disponible', 'Indisponible'];

const FIELDS: FieldDef[] = [
  { key: 'prenom', label: 'Prénom', type: 'text' },
  { key: 'nom', label: 'Nom', type: 'text' },
  { key: 'tel', label: 'Téléphone', type: 'tel' },
  { key: 'region', label: 'Région', type: 'select', options: SN_REGIONS },
  { key: 'fonction', label: 'Fonction', type: 'select', options: FONCTIONS },
  { key: 'dispo', label: 'Disponibilité', type: 'select', options: DISPO_OPTIONS },
  { key: 'actif', label: 'Actif', type: 'checkbox' },
];

const EMPTY: Agent = {
  prenom: '',
  nom: '',
  tel: '',
  region: SN_REGIONS[0],
  fonction: FONCTIONS[0] as Agent['fonction'],
  dispo: 'Disponible',
  actif: true,
  superviseurId: null,
};

interface AgentsViewProps {
  filters: TableFilters;
  onOpenDetail: (agent: ApiAgent) => void;
}

export function AgentsView({ filters, onOpenDetail }: AgentsViewProps) {
  const { data: agents, loading, refreshing, error, reload } = useCollection(getAgents);
  const [editing, setEditing] = useState<ApiAgent | 'new' | null>(null);
  const [deleting, setDeleting] = useState<ApiAgent | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (loading) return <LoadingState label="Chargement des agents…" />;
  if (error) return <ErrorState message={error} />;

  const withStatus = agents.map((a) => ({ ...a, statut: a.actif ? 'Actif' : 'Inactif' }));
  const filtered = filterRows(withStatus, ['prenom', 'nom', 'tel'], filters.search, filters.regionFilter, filters.statusFilter);

  const totalRows = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalRows / PAGE_SIZE));
  const page = Math.min(filters.page, totalPages);
  const pageSlice = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const rows: Row[] = pageSlice.map((a, idx) => {
    const [dc, dbg] = statusColor(a.dispo);
    const [sc, sbg] = statusColor(a.statut);
    return {
      key: `${a.prenom}-${a.nom}-${idx}`,
      cells: [
        plain(`${a.prenom} ${a.nom}`),
        plain(a.region),
        plain(a.fonction),
        badge(a.dispo, dc, dbg),
        badge(a.statut, sc, sbg),
        entityActions(() => setEditing(a), () => onOpenDetail(a), () => setDeleting(a)),
      ],
    };
  });

  const submit = async (values: Record<string, string | number | boolean>) => {
    const payload = values as unknown as Agent;
    if (editing && editing !== 'new') {
      await updateAgent(editing.id, payload);
      reload();
      setSuccessMsg(`Agent ${payload.prenom} ${payload.nom} mis à jour avec succès`);
    } else {
      await createAgent(payload);
      reload();
      setSuccessMsg(`Agent ${payload.prenom} ${payload.nom} créé avec succès`);
    }
  };

  const closeModal = () => {
    setEditing(null);
    setSuccessMsg(null);
  };

  const confirmDelete = async (reason: string) => {
    if (deleting) {
      console.info(`Agent ${deleting.prenom} ${deleting.nom} supprimé — motif : ${reason}`);
      await deleteAgent(deleting.id);
      setDeleting(null);
      reload();
    }
  };

  return (
    <>
      {refreshing && <InlineRefreshHint />}
      <TableView
        columns={COLUMNS}
        rows={rows}
        totalRows={totalRows}
        page={page}
        totalPages={totalPages}
        onPrevPage={() => filters.setPage(Math.max(1, page - 1))}
        onNextPage={() => filters.setPage(Math.min(totalPages, page + 1))}
        regionOptions={SN_REGIONS}
        regionFilter={filters.regionFilter}
        onRegionFilter={filters.onRegionFilter}
        onCreate={() => setEditing('new')}
      />

      {editing && (
        <Modal title={successMsg ? 'Confirmation' : editing === 'new' ? 'Nouvel agent' : "Modifier l'agent"} onClose={closeModal} size="md">
          {successMsg ? (
            <SuccessPanel message={successMsg} onClose={closeModal} />
          ) : (
            <EntityForm
              fields={FIELDS}
              initialValues={editing === 'new' ? EMPTY : editing}
              submitLabel={editing === 'new' ? 'Créer' : 'Enregistrer'}
              onSubmit={submit}
              onCancel={closeModal}
            />
          )}
        </Modal>
      )}

      {deleting && (
        <ConfirmDialog
          title="Supprimer l'agent"
          message={`Supprimer ${deleting.prenom} ${deleting.nom} ?`}
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </>
  );
}
