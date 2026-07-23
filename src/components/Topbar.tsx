import { NotificationBell, type AppNotification } from './NotificationBell';
import { ProfileMenu } from './ProfileMenu';

interface TopbarProps {
  title: string;
  hasSearch: boolean;
  search: string;
  onSearch: (e: React.ChangeEvent<HTMLInputElement>) => void;
  notifications: AppNotification[];
  onMarkAllRead: () => void;
  onLogout: () => void;
}

export function Topbar({ title, hasSearch, search, onSearch, notifications, onMarkAllRead, onLogout }: TopbarProps) {
  return (
    <div
      style={{
        height: 68,
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 28px',
        background: '#FFFFFF',
        borderBottom: '1px solid #E7DED0',
        position: 'sticky',
        top: 0,
        zIndex: 5,
      }}
    >
      <div style={{ fontFamily: "'Poppins',sans-serif", fontSize: 17, fontWeight: 700, color: '#1F2E35' }}>{title}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        {hasSearch && (
          <input
            type="text"
            placeholder="Rechercher..."
            value={search}
            onChange={onSearch}
            style={{
              width: 220,
              padding: '9px 14px',
              border: '1.5px solid #E7DED0',
              borderRadius: 8,
              fontSize: 13,
              background: '#FAF3EB',
              outline: 'none',
              color: '#1F2E35',
            }}
          />
        )}
        <div style={{ width: 1, height: 24, background: '#E7DED0' }} />
        <div style={{ fontSize: 13, color: '#6B6459' }}>
          {new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
        </div>
        <div style={{ width: 1, height: 24, background: '#E7DED0' }} />
        <NotificationBell notifications={notifications} onMarkAllRead={onMarkAllRead} />
        <div style={{ width: 1, height: 24, background: '#E7DED0' }} />
        <ProfileMenu name="Mariame" role="Cheffe de projet" initials="MC" onLogout={onLogout} />
      </div>
    </div>
  );
}
