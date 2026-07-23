import { getMateriels, updateMateriel, type ApiMateriel } from '../api/materiels';
import { useCollection } from '../hooks/useCollection';
import { LoadingState } from '../components/LoadingState';
import { statusColor, GREEN, GREEN_BG } from '../theme';

interface MaterielDetailViewProps {
  materiel: ApiMateriel;
  onBack: () => void;
}

const NON_AFFECTE = 'Non affecté';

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

export function MaterielDetailView({ materiel, onBack }: MaterielDetailViewProps) {
  const { data: materiels, loading, reload } = useCollection(getMateriels);

  if (loading) return <LoadingState label="Chargement du matériel…" />;

  const current = materiels.find((m) => m.id === materiel.id) ?? materiel;
  const sameType = materiels.filter((m) => m.type === current.type);
  const used = sameType.filter((m) => m.agent !== NON_AFFECTE).length;
  const total = sameType.length;
  const [etatColor, etatBg] = statusColor(current.etat);

  const kpis = [
    { label: 'Stock du type', value: `${used}/${total}` },
    { label: 'Disponibles', value: total - used },
    { label: 'Unités "Bon état"', value: sameType.filter((m) => m.etat === 'Bon état').length },
  ];

  const release = async () => {
    await updateMateriel(current.id, { agent: NON_AFFECTE });
    reload();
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
        ← Retour au parc matériel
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
          <div style={{ fontSize: 12, color: 'rgba(250,243,235,0.7)', fontWeight: 600, marginBottom: 4 }}>{current.marque}</div>
          <div style={{ fontFamily: "'Poppins',sans-serif", fontSize: 26, fontWeight: 800, color: '#FAF3EB' }}>{current.type}</div>
          <div style={{ fontSize: 13, color: 'rgba(250,243,235,0.75)', marginTop: 4 }}>N° série : {current.serie}</div>
        </div>
        <div
          style={{
            fontFamily: "'Poppins',sans-serif",
            fontSize: 12.5,
            fontWeight: 700,
            padding: '8px 16px',
            borderRadius: 999,
            color: etatColor,
            background: etatBg,
          }}
        >
          {current.etat}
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
          <div style={cardTitleStyle}>Affectation</div>
          {current.agent === NON_AFFECTE ? (
            <div style={{ fontSize: 13, color: '#6B6459' }}>Ce matériel n'est affecté à personne.</div>
          ) : (
            <div style={rowStyle}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#1F2E35' }}>{current.agent}</div>
              <button
                type="button"
                onClick={release}
                style={{
                  padding: '6px 10px',
                  border: '1px solid #A6341D',
                  background: 'transparent',
                  color: '#A6341D',
                  borderRadius: 6,
                  fontSize: 11.5,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Retirer
              </button>
            </div>
          )}
          <div style={{ marginTop: 14 }}>
            <span
              style={{
                fontFamily: "'Poppins',sans-serif",
                fontSize: 11,
                fontWeight: 700,
                padding: '3px 10px',
                borderRadius: 999,
                color: GREEN,
                background: GREEN_BG,
              }}
            >
              Stock synchronisé automatiquement
            </span>
          </div>
        </div>

        <div style={cardStyle}>
          <div style={cardTitleStyle}>Autres unités "{current.type}"</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 260, overflowY: 'auto' }}>
            {sameType
              .filter((m) => m.id !== current.id)
              .map((m) => {
                const [c, bg] = statusColor(m.etat);
                return (
                  <div key={m.id} style={rowStyle}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#1F2E35' }}>{m.serie}</div>
                      <div style={{ fontSize: 11.5, color: '#6B6459' }}>{m.agent}</div>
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
                      {m.etat}
                    </span>
                  </div>
                );
              })}
            {sameType.length <= 1 && <div style={{ fontSize: 13, color: '#6B6459' }}>Aucune autre unité de ce type.</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
