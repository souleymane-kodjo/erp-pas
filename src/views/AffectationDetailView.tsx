import type { ApiAffectation } from '../api/affectations';
import { getMateriels, updateMateriel } from '../api/materiels';
import { useCollection } from '../hooks/useCollection';
import { LoadingState } from '../components/LoadingState';
import { GREEN, GREEN_BG, GOLD, GOLD_BG } from '../theme';

interface AffectationDetailViewProps {
  affectation: ApiAffectation;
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

const NON_AFFECTE = 'Non affecté';

export function AffectationDetailView({ affectation, onBack }: AffectationDetailViewProps) {
  const { data: materiels, loading, reload } = useCollection(getMateriels);

  if (loading) return <LoadingState label="Chargement de l'affectation…" />;

  const assigned = materiels.filter((m) => m.agent === affectation.agent);
  const available = materiels.filter((m) => m.agent === NON_AFFECTE);

  const assignMateriel = async (matId: string) => {
    await updateMateriel(matId, { agent: affectation.agent });
    reload();
  };

  const releaseMateriel = async (matId: string) => {
    await updateMateriel(matId, { agent: NON_AFFECTE });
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
        ← Retour aux affectations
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
          <div style={{ fontSize: 12, color: 'rgba(250,243,235,0.7)', fontWeight: 600, marginBottom: 4 }}>{affectation.region}</div>
          <div style={{ fontFamily: "'Poppins',sans-serif", fontSize: 24, fontWeight: 800, color: '#FAF3EB' }}>{affectation.agent}</div>
        </div>
        <div
          style={{
            fontFamily: "'Poppins',sans-serif",
            fontSize: 12.5,
            fontWeight: 700,
            padding: '8px 16px',
            borderRadius: 999,
            color: GOLD,
            background: GOLD_BG,
          }}
        >
          {affectation.campagne}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
        <div style={cardStyle}>
          <div style={cardTitleStyle}>Matériel affecté à {affectation.agent}</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {assigned.length === 0 && <div style={{ fontSize: 13, color: '#6B6459' }}>Aucun matériel affecté.</div>}
            {assigned.map((m) => (
              <div key={m.id} style={rowStyle}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#1F2E35' }}>{m.type}</div>
                  <div style={{ fontSize: 11.5, color: '#6B6459' }}>{m.serie} · {m.marque}</div>
                </div>
                <button type="button" onClick={() => releaseMateriel(m.id)} style={smallBtn('#A6341D')}>
                  Retirer
                </button>
              </div>
            ))}
          </div>
        </div>

        <div style={cardStyle}>
          <div style={cardTitleStyle}>Matériel disponible en stock</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {available.length === 0 && <div style={{ fontSize: 13, color: '#6B6459' }}>Stock vide — aucun matériel disponible.</div>}
            {available.map((m) => (
              <div key={m.id} style={rowStyle}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#1F2E35' }}>{m.type}</div>
                  <div style={{ fontSize: 11.5, color: '#6B6459' }}>{m.serie} · {m.marque}</div>
                </div>
                <button type="button" onClick={() => assignMateriel(m.id)} style={smallBtn('#164A23')}>
                  Affecter
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ marginTop: 18 }}>
        <span
          style={{
            fontFamily: "'Poppins',sans-serif",
            fontSize: 11.5,
            fontWeight: 700,
            padding: '4px 12px',
            borderRadius: 999,
            color: GREEN,
            background: GREEN_BG,
          }}
        >
          Stock synchronisé automatiquement
        </span>
      </div>
    </div>
  );
}
