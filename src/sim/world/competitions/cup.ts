import { Random, type Seed } from '../../../shared/random';
import type { CupRound } from './types';
import { WORLD_CONFIG } from '../../../shared/constants';

export interface CupResult { homeGoals: number; awayGoals: number; winnerClubId?: string }
export type CupResultProvider = (round: number, homeClubId: string, awayClubId: string) => CupResult;

export interface CupFixture {
  id: string;
  round: number;
  homeClubId: string;
  awayClubId: string;
}

export interface CupTieResult extends CupFixture, CupResult {
  winnerClubId: string;
  decider: 'normal' | 'penalties';
  homePenalties?: number;
  awayPenalties?: number;
}

export const CUP_WEEKS = [9, 13, 23, 27, 32] as const;

export function cupRoundForWeek(week: number): number | undefined {
  const index = CUP_WEEKS.indexOf(week as (typeof CUP_WEEKS)[number]);
  return index < 0 ? undefined : index + 1;
}

export function nextCupRound(
  winners: readonly string[],
  seed: Seed,
  season: number,
  round: number,
): CupFixture[] {
  const pool = [...winners];
  const random = new Random(seed).derive(`cup-draw:${season}:${round}`);
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = random.int(0, i);
    [pool[i], pool[j]] = [pool[j]!, pool[i]!];
  }
  const fixtures: CupFixture[] = [];
  for (let index = 0; index + 1 < pool.length; index += 2) {
    const homeClubId = pool[index]!;
    const awayClubId = pool[index + 1]!;
    fixtures.push({ id: `cup:${season}:${round}:${homeClubId}-${awayClubId}`,
      round, homeClubId, awayClubId });
  }
  return fixtures;
}

export function initialCupRound(clubIds: readonly string[], seed: Seed, season = 1): CupFixture[] {
  if (clubIds.length < 2 || new Set(clubIds).size !== clubIds.length) {
    throw new RangeError('National cup requires unique clubs.');
  }
  const pool = [...clubIds];
  const random = new Random(seed).derive(`cup-draw:${season}`);
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = random.int(0, i);
    [pool[i], pool[j]] = [pool[j]!, pool[i]!];
  }
  let bracketSize = 1;
  while (bracketSize < pool.length) bracketSize *= 2;
  const entrants = pool.slice(bracketSize - pool.length);
  return entrants.reduce<CupFixture[]>((fixtures, clubId, index) => {
      if (index % 2 === 0) {
        fixtures.push({ id: `cup:${season}:1:${clubId}-${entrants[index + 1]}`, round: 1,
          homeClubId: clubId, awayClubId: entrants[index + 1]! });
      }
      return fixtures;
    }, []);
}

export function initialCupByes(clubIds: readonly string[], seed: Seed, season = 1): string[] {
  const pool = [...clubIds];
  const random = new Random(seed).derive(`cup-draw:${season}`);
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = random.int(0, i);
    [pool[i], pool[j]] = [pool[j]!, pool[i]!];
  }
  let bracketSize = 1;
  while (bracketSize < pool.length) bracketSize *= 2;
  return pool.slice(0, bracketSize - pool.length);
}

export function decideCupTie(
  fixture: CupFixture,
  homeGoals: number,
  awayGoals: number,
  seed: Seed,
): CupTieResult {
  if (!Number.isInteger(homeGoals) || !Number.isInteger(awayGoals) || homeGoals < 0 || awayGoals < 0) {
    throw new RangeError('Cup score must contain non-negative integers.');
  }
  if (homeGoals !== awayGoals) return { ...fixture, homeGoals, awayGoals,
    winnerClubId: homeGoals > awayGoals ? fixture.homeClubId : fixture.awayClubId, decider: 'normal' };
  const random = new Random(seed).derive('penalty-shootout');
  let home = 0;
  let away = 0;
  for (let kick = 0; kick < 5; kick += 1) {
    if (random.next() < 0.76) home += 1;
    if (random.next() < 0.76) away += 1;
  }
  for (let kick = 0; home === away && kick < 100; kick += 1) {
    const homeScored = random.next() < 0.76;
    const awayScored = random.next() < 0.76;
    if (homeScored) home += 1;
    if (awayScored) away += 1;
    if (homeScored !== awayScored) break;
  }
  // 100 sudden-death rounds should be practically unreachable; this seeded fallback stays deterministic.
  const winnerClubId = home === away
    ? (random.next() < 0.5 ? fixture.homeClubId : fixture.awayClubId)
    : home > away ? fixture.homeClubId : fixture.awayClubId;
  return { ...fixture, homeGoals, awayGoals, winnerClubId, decider: 'penalties',
    homePenalties: home, awayPenalties: away };
}

export function generateNationalCup(
  clubIds: readonly string[],
  seed: Seed,
  resultForMatch: CupResultProvider,
  entrantCount = WORLD_CONFIG.cupEntrantCount,
): CupRound[] {
  const unique = new Set(clubIds);
  if (clubIds.length !== entrantCount || clubIds.length < 2 || unique.size !== clubIds.length) {
    throw new RangeError('National cup requires the configured number of unique clubs.');
  }
  const pool = [...clubIds];
  const random = new Random(seed).derive('cup');
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = random.int(0, i);
    [pool[i], pool[j]] = [pool[j]!, pool[i]!];
  }
  let bracketSize = 1;
  while (bracketSize < pool.length) bracketSize *= 2;
  const byeCount = Math.max(0, bracketSize - pool.length);
  const byes = pool.slice(0, byeCount);
  const entrants = pool.slice(byeCount);
  const first: CupRound['matches'] = [];
  for (let index = 0; index < entrants.length; index += 2) {
    first.push({ homeClubId: entrants[index]!, awayClubId: entrants[index + 1]! });
  }
  let rounds: CupRound[] = [{ round: 1, byeClubIds: byes, matches: first }];
  const winnerOf = (round: number, match: CupRound['matches'][number]): string => {
    const result = resultForMatch(round, match.homeClubId, match.awayClubId);
    const invalidScore = !Number.isInteger(result.homeGoals) || !Number.isInteger(result.awayGoals)
      || result.homeGoals < 0 || result.awayGoals < 0;
    if (invalidScore || result.homeGoals === result.awayGoals && !result.winnerClubId) {
      throw new RangeError('Cup matches require a valid score and a winner for draws.');
    }
    const winner = result.winnerClubId ?? (result.homeGoals > result.awayGoals ? match.homeClubId : match.awayClubId);
    if (winner !== match.homeClubId && winner !== match.awayClubId) {
      throw new RangeError('Cup winner must participate in the match.');
    }
    const scoreWinner = result.homeGoals > result.awayGoals ? match.homeClubId : match.awayClubId;
    if (result.homeGoals !== result.awayGoals && winner !== scoreWinner) {
      throw new RangeError('Cup winner must match the score.');
    }
    return winner;
  };
  let advancing = [...byes, ...first.map((match) => winnerOf(1, match))];
  const totalRounds = Math.log2(bracketSize);
  for (let round = 2; round <= totalRounds; round += 1) {
    const matches: CupRound['matches'] = [];
    for (let i = 0; i < advancing.length; i += 2) {
      matches.push({ homeClubId: advancing[i]!, awayClubId: advancing[i + 1]! });
    }
    rounds.push({ round, byeClubIds: [], matches });
    advancing = matches.map((match) => winnerOf(round, match));
  }
  return rounds;
}
