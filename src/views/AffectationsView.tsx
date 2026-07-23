import { useState } from 'react';
import { TableView } from '../components/table/TableView';
import { plain, badge, entityActions, type Column, type Row } from '../components/table/types';
import { getAffectations, createAffectation, updateAffectation, deleteAffectation, type ApiAffectation } from '../api/affectations';
import { getAgents, type ApiAgent } from '../api/agents';
import { getCampagnes } from '../api/campagnes';
import { SN_REGIONS } from '../data/regions';
import type { Affectation } from '../data/mock';
import { useCollection } from '../hooks/useCollection';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { SuccessPanel } from '../components/SuccessPanel';
import { LoadingState, ErrorState, InlineRefreshHint } from '../components/LoadingState';
import { filterRows } from '../utils/filterRows';
import { GOLD, GOLD_BG } from '../theme';
import type { TableFilters } from '../hooks/useTableFilters';

const PAGE_SIZE = 8;

const COLUMNS: Column[] = [
  { label: 'Agent', width: 'minmax(160px,1fr)' },
  { label: 'Région', width: 130 },
  { label: 'Campagne', width: 180 },
  { label: 'Actions', width: 160 },
];

const IS_SUPERVISEUR = (fonction: string) => fonction === 'Superviseur' || fonction === 'Coordinateur régional';

const selectStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 12px',
  border: '1.5px solid #E7DED0',
  borderRadius: 8,
  fontSize: 13.5,
  color: '#1F2E35',
  boxSizing: 'border-box',
  cursor: 'pointer',
};

const labelStyle: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 600,
  color: '#6B6459',
  marginBottom: 6,
  display: 'block',
};

