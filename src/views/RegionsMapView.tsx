import { getRegions, type ApiRegion } from '../api/regions';
import { useCollection } from '../hooks/useCollection';
import { LoadingState, ErrorState } from '../components/LoadingState';
import { SenegalMap } from '../components/SenegalMap';

interface RegionsMapViewProps {
  onBack: () => void;
  onOpenDetail: (region: ApiRegion) => void;
}

export function RegionsMapView({ onBack, onOpenDetail }: RegionsMapViewProps) {
  const { data: regions, loading, error } = useCollection(getRegions);

  if (loading) return <LoadingState label="Chargement de la carte…" />;
  if (error) return <ErrorState message={error} />;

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
          background: '#FFFFFF',
          border: '1px solid #E7DED0',
          borderRadius: 12,
          padding: 24,
          boxShadow: '0 2px 8px rgba(31,46,53,0.06)',
        }}
      >
        <div style={{ fontFamily: "'Poppins',sans-serif", fontSize: 16, fontWeight: 700, color: '#1F2E35', marginBottom: 4 }}>
          Répartition nationale
        </div>
        <div style={{ fontSize: 12.5, color: '#6B6459', marginBottom: 20 }}>
          Agents déployés et campagnes actives par région. Cliquez sur une région pour voir son détail.
        </div>
        <SenegalMap regions={regions} onSelectRegion={onOpenDetail} />
      </div>
    </div>
  );
}
