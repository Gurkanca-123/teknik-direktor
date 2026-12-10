import { describe, expect, it } from 'vitest';
import { makeCareer } from './match-world';
import { tickEconomyAndManagement } from '../../src/sim/world/economy/weekly';
import { rollOverSeason } from '../../src/sim/world/match-day/season-rollover';
import { acceptJobOffer, counterContractOffer, offerContractRenewal,
  respondToContractOffer } from '../../src/store/commands/management';

function managerCareer() {
  const data = makeCareer();
  const league = data.world.leagues[0]!;
    const lastClubId = [...league.clubIds].sort().at(-1);
    const club = data.world.clubs.find((item) => item.id === lastClubId)!;
  data.career = { ...data.career!, userClubId: club.id, contractOffers: [],
    managementCommandIds: [], management: { status: 'in-charge', trust: 70, lowTrustWeeks: 0,
      objective: { season: 1, league: 'mid-table', cup: 'reach-quarter-final', finance: 'stable' },
      jobOffers: [], commandIds: [] } };
  return data;
}

describe('yönetim ve sözleşme komutları', () => {
  it('maaş talebi görünür verilerden deterministik çıkar, karşı teklif kabul edilir', () => {
    const data = managerCareer();
    const player = data.players.find((item) => item.clubId === data.career!.userClubId)!;
    const first = offerContractRenewal(data, { commandId: 'renew-1', playerId: player.id,
      wageWeekly: 0, years: 2 });
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    const offer = first.data.career!.contractOffers![0]!;
    expect(offer.status).toBe('countered');
    const accepted = respondToContractOffer(first.data, 'renew-accept', offer.id, 'accept');
    expect(accepted.ok).toBe(true);
    if (!accepted.ok) return;
    expect(accepted.data.players.find((item) => item.id === player.id)?.contract?.until)
      .toEqual({ season: 3, week: 46 });
    expect(accepted.data.players.find((item) => item.id === player.id)?.contract?.wageWeekly)
      .toBeGreaterThan(0);
    const noWageBudget = { ...first.data, world: { ...first.data.world, clubs: first.data.world.clubs
      .map((club) => club.id === player.clubId ? { ...club, wageBudgetWeekly: 0 } : club) } };
    expect(counterContractOffer(noWageBudget, { commandId: 'renew-counter', playerId: player.id,
      wageWeekly: 0, years: 2 })).toMatchObject({ ok: false, code: 'MAAS_BUTCESI_ASILDI' });
  });

  it('güven eşiğinin altında üç hafta kalınca kovar ve kabul aynı dünyada kulübü değiştirir', () => {
    let data = managerCareer();
    data.career!.management = { ...data.career!.management!, trust: 20,
      objective: { season: 1, league: 'title', cup: 'win', finance: 'profit' } };
    for (let week = 1; week <= 3; week += 1) data = tickEconomyAndManagement(data, 1, week);
    expect(data.career?.management).toMatchObject({ status: 'dismissed', lowTrustWeeks: 3 });
    expect(data.career?.management?.jobOffers).toHaveLength(3);
    const priorWorld = data.world;
    const chosen = data.career!.management!.jobOffers[0]!;
    const result = acceptJobOffer(data, 'job-accept', chosen.id);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.world).toBe(priorWorld);
    expect(result.data.career?.userClubId).toBe(chosen.clubId);
    expect(result.data.career?.management?.status).toBe('in-charge');
  });

  it('sezon sonunda yedek sözleşmeleri bitirir, maaş tavanıyla 20 kişiyi korur', () => {
    const data = managerCareer();
    const results = Object.fromEntries(Object.values(data.fixtures).flatMap((rounds) =>
      (rounds as Array<Array<{ id: string; homeClubId: string; awayClubId: string }>>).flat()
        .map((fixture) => [fixture.id, { fixtureId: fixture.id,
          homeClubId: fixture.homeClubId, awayClubId: fixture.awayClubId,
          homeGoals: 1, awayGoals: 0 }])));
    const expiring = data.players.map((player) => player.clubId ? { ...player,
      contract: { wageWeekly: player.contract?.wageWeekly ?? 100,
        until: { season: 1, week: 46 } } } : player);
    const source = { ...data, players: expiring, career: { ...data.career!, season: 1,
      currentWeek: 22, calendarWeek: 46, results } };
    const result = rollOverSeason(source);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const rosters = result.data.world.clubs.map((club) => result.data.players.filter((player) =>
      player.clubId === club.id).length);
    expect(Math.min(...rosters)).toBeGreaterThanOrEqual(20);
    expect(result.data.players.some((player) => player.clubId === null && player.contract === null))
      .toBe(true);
    expect(result.data.career?.finances?.ledger.some((entry) => entry.category === 'league-prize'))
      .toBe(true);
    expect(result.data.career?.finances?.lastTick).toEqual({ season: 2, week: 0 });
  });
});
