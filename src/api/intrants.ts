import { http } from './http';
import type { Intrant } from '../data/intrants';

export type ApiIntrant = Intrant & { id: string };

export const getIntrants = () => http.get<ApiIntrant[]>('/intrants');
export const createIntrant = (data: Intrant) => http.post<ApiIntrant>('/intrants', data);
export const updateIntrant = (id: string, patch: Partial<Intrant>) => http.patch<ApiIntrant>(`/intrants/${id}`, patch);
export const deleteIntrant = (id: string) => http.delete(`/intrants/${id}`);
