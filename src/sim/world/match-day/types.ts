import type { MatchOutput } from '../../../engine/match';
import type { Fixture } from '../competitions/types';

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
