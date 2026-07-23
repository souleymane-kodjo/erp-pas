import { useCallback, useState } from 'react';
import type { Campagne } from '../data/mock';
import { INTRANT_LIVRAISON_STATUTS } from '../data/mock';
import { getMissions } from '../api/missions';
import { getAffectations } from '../api/affectations';
import { getIntrants } from '../api/intrants';
import { getCampagneIntrants, createCampagneIntrant, updateCampagneIntrant, deleteCampagneIntrant } from '../api/campagneIntrants';
import { useCollection } from '../hooks/useCollection';
import { LoadingState } from '../components/LoadingState';
import { statusColor } from '../theme';

interface CampagneDetailViewProps {
  campagne: Campagne;
  onBack: () => void;
}

const cardStyle: React.CSSProperties = {
  background: '#FFFFFF',
  border: '1px solid #E7DED0',
  borderRadius: 12,
  padding: 22,
  boxShadow: '0 2px 8px rgba(31,46,53,0.06)',
};

const cardTitleStyle: React.CSSProperties = {
  fontFamily: "'Poppins',sans-serif",
  fontSize: 14.5,
  fontWeight: 700,
  marginBottom: 16,
};

const rowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '10px 14px',
  background: '#FAF3EB',
  borderRadius: 8,
};

const selectStyle: React.CSSProperties = {
  padding: '9px 10px',
  border: '1.5px solid #E7DED0',
  borderRadius: 7,
  fontSize: 12.5,
  background: '#FFFFFF',
  color: '#1F2E35',
};

const smallBtn = (color: string): React.CSSProperties => ({
  padding: '6px 10px',
  border: `1px solid ${color}`,
  background: 'transparent',
  color,
  borderRadius: 6,
  fontSize: 11.5,
  fontWeight: 600,
  cursor: 'pointer',
  flexShrink: 0,
});

