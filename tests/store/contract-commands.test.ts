import { describe, expect, it } from 'vitest';
import { makeCareer } from '../world/match-world';
import { offerContractRenewal, respondToContractOffer } from '../../src/store/commands/management';

describe('sözleşme store komutları', () => {
  it('teklif, karşı teklif, kabul ve ret durumlarını kimlikle tekilleştirir', () => {
    const data = makeCareer();
    const club = data.world.clubs[0]!;
    const player = data.players.find((item) => item.clubId === club.id)!;
    data.career = { ...data.career!, userClubId: club.id, contractOffers: [],
      managementCommandIds: [], management: { status: 'in-charge', trust: 70, lowTrustWeeks: 0,
        objective: { season: 1, league: 'mid-table', cup: 'reach-quarter-final', finance: 'stable' },
        jobOffers: [], commandIds: [] } };
    const first = offerContractRenewal(data, { commandId: 'offer-low', playerId: player.id,
      wageWeekly: 0, years: 2 });
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    const offer = first.data.career!.contractOffers![0]!;
    expect(offer.status).toBe('countered');
    const accepted = respondToContractOffer(first.data, 'accept-counter', offer.id, 'accept');
    expect(accepted.ok).toBe(true);
    if (!accepted.ok) return;
    expect(accepted.data.players.find((item) => item.id === player.id)?.contract?.until.season).toBe(3);
    expect(respondToContractOffer(first.data, 'reject-counter', offer.id, 'reject').ok).toBe(true);
  });

  it('maaş tavanı aşılırsa dünyayı değiştirmez', () => {
    const data = makeCareer();
    const club = data.world.clubs[0]!;
    const player = data.players.find((item) => item.clubId === club.id)!;
    data.career = { ...data.career!, userClubId: club.id, contractOffers: [],
      management: { status: 'in-charge', trust: 70, lowTrustWeeks: 0,
        objective: { season: 1, league: 'mid-table', cup: 'reach-quarter-final', finance: 'stable' },
        jobOffers: [], commandIds: [] } };
    const poor = { ...data, world: { ...data.world, clubs: data.world.clubs.map((item) =>
      item.id === club.id ? { ...item, wageBudgetWeekly: 0 } : item) } };
    const result = offerContractRenewal(poor, { commandId: 'over-wage', playerId: player.id,
      wageWeekly: 1_000_000, years: 2 });
    expect(result).toMatchObject({ ok: false, code: 'MAAS_BUTCESI_ASILDI' });
    expect(poor.players).toBe(data.players);
  });
});
