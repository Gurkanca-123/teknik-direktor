import { describe, expect, it } from 'vitest';
import { makeCareer } from '../world/match-world';
import { createManagementState } from '../../src/sim/world/management/objectives';
import { financeProjection, financeScreen } from '../../src/ui/screens/finance';
import { managementPanel, trustRisk } from '../../src/ui/screens/management-view';
import { gameOverScreen } from '../../src/ui/screens/game-over';
import { playerCardScreen, squadScreen } from '../../src/ui/screens/squad';
import type { ContractOffer } from '../../src/sim/world/management';

function managedCareer() {
  const data = makeCareer();
  const club = data.world.clubs[0]!;
  data.career = { ...data.career!, userClubId: club.id, calendarWeek: 24,
    finances: { lastTick: { season: 1, week: 24 }, ledger: [
      { id: 'ticket', clubId: club.id, season: 1, week: 24, category: 'ticket', amount: 5_000,
        description: 'İç saha maç bileti' },
      { id: 'wages', clubId: club.id, season: 1, week: 24, category: 'wages', amount: -2_000,
        description: 'Haftalık maaşlar' },
    ], seasons: [] },
    management: createManagementState(club, data.world.leagues[0]!, 1, data.world.clubs, data.players) };
  return data;
}

describe('finans ve yönetim arayüz projeksiyonları', () => {
  it('haftalık ve sezonluk finans özetini ve bütçe kullanımını hesaplar', () => {
    const data = managedCareer();
    const week = financeProjection(data, 'week');
    const season = financeProjection(data, 'season');
    expect(week.income['ticket']).toBe(5_000);
    expect(week.expenses['wages']).toBe(2_000);
    expect(season.ledger).toHaveLength(2);
    expect(financeScreen(data, 'season')).toContain('Sezonluk');
    expect(financeScreen(data, 'week')).toContain('Haftalık maaş taahhüdü');
  });

  it('güven aralığı ve kovulma riski metni eşik ipucunu verir', () => {
    expect(trustRisk(70, 0).level).toBe('Düşük');
    expect(trustRisk(35, 0).level).toBe('Orta');
    expect(trustRisk(20, 2).level).toBe('Yüksek');
    expect(trustRisk(20, 2).weeks).toContain('2/3 hafta');
    expect(trustRisk(70, 0).weeks).toContain('3 hafta kalırsa');
    expect(managementPanel(managedCareer())).toContain('Yönetim beklentisi');
  });

  it('sözleşme diyaloğu talep, karşı teklif ve cevap düğmelerini gösterir', () => {
    const data = managedCareer();
    const player = data.players.find((item) => item.clubId === data.career?.userClubId)!;
    player.contract = { ...player.contract!, until: { season: 1, week: 40 } };
    const offer: ContractOffer = { id: 'renew-1', playerId: player.id, clubId: player.clubId!,
      wageWeekly: 1_500, years: 2, round: 1, status: 'countered', createdSeason: 1, createdWeek: 24 };
    const html = playerCardScreen(player, '', 1, 24, [offer], player.clubId!);
    expect(html).toContain('Sözleşme yenile');
    expect(html).toContain('Oyuncunun beklentisi');
    expect(html).toContain('Oyuncunun karşı teklifi');
    const other = data.players.find((item) => item.clubId && item.clubId !== data.career?.userClubId)!;
    expect(playerCardScreen(other, '', 1, 24, [], data.career!.userClubId)).not.toContain('Sözleşme yenile');
    expect(html).toContain('data-contract-respond="accept"');
    expect(html).toContain('Son 23 hafta');
    expect(html).not.toMatch(/hiddenTraits|potentialAbility|currentAbility/);
  });

  it('kovulma ekranı sezon özeti ve iş tekliflerini oluşturur', () => {
    const data = managedCareer();
    data.career!.management = { ...data.career!.management!, status: 'dismissed', trust: 15,
      lowTrustWeeks: 3, jobOffers: [{ id: 'job-1', clubId: data.world.clubs[1]!.id,
        reputation: data.world.clubs[1]!.reputation, createdSeason: 1 }] };
    const html = gameOverScreen(data);
    expect(html).toContain('Görev sona erdi');
    expect(html).toContain('Yeni işi kabul et');
    expect(html).toContain('Yeni kariyer başlat');
  });

  it('maç notunu rating ölçeğine çevirir, sıfırları ve gizli veriyi göstermez', () => {
    const data = managedCareer();
    const player = data.players.find((item) => item.clubId === data.career?.userClubId)!;
    player.formHistory = [0, -20, 0, 30, 120] as unknown as typeof player.formHistory;
    const html = playerCardScreen(player, '', 1, 24);
    expect(html).toContain('5,0 · 7,5 · 10,0');
    expect(html).toContain('Son maç notları: 5,0 · 7,5 · 10,0');
    expect(html).not.toMatch(/hiddenTraits|potentialAbility|currentAbility/);
    expect(squadScreen(data, player.clubId!, '')).toContain('Son maç notları: 5,0, 7,5, 10,0');
  });
});
