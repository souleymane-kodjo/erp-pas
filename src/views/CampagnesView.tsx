import { useState } from 'react';
import { TableView } from '../components/table/TableView';
import { plain, badge, entityActions, type Column, type Row } from '../components/table/types';
import { Modal } from '../components/Modal';
import { EntityForm, type FieldDef } from '../components/EntityForm';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { SuccessPanel } from '../components/SuccessPanel';
import { LoadingState, ErrorState, InlineRefreshHint } from '../components/LoadingState';
import { getCampagnes, createCampagne, updateCampagne, deleteCampagne } from '../api/campagnes';
import { SN_REGIONS } from '../data/regions';
import { CAMPAGNE_TYPES, type Campagne } from '../data/mock';
import { statusColor } from '../theme';
import { filterRows } from '../utils/filterRows';
import { useCollection } from '../hooks/useCollection';
import type { TableFilters } from '../hooks/useTableFilters';

const PAGE_SIZE = 8;

const COLUMNS: Column[] = [
  { label: 'Région', width: 'minmax(110px,1fr)' },
  { label: 'Type', width: 140 },
  { label: 'Année', width: 80 },
  { label: 'Début', width: 100 },
  { label: 'Fin', width: 100 },
  { label: 'Statut', width: 110 },
  { label: 'Actions', width: 160 },
];

const STATUS_OPTIONS = ['Préparation', 'En cours', 'Clôturée'];

const FIELDS: FieldDef[] = [
  { key: 'region', label: 'Région', type: 'select', options: SN_REGIONS },
  { key: 'type', label: 'Type', type: 'select', options: CAMPAGNE_TYPES },
  { key: 'annee', label: 'Année', type: 'number' },
  { key: 'debut', label: 'Début (jj/mm/aaaa)', type: 'text' },
  { key: 'fin', label: 'Fin (jj/mm/aaaa)', type: 'text' },
  { key: 'statut', label: 'Statut', type: 'select', options: STATUS_OPTIONS },
];

const EMPTY: Omit<Campagne, 'id'> = {
  region: SN_REGIONS[0],
  type: CAMPAGNE_TYPES[0],
  annee: new Date().getFullYear(),
  debut: '',
  fin: '',
  statut: STATUS_OPTIONS[0],
};

interface CampagnesViewProps {
  filters: TableFilters;
  onOpenDetail: (campagne: Campagne) => void;
}

export function CampagnesView({ filters, onOpenDetail }: CampagnesViewProps) {
  const { data: campagnes, loading, refreshing, error, reload } = useCollection(getCampagnes);
  const [editing, setEditing] = useState<Campagne | 'new' | null>(null);
  const [deleting, setDeleting] = useState<Campagne | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (loading) return <LoadingState label="Chargement des campagnes…" />;
  if (error) return <ErrorState message={error} />;

  const withStatus = campagnes.map((c) => ({ ...c, statut: c.statut }));
  const filtered = filterRows(withStatus, ['region', 'type'], filters.search, filters.regionFilter, filters.statusFilter);

  const totalRows = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalRows / PAGE_SIZE));
  const page = Math.min(filters.page, totalPages);
  const pageSlice = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const rows: Row[] = pageSlice.map((c) => {
    const [tc, tbg] = statusColor(c.statut);
    return {
      key: `${c.id}`,
      cells: [
        plain(c.region),
        plain(c.type),
        plain(c.annee),
        plain(c.debut),
        plain(c.fin),
        badge(c.statut, tc, tbg),
        entityActions(() => setEditing(c), () => onOpenDetail(c), () => setDeleting(c)),
      ],
    };
  });

  const submit = async (values: Record<string, string | number | boolean>) => {
    const payload = values as unknown as Omit<Campagne, 'id'>;
    if (editing && editing !== 'new') {
      await updateCampagne(editing.id, payload);
      reload();
      setSuccessMsg(`Campagne ${payload.type} ${payload.annee} mise à jour avec succès`);
    } else {
      await createCampagne(payload);
      reload();
      setSuccessMsg(`Campagne ${payload.type} ${payload.annee} créée avec succès`);
    }
  };

  const closeModal = () => {
    setEditing(null);
    setSuccessMsg(null);
  };

  const confirmDelete = async (reason: string) => {
    if (deleting) {
      console.info(`Campagne ${deleting.type} ${deleting.annee} supprimée — motif : ${reason}`);
      await deleteCampagne(deleting.id);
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
          title={successMsg ? 'Confirmation' : editing === 'new' ? 'Nouvelle campagne' : 'Modifier la campagne'}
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
          title="Supprimer la campagne"
          message={`Supprimer la campagne ${deleting.type} ${deleting.annee} (${deleting.region}) ?`}
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </>
  );
}
