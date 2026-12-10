export type ManagementStatus = 'in-charge' | 'dismissed' | 'unemployed';
export type ObjectiveKind = 'title' | 'top-half' | 'mid-table' | 'avoid-relegation';

export interface ClubObjective {
  season: number;
  league: ObjectiveKind;
  cup: 'win' | 'reach-final' | 'reach-quarter-final';
  finance: 'profit' | 'stable';
}

export interface JobOffer {
  id: string;
  clubId: string;
  reputation: number;
  createdSeason: number;
}

export interface ManagementState {
  status: ManagementStatus;
  trust: number;
  lowTrustWeeks: number;
  objective: ClubObjective;
  jobOffers: JobOffer[];
  commandIds: string[];
}

export type ContractOfferStatus = 'pending' | 'countered' | 'accepted' | 'rejected';

export interface ContractOffer {
  id: string;
  playerId: string;
  clubId: string;
  wageWeekly: number;
  years: number;
  round: number;
  status: ContractOfferStatus;
  createdSeason: number;
  createdWeek: number;
}
