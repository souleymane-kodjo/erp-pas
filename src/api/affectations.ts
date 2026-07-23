import { http } from './http';
import type { Affectation } from '../data/mock';

export type ApiAffectation = Affectation & { id: string };

export const getAffectations = () => http.get<ApiAffectation[]>('/affectations');
export const createAffectation = (data: Affectation) => http.post<ApiAffectation>('/affectations', data);
export const updateAffectation = (id: string, patch: Partial<Affectation>) =>
  http.patch<ApiAffectation>(`/affectations/${id}`, patch);
export const deleteAffectation = (id: string) => http.delete(`/affectations/${id}`);
