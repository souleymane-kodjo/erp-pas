import { getRegion } from '../api/regions';
import { getAgents } from '../api/agents';
import { getCampagnes } from '../api/campagnes';
import { getMissions } from '../api/missions';
import { useCollection } from '../hooks/useCollection';
import { GREEN, GREEN_BG, GOLD, GOLD_BG, statusColor } from '../theme';
import { LoadingState } from '../components/LoadingState';
import { useEffect, useState } from 'react';
import type { ApiRegion } from '../api/regions';

interface RegionDetailViewProps {
  regionId: string;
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

export function RegionDetailView({ regionId, onBack }: RegionDetailViewProps) {
  const [meta, setMeta] = useState<ApiRegion | null>(null);
  const { data: agents, loading: agentsLoading } = useCollection(getAgents);
  const { data: campagnes, loading: campagnesLoading } = useCollection(getCampagnes);
  const { data: missions, loading: missionsLoading } = useCollection(getMissions);

  useEffect(() => {
    let cancelled = false;
    getRegion(regionId).then((r) => {
      if (!cancelled) setMeta(r);
    });
    return () => {
      cancelled = true;
    };
  }, [regionId]);

  if (!meta || agentsLoading || campagnesLoading || missionsLoading) return <LoadingState label="Chargement de la région…" />;

  const regionName = meta.name;
  const regionAgents = agents.filter((a) => a.region === regionName);
  const regionCampagnes = campagnes.filter((c) => c.region === regionName);
  const regionMissions = missions.filter((m) => m.region === regionName);
  const digi = meta.digitalisation;
  const digiColor = digi === 'FULL' ? GREEN : GOLD;
  const digiBg = digi === 'FULL' ? GREEN_BG : GOLD_BG;

  const kpis = [
    { label: 'Départements', value: meta.nbDepartements },
    { label: 'Communes', value: meta.nbCommunes },
    { label: 'Commissions', value: meta.nbCommissions },
    { label: 'Agents déployés', value: regionAgents.length },
    { label: 'Campagnes', value: regionCampagnes.length },
    { label: 'Missions', value: regionMissions.length },
  ];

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
        ← Retour aux régions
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
          <div style={{ fontSize: 12, color: 'rgba(250,243,235,0.7)', fontWeight: 600, marginBottom: 4 }}>{meta.code}</div>
          <div style={{ fontFamily: "'Poppins',sans-serif", fontSize: 26, fontWeight: 800, color: '#FAF3EB' }}>{regionName}</div>
        </div>
        <div
          style={{
            fontFamily: "'Poppins',sans-serif",
            fontSize: 12.5,
            fontWeight: 700,
            padding: '8px 16px',
            borderRadius: 999,
            color: digiColor,
            background: digiBg,
          }}
        >
          Digitalisation {digi}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: 14, marginBottom: 24 }}>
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

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
        <div style={cardStyle}>
          <div style={cardTitleStyle}>Départements</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {meta.departements.map((d) => (
              <div key={d.nom} style={rowStyle}>
                <div style={{ fontSize: 13.5, fontWeight: 700, color: '#1F2E35' }}>{d.nom}</div>
                <div style={{ display: 'flex', gap: 16, fontSize: 12, color: '#6B6459' }}>
                  <span>{d.nbCommunes} communes</span>
                  <span>{d.nbCommissions} commissions</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={cardStyle}>
            <div style={cardTitleStyle}>Campagnes</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {regionCampagnes.map((cp, idx) => {
                const [c, bg] = statusColor(cp.statut);
                return (
                  <div key={idx} style={rowStyle}>
                    <div style={{ fontSize: 13, color: '#1F2E35' }}>
                      <strong>{cp.type}</strong> {cp.annee} · {cp.debut} → {cp.fin}
                    </div>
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
                      {cp.statut}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={cardStyle}>
            <div style={cardTitleStyle}>Agents affectés</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {regionAgents.map((ag, idx) => {
                const [c, bg] = statusColor(ag.dispo);
                return (
                  <div key={idx} style={rowStyle}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#1F2E35' }}>
                        {ag.prenom} {ag.nom}
                      </div>
                      <div style={{ fontSize: 11.5, color: '#6B6459' }}>{ag.fonction}</div>
                    </div>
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
                      {ag.dispo}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
