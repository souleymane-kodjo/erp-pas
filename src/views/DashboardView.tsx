import { KpiCard } from '../components/KpiCard';
import { DonutChart } from '../components/DonutChart';
import { getRegions } from '../api/regions';
import { getCampagnes } from '../api/campagnes';
import { getAgents } from '../api/agents';
import { getMissions } from '../api/missions';
import { getMateriels } from '../api/materiels';
import { useCollection } from '../hooks/useCollection';
import { LoadingState } from '../components/LoadingState';
import { GREEN, GOLD, statusColor } from '../theme';

interface DashboardViewProps {
  onGoMissions: () => void;
}

export function DashboardView({ onGoMissions }: DashboardViewProps) {
  const { data: regions, loading: regionsLoading } = useCollection(getRegions);
  const { data: campagnes, loading: campagnesLoading } = useCollection(getCampagnes);
  const { data: agents, loading: agentsLoading } = useCollection(getAgents);
  const { data: missions, loading: missionsLoading } = useCollection(getMissions);
  const { data: materiels, loading: materielsLoading } = useCollection(getMateriels);

  if (regionsLoading || campagnesLoading || agentsLoading || missionsLoading || materielsLoading) {
    return <LoadingState label="Chargement du tableau de bord…" />;
  }

  const kpis = [
    { label: 'Régions couvertes', value: `${regions.filter((r) => r.actif).length}/14`, sub: 'actives', color: GREEN },
    { label: 'Campagnes 2026', value: campagnes.filter((c) => c.statut === 'En cours').length, sub: 'en cours', color: GREEN },
    { label: 'Agents déployés', value: agents.filter((a) => a.actif).length, sub: `/${agents.length}`, color: GREEN },
    { label: 'Superviseurs', value: agents.filter((a) => a.fonction === 'Superviseur').length, sub: 'actifs', color: GOLD },
    { label: 'Missions en cours', value: missions.filter((m) => m.statut === 'En cours').length, sub: `/${missions.length}`, color: GOLD },
    { label: 'Matériels disponibles', value: materiels.filter((m) => m.etat === 'Bon état').length, sub: `/${materiels.length}`, color: GREEN },
    { label: 'Taux de couverture', value: '78%', sub: 'national', color: GOLD },
  ];

  const regionCoverage = regions.slice(0, 7).map((r) => ({
    name: r.name,
    pct: Math.min(96, 40 + ((r.agents * 3) % 56)),
    barColor: r.actif ? GREEN : '#B7B0A3',
  }));

  const dashMissions = missions.slice(0, 6).map((m) => {
    const [color, bg] = statusColor(m.statut);
    return { nom: m.nom, region: m.region, campagne: m.campagne, nbAgents: m.agentIds.length, statut: m.statut, color, bg };
  });

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 22 }}>
        {kpis.map((k) => (
          <KpiCard key={k.label} label={k.label} value={k.value} sub={k.sub} color={k.color} />
        ))}
      </div>

      <div
        style={{
          background: '#FFFFFF',
          border: '1px solid #E7DED0',
          borderRadius: 10,
          padding: 20,
          marginBottom: 16,
          boxShadow: '0 2px 8px rgba(31,46,53,0.06)',
        }}
      >
        <div style={{ fontFamily: "'Poppins',sans-serif", fontSize: 14, fontWeight: 700, marginBottom: 16 }}>
          Taux de couverture par région
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 14 }}>
          {regionCoverage.map((r) => (
            <DonutChart key={r.name} name={r.name} pct={r.pct} barColor={r.barColor} />
          ))}
        </div>
      </div>

      <div
        style={{
          background: '#FFFFFF',
          border: '1px solid #E7DED0',
          borderRadius: 10,
          padding: 20,
          boxShadow: '0 2px 8px rgba(31,46,53,0.06)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <div style={{ fontFamily: "'Poppins',sans-serif", fontSize: 14, fontWeight: 700 }}>Missions en cours</div>
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              onGoMissions();
            }}
            style={{ fontSize: 12.5, fontWeight: 600 }}
          >
            Voir tout →
          </a>
        </div>
        <div style={{ fontSize: 13 }}>
          <div
            style={{
              display: 'flex',
              gap: 8,
              textAlign: 'left',
              color: '#6B6459',
              fontFamily: "'Poppins',sans-serif",
              fontSize: 11.5,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: 0.4,
              padding: '6px 10px',
            }}
          >
            <div style={{ flex: 1.5 }}>Mission</div>
            <div style={{ flex: 1 }}>Région</div>
            <div style={{ flex: 1 }}>Campagne</div>
            <div style={{ flex: 0.6 }}>Agents</div>
            <div style={{ flex: 0.8 }}>Statut</div>
          </div>
          {dashMissions.map((dm, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                gap: 8,
                alignItems: 'center',
                borderTop: '1px solid #E7DED0',
                padding: '11px 10px',
              }}
            >
              <div style={{ flex: 1.5, fontWeight: 600 }}>{dm.nom}</div>
              <div style={{ flex: 1, color: '#6B6459' }}>{dm.region}</div>
              <div style={{ flex: 1, color: '#6B6459' }}>{dm.campagne}</div>
              <div style={{ flex: 0.6, color: '#6B6459' }}>{dm.nbAgents}</div>
              <div style={{ flex: 0.8 }}>
                <span
                  style={{
                    fontFamily: "'Poppins',sans-serif",
                    fontSize: 12,
                    fontWeight: 600,
                    padding: '4px 12px',
                    borderRadius: 999,
                    color: dm.color,
                    background: dm.bg,
                  }}
                >
                  {dm.statut}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
