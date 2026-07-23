import { useEffect, useState } from 'react';
import type { ViewId } from '../types';
import { getRegions } from '../api/regions';
import { getCampagnes } from '../api/campagnes';
import { getAgents } from '../api/agents';
import { getAffectations } from '../api/affectations';
import { getMateriels } from '../api/materiels';
import { getMissions } from '../api/missions';
import { getIntrants } from '../api/intrants';

interface NavItemDef {
  id: ViewId;
  label: string;
  count: number;
}

interface SidebarProps {
  view: ViewId;
  onNavigate: (view: ViewId) => void;
}

const EMPTY_COUNTS = {
  regions: 0,
  campagnes: 0,
  intrants: 0,
  agents: 0,
  affectations: 0,
  materiels: 0,
  missions: 0,
};

export function Sidebar({ view, onNavigate }: SidebarProps) {
  const [counts, setCounts] = useState(EMPTY_COUNTS);

  useEffect(() => {
    Promise.all([getRegions(), getCampagnes(), getIntrants(), getAgents(), getAffectations(), getMateriels(), getMissions()]).then(
      ([regions, campagnes, intrants, agents, affectations, materiels, missions]) => {
        setCounts({
          regions: regions.length,
          campagnes: campagnes.length,
          intrants: intrants.length,
          agents: agents.length,
          affectations: affectations.length,
          materiels: materiels.length,
          missions: missions.length,
        });
      }
    );
  }, []);

  const refNav: NavItemDef[] = [
    { id: 'regions', label: 'Régions', count: counts.regions },
    { id: 'campagnes', label: 'Campagnes', count: counts.campagnes },
    { id: 'intrants', label: 'Intrants', count: counts.intrants },
  ];
  const resNav: NavItemDef[] = [
    { id: 'agents', label: 'Agents', count: counts.agents },
    { id: 'affectations', label: 'Affectations', count: counts.affectations },
    { id: 'materiel', label: 'Matériel', count: counts.materiels },
  ];
  const opsNav: NavItemDef[] = [{ id: 'missions', label: 'Missions', count: counts.missions }];

  const renderNavItem = (item: NavItemDef) => {
    const active = view === item.id;
    return (
      <div
        key={item.id}
        data-testid={`nav-${item.id}`}
        onClick={() => onNavigate(item.id)}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          padding: '8px 12px',
          borderRadius: 8,
          cursor: 'pointer',
          fontSize: 13,
          marginBottom: 2,
          background: active ? 'rgba(250,243,235,0.14)' : 'transparent',
          color: active ? '#FAF3EB' : 'rgba(250,243,235,0.75)',
        }}
      >
        <span>{item.label}</span>
        <span style={{ fontSize: 11, opacity: 0.6 }}>{item.count}</span>
      </div>
    );
  };

  const groupLabelStyle: React.CSSProperties = {
    fontFamily: "'Poppins',sans-serif",
    fontSize: 10.5,
    fontWeight: 700,
    letterSpacing: 0.8,
    color: 'rgba(250,243,235,0.5)',
    padding: '14px 12px 6px',
  };

  const dashboardActive = view === 'dashboard';

  return (
    <div
      style={{
        width: 264,
        flexShrink: 0,
        background: '#164A23',
        color: '#FAF3EB',
        display: 'flex',
        flexDirection: 'column',
        position: 'sticky',
        top: 0,
        height: '100vh',
        overflowY: 'auto',
      }}
    >
      <div
        style={{
          padding: '22px 20px 18px',
          borderBottom: '1px solid rgba(250,243,235,0.14)',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            background: '#A6741D',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 16,
            flexShrink: 0,
          }}
        >
          🌾
        </div>
        <div>
          <div style={{ fontFamily: "'Poppins',sans-serif", fontSize: 19, fontWeight: 800, letterSpacing: 0.3 }}>
            <span style={{ color: '#E9D3A8' }}>ERP</span>-<span style={{ color: '#FAF3EB' }}>PAS</span>
          </div>
          <div style={{ fontSize: 11.5, color: 'rgba(250,243,235,0.65)', marginTop: 1 }}>
            Opérations Terrain — Campagnes Agricoles
          </div>
        </div>
      </div>

      <div style={{ padding: '14px 10px 10px', flex: 1 }}>
        <div
          data-testid="nav-dashboard"
          onClick={() => onNavigate('dashboard')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '9px 12px',
            borderRadius: 8,
            cursor: 'pointer',
            fontFamily: "'Poppins',sans-serif",
            fontSize: 13.5,
            fontWeight: 600,
            marginBottom: 6,
            background: dashboardActive ? 'rgba(250,243,235,0.14)' : 'transparent',
            color: dashboardActive ? '#FAF3EB' : 'rgba(250,243,235,0.75)',
          }}
        >
          <span style={{ width: 7, height: 7, borderRadius: 2, background: 'currentColor', flexShrink: 0 }} />
          Tableau de bord
        </div>

        <div style={groupLabelStyle}>RÉFÉRENTIELS</div>
        {refNav.map(renderNavItem)}

        <div style={groupLabelStyle}>RESSOURCES</div>
        {resNav.map(renderNavItem)}

        <div style={groupLabelStyle}>OPÉRATIONS</div>
        {opsNav.map(renderNavItem)}
      </div>

      <div
        style={{
          padding: '14px 20px',
          borderTop: '1px solid rgba(250,243,235,0.14)',
          fontSize: 11,
          color: 'rgba(250,243,235,0.6)',
        }}
      >
        Campagne 2026 · Hivernale en cours
      </div>
    </div>
  );
}
