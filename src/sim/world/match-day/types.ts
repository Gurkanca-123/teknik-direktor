import type { PlayerHistory } from '../player-history';
import type { MatchOutput } from '../../../engine/match';
import type { Fixture } from '../competitions/types';
import type { World } from '../../../data/generators/world';
import type { Player } from '../../../data/generators/player';
import type { SquadSelection } from '../squad';
import type { TacticPackage } from '../squad/tactics';
import type { CupFixture, CupTieResult } from '../competitions/cup';
import type { LiveMatchState } from './live';
import type { Negotiation, TransferHistoryEntry, TransferListing, TransferOffer } from '../transfer';
import type { CareerNews, TrainingSettings, TrainingTick } from '../training/types';
import type { CareerFinances } from '../economy/types';
import type { ContractOffer, ManagementState } from '../management/types';

export type { Fixture };
export interface StoredResult extends Pick<Fixture, 'homeClubId' | 'awayClubId'> {
  fixtureId: string;
  homeGoals: number;
  awayGoals: number;
}

export type MatchDayError = { code: string; message: string };
export type MatchCommandResult =
  | { error: null; output: MatchOutput }
  | { error: MatchDayError; output?: never };

export interface MatchArchiveEntry {
  fixtureId: string;
  homeClubId: string;
  awayClubId: string;
  season: number;
  week: number;
  seed: number;
  engineVersion: string;
  calibrationProfileId: string;
  output: MatchOutput;
}

export interface MatchDayWorld {
  world: World;
  players: Player[];
  fixtures: Record<string, unknown>;
  squadSelections?: Record<string, SquadSelection>;
  tacticalPackages?: Record<string, TacticPackage>;
  fixtureStatus?: Record<string, 'scheduled' | 'played'>;
  career?: {
    season: number;
    currentWeek: number;
    calendarWeek?: number;
    dayOfWeek?: number;
    results: Record<string, unknown>;
    archive: unknown[];
    userClubId?: string;
    seasonMessage?: string;
    cupFixtures?: CupFixture[];
    cupByes?: string[];
    cupResults?: CupTieResult[];
    cupChampion?: { season: number; clubId: string };
    cupChampions?: Array<{ season: number; clubId: string }>;
    rolloverAppliedForSeason?: number;
    liveMatch?: LiveMatchState | null;
    transferOffers?: TransferOffer[];
    transferHistory?: TransferHistoryEntry[];
    negotiations?: Negotiation[];
    lastTransferTickWeek?: number;
    transferListings?: TransferListing[];
    transferCommandIds?: string[];
    training?: TrainingSettings;
    playerHistory?: PlayerHistory;
    lastTrainingTick?: TrainingTick | null;
    news?: CareerNews[];
    finances?: CareerFinances;
    management?: ManagementState;
    contractOffers?: ContractOffer[];
    managementCommandIds?: string[];
  };
}
