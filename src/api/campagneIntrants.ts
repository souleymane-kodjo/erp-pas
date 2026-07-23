import { http } from './http';
import type { CampagneIntrant } from '../data/mock';

export type ApiCampagneIntrant = CampagneIntrant & { id: string };

export const getCampagneIntrants = (campagneId: string) =>
  http.get<ApiCampagneIntrant[]>(`/campagneIntrants?campagneId=${campagneId}`);
export const createCampagneIntrant = (data: CampagneIntrant) => http.post<ApiCampagneIntrant>('/campagneIntrants', data);
export const updateCampagneIntrant = (id: string, patch: Partial<CampagneIntrant>) =>
  http.patch<ApiCampagneIntrant>(`/campagneIntrants/${id}`, patch);
export const deleteCampagneIntrant = (id: string) => http.delete(`/campagneIntrants/${id}`);
