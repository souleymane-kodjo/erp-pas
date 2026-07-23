import { useState } from 'react';
import { TableView } from '../components/table/TableView';
import { plain, badge, entityActions, type Column, type Row } from '../components/table/types';
import { getRegions, createRegion, updateRegion, deleteRegion, type ApiRegion } from '../api/regions';
import { GREEN, GREEN_BG, GOLD, GOLD_BG, statusColor } from '../theme';
import { filterRows } from '../utils/filterRows';
import { useCollection } from '../hooks/useCollection';
import { Modal } from '../components/Modal';
import { EntityForm, type FieldDef } from '../components/EntityForm';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { SuccessPanel } from '../components/SuccessPanel';
import { LoadingState, ErrorState, InlineRefreshHint } from '../components/LoadingState';
import type { TableFilters } from '../hooks/useTableFilters';

const DIGITALISATION_OPTIONS = ['FULL', 'HYBRIDE'];
const STATUS_OPTIONS = ['Actif', 'Inactif'];

const EDIT_FIELDS: FieldDef[] = [
  { key: 'statut', label: 'Statut', type: 'select', options: STATUS_OPTIONS },
  { key: 'digitalisation', label: 'Digitalisation', type: 'select', options: DIGITALISATION_OPTIONS },
  { key: 'campagnes', label: 'Campagnes actives', type: 'number' },
  { key: 'agents', label: 'Agents déployés', type: 'number' },
];

const CREATE_FIELDS: FieldDef[] = [
  { key: 'name', label: 'Nom de la région', type: 'text' },
  { key: 'code', label: 'Code', type: 'text' },
  { key: 'nbDepartements', label: 'Départements', type: 'number' },
  { key: 'nbCommunes', label: 'Communes', type: 'number' },
  { key: 'nbCommissions', label: 'Commissions', type: 'number' },
  { key: 'digitalisation', label: 'Digitalisation', type: 'select', options: DIGITALISATION_OPTIONS },
];

const EMPTY: Omit<ApiRegion, 'id'> = {
  name: '',
  code: '',
  nbDepartements: 1,
  nbCommunes: 1,
  nbCommissions: 1,
  departements: [],
  campagnes: 0,
  agents: 0,
  actif: true,
  disabled: false,
  digitalisation: 'HYBRIDE',
};

const PAGE_SIZE = 8;

const COLUMNS: Column[] = [
  { label: 'Code', width: 68 },
  { label: 'Région', width: 'minmax(110px,1fr)' },
  { label: 'Départ.', width: 68 },
  { label: 'Communes', width: 84 },
  { label: 'Commissions', width: 92 },
  { label: 'Statut', width: 84 },
  { label: 'Digitalisation', width: 140 },
  { label: 'Actions', width: 160 },
];

interface RegionsViewProps {
  filters: TableFilters;
  onOpenDetail: (region: ApiRegion) => void;
  onOpenMap: () => void;
}

export function RegionsView({ filters, onOpenDetail, onOpenMap }: RegionsViewProps) {
  const { data: regions, loading, refreshing, error, reload } = useCollection(getRegions);
  const [editing, setEditing] = useState<ApiRegion | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<ApiRegion | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (loading) return <LoadingState label="Chargement des régions…" />;
  if (error) return <ErrorState message={error} />;

  const withStatus = regions.map((r) => ({
    ...r,
    statut: r.disabled ? 'Inactif' : r.actif ? 'Actif' : 'Inactif',
  }));

  const filtered = filterRows(withStatus, ['name', 'code'], filters.search, filters.regionFilter, filters.statusFilter);

  const totalRows = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalRows / PAGE_SIZE));
  const page = Math.min(filters.page, totalPages);
  const pageSlice = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const rows: Row[] = pageSlice.map((r) => {
    const [c, bg] = statusColor(r.statut);
    const [dc, dbg] = r.digitalisation === 'FULL' ? [GREEN, GREEN_BG] : [GOLD, GOLD_BG];
    return {
      key: r.id,
      cells: [
        plain(r.code),
        plain(r.name),
        plain(r.nbDepartements),
        plain(r.nbCommunes),
        plain(r.nbCommissions),
        badge(r.statut, c, bg),
        badge(r.digitalisation, dc, dbg),
        entityActions(() => setEditing(r), () => onOpenDetail(r), () => setDeleting(r)),
      ],
    };
  });

  const submitEdit = async (values: Record<string, string | number | boolean>) => {
    if (editing) {
      await updateRegion(editing.id, {
        disabled: values.statut === 'Inactif',
        digitalisation: values.digitalisation as 'FULL' | 'HYBRIDE',
        campagnes: Number(values.campagnes),
        agents: Number(values.agents),
      });
      reload();
      setSuccessMsg(`Région ${editing.name} mise à jour avec succès`);
    }
  };

  const submitCreate = async (values: Record<string, string | number | boolean>) => {
    await createRegion({
      ...EMPTY,
      name: String(values.name),
      code: String(values.code),
      nbDepartements: Number(values.nbDepartements),
      nbCommunes: Number(values.nbCommunes),
      nbCommissions: Number(values.nbCommissions),
      digitalisation: values.digitalisation as 'FULL' | 'HYBRIDE',
    });
    reload();
    setSuccessMsg(`Région ${values.name} créée avec succès`);
  };

  const closeModals = () => {
    setEditing(null);
    setCreating(false);
    setSuccessMsg(null);
  };

  const confirmDelete = async (reason: string) => {
    if (deleting) {
      console.info(`Région ${deleting.name} supprimée — motif : ${reason}`);
      await deleteRegion(deleting.id);
      setDeleting(null);
      reload();
    }
  };

  const mapButton = (
    <button
      type="button"
      onClick={onOpenMap}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        padding: '10px 16px',
        border: '1.5px solid #164A23',
        borderRadius: 8,
        background: 'transparent',
        color: '#164A23',
        fontSize: 12.5,
        fontWeight: 600,
        cursor: 'pointer',
      }}
    >
      🗺️ Vue globale
    </button>
  );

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
        onCreate={() => setCreating(true)}
        headerExtra={mapButton}
      />

      {editing && (
        <Modal title={successMsg ? 'Modification confirmée' : `Modifier — ${editing.name}`} onClose={closeModals}>
          {successMsg ? (
            <SuccessPanel message={successMsg} onClose={closeModals} />
          ) : (
            <EntityForm
              fields={EDIT_FIELDS}
              initialValues={{ ...editing, statut: editing.disabled ? 'Inactif' : 'Actif' }}
              submitLabel="Enregistrer"
              onSubmit={submitEdit}
              onCancel={closeModals}
            />
          )}
        </Modal>
      )}

      {creating && (
        <Modal title={successMsg ? 'Création confirmée' : 'Ajouter une région'} onClose={closeModals}>
          {successMsg ? (
            <SuccessPanel message={successMsg} onClose={closeModals} />
          ) : (
            <EntityForm fields={CREATE_FIELDS} initialValues={EMPTY} submitLabel="Créer" onSubmit={submitCreate} onCancel={closeModals} />
          )}
        </Modal>
      )}

      {deleting && (
        <ConfirmDialog
          title="Supprimer la région"
          message={`Supprimer la région ${deleting.name} ?`}
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </>
  );
}
