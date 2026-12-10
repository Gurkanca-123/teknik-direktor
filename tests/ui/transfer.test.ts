import { describe, expect, it } from 'vitest';
import { generateWorld } from '../../src/data/generators/world';
import { generateWorldPlayers } from '../../src/data/generators/player';
import { defaultTransferUiState, filterTransferPlayers, transferWindowText } from
  '../../src/ui/screens/transfer-market';
import { transferScreen } from '../../src/ui/screens/transfer';
import { chooseBestLineup } from '../../src/sim/world/squad/selection';
import type { PersistedWorld } from '../../src/store/persistence';

function makeWorld(): PersistedWorld {
  const world = generateWorld(991);
  const generated = generateWorldPlayers(991, world.country.id, world.clubs);
  const players = [...generated.clubPlayers, ...generated.freeAgents];
  const userClubId = world.clubs[0]!.id;
  for (const player of players) player.marketValue = Math.max(1, player.marketValue);
  return { world, players, fixtures: {}, career: { season: 1, currentWeek: 0, calendarWeek: 1,
    userClubId, results: {}, archive: [], transferOffers: [], transferHistory: [],
    negotiations: [], transferListings: [], transferCommandIds: [], lastTransferTickWeek: -1 } };
}

describe('Transfer arayüzü saf yardımcıları', () => {
  it('arama ve filtreleri uygular, sonuçları Türkçe ada göre sıralar', () => {
    const data = makeWorld();
    const state = { ...defaultTransferUiState(), minAge: '18', maxAge: '22', minValue: '1' };
    const results = filterTransferPlayers(data, state);
    expect(results.every((item) => item.age >= 18 && item.age <= 22 && item.marketValue >= 1
      && item.clubId !== data.career?.userClubId)).toBe(true);
    expect(results.map((item) => item.name)).toEqual(
      [...results.map((item) => item.name)].sort((a, b) => a.localeCompare(b, 'tr')));
    if (results[0]) {
      const searched = filterTransferPlayers(data, { ...state, query: results[0].name.slice(0, 4) });
      expect(searched.some((item) => item.playerId === results[0]!.playerId)).toBe(true);
    }
  });

  it('pencere durumunu açık ve kapalı haftalar için Türkçe verir', () => {
    expect(transferWindowText(1)).toContain('Transfer dönemi açık: yaz');
    expect(transferWindowText(9)).toContain('9. hafta sonuna kadar (1 hafta)');
    expect(transferWindowText(10)).toContain('kapalı, sonraki pencere hafta 17');
    expect(transferWindowText(20)).toContain('20. hafta sonuna kadar (1 hafta)');
    expect(transferWindowText(21)).toContain('kapalı');
  });

  it('ekran çıktısı gizli özellik ve potansiyel değerlerini sızdırmaz', () => {
    const data = makeWorld();
    const player = filterTransferPlayers(data, defaultTransferUiState())[0];
    const html = transferScreen(data, { ...defaultTransferUiState(), selectedPlayerId: player?.playerId ?? '' });
    expect(html).not.toMatch(/hiddenTraits|potentialHint|\bCA\b|\bPA\b/);
    expect(html).toContain('Piyasa değeri');
    expect(html).toContain('Görünür güç');
    const closedData = { ...data, career: { ...data.career!, calendarWeek: 10 } };
    const closedHtml = transferScreen(closedData, {
      ...defaultTransferUiState(), selectedPlayerId: player?.playerId ?? '',
    });
    expect(closedHtml).toContain('data-testid="make-transfer-offer" disabled');
  });

  it('satış alanı: kadro sahada, tek dokunuşla ilan düğmeleri, kart başına kulüp/fiyat kutusu yok', () => {
    const data = makeWorld();
    const clubId = data.career!.userClubId!;
    const roster = data.players.filter((player) => player.clubId === clubId);
    data.squadSelections = { [clubId]: chooseBestLineup(roster, '4-4-2') };
    const listed = roster.find((player) => player.id === Object.values(data.squadSelections![clubId]!.lineup)[0])!;
    data.career = { ...data.career!, transferListings: [{ id: 'l1', playerId: listed.id, kind: 'loan',
      status: 'listed', askingPrice: 777 }] };
    const html = transferScreen(data, { ...defaultTransferUiState(), tab: 'squad', sellPick: roster.find((player) => player.id !== listed.id)!.id });
    expect(html.match(/data-sell-pick=/g)?.length).toBeGreaterThanOrEqual(11);
    expect(html).toContain('data-sell-bar');
    expect(html).toContain(`data-list-player="${roster.find((player) => player.id !== listed.id)!.id}" data-list-kind="permanent"`);
    expect(html).toContain('data-listing-price="l1"');
    expect(html).toContain('value="777"');
    expect(html).not.toMatch(/data-loan-target|data-loan-fee|data-loan-out/);
    const listedCard = html.match(new RegExp(`<button[^>]*data-sell-pick="${listed.id}"[^>]*>[\\s\\S]*?</button>`))?.[0] ?? '';
    expect(listedCard).toContain('İlanda');
  });
});
