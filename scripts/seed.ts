// Regenerates db.json (the json-server "database") from the original mock data
// in src/data/*. Run with `npm run seed` whenever you want to reset persisted
// data back to its initial state.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { REGIONS, FULL_DIGITAL_REGIONS } from '../src/data/regions';
import { CAMPAGNES, AGENTS, MISSIONS, MATERIELS, AFFECTATIONS, INTRANT_LIVRAISON_STATUTS } from '../src/data/mock';
import { INTRANTS_DATA } from '../src/data/intrants';

const regions = REGIONS.map((r) => ({
  id: r.name,
  ...r,
  disabled: false,
  digitalisation: FULL_DIGITAL_REGIONS.includes(r.name) ? 'FULL' : 'HYBRIDE',
}));

const campagnes = CAMPAGNES.map((c) => ({ id: c.id, ...c }));
const agents = AGENTS.map((a, i) => ({ id: String(i + 1), ...a }));
const missions = MISSIONS.map((m, i) => ({ id: String(i + 1), ...m }));
const materiels = MATERIELS.map((m, i) => ({ id: String(i + 1), ...m }));
const affectations = AFFECTATIONS.map((a, i) => ({ id: String(i + 1), ...a }));
const intrants = INTRANTS_DATA.map((it, i) => ({ id: String(i + 1), ...it }));

// Quelques liens campagne↔intrant de démonstration (les 6 premières campagnes reçoivent 2 intrants chacune).
const campagneIntrants = campagnes.slice(0, 6).flatMap((c, i) => [
  { id: String(i * 2 + 1), campagneId: c.id, intrantId: intrants[i % intrants.length].id, quantite: 100 + i * 10, statut: INTRANT_LIVRAISON_STATUTS[i % 3] },
  { id: String(i * 2 + 2), campagneId: c.id, intrantId: intrants[(i + 40) % intrants.length].id, quantite: 50 + i * 5, statut: INTRANT_LIVRAISON_STATUTS[(i + 1) % 3] },
]);

const db = { regions, campagnes, agents, missions, materiels, affectations, intrants, campagneIntrants };

const outPath = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'db.json');
writeFileSync(outPath, JSON.stringify(db, null, 2) + '\n', 'utf-8');

console.log(`db.json généré avec ${regions.length} régions, ${campagnes.length} campagnes, ${agents.length} agents, ${missions.length} missions, ${materiels.length} matériels, ${affectations.length} affectations, ${intrants.length} intrants, ${campagneIntrants.length} liens campagne-intrant.`);
