import type { RegionName } from './data/regions';

export type ViewId =
  | 'dashboard'
  | 'regions'
  | 'regionDetail'
  | 'regionsMap'
  | 'campagnes'
  | 'campagneDetail'
  | 'intrants'
  | 'agents'
  | 'agentDetail'
  | 'affectations'
  | 'affectationDetail'
  | 'materiel'
  | 'materielDetail'
  | 'missions'
  | 'missionDetail';

export interface NavTarget {
  view: ViewId;
  region?: RegionName;
}
