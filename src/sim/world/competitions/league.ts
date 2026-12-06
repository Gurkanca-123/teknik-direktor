import { Random, type Seed } from '../../../shared/random';
import type { Fixture } from './types';

export function generateLeagueFixtures(clubIds: readonly string[], seed: Seed = 0): Fixture[][] {
  if (clubIds.length !== 12 || new Set(clubIds).size !== 12) throw new RangeError('League fixtures require 12 unique clubs.');
  const random = new Random(seed).derive('fixtures');
  const ring = [...clubIds];
  for (let i = ring.length - 1; i > 0; i -= 1) {
    const j = random.int(0, i);
    [ring[i], ring[j]] = [ring[j]!, ring[i]!];
  }
  const firstHalf: Fixture[][] = [];
  for (let round = 0; round < 11; round += 1) {
    const fixtures: Fixture[] = [];
    for (let i = 0; i < 6; i += 1) {
      const home = ring[i]!;
      const away = ring[11 - i]!;
      const flip = (round + i) % 2 === 1;
      fixtures.push({ id: `league-${round + 1}-${i + 1}`, round: round + 1, homeClubId: flip ? away : home, awayClubId: flip ? home : away });
    }
    firstHalf.push(fixtures);
    const last = ring.pop()!;
    ring.splice(1, 0, last);
  }
  const secondHalf = firstHalf.map((week, index) => week.map((fixture) => ({
    id: `league-${index + 12}-${fixture.id}`, round: index + 12,
    homeClubId: fixture.awayClubId, awayClubId: fixture.homeClubId,
  })));
  return [...firstHalf, ...secondHalf];
}
