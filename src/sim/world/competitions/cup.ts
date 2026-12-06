import { Random, type Seed } from '../../../shared/random';
import type { CupRound } from './types';

export function generateNationalCup(clubIds: readonly string[], seed: Seed = 0): CupRound[] {
  if (clubIds.length !== 24 || new Set(clubIds).size !== 24) throw new RangeError('National cup requires 24 unique clubs.');
  const pool = [...clubIds];
  const random = new Random(seed).derive('cup');
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = random.int(0, i);
    [pool[i], pool[j]] = [pool[j]!, pool[i]!];
  }
  const byes = pool.slice(0, 8);
  const first = pool.slice(8).reduce<string[][]>((pairs, club, index, list) => {
    if (index % 2 === 0) pairs.push([club, list[index + 1]!]);
    return pairs;
  }, []).map(([homeClubId, awayClubId]) => ({ homeClubId: homeClubId!, awayClubId: awayClubId! }));
  let rounds: CupRound[] = [{ round: 1, byeClubIds: byes, matches: first }];
  let advancing = [...byes, ...first.map((match) => match.homeClubId)];
  for (let round = 2; round <= 5; round += 1) {
    const matches: CupRound['matches'] = [];
    for (let i = 0; i < advancing.length; i += 2) matches.push({ homeClubId: advancing[i]!, awayClubId: advancing[i + 1]! });
    rounds.push({ round, byeClubIds: [], matches });
    advancing = matches.map((match) => match.homeClubId);
  }
  return rounds;
}