export function CampagneDetailView({ campagne, onBack }: CampagneDetailViewProps) {
  const { data: missions, loading: missionsLoading } = useCollection(getMissions);
  const { data: affectations, loading: affectationsLoading } = useCollection(getAffectations);
  const { data: intrantsCatalogue, loading: intrantsLoading } = useCollection(getIntrants);
  const fetchCampagneIntrants = useCallback(() => getCampagneIntrants(campagne.id), [campagne.id]);
  const { data: campagneIntrants, loading: campagneIntrantsLoading, reload: reloadCampagneIntrants } = useCollection(fetchCampagneIntrants);

  const [newIntrantId, setNewIntrantId] = useState('');
  const [newQuantite, setNewQuantite] = useState('100');
  const [newStatut, setNewStatut] = useState<(typeof INTRANT_LIVRAISON_STATUTS)[number]>(INTRANT_LIVRAISON_STATUTS[0]);

  if (missionsLoading || affectationsLoading || intrantsLoading || campagneIntrantsLoading) {
    return <LoadingState label="Chargement de la campagne…" />;
  }

  const label = `${campagne.type} ${campagne.annee}`;
  const campagneMissions = missions.filter((m) => m.region === campagne.region && m.campagne === label);
  const campagneAffectations = affectations.filter((a) => a.region === campagne.region && a.campagne === label);
  const [statColor, statBg] = statusColor(campagne.statut);

  const linkedIntrantIds = new Set(campagneIntrants.map((ci) => ci.intrantId));
  const availableIntrants = intrantsCatalogue.filter((i) => !linkedIntrantIds.has(i.id));

  const kpis = [
    { label: 'Agents affectés', value: campagneAffectations.length },
    { label: 'Missions liées', value: campagneMissions.length },
    { label: 'Intrants alloués', value: campagneIntrants.length },
  ];

  const addIntrant = async () => {
    if (!newIntrantId) return;
    await createCampagneIntrant({
      campagneId: campagne.id,
      intrantId: newIntrantId,
      quantite: Number(newQuantite) || 0,
      statut: newStatut,
    });
    setNewIntrantId('');
    setNewQuantite('100');
    reloadCampagneIntrants();
  };

  const removeIntrant = async (id: string) => {
    await deleteCampagneIntrant(id);
    reloadCampagneIntrants();
  };

  const changeStatut = async (id: string, statut: (typeof INTRANT_LIVRAISON_STATUTS)[number]) => {
    await updateCampagneIntrant(id, { statut });
    reloadCampagneIntrants();
  };

  return (
    <div>
      <button
        type="button"
        onClick={onBack}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          fontSize: 13,
          fontWeight: 600,
          color: '#164A23',
          cursor: 'pointer',
          marginBottom: 18,
          background: 'transparent',
          border: 'none',
          padding: 0,
        }}
      >
        ← Retour aux campagnes
      </button>

      <div
        style={{
          background: 'linear-gradient(135deg,#164A23,#0F3419)',
          borderRadius: 14,
          padding: '26px 28px',
          marginBottom: 20,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <div style={{ fontSize: 12, color: 'rgba(250,243,235,0.7)', fontWeight: 600, marginBottom: 4 }}>{campagne.region}</div>
          <div style={{ fontFamily: "'Poppins',sans-serif", fontSize: 24, fontWeight: 800, color: '#FAF3EB' }}>{label}</div>
          <div style={{ fontSize: 13, color: 'rgba(250,243,235,0.75)', marginTop: 4 }}>
            {campagne.debut} → {campagne.fin}
          </div>
        </div>
        <div
          style={{
            fontFamily: "'Poppins',sans-serif",
            fontSize: 12.5,
            fontWeight: 700,
            padding: '8px 16px',
            borderRadius: 999,
            color: statColor,
            background: statBg,
          }}
        >
          {campagne.statut}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14, marginBottom: 24 }}>
        {kpis.map((k) => (
          <div
            key={k.label}
            style={{
              background: '#FFFFFF',
              border: '1px solid #E7DED0',
              borderRadius: 10,
              padding: 16,
              boxShadow: '0 2px 8px rgba(31,46,53,0.06)',
            }}
          >
            <div style={{ fontSize: 11.5, color: '#6B6459', fontWeight: 600, marginBottom: 6 }}>{k.label}</div>
            <div style={{ fontFamily: "'Poppins',sans-serif", fontSize: 24, fontWeight: 800, color: '#164A23' }}>{k.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginBottom: 18 }}>
        <div style={cardStyle}>
          <div style={cardTitleStyle}>Agents affectés à la campagne</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {campagneAffectations.length === 0 && <div style={{ fontSize: 13, color: '#6B6459' }}>Aucun agent affecté.</div>}
            {campagneAffectations.map((a) => (
              <div key={a.id} style={rowStyle}>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#1F2E35' }}>{a.agent}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={cardStyle}>
          <div style={cardTitleStyle}>Missions de la campagne</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {campagneMissions.length === 0 && <div style={{ fontSize: 13, color: '#6B6459' }}>Aucune mission liée.</div>}
            {campagneMissions.map((m) => {
              const [c, bg] = statusColor(m.statut);
              return (
                <div key={m.id} style={rowStyle}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#1F2E35' }}>{m.nom}</div>
                  <span
                    style={{
                      fontFamily: "'Poppins',sans-serif",
                      fontSize: 11,
                      fontWeight: 700,
                      padding: '3px 10px',
                      borderRadius: 999,
                      color: c,
                      background: bg,
                    }}
                  >
                    {m.statut}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div style={cardStyle}>
        <div style={cardTitleStyle}>Intrants de la campagne</div>

        <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
          <select value={newIntrantId} onChange={(e) => setNewIntrantId(e.target.value)} style={{ ...selectStyle, flex: 2, minWidth: 180 }}>
            <option value="">Sélectionner un intrant…</option>
            {availableIntrants.map((i) => (
              <option key={i.id} value={i.id}>
                {i.variete} ({i.categorie})
              </option>
            ))}
          </select>
          <input
            type="number"
            value={newQuantite}
            onChange={(e) => setNewQuantite(e.target.value)}
            placeholder="Quantité"
            style={{ ...selectStyle, width: 100 }}
          />
          <select value={newStatut} onChange={(e) => setNewStatut(e.target.value as (typeof INTRANT_LIVRAISON_STATUTS)[number])} style={selectStyle}>
            {INTRANT_LIVRAISON_STATUTS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <button type="button" onClick={addIntrant} style={smallBtn('#164A23')}>
            Ajouter
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {campagneIntrants.length === 0 && <div style={{ fontSize: 13, color: '#6B6459' }}>Aucun intrant alloué à cette campagne.</div>}
          {campagneIntrants.map((ci) => {
            const intrant = intrantsCatalogue.find((i) => i.id === ci.intrantId);
            const [c, bg] =
              ci.statut === 'Livré' ? ['#0F3419', '#DCE7DD'] : ci.statut === 'En rupture' ? ['#8A2E17', '#F5DCD4'] : ['#8A5F17', '#E9D3A8'];
            return (
              <div key={ci.id} style={rowStyle}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#1F2E35' }}>{intrant?.variete ?? 'Intrant supprimé'}</div>
                  <div style={{ fontSize: 11.5, color: '#6B6459' }}>{ci.quantite} unités</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <select
                    value={ci.statut}
                    onChange={(e) => changeStatut(ci.id, e.target.value as (typeof INTRANT_LIVRAISON_STATUTS)[number])}
                    style={{
                      fontFamily: "'Poppins',sans-serif",
                      fontSize: 11,
                      fontWeight: 700,
                      padding: '3px 8px',
                      borderRadius: 999,
                      color: c,
                      background: bg,
                      border: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    {INTRANT_LIVRAISON_STATUTS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <button type="button" onClick={() => removeIntrant(ci.id)} style={smallBtn('#A6341D')}>
                    Retirer
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
