import type { Player } from '../../../data/generators/player';
import type { World } from '../../../data/generators/world';
import type { SquadSelection } from '../squad';
import type { CareerNews, TrainingSettings, TrainingTick } from '../training/types';

export type TransferKind = 'permanent' | 'loan';
export type OfferStatus = 'pending' | 'countered' | 'accepted' | 'rejected' | 'completed';

export interface TransferOffer {
  id: string;
  playerId: string;
  fromClubId: string;
  toClubId: string;
  kind: TransferKind;
  fee: number;
  wageWeekly: number;
  windowWeek: number;
  round: number;
  status: OfferStatus;
  createdWeek: number;
}

export interface TransferHistoryEntry {
  id: string;
  playerId: string;
  fromClubId: string;
  toClubId: string;
  kind: TransferKind;
  fee: number;
  season: number;
  week: number;
}

export interface Negotiation {
  id: string;
  offerId: string;
  playerId: string;
  fromClubId: string;
  toClubId: string;
  kind: TransferKind;
  lastFee: number;
  lastWageWeekly: number;
  counterFee: number | null;
  counterWageWeekly: number | null;
  rounds: number;
  status: OfferStatus;
}

export interface TransferListing {
  id: string;
  playerId: string;
  kind: TransferKind;
  status: 'listed' | 'cancelled' | 'completed';
  /** İstenen bedel (satış bonservisi ya da kiralama bedeli); eski kayıtlarda yoksa piyasa değeri sayılır. */
  askingPrice?: number;
}

export interface TransferWorld {
  world: World;
  players: Player[];
  squadSelections?: Record<string, SquadSelection>;
  career?: { season: number; calendarWeek?: number; currentWeek: number; userClubId?: string;
    liveMatch?: unknown | null; seasonMessage?: string;
    transferOffers?: TransferOffer[]; transferHistory?: TransferHistoryEntry[];
    negotiations?: Negotiation[]; lastTransferTickWeek?: number;
    transferListings?: TransferListing[]; transferCommandIds?: string[];
    training?: TrainingSettings; lastTrainingTick?: TrainingTick | null; news?: CareerNews[] };
}
