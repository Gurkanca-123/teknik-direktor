import { describe, expect, it } from 'vitest';
import { makeCareer } from '../world/match-world';
import { transferScreen } from '../../src/ui/screens/transfer';
import { defaultTransferUiState } from '../../src/ui/screens/transfer-market';
import { buyBlockers, sellBlockers, squadStatus } from '../../src/ui/screens/transfer-status';

function managed(week = 1) {
  const data = makeCareer();
  const clubId = data.world.clubs[0]!.id;
  data.career = { ...data.career!, userClubId: clubId, calendarWeek: week, dayOfWeek: 0 };
  return { data, clubId };
}

describe('transfer kadro durumu', () => {
  it('her sekmede kadro, yabancı, pencere ve bütçe satırını gösterir', () => {
    const { data } = managed();
    for (const tab of ['market', 'squad', 'offers'] as const) {
      const html = transferScreen(data, { ...defaultTransferUiState(), tab });
      expect(html).toContain('data-squad-status');
      expect(html).toMatch(/Kadro \d+\/24/);
      expect(html).toMatch(/Yabancı \d+ · maç kadrosu sınırı 6/);
      expect(html).toContain('Pencere açık');
      expect(html).toContain('Bütçe ');
    }
  });

  it('kadro dolu ve pencere kapalıysa neden ve çözüm yazar, teklif düğmesi kapalı', () => {
    const { data, clubId } = managed(12);
    const closed = squadStatus({ ...data, career: { ...data.career!, calendarWeek: 12 } });
    const full = { ...closed, counted: 24 };
    const { blocking } = buyBlockers(full);
    expect(blocking.some((text) => text.includes('Transfer dönemi kapalı'))).toBe(true);
    expect(blocking.some((text) => text.includes('Kadron 24/24 dolu: önce bir oyuncu sat veya kirala'))).toBe(true);
    const other = data.players.find((player) => player.clubId && player.clubId !== clubId)!;
    const html = transferScreen(data, { ...defaultTransferUiState(), selectedPlayerId: other.id });
    expect(html).toContain('data-transfer-blockers');
    expect(html).toMatch(/data-testid="make-transfer-offer" disabled/);
  });

  it('satışta alt sınır açıklaması verir', () => {
    const status = squadStatus(managed().data);
    expect(sellBlockers({ ...status, size: 20 }).some((text) => text.includes('20/20 alt sınırda'))).toBe(true);
    expect(sellBlockers({ ...status, size: 23 })).toEqual([]);
  });
});
