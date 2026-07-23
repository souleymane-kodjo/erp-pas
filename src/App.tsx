import { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { DashboardView } from './views/DashboardView';
import { RegionsView } from './views/RegionsView';
import { RegionDetailView } from './views/RegionDetailView';
import { RegionsMapView } from './views/RegionsMapView';
import { CampagnesView } from './views/CampagnesView';
import { CampagneDetailView } from './views/CampagneDetailView';
import { IntrantsView } from './views/IntrantsView';
import { AgentsView } from './views/AgentsView';
import { AgentDetailView } from './views/AgentDetailView';
import { MaterielView } from './views/MaterielView';
import { MaterielDetailView } from './views/MaterielDetailView';
import { MissionsView } from './views/MissionsView';
import { MissionDetailView } from './views/MissionDetailView';
import { AffectationsView } from './views/AffectationsView';
import { AffectationDetailView } from './views/AffectationDetailView';
import { LoggedOutView } from './views/LoggedOutView';
import { useTableFilters } from './hooks/useTableFilters';
import type { AppNotification } from './components/NotificationBell';
import type { ViewId } from './types';
import type { ApiAgent } from './api/agents';
import type { ApiMission } from './api/missions';
import type { ApiRegion } from './api/regions';
import type { ApiAffectation } from './api/affectations';
import type { ApiMateriel } from './api/materiels';
import type { Campagne } from './data/mock';

const INITIAL_NOTIFICATIONS: AppNotification[] = [
  { id: 1, title: 'Mission planifiée', detail: 'Distribution semences Thiès démarre demain', time: 'Il y a 2 h', read: false },
  { id: 2, title: 'Matériel à réviser', detail: '3 smartphones signalés "À réviser"', time: 'Il y a 5 h', read: false },
  { id: 3, title: 'Campagne clôturée', detail: 'Campagne Horticole 2026 — Ziguinchor', time: 'Hier', read: false },
];

const TABLE_VIEWS: ViewId[] = ['regions', 'campagnes', 'agents', 'materiel', 'missions', 'intrants', 'affectations'];

const TITLES: Record<ViewId, string> = {
  dashboard: 'Tableau de bord',
  regions: 'Régions',
  regionDetail: '',
  regionsMap: 'Vue globale — Régions',
  campagnes: 'Campagnes',
  campagneDetail: '',
  intrants: 'Intrants',
  agents: 'Agents',
  agentDetail: '',
  affectations: 'Affectations',
  affectationDetail: '',
  materiel: 'Parc matériel',
  materielDetail: '',
  missions: 'Missions',
  missionDetail: '',
};

function App() {
  const [view, setView] = useState<ViewId>('dashboard');
  const [selectedRegion, setSelectedRegion] = useState<ApiRegion | null>(null);
  const [selectedAgent, setSelectedAgent] = useState<ApiAgent | null>(null);
  const [selectedMission, setSelectedMission] = useState<ApiMission | null>(null);
  const [selectedCampagne, setSelectedCampagne] = useState<Campagne | null>(null);
  const [selectedAffectation, setSelectedAffectation] = useState<ApiAffectation | null>(null);
  const [selectedMateriel, setSelectedMateriel] = useState<ApiMateriel | null>(null);
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [loggedIn, setLoggedIn] = useState(true);
  const filters = useTableFilters();

  const navigate = (nextView: ViewId) => {
    setView(nextView);
    filters.reset();
  };

  const openRegionDetail = (region: ApiRegion) => {
    setSelectedRegion(region);
    navigate('regionDetail');
  };

  const openCampagneDetail = (campagne: Campagne) => {
    setSelectedCampagne(campagne);
    navigate('campagneDetail');
  };

  const openAgentDetail = (agent: ApiAgent) => {
    setSelectedAgent(agent);
    navigate('agentDetail');
  };

  const openMissionDetail = (mission: ApiMission) => {
    setSelectedMission(mission);
    navigate('missionDetail');
  };

  const openAffectationDetail = (affectation: ApiAffectation) => {
    setSelectedAffectation(affectation);
    navigate('affectationDetail');
  };

  const openMaterielDetail = (materiel: ApiMateriel) => {
    setSelectedMateriel(materiel);
    navigate('materielDetail');
  };

  const viewTitle =
    view === 'regionDetail'
      ? `Région — ${selectedRegion?.name ?? ''}`
      : view === 'agentDetail'
        ? `Agent — ${selectedAgent ? `${selectedAgent.prenom} ${selectedAgent.nom}` : ''}`
        : view === 'missionDetail'
          ? `Mission — ${selectedMission?.nom ?? ''}`
          : view === 'campagneDetail'
            ? `Campagne — ${selectedCampagne ? `${selectedCampagne.type} ${selectedCampagne.annee}` : ''}`
            : view === 'affectationDetail'
              ? `Affectation — ${selectedAffectation?.agent ?? ''}`
              : view === 'materielDetail'
                ? `Matériel — ${selectedMateriel ? `${selectedMateriel.type} (${selectedMateriel.serie})` : ''}`
                : TITLES[view];
  const hasSearch = TABLE_VIEWS.includes(view);

  if (!loggedIn) {
    return <LoggedOutView onLogin={() => setLoggedIn(true)} />;
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', width: '100%', background: '#FAF3EB', color: '#1F2E35' }}>
      <Sidebar view={view} onNavigate={navigate} />

      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <Topbar
          title={viewTitle}
          hasSearch={hasSearch}
          search={filters.search}
          onSearch={filters.onSearch}
          notifications={notifications}
          onMarkAllRead={() => setNotifications((ns) => ns.map((n) => ({ ...n, read: true })))}
          onLogout={() => setLoggedIn(false)}
        />

        <div style={{ flex: 1, padding: '26px 28px 40px' }}>
          {view === 'dashboard' && <DashboardView onGoMissions={() => navigate('missions')} />}

          {view === 'regions' && (
            <RegionsView filters={filters} onOpenDetail={openRegionDetail} onOpenMap={() => navigate('regionsMap')} />
          )}

          {view === 'regionDetail' && selectedRegion && (
            <RegionDetailView regionId={selectedRegion.id} onBack={() => navigate('regions')} />
          )}

          {view === 'regionsMap' && (
            <RegionsMapView onBack={() => navigate('regions')} onOpenDetail={openRegionDetail} />
          )}

          {view === 'campagnes' && <CampagnesView filters={filters} onOpenDetail={openCampagneDetail} />}

          {view === 'campagneDetail' && selectedCampagne && (
            <CampagneDetailView campagne={selectedCampagne} onBack={() => navigate('campagnes')} />
          )}

          {view === 'intrants' && <IntrantsView filters={filters} />}
          {view === 'agents' && <AgentsView filters={filters} onOpenDetail={openAgentDetail} />}

          {view === 'agentDetail' && selectedAgent && (
            <AgentDetailView agent={selectedAgent} onBack={() => navigate('agents')} />
          )}

          {view === 'materiel' && <MaterielView filters={filters} onOpenDetail={openMaterielDetail} />}

          {view === 'materielDetail' && selectedMateriel && (
            <MaterielDetailView materiel={selectedMateriel} onBack={() => navigate('materiel')} />
          )}
          {view === 'missions' && <MissionsView filters={filters} onOpenDetail={openMissionDetail} />}

          {view === 'missionDetail' && selectedMission && (
            <MissionDetailView mission={selectedMission} onBack={() => navigate('missions')} />
          )}

          {view === 'affectations' && <AffectationsView filters={filters} onOpenDetail={openAffectationDetail} />}

          {view === 'affectationDetail' && selectedAffectation && (
            <AffectationDetailView affectation={selectedAffectation} onBack={() => navigate('affectations')} />
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
