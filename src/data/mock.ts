import { SN_REGIONS, type RegionName } from './regions';

export const CAMPAGNE_TYPES = ['Hivernale', 'Contre-saison', 'Horticole'] as const;
export type CampagneType = (typeof CAMPAGNE_TYPES)[number];

export interface Campagne {
  id: string;
  region: RegionName;
  type: CampagneType;
  annee: number;
  debut: string;
  fin: string;
  statut: string;
}

const CAMP_STATUTS = ['Préparation', 'En cours', 'Clôturée'];

export const CAMPAGNES: Campagne[] = (() => {
  const list: Campagne[] = [];
  SN_REGIONS.forEach((r, i) => {
    for (let t = 0; t < 2; t++) {
      list.push({
        id: String(list.length),
        region: r,
        type: CAMPAGNE_TYPES[(i + t) % 3],
        annee: 2026,
        debut: '01/06/2026',
        fin: '30/10/2026',
        statut: CAMP_STATUTS[(i + t) % 3],
      });
    }
  });
  return list;
})();

const PRENOMS = [
  'Amadou', 'Fatou', 'Moussa', 'Aïssatou', 'Ibrahima', 'Mariama', 'Ousmane', 'Awa',
  'Cheikh', 'Ndeye', 'Modou', 'Khady', 'Abdoulaye', 'Fama', 'Serigne', 'Coumba',
  'Mamadou', 'Adama', 'Babacar', 'Sokhna', 'Lamine', 'Bineta', 'Souleymane', 'Rokhaya',
];
const NOMS = [
  'Diop', 'Ndiaye', 'Fall', 'Sarr', 'Ba', 'Gueye', 'Sow', 'Diallo', 'Cissé', 'Faye',
  'Sy', 'Kane', 'Mbaye', 'Thiam', 'Sène',
];
const FONCTIONS = ['Agent de saisie', 'Superviseur', 'Coordinateur régional'] as const;
export type Fonction = (typeof FONCTIONS)[number];

export interface Agent {
  prenom: string;
  nom: string;
  tel: string;
  region: RegionName;
  fonction: Fonction;
  dispo: 'Disponible' | 'Indisponible';
  actif: boolean;
  /** id (1-based, matches db.json ids) du Superviseur/Coordinateur qui gère cet agent, ou null s'il n'est pas rattaché. */
  superviseurId: string | null;
}

export const AGENTS: Agent[] = (() => {
  const base: Omit<Agent, 'superviseurId'>[] = [];
  for (let i = 0; i < 24; i++) {
    base.push({
      prenom: PRENOMS[i % PRENOMS.length],
      nom: NOMS[i % NOMS.length],
      tel: `77 ${100 + i} ${10 + i} ${20 + i}`,
      region: SN_REGIONS[i % SN_REGIONS.length],
      fonction: FONCTIONS[i % 3],
      dispo: i % 5 === 0 ? 'Indisponible' : 'Disponible',
      actif: i % 9 !== 0,
    });
  }
  return base.map((a) => {
    if (a.fonction !== 'Agent de saisie') return { ...a, superviseurId: null };
    const supervisorIndex = base.findIndex((s) => s.fonction === 'Superviseur' && s.region === a.region);
    return { ...a, superviseurId: supervisorIndex >= 0 ? String(supervisorIndex + 1) : null };
  });
})();

export const MISSION_TYPES = [
  'Formation',
  'Distribution',
  'Suivi phytosanitaire',
  'Contrôle qualité',
  'Recensement',
  'Supervision',
  'Enquête',
  'Collecte de données',
] as const;
export type MissionType = (typeof MISSION_TYPES)[number];

const MISSION_NOMS = [
  'Distribution semences', 'Suivi phytosanitaire', 'Collecte données récolte',
  'Formation agents terrain', 'Contrôle qualité intrants', 'Recensement exploitations',
  'Supervision épandage', 'Enquête post-campagne',
];
const MISSION_STATUTS = ['Planifiée', 'En cours', 'Clôturée'];
const MISSION_FRAIS = [10000, 15000, 20000, 25000, 30000];

export interface Mission {
  nom: string;
  type: MissionType;
  campagne: string;
  region: RegionName;
  departement: string;
  debut: string;
  fin: string;
  /** ids (1-based, matches db.json ids) des agents assignés à la mission. */
  agentIds: string[];
  statut: string;
  /** Frais/rémunération (FCFA) versé à chaque agent assigné à la mission. */
  frais: number;
}

export const MISSIONS: Mission[] = (() => {
  const list: Mission[] = [];
  for (let i = 0; i < 16; i++) {
    const reg = SN_REGIONS[i % SN_REGIONS.length];
    const regionAgentIds = AGENTS.map((a, idx) => ({ region: a.region, id: String(idx + 1) }))
      .filter((x) => x.region === reg)
      .map((x) => x.id);
    const count = Math.min(regionAgentIds.length, 2 + (i % 6));
    list.push({
      nom: `${MISSION_NOMS[i % MISSION_NOMS.length]} ${reg}`,
      type: MISSION_TYPES[i % MISSION_TYPES.length],
      campagne: `${CAMPAGNE_TYPES[i % 3]} 2026`,
      region: reg,
      departement: `${reg} - Dépt ${(i % 3) + 1}`,
      debut: `0${1 + (i % 9)}/07/2026`,
      fin: `1${i % 9}/07/2026`,
      agentIds: regionAgentIds.slice(0, count),
      statut: MISSION_STATUTS[i % 3],
      frais: MISSION_FRAIS[i % MISSION_FRAIS.length],
    });
  }
  return list;
})();

const MAT_TYPES = ['Smartphone', 'Tablette', 'PC portable', 'Modem 4G', 'Batterie externe', 'Carte SIM', 'Badge'];
const MARQUES = ['Samsung', 'Tecno', 'Itel', 'HP', 'Huawei'];
const ETATS = ['Bon état', 'À réviser', 'Défectueux'];

export interface Materiel {
  type: string;
  serie: string;
  marque: string;
  etat: string;
  agent: string;
}

export const MATERIELS: Materiel[] = (() => {
  const list: Materiel[] = [];
  for (let i = 0; i < 22; i++) {
    list.push({
      type: MAT_TYPES[i % MAT_TYPES.length],
      serie: `SN${100000 + i * 37}`,
      marque: MARQUES[i % MARQUES.length],
      etat: ETATS[i % 5 === 0 ? 2 : i % 3],
      agent: i % 4 === 0 ? 'Non affecté' : `${PRENOMS[i % PRENOMS.length]} ${NOMS[i % NOMS.length]}`,
    });
  }
  return list;
})();

export interface Affectation {
  agent: string;
  campagne: string;
  region: RegionName;
}

export const INTRANT_LIVRAISON_STATUTS = ['Commandé', 'Livré', 'En rupture'] as const;
export type IntrantLivraisonStatut = (typeof INTRANT_LIVRAISON_STATUTS)[number];

/** Lien entre une campagne et un intrant qui lui est alloué, avec quantité et statut de livraison. */
export interface CampagneIntrant {
  campagneId: string;
  intrantId: string;
  quantite: number;
  statut: IntrantLivraisonStatut;
}

export const AFFECTATIONS: Affectation[] = AGENTS.slice(0, 14).map((a, i) => ({
  agent: `${a.prenom} ${a.nom}`,
  campagne: `${CAMPAGNE_TYPES[i % 3]} 2026`,
  region: a.region,
}));
