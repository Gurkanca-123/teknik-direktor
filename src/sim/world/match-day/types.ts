import type { MatchOutput } from '../../../engine/match';

export type MatchDayError = { code: string; message: string };
export type MatchCommandResult =
  | { error: null; output: MatchOutput }
  | { error: MatchDayError; output?: never };

export interface MatchArchiveEntry {
  fixtureId: string;
  season: number;
  week: number;
  seed: number;
  engineVersion: string;
  calibrationProfileId: string;
  output: MatchOutput;
}
