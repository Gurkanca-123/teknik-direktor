import { describe, expect, it } from 'vitest';
import { makeCareer } from './match-world';
import { tickWeeklySystemsThrough } from '../../src/sim/world/weekly-tick';
import { postMatchTicket } from '../../src/sim/world/economy/ledger';
import { closeSeasonAccounts } from '../../src/sim/world/economy/season-close';
import type { Fixture } from '../../src/sim/world/competitions/types';
import { stableJson } from '../../src/store/persistence';
import { calibrateInitialClubFinance } from '../../src/sim/world/economy';

export const ECONOMY_USER_BALANCE_MIN_RATIO = 0.75;
export const ECONOMY_USER_BALANCE_MAX_RATIO = 1.25;

function seasonSnapshot(seed: string) {
  const data = makeCareer();
  data.world.clubs = calibrateInitialClubFinance(data.world.clubs, data.players);
  const userClubId = data.world.clubs[5]!.id;
  data.world.seed = seed;
  data.career = { ...data.career!, userClubId };
  const initial = new Map(data.world.clubs.map((club) => [club.id, club.balance]));
  let season = tickWeeklySystemsThrough(data, 1, 1, 46);
  const home = season.world.clubs[0]!;
  const away = season.world.clubs.find((club) => club.id !== home.id)!;
  season = postMatchTicket(season, 'fixture-home-only', home.id, 1, 6, away.reputation);
  season = postMatchTicket(season, 'fixture-home-only', home.id, 1, 6, away.reputation);
  // Gerçekçi sezon: her lig iç saha maçının bileti ve sezon sonu lig ödülleri de defterde.
  const reputation = new Map(season.world.clubs.map((club) => [club.id, club.reputation]));
  const leagueFixtures = Object.values(season.fixtures as Record<string, Fixture[][]>)
    .flatMap((rounds) => rounds.flat());
  for (const fixture of leagueFixtures) {
    season = postMatchTicket(season, fixture.id, fixture.homeClubId, 1, fixture.round,
      reputation.get(fixture.awayClubId) ?? 50);
  }
  season = closeSeasonAccounts(season);
  return { season, initial };
}

describe('sezon ekonomisi', () => {
  it('sabit seed ile 24 kulübün 46 haftalık nakdini dengede tutar ve mutabık kalır', () => {
    const first = seasonSnapshot('M4-A-economy-seed');
    const replay = seasonSnapshot('M4-A-economy-seed');
    expect(stableJson(first.season)).toBe(stableJson(replay.season));
    expect(first.season.world.clubs).toHaveLength(24);
    expect(first.season.world.clubs.filter((club) => club.balance < 0)).toHaveLength(0);
    expect(first.season.world.clubs.every((club) => club.transferBudget <= club.balance)).toBe(true);
    expect(first.season.career?.finances?.ledger.filter((entry) => entry.id.includes('fixture-home-only')))
      .toHaveLength(1);
    for (const club of first.season.world.clubs) {
      const opening = first.initial.get(club.id)!;
      const net = first.season.career!.finances!.ledger.filter((entry) => entry.clubId === club.id)
        .reduce((sum, entry) => sum + entry.amount, 0);
      expect(club.balance).toBe(opening + net);
    }
    const userId = first.season.career!.userClubId!;
    const ratio = first.season.world.clubs.find((club) => club.id === userId)!.balance
      / first.initial.get(userId)!;
    console.info(`M4-A sezon ekonomisi: kulüp iflası 0/24; kullanıcı kasa oranı ${ratio.toFixed(3)}; `
      + `defter ${first.season.career!.finances!.ledger.length} kalem.`);
    const budgetToValue = first.season.world.clubs.map((club) => club.transferBudget
      / first.season.players.filter((player) => player.clubId === club.id)
        .reduce((sum, player) => sum + player.marketValue, 0));
    console.info(`Transfer bütçesi / kadro piyasa değeri oranı: min `
      + `${Math.min(...budgetToValue).toFixed(3)}, max ${Math.max(...budgetToValue).toFixed(3)}.`);
    const userClub = first.season.world.clubs.find((club) => club.id === userId)!;
    console.info(`Ölçek: kasa ${userClub.balance}; piyasa değeri `
      + `${first.season.players.filter((player) => player.clubId === userId)
        .reduce((sum, player) => sum + player.marketValue, 0)}; `
      + `haftalık maaş bütçesi ${userClub.wageBudgetWeekly}.`);
    const ratios = first.season.world.clubs.map((club) => club.balance / first.initial.get(club.id)!);
    console.info(`Tüm kulüp kasa oranı: min ${Math.min(...ratios).toFixed(3)}, `
      + `max ${Math.max(...ratios).toFixed(3)}.`);
    const ticket = first.season.career!.finances!.ledger.filter((entry) => entry.clubId === userId
      && entry.category === 'ticket').reduce((sum, entry) => sum + entry.amount, 0);
    console.info(`Kullanıcı sezon bilet geliri ${ticket}.`);
    expect(Math.min(...ratios)).toBeGreaterThanOrEqual(0.6);
    expect(Math.max(...ratios)).toBeLessThanOrEqual(1.6);
    expect(ratio).toBeGreaterThanOrEqual(ECONOMY_USER_BALANCE_MIN_RATIO);
    expect(ratio).toBeLessThanOrEqual(ECONOMY_USER_BALANCE_MAX_RATIO);
    expect(Math.min(...budgetToValue)).toBeGreaterThanOrEqual(0.3);
    expect(Math.max(...budgetToValue)).toBeLessThanOrEqual(1);
  });

  it('24 kulüp ve yaklaşık 600 oyuncuda tek haftalık ortak tick 30 ms altında kalır', () => {
    const data = makeCareer();
    const start = performance.now();
    const next = tickWeeklySystemsThrough(data, 1, 1, 1);
    const elapsed = performance.now() - start;
    console.info(`M4-A ortak haftalık tick: ${elapsed.toFixed(2)} ms.`);
    expect(next.career?.finances?.lastTick).toEqual({ season: 1, week: 1 });
    expect(elapsed).toBeLessThan(30);
  });
});
