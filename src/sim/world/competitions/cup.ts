import { Random, type Seed } from '../../../shared/random';
import type { CupRound } from './types';
import { WORLD_CONFIG } from '../../../shared/constants';

export interface CupResult { homeGoals: number; awayGoals: number; winnerClubId?: string }
export type CupResultProvider = (round: number, homeClubId: string, awayClubId: string) => CupResult;

export function generateNationalCup(clubIds: readonly string[], seed: Seed, resultForMatch: CupResultProvider, entrantCount = WORLD_CONFIG.cupEntrantCount): CupRound[] {
  if (clubIds.length !== entrantCount || clubIds.length < 2 || new Set(clubIds).size !== clubIds.length) throw new RangeError('National cup requires the configured number of unique clubs.');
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
  const first = pool.slice(byeCount).reduce<string[][]>((pairs, club, index, list) => {
    if (index % 2 === 0) pairs.push([club, list[index + 1]!]);
    return pairs;
  }, []).map(([homeClubId, awayClubId]) => ({ homeClubId: homeClubId!, awayClubId: awayClubId! }));
  let rounds: CupRound[] = [{ round: 1, byeClubIds: byes, matches: first }];
  const winnerOf = (round: number, match: CupRound['matches'][number]): string => {
    const result = resultForMatch(round, match.homeClubId, match.awayClubId);
    if (!Number.isInteger(result.homeGoals) || !Number.isInteger(result.awayGoals) || result.homeGoals < 0 || result.awayGoals < 0 || result.homeGoals === result.awayGoals && !result.winnerClubId) throw new RangeError('Cup matches require a valid score and a winner for draws.');
    const winner = result.winnerClubId ?? (result.homeGoals > result.awayGoals ? match.homeClubId : match.awayClubId);
    if (winner !== match.homeClubId && winner !== match.awayClubId) throw new RangeError('Cup winner must participate in the match.');
    if (result.homeGoals !== result.awayGoals && winner !== (result.homeGoals > result.awayGoals ? match.homeClubId : match.awayClubId)) throw new RangeError('Cup winner must match the score.');
    return winner;
  };
  let advancing = [...byes, ...first.map((match) => winnerOf(1, match))];
  const totalRounds = Math.log2(bracketSize);
  for (let round = 2; round <= totalRounds; round += 1) {
    const matches: CupRound['matches'] = [];
    for (let i = 0; i < advancing.length; i += 2) matches.push({ homeClubId: advancing[i]!, awayClubId: advancing[i + 1]! });
    rounds.push({ round, byeClubIds: [], matches });
    advancing = matches.map((match) => winnerOf(round, match));
  }
  return rounds;
}
