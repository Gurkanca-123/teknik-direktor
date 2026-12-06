import { Random, type Seed } from '../../../shared/random';
import { IdFactory } from '../../../shared/ids';
import type { Club, League } from './types';
import { WORLD_CONFIG } from '../../../shared/constants';
import { loadProhibitedEntries, ProhibitedNameChecker } from '../../prohibited';

const cities = ['Velnora','Kıyora','Selyat','Mavrun','Odravel','Teyran','Qalven','Namar','Eshvara','Lunaret','Dovena','Ruvask','Mirel','Yulven','Arqela','Tavora','Kelmar','Veskun','Orlena','Suvaret','Nerqil','Aldora','Veylan','Qorven'];
const forms = ['Spor','FK','Atletik','Birlik','SK','İdman Yurdu','Kırmızı','Mavi','Yeşil','Kartalları','Kurtları','Boğaları'];

export function generateClubs(seed: Seed, countryId: string, leagues: League[]): Club[] {
  const random = new Random(seed).derive('clubs');
  const checker = new ProhibitedNameChecker(loadProhibitedEntries());
  const usedNames = new Set<string>();
  const ids = new IdFactory(new Random(seed).derive('club-ids').int(0, 0xffffffff));
  const clubs: Club[] = [];
  for (const league of leagues) {
    const count = WORLD_CONFIG.clubsPerLeague;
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
      const city = cities[index % cities.length]!;
      const form = forms[(index * 5 + (league.tier - 1) * 3) % forms.length]!;
      let name = `${city} ${form}`;
      let suffix = index;
      while (!checker.check(name, 'club', usedNames).accepted) {
        suffix += WORLD_CONFIG.clubsPerLeague;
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
