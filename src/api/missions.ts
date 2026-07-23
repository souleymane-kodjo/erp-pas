import { http } from './http';
import type { Mission } from '../data/mock';

export type ApiMission = Mission & { id: string };

export const getMissions = () => http.get<ApiMission[]>('/missions');
export const createMission = (data: Mission) => http.post<ApiMission>('/missions', data);
export const updateMission = (id: string, patch: Partial<Mission>) => http.patch<ApiMission>(`/missions/${id}`, patch);
export const deleteMission = (id: string) => http.delete(`/missions/${id}`);
