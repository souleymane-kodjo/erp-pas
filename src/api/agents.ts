import { http } from './http';
import type { Agent } from '../data/mock';

export type ApiAgent = Agent & { id: string };

// json-server assigne toujours un id de type string (nanoid) sur un POST, quel que soit
// le format des ids existants dans la collection : on garde donc l'id tel quel (string),
// jamais de coercion Number() qui produirait NaN pour les entités créées via l'UI.
export const getAgents = () => http.get<ApiAgent[]>('/agents');
export const createAgent = (data: Agent) => http.post<ApiAgent>('/agents', data);
export const updateAgent = (id: string, patch: Partial<Agent>) => http.patch<ApiAgent>(`/agents/${id}`, patch);
export const deleteAgent = (id: string) => http.delete(`/agents/${id}`);
