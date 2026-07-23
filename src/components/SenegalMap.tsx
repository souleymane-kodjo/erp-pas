import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import type { ApiRegion } from '../api/regions';
import { GREEN, GOLD } from '../theme';

interface SenegalMapProps {
  regions: ApiRegion[];
  onSelectRegion: (region: ApiRegion) => void;
}

// Coordonnées approximatives des chefs-lieux de région (chaque région est représentée
// par un point sur sa capitale régionale, pas par ses frontières administratives exactes).
const REGION_COORDS: Record<string, [number, number]> = {
  Dakar: [14.6928, -17.4467],
  Thiès: [14.791, -16.9359],
  Diourbel: [14.6529, -16.2317],
  Fatick: [14.339, -16.411],
  Kaolack: [14.1652, -16.0726],
  Kaffrine: [14.1059, -15.5508],
  Louga: [15.6173, -16.224],
  Matam: [15.6559, -13.2548],
  'Saint-Louis': [16.0179, -16.4896],
  Tambacounda: [13.7671, -13.6681],
  Kédougou: [12.5556, -12.1743],
  Kolda: [12.8833, -14.95],
  Sédhiou: [12.7044, -15.5569],
  Ziguinchor: [12.5833, -16.2719],
};

const SENEGAL_CENTER: [number, number] = [14.4974, -14.4524];

function radius(value: number, max: number): number {
  if (max <= 0) return 10;
  return 10 + (value / max) * 22;
}

export function SenegalMap({ regions, onSelectRegion }: SenegalMapProps) {
  const maxAgents = Math.max(1, ...regions.map((r) => r.agents));

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 14, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: '#6B6459', fontWeight: 600 }}>
          <span style={{ width: 14, height: 14, borderRadius: '50%', background: GREEN, display: 'inline-block' }} />
          Taille du cercle = agents déployés
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: '#6B6459', fontWeight: 600 }}>
          <span style={{ width: 14, height: 14, borderRadius: '50%', background: GOLD, display: 'inline-block' }} />
          Anneau = campagnes actives
        </div>
      </div>

      <div style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid #E7DED0' }}>
        <MapContainer center={SENEGAL_CENTER} zoom={7} scrollWheelZoom style={{ height: 560, width: '100%' }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {regions.map((r) => {
            const coords = REGION_COORDS[r.name];
            if (!coords) return null;
            return (
              <CircleMarker
                key={r.id}
                center={coords}
                radius={radius(r.agents, maxAgents)}
                pathOptions={{ color: GOLD, weight: r.campagnes > 0 ? 3 : 1, fillColor: GREEN, fillOpacity: 0.75 }}
                eventHandlers={{ click: () => onSelectRegion(r) }}
              >
                <Popup>
                  <div style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, marginBottom: 4 }}>{r.name}</div>
                  <div style={{ fontSize: 12.5 }}>{r.agents} agents déployés</div>
                  <div style={{ fontSize: 12.5 }}>{r.campagnes} campagnes actives</div>
                </Popup>
              </CircleMarker>
            );
          })}
        </MapContainer>
      </div>
    </div>
  );
}
