import { useState } from 'react';
import { getAgents } from '../api/agents';
import { updateMission, type ApiMission } from '../api/missions';
import { useCollection } from '../hooks/useCollection';
import { LoadingState } from '../components/LoadingState';
import { statusColor } from '../theme';

interface MissionDetailViewProps {
  mission: ApiMission;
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

export function MissionDetailView({ mission, onBack }: MissionDetailViewProps) {
  const { data: agents, loading: agentsLoading } = useCollection(getAgents);
  const [current, setCurrent] = useState(mission);

  if (agentsLoading) return <LoadingState label="Chargement de la mission…" />;

  const [statColor, statBg] = statusColor(current.statut);
  const assignedAgents = agents.filter((a) => current.agentIds.includes(a.id));
  const availableAgents = agents.filter((a) => a.region === current.region && !current.agentIds.includes(a.id));

  const kpis = [
    { label: 'Agents assignés', value: current.agentIds.length },
    { label: 'Frais par agent', value: `${current.frais.toLocaleString('fr-FR')} FCFA` },
    { label: 'Total à verser', value: `${(current.frais * current.agentIds.length).toLocaleString('fr-FR')} FCFA` },
  ];

  const assign = async (agentId: string) => {
    const updated = await updateMission(current.id, { agentIds: [...current.agentIds, agentId] });
    setCurrent(updated);
  };

  const unassign = async (agentId: string) => {
    const updated = await updateMission(current.id, { agentIds: current.agentIds.filter((id) => id !== agentId) });
    setCurrent(updated);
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
        ← Retour aux missions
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
          <div style={{ fontSize: 12, color: 'rgba(250,243,235,0.7)', fontWeight: 600, marginBottom: 4 }}>
            {current.campagne} · {current.region}
          </div>
          <div style={{ fontFamily: "'Poppins',sans-serif", fontSize: 24, fontWeight: 800, color: '#FAF3EB' }}>{current.nom}</div>
          <div style={{ fontSize: 13, color: 'rgba(250,243,235,0.75)', marginTop: 4 }}>
            {current.type} · {current.departement} · {current.debut} → {current.fin}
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
          {current.statut}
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

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
        <div style={cardStyle}>
          <div style={cardTitleStyle}>Agents assignés</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {assignedAgents.length === 0 && <div style={{ fontSize: 13, color: '#6B6459' }}>Aucun agent assigné.</div>}
            {assignedAgents.map((ag) => (
              <div key={ag.id} style={rowStyle}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#1F2E35' }}>
                    {ag.prenom} {ag.nom}
                  </div>
                  <div style={{ fontSize: 11.5, color: '#6B6459' }}>{ag.fonction}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span
                    style={{
                      fontFamily: "'Poppins',sans-serif",
                      fontSize: 10.5,
                      fontWeight: 700,
                      padding: '3px 8px',
                      borderRadius: 999,
                      color: '#8A5F17',
                      background: '#E9D3A8',
                    }}
                  >
                    {current.frais.toLocaleString('fr-FR')} FCFA
                  </span>
                  <button type="button" onClick={() => unassign(ag.id)} style={smallBtn('#A6341D')}>
                    Retirer
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={cardStyle}>
          <div style={cardTitleStyle}>Agents disponibles dans la région</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {availableAgents.length === 0 && <div style={{ fontSize: 13, color: '#6B6459' }}>Aucun agent disponible.</div>}
            {availableAgents.map((ag) => {
              const [c, bg] = statusColor(ag.dispo);
              return (
                <div key={ag.id} style={rowStyle}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#1F2E35' }}>
                      {ag.prenom} {ag.nom}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 2 }}>
                      <span style={{ fontSize: 11.5, color: '#6B6459' }}>{ag.fonction}</span>
                      <span
                        style={{
                          fontFamily: "'Poppins',sans-serif",
                          fontSize: 10.5,
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: 999,
                          color: c,
                          background: bg,
                        }}
                      >
                        {ag.dispo}
                      </span>
                    </div>
                  </div>
                  <button type="button" onClick={() => assign(ag.id)} style={smallBtn('#164A23')}>
                    Assigner
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
