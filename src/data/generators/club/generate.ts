import { Random, type Seed } from '../../../shared/random';
import { IdFactory } from '../../../shared/ids';
import type { Club, League } from './types';
import { WORLD_CONFIG, type WorldConfig } from '../../../shared/constants';
import { loadProhibitedEntries, ProhibitedNameChecker } from '../../prohibited';
import { NameGenerator } from '../../names';
import { cultures } from '../../cultures';

const forms = ['Spor', 'FK', 'Atletik', 'Birlik', 'SK', 'İdman Yurdu', 'Kırmızı', 'Mavi', 'Yeşil', 'Kartalları', 'Kurtları', 'Boğaları', 'Yılanları'];

export function generateClubs(seed: Seed, countryId: string, leagues: League[], config: WorldConfig = WORLD_CONFIG): Club[] {
  const random = new Random(seed).derive('clubs');
  const checker = new ProhibitedNameChecker(loadProhibitedEntries());
  const usedNames = new Set<string>();
  const ids = new IdFactory(new Random(seed).derive('club-ids').int(0, 0xffffffff));
  const cityRandom = new Random(seed).derive('club-cities');
  const cityNames = new NameGenerator(cityRandom.int(0, 0xffffffff), checker);
  const cities: string[] = [];
  const usedCities = new Set<string>();
  while (cities.length < config.leagueCount * config.clubsPerLeague) {
    const culture = cityRandom.pick(cultures);
    const generated = cityNames.personFromCulture(culture.id).name.split(' ')[0]!;
    const city = generated.charAt(0).toLocaleUpperCase('tr') + generated.slice(1);
    if ([...city].filter((letter) => /\p{L}/u.test(letter)).length < 4) continue;
    if (!usedCities.has(city.toLocaleLowerCase('tr')) && checker.check(city, 'club').accepted) {
      cities.push(city);
      usedCities.add(city.toLocaleLowerCase('tr'));
    }
  }
  const shuffledForms = [...forms];
  for (let i = shuffledForms.length - 1; i > 0; i -= 1) {
    const j = random.int(0, i);
    [shuffledForms[i], shuffledForms[j]] = [shuffledForms[j]!, shuffledForms[i]!];
  }
  const clubs: Club[] = [];
  for (const league of leagues) {
    const count = config.clubsPerLeague;
    const ratings = Array.from({ length: count }, (_, i) => 52 + (count - i - 1) * 3 + random.int(-4, 4));
    const weights = Array.from({ length: count }, (_, i) => 1 / ((i + 1) ** 0.95));
    const totalBudget = league.tier === 1 ? 1_200_000_000 : 480_000_000;
    const shares = Array.from({ length: count }, () => 0);
    let unassigned = weights.map((_, index) => index);
    let remainingShare = 1;
    while (unassigned.length > 0) {
      const remainingWeight = unassigned.reduce((sum, index) => sum + weights[index]!, 0);
      const overLimit = unassigned.filter((index) => remainingShare * weights[index]! / remainingWeight > 0.18);
      if (overLimit.length === 0) {
        for (const index of unassigned) shares[index] = remainingShare * weights[index]! / remainingWeight;
        break;
      }
      for (const index of overLimit) shares[index] = 0.18;
      remainingShare -= overLimit.length * 0.18;
      unassigned = unassigned.filter((index) => !overLimit.includes(index));
    }
    const leagueClubs = ratings.map((reputation, index) => {
      const clubIndex = (league.tier - 1) * config.clubsPerLeague + index;
      const city = cities[clubIndex]!;
      const form = shuffledForms[(index * 5 + (league.tier - 1) * 3) % shuffledForms.length]!;
      let name = `${city} ${form}`;
      let suffix = index;
      while (!checker.check(name, 'club', usedNames).accepted) {
        suffix += config.clubsPerLeague;
        name = `${city} ${form} ${suffix}`;
      }
      usedNames.add(name.toLocaleLowerCase('tr'));
      const budget = Math.round(totalBudget * shares[index]!);
      const fanBase = Math.round(8_000 + reputation ** 2 * 110 + random.int(0, 50_000));
      return {
        id: ids.next('club'), countryId, leagueId: league.id, name,
        shortName: name,
        city,
        reputation: Math.max(25, Math.min(90, reputation - (league.tier - 1) * 13)),
        balance: budget, transferBudget: Math.round(budget * 0.12),
        wageBudgetWeekly: Math.round(budget * 0.003), fanBase,
        fanLoyalty: random.int(45, 95), stadiumCapacity: Math.max(5_000, Math.min(65_000, 4_000 + reputation * 480 + random.int(0, 9_000))),
        crestSeed: random.int(0, 0xffffffff),
      } satisfies Club;
    });
    clubs.push(...leagueClubs);
    league.clubIds = leagueClubs.map((club) => club.id);
  }
  return clubs;
}
