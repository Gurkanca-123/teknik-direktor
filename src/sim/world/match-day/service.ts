import { simulateMatch, type MatchInput, type MatchOutput } from '../../../engine/match';
import { Random } from '../../../shared/random';
import type { MatchArchiveEntry } from './types';

export interface MatchFixtureInput {
  id: string;
  round: number;
  homeClubId: string;
  awayClubId: string;
}

export function fixtureSeed(fixtureId: string, season: number, simVersion: string): number {
  return new Random(`${fixtureId}:${season}:${simVersion}`).derive('match').int(0, 0xffffffff);
}

export function simulateFixture(
  fixture: MatchFixtureInput,
  season: number,
  simVersion: string,
  homeTeam: MatchInput['homeTeam'],
  awayTeam: MatchInput['awayTeam'],
): MatchOutput {
  const seed = fixtureSeed(fixture.id, season, simVersion);
  return simulateMatch({ matchId: fixture.id, seed, homeTeam, awayTeam, modelMode: 'fast' });
}

export function archiveEntry(
  fixture: MatchFixtureInput,
  season: number,
  simVersion: string,
  output: MatchOutput,
): MatchArchiveEntry {
  return {
    fixtureId: fixture.id, homeClubId: fixture.homeClubId, awayClubId: fixture.awayClubId,
    season, week: fixture.round,
    seed: fixtureSeed(fixture.id, season, simVersion),
    engineVersion: output.engineVersion,
    calibrationProfileId: output.calibrationProfileId,
    output,
  };
}
