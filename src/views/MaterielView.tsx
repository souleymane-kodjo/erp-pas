import { useState } from 'react';
import { TableView } from '../components/table/TableView';
import { plain, badge, entityActions, type Column, type Row } from '../components/table/types';
import { Modal } from '../components/Modal';
import { EntityForm, type FieldDef } from '../components/EntityForm';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { SuccessPanel } from '../components/SuccessPanel';
import { LoadingState, ErrorState, InlineRefreshHint } from '../components/LoadingState';
import { KpiCard } from '../components/KpiCard';
import { getMateriels, createMateriel, updateMateriel, deleteMateriel, type ApiMateriel } from '../api/materiels';
import { getAgents } from '../api/agents';
import type { Materiel } from '../data/mock';
import { GREEN, GOLD, NAVY, statusColor } from '../theme';
import { filterRows } from '../utils/filterRows';
import { useCollection } from '../hooks/useCollection';
import type { TableFilters } from '../hooks/useTableFilters';

const PAGE_SIZE = 8;

const COLUMNS: Column[] = [
  { label: 'Type', width: 140 },
  { label: 'Marque', width: 120 },
  { label: 'État', width: 110 },
  { label: 'Stock', width: 90 },
  { label: 'Affecté à', width: 'minmax(140px,1fr)' },
  { label: 'Actions', width: 160 },
];

const STATUS_OPTIONS = ['Bon état', 'À réviser', 'Défectueux'];
const MAT_TYPES = ['Smartphone', 'Tablette', 'PC portable', 'Modem 4G', 'Batterie externe', 'Carte SIM', 'Badge'];
const MARQUES = ['Samsung', 'Tecno', 'Itel', 'HP', 'Huawei'];
const NON_AFFECTE = 'Non affecté';

const EMPTY: Materiel = { type: MAT_TYPES[0], serie: '', marque: MARQUES[0], etat: STATUS_OPTIONS[0], agent: NON_AFFECTE };

interface MaterielViewProps {
  filters: TableFilters;
  onOpenDetail: (materiel: ApiMateriel) => void;
}

export function MaterielView({ filters, onOpenDetail }: MaterielViewProps) {
  const { data: materiels, loading, refreshing, error, reload } = useCollection(getMateriels);
  const { data: agents } = useCollection(getAgents);
  const [editing, setEditing] = useState<ApiMateriel | 'new' | null>(null);
  const [deleting, setDeleting] = useState<ApiMateriel | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (loading) return <LoadingState label="Chargement du matériel…" />;
  if (error) return <ErrorState message={error} />;

  const agentOptions = [NON_AFFECTE, ...agents.map((a) => `${a.prenom} ${a.nom}`)];
  const FIELDS: FieldDef[] = [
    { key: 'type', label: 'Type', type: 'select', options: MAT_TYPES },
    { key: 'serie', label: 'N° Série', type: 'text' },
    { key: 'marque', label: 'Marque', type: 'select', options: MARQUES },
    { key: 'etat', label: 'État', type: 'select', options: STATUS_OPTIONS },
    { key: 'agent', label: 'Affecté à', type: 'select', options: agentOptions },
  ];

  const withStatus = materiels.map((m) => ({ ...m, statut: m.etat }));
  const filtered = filterRows(withStatus, ['type', 'serie', 'agent'], filters.search, filters.regionFilter, filters.statusFilter);

  const totalRows = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalRows / PAGE_SIZE));
  const page = Math.min(filters.page, totalPages);
  const pageSlice = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const typeTotals = new Map<string, number>();
  const typeUsed = new Map<string, number>();
  materiels.forEach((m) => {
    typeTotals.set(m.type, (typeTotals.get(m.type) ?? 0) + 1);
    if (m.agent !== NON_AFFECTE) typeUsed.set(m.type, (typeUsed.get(m.type) ?? 0) + 1);
  });

  const rows: Row[] = pageSlice.map((m, idx) => {
    const [c, bg] = statusColor(m.etat);
    const used = typeUsed.get(m.type) ?? 0;
    const total = typeTotals.get(m.type) ?? 0;
    return {
      key: `${m.serie}-${idx}`,
      cells: [
        plain(m.type),
        plain(m.marque),
        badge(m.etat, c, bg),
        plain(`${used}/${total}`),
        plain(m.agent),
        entityActions(() => setEditing(m), () => onOpenDetail(m), () => setDeleting(m)),
      ],
    };
  });

  const submit = async (values: Record<string, string | number | boolean>) => {
    const payload = values as unknown as Materiel;
    if (editing && editing !== 'new') {
      await updateMateriel(editing.id, payload);
      reload();
      setSuccessMsg(`Matériel ${payload.type} (${payload.serie}) mis à jour avec succès`);
    } else {
      await createMateriel(payload);
      reload();
      setSuccessMsg(`Matériel ${payload.type} (${payload.serie}) créé avec succès`);
    }
  };

  const closeModal = () => {
    setEditing(null);
    setSuccessMsg(null);
  };

  const confirmDelete = async (reason: string) => {
    if (deleting) {
      console.info(`Matériel ${deleting.type} (${deleting.serie}) supprimé — motif : ${reason}`);
      await deleteMateriel(deleting.id);
      setDeleting(null);
      reload();
    }
  };

  const totalStock = materiels.length;
  const disponible = materiels.filter((m) => m.agent === NON_AFFECTE).length;
  const affecte = totalStock - disponible;

  return (
    <>
      {refreshing && <InlineRefreshHint />}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginBottom: 20 }}>
        <KpiCard label="Stock total" value={totalStock} sub="matériels" color={NAVY} />
        <KpiCard label="Disponible" value={disponible} sub="non affecté" color={GREEN} />
        <KpiCard label="Affecté" value={affecte} sub={`/${totalStock}`} color={GOLD} />
      </div>
      <TableView
        columns={COLUMNS}
        rows={rows}
        totalRows={totalRows}
        page={page}
        totalPages={totalPages}
        onPrevPage={() => filters.setPage(Math.max(1, page - 1))}
        onNextPage={() => filters.setPage(Math.min(totalPages, page + 1))}
        statusOptions={STATUS_OPTIONS}
        statusFilter={filters.statusFilter}
        onStatusFilter={filters.onStatusFilter}
        onCreate={() => setEditing('new')}
      />

      {editing && (
        <Modal
          title={successMsg ? 'Confirmation' : editing === 'new' ? 'Nouveau matériel' : 'Modifier le matériel'}
          onClose={closeModal}
          size="md"
        >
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
          title="Supprimer le matériel"
          message={`Supprimer ${deleting.type} n° ${deleting.serie} ?`}
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </>
  );
}
