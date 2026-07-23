import { useState } from 'react';
import { TableView } from '../components/table/TableView';
import { plain, badge, entityActions, type Column, type Row } from '../components/table/types';
import { Modal } from '../components/Modal';
import { EntityForm, type FieldDef } from '../components/EntityForm';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { SuccessPanel } from '../components/SuccessPanel';
import { LoadingState, ErrorState, InlineRefreshHint } from '../components/LoadingState';
import { getMissions, createMission, updateMission, deleteMission, type ApiMission } from '../api/missions';
import { getCampagnes } from '../api/campagnes';
import { SN_REGIONS } from '../data/regions';
import { MISSION_TYPES, type Mission } from '../data/mock';
import { statusColor } from '../theme';
import { filterRows } from '../utils/filterRows';
import { useCollection } from '../hooks/useCollection';
import type { TableFilters } from '../hooks/useTableFilters';

const PAGE_SIZE = 8;

const COLUMNS: Column[] = [
  { label: 'Mission', width: 'minmax(180px,1.6fr)' },
  { label: 'Type', width: 130 },
  { label: 'Campagne', width: 140 },
  { label: 'Région', width: 110 },
  { label: 'Agents', width: 80 },
  { label: 'Statut', width: 110 },
  { label: 'Actions', width: 120 },
];

const STATUS_OPTIONS = ['Planifiée', 'En cours', 'Clôturée'];

const EMPTY: Mission = {
  nom: '',
  type: MISSION_TYPES[0],
  campagne: '',
  region: SN_REGIONS[0],
  departement: '',
  debut: '',
  fin: '',
  agentIds: [],
  statut: STATUS_OPTIONS[0],
  frais: 10000,
};

interface MissionsViewProps {
  filters: TableFilters;
  onOpenDetail: (mission: ApiMission) => void;
}

export function MissionsView({ filters, onOpenDetail }: MissionsViewProps) {
  const { data: missions, loading, refreshing, error, reload } = useCollection(getMissions);
  const { data: campagnes } = useCollection(getCampagnes);
  const [editing, setEditing] = useState<ApiMission | 'new' | null>(null);
  const [deleting, setDeleting] = useState<ApiMission | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (loading) return <LoadingState label="Chargement des missions…" />;
  if (error) return <ErrorState message={error} />;

  const campagneLabels = [...new Set(campagnes.map((c) => `${c.type} ${c.annee}`))];
  const FIELDS: FieldDef[] = [
    { key: 'nom', label: 'Nom de la mission', type: 'text' },
    { key: 'type', label: 'Type de mission', type: 'select', options: MISSION_TYPES },
    { key: 'campagne', label: 'Campagne', type: 'select', options: campagneLabels },
    { key: 'region', label: 'Région', type: 'select', options: SN_REGIONS },
    { key: 'departement', label: 'Département', type: 'text' },
    { key: 'debut', label: 'Début (jj/mm/aaaa)', type: 'text' },
    { key: 'fin', label: 'Fin (jj/mm/aaaa)', type: 'text' },
    { key: 'statut', label: 'Statut', type: 'select', options: STATUS_OPTIONS },
    { key: 'frais', label: 'Frais par agent (FCFA)', type: 'number' },
  ];

  const withStatus = missions.map((m) => ({ ...m, statut: m.statut }));
  const filtered = filterRows(withStatus, ['nom', 'campagne'], filters.search, filters.regionFilter, filters.statusFilter);

  const totalRows = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalRows / PAGE_SIZE));
  const page = Math.min(filters.page, totalPages);
  const pageSlice = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const rows: Row[] = pageSlice.map((m, idx) => {
    const [c, bg] = statusColor(m.statut);
    return {
      key: `${m.nom}-${idx}`,
      cells: [
        plain(m.nom),
        plain(m.type),
        plain(m.campagne),
        plain(m.region),
        plain(m.agentIds.length),
        badge(m.statut, c, bg),
        entityActions(() => setEditing(m), () => onOpenDetail(m), () => setDeleting(m)),
      ],
    };
  });

  const submit = async (values: Record<string, string | number | boolean>) => {
    const payload = values as unknown as Omit<Mission, 'agentIds'>;
    if (editing && editing !== 'new') {
      await updateMission(editing.id, payload);
      reload();
      setSuccessMsg(`Mission "${payload.nom}" mise à jour avec succès`);
    } else {
      await createMission({ ...payload, agentIds: [] });
      reload();
      setSuccessMsg(`Mission "${payload.nom}" créée avec succès`);
    }
  };

  const closeModal = () => {
    setEditing(null);
    setSuccessMsg(null);
  };

  const confirmDelete = async (reason: string) => {
    if (deleting) {
      console.info(`Mission "${deleting.nom}" supprimée — motif : ${reason}`);
      await deleteMission(deleting.id);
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
        statusOptions={STATUS_OPTIONS}
        statusFilter={filters.statusFilter}
        onStatusFilter={filters.onStatusFilter}
        onCreate={() => setEditing('new')}
      />

      {editing && (
        <Modal
          title={successMsg ? 'Confirmation' : editing === 'new' ? 'Nouvelle mission' : 'Modifier la mission'}
          onClose={closeModal}
          size="md"
        >
          {successMsg ? (
            <SuccessPanel message={successMsg} onClose={closeModal} />
          ) : (
            <EntityForm
              fields={FIELDS}
              initialValues={editing === 'new' ? { ...EMPTY, campagne: campagneLabels[0] ?? '' } : editing}
              submitLabel={editing === 'new' ? 'Créer' : 'Enregistrer'}
              onSubmit={submit}
              onCancel={closeModal}
            />
          )}
        </Modal>
      )}

      {deleting && (
        <ConfirmDialog
          title="Supprimer la mission"
          message={`Supprimer la mission "${deleting.nom}" ?`}
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </>
  );
}
