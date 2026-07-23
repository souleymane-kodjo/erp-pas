import { http } from './http';
import type { Materiel } from '../data/mock';

export type ApiMateriel = Materiel & { id: string };

export const getMateriels = () => http.get<ApiMateriel[]>('/materiels');
export const createMateriel = (data: Materiel) => http.post<ApiMateriel>('/materiels', data);
export const updateMateriel = (id: string, patch: Partial<Materiel>) =>
  http.patch<ApiMateriel>(`/materiels/${id}`, patch);
export const deleteMateriel = (id: string) => http.delete(`/materiels/${id}`);
