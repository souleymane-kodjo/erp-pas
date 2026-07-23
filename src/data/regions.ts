export const SN_REGIONS = [
  'Dakar',
  'Thiès',
  'Diourbel',
  'Fatick',
  'Kaolack',
  'Kaffrine',
  'Louga',
  'Matam',
  'Saint-Louis',
  'Tambacounda',
  'Kédougou',
  'Kolda',
  'Sédhiou',
  'Ziguinchor',
] as const;

export type RegionName = (typeof SN_REGIONS)[number];

export interface Departement {
  nom: string;
  nbCommunes: number;
  nbCommissions: number;
}

export interface RegionMeta {
  code: string;
  nbDepartements: number;
  nbCommunes: number;
  nbCommissions: number;
  departements: Departement[];
}

export const REGION_META: Record<RegionName, RegionMeta> = {
  Dakar: {
    code: 'RG-01',
    nbDepartements: 1,
    nbCommunes: 8,
    nbCommissions: 8,
    departements: [{ nom: 'Rufisque', nbCommunes: 8, nbCommissions: 8 }],
  },
  Diourbel: {
    code: 'RG-02',
    nbDepartements: 3,
    nbCommunes: 43,
    nbCommissions: 43,
    departements: [
      { nom: 'Bambey', nbCommunes: 12, nbCommissions: 12 },
      { nom: 'Diourbel', nbCommunes: 12, nbCommissions: 12 },
      { nom: 'Mbacké', nbCommunes: 19, nbCommissions: 19 },
    ],
  },
  Fatick: {
    code: 'RG-03',
    nbDepartements: 3,
    nbCommunes: 44,
    nbCommissions: 44,
    departements: [
      { nom: 'Fatick', nbCommunes: 19, nbCommissions: 19 },
      { nom: 'Foundiougne', nbCommunes: 19, nbCommissions: 19 },
      { nom: 'Gossas', nbCommunes: 6, nbCommissions: 6 },
    ],
  },
  Kaffrine: {
    code: 'RG-04',
    nbDepartements: 4,
    nbCommunes: 33,
    nbCommissions: 33,
    departements: [
      { nom: 'Birkelane', nbCommunes: 8, nbCommissions: 8 },
      { nom: 'Kaffrine', nbCommunes: 9, nbCommissions: 9 },
      { nom: 'Koungheul', nbCommunes: 9, nbCommissions: 9 },
      { nom: 'Malem Hodar', nbCommunes: 7, nbCommissions: 7 },
    ],
  },
  Kaolack: {
    code: 'RG-05',
    nbDepartements: 3,
    nbCommunes: 46,
    nbCommissions: 46,
    departements: [
      { nom: 'Guinguinéo', nbCommunes: 12, nbCommissions: 12 },
      { nom: 'Kaolack', nbCommunes: 16, nbCommissions: 16 },
      { nom: 'Nioro du Rip', nbCommunes: 18, nbCommissions: 18 },
    ],
  },
  Kolda: {
    code: 'RG-06',
    nbDepartements: 3,
    nbCommunes: 76,
    nbCommissions: 76,
    departements: [
      { nom: 'Kolda', nbCommunes: 38, nbCommissions: 38 },
      { nom: 'Médina Yoro Foulah', nbCommunes: 24, nbCommissions: 24 },
      { nom: 'Vélingara', nbCommunes: 14, nbCommissions: 14 },
    ],
  },
  Kédougou: {
    code: 'RG-07',
    nbDepartements: 3,
    nbCommunes: 24,
    nbCommissions: 24,
    departements: [
      { nom: 'Kédougou', nbCommunes: 9, nbCommissions: 9 },
      { nom: 'Salémata', nbCommunes: 8, nbCommissions: 8 },
      { nom: 'Saraya', nbCommunes: 7, nbCommissions: 7 },
    ],
  },
  Louga: {
    code: 'RG-08',
    nbDepartements: 3,
    nbCommunes: 57,
    nbCommissions: 57,
    departements: [
      { nom: 'Kébémer', nbCommunes: 19, nbCommissions: 19 },
      { nom: 'Linguère', nbCommunes: 20, nbCommissions: 20 },
      { nom: 'Louga', nbCommunes: 18, nbCommissions: 18 },
    ],
  },
  Matam: {
    code: 'RG-09',
    nbDepartements: 3,
    nbCommunes: 40,
    nbCommissions: 40,
    departements: [
      { nom: 'Kanel', nbCommunes: 15, nbCommissions: 15 },
      { nom: 'Matam', nbCommunes: 20, nbCommissions: 20 },
      { nom: 'Ranérou', nbCommunes: 5, nbCommissions: 5 },
    ],
  },
  'Saint-Louis': {
    code: 'RG-10',
    nbDepartements: 3,
    nbCommunes: 59,
    nbCommissions: 59,
    departements: [
      { nom: 'Dagana', nbCommunes: 32, nbCommissions: 32 },
      { nom: 'Podor', nbCommunes: 22, nbCommissions: 22 },
      { nom: 'Saint-Louis', nbCommunes: 5, nbCommissions: 5 },
    ],
  },
  Sédhiou: {
    code: 'RG-11',
    nbDepartements: 3,
    nbCommunes: 48,
    nbCommissions: 48,
    departements: [
      { nom: 'Bounkiling', nbCommunes: 18, nbCommissions: 18 },
      { nom: 'Goudomp', nbCommunes: 15, nbCommissions: 15 },
      { nom: 'Sédhiou', nbCommunes: 15, nbCommissions: 15 },
    ],
  },
  Tambacounda: {
    code: 'RG-12',
    nbDepartements: 4,
    nbCommunes: 62,
    nbCommissions: 62,
    departements: [
      { nom: 'Bakel', nbCommunes: 12, nbCommissions: 12 },
      { nom: 'Goudiry', nbCommunes: 15, nbCommissions: 15 },
      { nom: 'Koumpentoum', nbCommunes: 17, nbCommissions: 17 },
      { nom: 'Tambacounda', nbCommunes: 18, nbCommissions: 18 },
    ],
  },
  Thiès: {
    code: 'RG-13',
    nbDepartements: 3,
    nbCommunes: 44,
    nbCommissions: 44,
    departements: [
      { nom: 'Mbour', nbCommunes: 13, nbCommissions: 13 },
      { nom: 'Thiès', nbCommunes: 13, nbCommissions: 13 },
      { nom: 'Tivaouane', nbCommunes: 18, nbCommissions: 18 },
    ],
  },
  Ziguinchor: {
    code: 'RG-14',
    nbDepartements: 3,
    nbCommunes: 33,
    nbCommissions: 33,
    departements: [
      { nom: 'Bignona', nbCommunes: 20, nbCommissions: 20 },
      { nom: 'Oussouye', nbCommunes: 7, nbCommissions: 7 },
      { nom: 'Ziguinchor', nbCommunes: 6, nbCommissions: 6 },
    ],
  },
};

export const FULL_DIGITAL_REGIONS: RegionName[] = ['Thiès', 'Kaolack', 'Fatick'];

export interface Region extends RegionMeta {
  name: RegionName;
  campagnes: number;
  agents: number;
  actif: boolean;
}

export const REGIONS: Region[] = SN_REGIONS.map((name, i) => ({
  name,
  ...REGION_META[name],
  campagnes: 1 + (i % 3),
  agents: 8 + ((i * 3) % 22),
  actif: i !== 10,
}));
