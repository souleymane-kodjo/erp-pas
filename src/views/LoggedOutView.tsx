interface LoggedOutViewProps {
  onLogin: () => void;
}

export function LoggedOutView({ onLogin }: LoggedOutViewProps) {
  return (
    <div
      style={{
        display: 'flex',
        minHeight: '100vh',
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#FAF3EB',
      }}
    >
      <div
        style={{
          background: '#FFFFFF',
          border: '1px solid #E7DED0',
          borderRadius: 14,
          padding: '40px 44px',
          textAlign: 'center',
          boxShadow: '0 10px 30px rgba(31,46,53,0.1)',
        }}
      >
        <div
          style={{
            width: 52,
            height: 52,
            borderRadius: '50%',
            background: '#A6741D',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 22,
            margin: '0 auto 18px',
          }}
        >
          🌾
        </div>
        <div style={{ fontFamily: "'Poppins',sans-serif", fontSize: 20, fontWeight: 800, color: '#1F2E35', marginBottom: 8 }}>
          Vous êtes déconnecté
        </div>
        <div style={{ fontSize: 13.5, color: '#6B6459', marginBottom: 24 }}>
          Votre session ERP-PAS a été fermée.
        </div>
        <button
          type="button"
          onClick={onLogin}
          style={{
            background: '#164A23',
            color: '#FAF3EB',
            border: 'none',
            padding: '11px 24px',
            borderRadius: 8,
            fontFamily: "'Poppins',sans-serif",
            fontSize: 14,
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Se reconnecter
        </button>
      </div>
    </div>
  );
}
