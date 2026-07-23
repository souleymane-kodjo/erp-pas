import { useState } from 'react';
import { TableView } from '../components/table/TableView';
import { plain, badge, rowActions, type Column, type Row } from '../components/table/types';
import { Modal } from '../components/Modal';
import { EntityForm, type FieldDef } from '../components/EntityForm';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { SuccessPanel } from '../components/SuccessPanel';
import { LoadingState, ErrorState, InlineRefreshHint } from '../components/LoadingState';
import { getIntrants, createIntrant, updateIntrant, deleteIntrant, type ApiIntrant } from '../api/intrants';
import type { Intrant } from '../data/intrants';
import { TYPE_COLOR } from '../theme';
import { filterRows } from '../utils/filterRows';
import { useCollection } from '../hooks/useCollection';
import type { TableFilters } from '../hooks/useTableFilters';

const PAGE_SIZE = 8;

const COLUMNS: Column[] = [
  { label: 'Catégorie', width: 190 },
  { label: 'Variété', width: 'minmax(180px,1fr)' },
  { label: 'Type', width: 120 },
  { label: 'Actions', width: 100 },
];

const STATUS_OPTIONS = ['Engrais', 'Herbicides', 'Materiels', 'Semence'];

const FIELDS: FieldDef[] = [
  { key: 'type_intrant', label: 'Type', type: 'select', options: STATUS_OPTIONS },
  { key: 'categorie', label: 'Catégorie', type: 'text' },
  { key: 'variete', label: 'Variété', type: 'text' },
  { key: 'code_variete', label: 'Code variété', type: 'text' },
];

const EMPTY: Intrant = { type_intrant: STATUS_OPTIONS[0], categorie: '', variete: '', code_variete: '' };

export function IntrantsView({ filters }: { filters: TableFilters }) {
  const { data: intrants, loading, refreshing, error, reload } = useCollection(getIntrants);
  const [editing, setEditing] = useState<ApiIntrant | 'new' | null>(null);
  const [deleting, setDeleting] = useState<ApiIntrant | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (loading) return <LoadingState label="Chargement des intrants…" />;
  if (error) return <ErrorState message={error} />;

  const withStatus = intrants.map((i) => ({ ...i, statut: i.type_intrant }));
  const filtered = filterRows(withStatus, ['variete', 'categorie', 'code_variete'], filters.search, filters.regionFilter, filters.statusFilter);

  const totalRows = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalRows / PAGE_SIZE));
  const page = Math.min(filters.page, totalPages);
  const pageSlice = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const rows: Row[] = pageSlice.map((i, idx) => {
    const [c, bg] = TYPE_COLOR[i.type_intrant];
    return {
      key: `${i.variete}-${idx}`,
      cells: [
        plain(i.categorie),
        plain(i.variete),
        badge(i.type_intrant, c, bg),
        rowActions(() => setEditing(i), () => setDeleting(i)),
      ],
    };
  });

  const submit = async (values: Record<string, string | number | boolean>) => {
    const payload = values as unknown as Intrant;
    if (editing && editing !== 'new') {
      await updateIntrant(editing.id, payload);
      reload();
      setSuccessMsg(`Intrant ${payload.variete} mis à jour avec succès`);
    } else {
      await createIntrant(payload);
      reload();
      setSuccessMsg(`Intrant ${payload.variete} créé avec succès`);
    }
  };

  const closeModal = () => {
    setEditing(null);
    setSuccessMsg(null);
  };

  const confirmDelete = async (reason: string) => {
    if (deleting) {
      console.info(`Intrant ${deleting.variete} supprimé — motif : ${reason}`);
      await deleteIntrant(deleting.id);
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
        statusOptions={STATUS_OPTIONS}
        statusFilter={filters.statusFilter}
        onStatusFilter={filters.onStatusFilter}
        onCreate={() => setEditing('new')}
      />

      {editing && (
        <Modal
          title={successMsg ? 'Confirmation' : editing === 'new' ? 'Nouvel intrant' : "Modifier l'intrant"}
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
          title="Supprimer l'intrant"
          message={`Supprimer ${deleting.variete} ?`}
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </>
  );
}
