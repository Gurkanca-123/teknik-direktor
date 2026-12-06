import { Random, type Seed } from '../../../shared/random';
import type { Fixture } from './types';

export function generateLeagueFixtures(clubIds: readonly string[], seed: Seed = 0): Fixture[][] {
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
      fixtures.push({ id: `league-${round + 1}-${i + 1}`, round: round + 1, homeClubId: flip ? away : home, awayClubId: flip ? home : away });
    }
    firstHalf.push(fixtures);
    const last = ring.pop()!;
    ring.splice(1, 0, last);
  }
  const secondHalf = firstHalf.map((week, index) => week.map((fixture) => ({
    id: `league-${index + roundCount + 1}-${fixture.id}`, round: index + roundCount + 1,
    homeClubId: fixture.awayClubId, awayClubId: fixture.homeClubId,
  })));
  return [...firstHalf, ...secondHalf];
}
