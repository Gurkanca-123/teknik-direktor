import { Random, type Seed } from '../../../shared/random';
import type { Fixture } from './types';

export function generateLeagueFixtures(
  clubIds: readonly string[],
  seed: Seed,
  leagueId: string,
  season: number,
): Fixture[][] {
  if (clubIds.length < 2 || clubIds.length % 2 !== 0 || new Set(clubIds).size !== clubIds.length) throw new RangeError('League fixtures require an even number of unique clubs.');
  const random = new Random(seed).derive('fixtures');
  const ring = [...clubIds];
  for (let i = ring.length - 1; i > 0; i -= 1) {
    const j = random.int(0, i);
    [ring[i], ring[j]] = [ring[j]!, ring[i]!];
  }
  const firstHalf: Fixture[][] = [];
  const roundCount = ring.length - 1;
  const halfSize = ring.length / 2;
  for (let round = 0; round < roundCount; round += 1) {
    const fixtures: Fixture[] = [];
    for (let i = 0; i < halfSize; i += 1) {
      const home = ring[i]!;
      const away = ring[ring.length - 1 - i]!;
      const flip = (round + i) % 2 === 1;
      const homeClubId = flip ? away : home;
      const awayClubId = flip ? home : away;
      fixtures.push({ id: `${leagueId}:${season}:${round + 1}:${homeClubId}-${awayClubId}`,
        round: round + 1, homeClubId, awayClubId });
    }
    firstHalf.push(fixtures);
    const last = ring.pop()!;
    ring.splice(1, 0, last);
  }
  const secondHalf = firstHalf.map((week, index) => week.map((fixture) => ({
    id: `${leagueId}:${season}:${index + roundCount + 1}:${fixture.awayClubId}-${fixture.homeClubId}`,
    round: index + roundCount + 1,
    homeClubId: fixture.awayClubId, awayClubId: fixture.homeClubId,
  })));
  return [...firstHalf, ...secondHalf];
}
