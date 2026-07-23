import { http } from './http';
import type { Departement } from '../data/regions';

export interface ApiRegion {
  id: string;
  name: string;
  code: string;
  nbDepartements: number;
  nbCommunes: number;
  nbCommissions: number;
  departements: Departement[];
  campagnes: number;
  agents: number;
  actif: boolean;
  disabled: boolean;
  digitalisation: 'FULL' | 'HYBRIDE';
}

export const getRegions = () => http.get<ApiRegion[]>('/regions');
export const getRegion = (id: string) => http.get<ApiRegion>(`/regions/${id}`);
// json-server ignore l'id fourni côté client sur un POST et en génère un aléatoire :
// il faut utiliser l'id renvoyé par le serveur, pas `data.name`, pour toute opération suivante.
export const createRegion = (data: Omit<ApiRegion, 'id'>) => http.post<ApiRegion>('/regions', data);
export const updateRegion = (id: string, patch: Partial<ApiRegion>) =>
  http.patch<ApiRegion>(`/regions/${id}`, patch);
export const deleteRegion = (id: string) => http.delete(`/regions/${id}`);