function AffectationForm({
  agents,
  campagnes,
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  agents: ApiAgent[];
  campagnes: { type: string; annee: number; region: string }[];
  initial: Affectation | null;
  submitLabel: string;
  onSubmit: (payload: Affectation) => void;
  onCancel: () => void;
}) {
  const initialAgent = initial ? agents.find((a) => `${a.prenom} ${a.nom}` === initial.agent) : null;
  const initialSuperviseur = initialAgent?.superviseurId != null ? agents.find((a) => a.id === initialAgent.superviseurId) : null;

  const [region, setRegion] = useState(initial?.region ?? '');
  const [superviseurId, setSuperviseurId] = useState(initialSuperviseur ? initialSuperviseur.id : '');
  const [agentId, setAgentId] = useState(initialAgent ? initialAgent.id : '');
  const [campagneLabel, setCampagneLabel] = useState(initial?.campagne ?? '');

  const superviseursInRegion = region ? agents.filter((a) => IS_SUPERVISEUR(a.fonction) && a.region === region) : [];
  const team = superviseurId ? agents.filter((a) => a.superviseurId === superviseurId) : [];
  const selectedAgent = agentId ? agents.find((a) => a.id === agentId) : null;
  const campagnesInRegion = region ? campagnes.filter((c) => c.region === region) : [];

  const canSubmit = Boolean(region && superviseurId && agentId && campagneLabel);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!selectedAgent || !canSubmit) return;
        onSubmit({ agent: `${selectedAgent.prenom} ${selectedAgent.nom}`, campagne: campagneLabel, region: selectedAgent.region });
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 22 }}>
        <div>
          <label style={labelStyle} htmlFor="affectation-region">1. Région</label>
          <select
            id="affectation-region"
            style={selectStyle}
            value={region}
            onChange={(e) => {
              setRegion(e.target.value);
              setSuperviseurId('');
              setAgentId('');
              setCampagneLabel('');
            }}
          >
            <option value="">Sélectionner une région…</option>
            {SN_REGIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label style={labelStyle} htmlFor="affectation-superviseur">2. Superviseur</label>
          <select
            id="affectation-superviseur"
            style={selectStyle}
            value={superviseurId}
            disabled={!region}
            onChange={(e) => {
              setSuperviseurId(e.target.value);
              setAgentId('');
              setCampagneLabel('');
            }}
          >
            <option value="">{region ? 'Sélectionner un superviseur…' : "Choisir d'abord une région"}</option>
            {superviseursInRegion.map((s) => (
              <option key={s.id} value={s.id}>
                {s.prenom} {s.nom}
              </option>
            ))}
          </select>
          {region && superviseursInRegion.length === 0 && (
            <div style={{ fontSize: 11.5, color: '#A6341D', marginTop: 5 }}>Aucun superviseur dans cette région.</div>
          )}
        </div>

        <div>
          <label style={labelStyle} htmlFor="affectation-agent">3. Agent de l'équipe</label>
          <select
            id="affectation-agent"
            style={selectStyle}
            value={agentId}
            disabled={!superviseurId}
            onChange={(e) => {
              setAgentId(e.target.value);
              setCampagneLabel('');
            }}
          >
            <option value="">{superviseurId ? 'Sélectionner un agent…' : "Choisir d'abord un superviseur"}</option>
            {team.map((a) => (
              <option key={a.id} value={a.id}>
                {a.prenom} {a.nom}
              </option>
            ))}
          </select>
          {superviseurId && team.length === 0 && (
            <div style={{ fontSize: 11.5, color: '#A6341D', marginTop: 5 }}>Ce superviseur n'a aucun agent rattaché.</div>
          )}
        </div>

        <div>
          <label style={labelStyle} htmlFor="affectation-campagne">4. Campagne</label>
          <select
            id="affectation-campagne"
            style={selectStyle}
            value={campagneLabel}
            disabled={!agentId}
            onChange={(e) => setCampagneLabel(e.target.value)}
          >
            <option value="">{agentId ? 'Sélectionner une campagne…' : "Choisir d'abord un agent"}</option>
            {campagnesInRegion.map((c, idx) => (
              <option key={idx} value={`${c.type} ${c.annee}`}>
                {c.type} {c.annee}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, paddingTop: 18, borderTop: '1px solid #E7DED0' }}>
        <button
          type="button"
          onClick={onCancel}
          style={{
            padding: '10px 18px',
            border: '1.5px solid #E7DED0',
            background: 'transparent',
            color: '#6B6459',
            borderRadius: 8,
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Annuler
        </button>
        <button
          type="submit"
          disabled={!canSubmit}
          style={{
            padding: '10px 20px',
            border: 'none',
            background: canSubmit ? '#164A23' : '#B7B0A3',
            color: '#FAF3EB',
            borderRadius: 8,
            fontFamily: "'Poppins',sans-serif",
            fontSize: 13,
            fontWeight: 600,
            cursor: canSubmit ? 'pointer' : 'not-allowed',
          }}
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}

interface AffectationsViewProps {
  filters: TableFilters;
  onOpenDetail: (affectation: ApiAffectation) => void;
}

export function AffectationsView({ filters, onOpenDetail }: AffectationsViewProps) {
  const { data: affectations, loading, refreshing, error, reload } = useCollection(getAffectations);
  const { data: agents } = useCollection(getAgents);
  const { data: campagnes } = useCollection(getCampagnes);
  const [editing, setEditing] = useState<ApiAffectation | 'new' | null>(null);
  const [deleting, setDeleting] = useState<ApiAffectation | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (loading) return <LoadingState label="Chargement des affectations…" />;
  if (error) return <ErrorState message={error} />;

  const searchable = affectations.map((a) => ({ ...a }));
  const filtered = filterRows(searchable, ['agent', 'campagne'], filters.search, filters.regionFilter, '');

  const totalRows = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalRows / PAGE_SIZE));
  const page = Math.min(filters.page, totalPages);
  const pageSlice = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const rows: Row[] = pageSlice.map((a) => ({
    key: `${a.id}`,
    cells: [
      plain(a.agent),
      plain(a.region),
      badge(a.campagne, GOLD, GOLD_BG),
      entityActions(() => setEditing(a), () => onOpenDetail(a), () => setDeleting(a)),
    ],
  }));

  const submit = async (payload: Affectation) => {
    if (editing && editing !== 'new') {
      await updateAffectation(editing.id, payload);
      reload();
      setSuccessMsg(`Agent ${payload.agent} affecté à la campagne ${payload.campagne} avec succès`);
    } else {
      await createAffectation(payload);
      reload();
      setSuccessMsg(`Agent ${payload.agent} affecté à la campagne ${payload.campagne} avec succès`);
    }
  };

  const closeModal = () => {
    setEditing(null);
    setSuccessMsg(null);
  };

  const confirmDelete = async (reason: string) => {
    if (deleting) {
      console.info(`Affectation #${deleting.id} supprimée — motif : ${reason}`);
      await deleteAffectation(deleting.id);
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
        <Modal
          title={successMsg ? 'Confirmation' : editing === 'new' ? 'Nouvelle affectation' : "Modifier l'affectation"}
          onClose={closeModal}
          size="md"
        >
          {successMsg ? (
            <SuccessPanel message={successMsg} onClose={closeModal} />
          ) : (
            <AffectationForm
              agents={agents}
              campagnes={campagnes}
              initial={editing === 'new' ? null : editing}
              submitLabel={editing === 'new' ? 'Créer' : 'Enregistrer'}
              onSubmit={submit}
              onCancel={closeModal}
            />
          )}
        </Modal>
      )}

      {deleting && (
        <ConfirmDialog
          title="Supprimer l'affectation"
          message={`Supprimer l'affectation de ${deleting.agent} ?`}
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </>
  );
}
