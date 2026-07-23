import { http } from './http';
import type { Campagne } from '../data/mock';

export const getCampagnes = () => http.get<Campagne[]>('/campagnes');
export const createCampagne = (data: Omit<Campagne, 'id'>) => http.post<Campagne>('/campagnes', data);
export const updateCampagne = (id: string, patch: Partial<Campagne>) => http.patch<Campagne>(`/campagnes/${id}`, patch);
export const deleteCampagne = (id: string) => http.delete(`/campagnes/${id}`);
