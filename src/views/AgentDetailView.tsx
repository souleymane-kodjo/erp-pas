import { useState } from 'react';
import { getAgents, updateAgent, type ApiAgent } from '../api/agents';
import { getMissions } from '../api/missions';
import { getMateriels, updateMateriel } from '../api/materiels';
import { getAffectations } from '../api/affectations';
import { useCollection } from '../hooks/useCollection';
import { LoadingState } from '../components/LoadingState';
import { statusColor } from '../theme';

interface AgentDetailViewProps {
  agent: ApiAgent;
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
  padding: '7px 10px',
  border: '1.5px solid #E7DED0',
  borderRadius: 7,
  fontSize: 12,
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

const IS_SUPERVISEUR = (fonction: string) => fonction === 'Superviseur' || fonction === 'Coordinateur régional';

export function AgentDetailView({ agent, onBack }: AgentDetailViewProps) {
  const { data: allAgents, loading: agentsLoading, reload: reloadAgents } = useCollection(getAgents);
  const { data: missions, loading: missionsLoading } = useCollection(getMissions);
  const { data: materiels, loading: materielsLoading, reload: reloadMateriels } = useCollection(getMateriels);
  const { data: affectations, loading: affectationsLoading } = useCollection(getAffectations);
  const [newTeamMemberId, setNewTeamMemberId] = useState('');
  const [assignPicks, setAssignPicks] = useState<Record<string, string>>({});

  if (agentsLoading || missionsLoading || materielsLoading || affectationsLoading) return <LoadingState label="Chargement de l'agent…" />;

  const fullName = `${agent.prenom} ${agent.nom}`;
  const agentMissions = missions.filter((m) => m.agentIds.includes(agent.id));
  const agentMateriels = materiels.filter((mat) => mat.agent === fullName);
  const agentAffectations = affectations.filter((a) => a.agent === fullName);
  const [dispoColor, dispoBg] = statusColor(agent.dispo);

  const isSuperviseur = IS_SUPERVISEUR(agent.fonction);
  const team = allAgents.filter((a) => a.superviseurId === agent.id);
  const unattachedInRegion = allAgents.filter(
    (a) => a.fonction === 'Agent de saisie' && a.region === agent.region && a.superviseurId == null && a.id !== agent.id
  );
  const superviseur = agent.superviseurId != null ? allAgents.find((a) => a.id === agent.superviseurId) : null;
  const unassignedMateriels = materiels.filter((m) => m.agent === 'Non affecté');

  const totalRemuneration = agentMissions.reduce((sum, m) => sum + m.frais, 0);

  const kpis = isSuperviseur
    ? [
        { label: 'Agents supervisés', value: team.length },
        { label: 'Matériels équipe', value: materiels.filter((m) => team.some((t) => `${t.prenom} ${t.nom}` === m.agent)).length },
        { label: 'Missions (région)', value: agentMissions.length },
      ]
    : [
        { label: 'Missions assignées', value: agentMissions.length },
        { label: 'Matériels affectés', value: agentMateriels.length },
        { label: 'Rémunération missions', value: `${totalRemuneration.toLocaleString('fr-FR')} FCFA` },
      ];

  const addToTeam = async () => {
    if (!newTeamMemberId) return;
    await updateAgent(newTeamMemberId, { superviseurId: agent.id });
    setNewTeamMemberId('');
    reloadAgents();
  };

  const removeFromTeam = async (memberId: string) => {
    await updateAgent(memberId, { superviseurId: null });
    reloadAgents();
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
        ← Retour aux agents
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
          <div style={{ fontSize: 12, color: 'rgba(250,243,235,0.7)', fontWeight: 600, marginBottom: 4 }}>{agent.fonction}</div>
          <div style={{ fontFamily: "'Poppins',sans-serif", fontSize: 26, fontWeight: 800, color: '#FAF3EB' }}>{fullName}</div>
          <div style={{ fontSize: 13, color: 'rgba(250,243,235,0.75)', marginTop: 4 }}>
            {agent.tel} · {agent.region}
            {superviseur && ` · Supervisé par ${superviseur.prenom} ${superviseur.nom}`}
          </div>
        </div>
        <div
          style={{
            fontFamily: "'Poppins',sans-serif",
            fontSize: 12.5,
            fontWeight: 700,
            padding: '8px 16px',
            borderRadius: 999,
            color: dispoColor,
            background: dispoBg,
          }}
        >
          {agent.dispo}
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

      {isSuperviseur ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={cardStyle}>
            <div style={cardTitleStyle}>Équipe supervisée</div>

            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              <select value={newTeamMemberId} onChange={(e) => setNewTeamMemberId(e.target.value)} style={{ ...selectStyle, flex: 1 }}>
                <option value="">Ajouter un agent de la région…</option>
                {unattachedInRegion.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.prenom} {a.nom}
                  </option>
                ))}
              </select>
              <button type="button" onClick={addToTeam} style={smallBtn('#164A23')}>
                Ajouter
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {team.length === 0 && <div style={{ fontSize: 13, color: '#6B6459' }}>Aucun agent rattaché.</div>}
              {team.map((member) => {
                const memberFullName = `${member.prenom} ${member.nom}`;
                const memberMateriels = materiels.filter((m) => m.agent === memberFullName);
                return (
                  <div key={member.id} style={{ ...rowStyle, flexDirection: 'column', alignItems: 'stretch', gap: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: '#1F2E35' }}>{memberFullName}</div>
                        <div style={{ fontSize: 11.5, color: '#6B6459' }}>
                          {member.fonction} · {memberMateriels.length} matériel(s)
                        </div>
                      </div>
                      <button type="button" onClick={() => removeFromTeam(member.id)} style={smallBtn('#A6341D')}>
                        Retirer
                      </button>
                    </div>
                    {memberMateriels.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        {memberMateriels.map((m) => (
                          <span
                            key={m.id}
                            style={{
                              fontSize: 11,
                              padding: '3px 8px',
                              borderRadius: 999,
                              background: '#FFFFFF',
                              border: '1px solid #E7DED0',
                              color: '#6B6459',
                            }}
                          >
                            {m.type} · {m.serie}
                          </span>
                        ))}
                      </div>
                    )}
                    <div style={{ display: 'flex', gap: 8 }}>
                      <select
                        value={assignPicks[member.id] ?? ''}
                        onChange={(e) => setAssignPicks((p) => ({ ...p, [member.id]: e.target.value }))}
                        style={{ ...selectStyle, flex: 1 }}
                      >
                        <option value="">Matériel disponible…</option>
                        {unassignedMateriels.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.type} · {m.serie}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={async () => {
                          const matId = assignPicks[member.id];
                          if (!matId) return;
                          await updateMateriel(matId, { agent: memberFullName });
                          setAssignPicks((p) => ({ ...p, [member.id]: '' }));
                          reloadMateriels();
                        }}
                        style={smallBtn('#164A23')}
                      >
                        Distribuer
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
          <div style={cardStyle}>
            <div style={cardTitleStyle}>Matériel affecté</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {agentMateriels.length === 0 && <div style={{ fontSize: 13, color: '#6B6459' }}>Aucun matériel affecté.</div>}
              {agentMateriels.map((mat) => (
                <div key={mat.id} style={rowStyle}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#1F2E35' }}>{mat.type}</div>
                  <div style={{ fontSize: 12, color: '#6B6459' }}>{mat.serie}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={cardStyle}>
            <div style={cardTitleStyle}>Missions assignées</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {agentMissions.length === 0 && <div style={{ fontSize: 13, color: '#6B6459' }}>Aucune mission assignée.</div>}
              {agentMissions.map((m) => (
                <div key={m.id} style={rowStyle}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#1F2E35' }}>{m.nom}</div>
                    <div style={{ fontSize: 11.5, color: '#6B6459' }}>{m.statut}</div>
                  </div>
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
                    {m.frais.toLocaleString('fr-FR')} FCFA
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div style={cardStyle}>
            <div style={cardTitleStyle}>Affectations campagnes</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {agentAffectations.length === 0 && <div style={{ fontSize: 13, color: '#6B6459' }}>Aucune affectation.</div>}
              {agentAffectations.map((a) => (
                <div key={a.id} style={rowStyle}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#1F2E35' }}>{a.campagne}</div>
                  <div style={{ fontSize: 12, color: '#6B6459' }}>{a.region}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
