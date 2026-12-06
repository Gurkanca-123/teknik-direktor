import { Random, type Seed } from '../../../shared/random';
import { IdFactory } from '../../../shared/ids';
import { generateClubs } from '../club';
import type { World, League } from '../club';

export function generateWorld(seed: Seed): World {
  const idSeed = new Random(seed).derive('world-ids').int(0, 0xffffffff);
  const ids = new IdFactory(idSeed);
  const countryId = ids.next('world');
  const country = {
    id: countryId, name: 'Veyruna', cultureId: 'arel', footballCultureId: 'veyru-pas',
    population: 7_800_000, wealthIndex: 57, currencyId: 'VYR',
  } as const;
  const leagues: [League, League] = [
    { id: 'league_veyru_birlik', countryId, name: 'Birlik Ligi', tier: 1, teamCount: 12, pointsWin: 3, rounds: 2, clubIds: [], reputation: 72 },
    { id: 'league_veyru_kiyi', countryId, name: 'Kıyı Ligi', tier: 2, teamCount: 12, pointsWin: 3, rounds: 2, clubIds: [], reputation: 52 },
  ];
  return { seed, country, leagues, clubs: generateClubs(seed, countryId, leagues) };
}
