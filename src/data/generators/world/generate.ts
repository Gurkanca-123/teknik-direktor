import { Random, type Seed } from '../../../shared/random';
import { IdFactory } from '../../../shared/ids';
import { generateClubs } from '../club';
import type { World, League } from '../club';
import { WORLD_CONFIG, type WorldConfig } from '../../../shared/constants';

export function generateWorld(seed: Seed, config: WorldConfig = WORLD_CONFIG): World {
  const idSeed = new Random(seed).derive('world-ids').int(0, 0xffffffff);
  const ids = new IdFactory(idSeed);
  const countryId = ids.next('world');
  const country = {
    id: countryId, name: 'Veyruna', cultureId: 'arel', footballCultureId: 'veyru-pas',
    population: 7_800_000, wealthIndex: 57, currencyId: 'VYR',
  } as const;
  const leagues: League[] = Array.from({ length: config.leagueCount }, (_, index) => ({
    id: `league_veyru_${index + 1}`, countryId, name: index === 0 ? 'Birlik Ligi' : `Kıyı Ligi ${index + 1}`,
    tier: index + 1, teamCount: config.clubsPerLeague, pointsWin: 3, rounds: 2, clubIds: [], reputation: Math.max(20, 72 - index * 20),
  }));
  return { seed, country, leagues: leagues as [League, League, ...League[]], clubs: generateClubs(seed, countryId, leagues, config) };
}
