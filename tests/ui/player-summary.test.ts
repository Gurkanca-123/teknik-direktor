import { describe, expect, it } from 'vitest';
import { makeCareer } from '../world/match-world';
import { playerCardScreen } from '../../src/ui/screens/squad';
import { keyAttributes, naturalPosition } from '../../src/ui/screens/player-summary';
import { projectPlayerCard } from '../../src/store/projections/playerCard';

function managed() {
  const data = makeCareer();
  const clubId = data.world.clubs[0]!.id;
  data.career = { ...data.career!, userClubId: clubId, calendarWeek: 1, dayOfWeek: 0 };
  return { data, clubId, roster: data.players.filter((player) => player.clubId === clubId) };
}

describe('oyuncu kartı özeti', () => {
  it('özet kartı ve 5 öne çıkan nitelik gösterir; tüm nitelikler kapalı detayda', () => {
    const { clubId, roster } = managed();
    const player = roster.find((item) => naturalPosition(item) !== 'GK')!;
    const html = playerCardScreen(player, '', 1, 1, [], clubId);
    for (const label of ['Güç', 'Form', 'Kondisyon', 'Doğal mevki', 'Yaş', 'Sözleşme']) {
      expect(html).toContain(`<small>${label}</small>`);
    }
    for (const label of ['Hız', 'Şut', 'Pas', 'Defans', 'Zeka']) expect(html).toContain(`<span>${label}</span>`);
    expect(html.match(/class="key-attribute"/g)).toHaveLength(5);
    const details = html.indexOf('<details class="player-details"');
    expect(details).toBeGreaterThan(html.indexOf('data-key-attributes'));
    expect(html).not.toContain('<details class="player-details" open');
    expect(html.indexOf('attribute-grid')).toBeGreaterThan(details);
    expect(html.indexOf('data-dev-chart')).toBeLessThan(details);
    expect(html).not.toMatch(/hiddenTraits/);
  });

  it('kalecide kaleci karşılıklarını kullanır', () => {
    const { roster } = managed();
    const keeper = roster.find((item) => naturalPosition(item) === 'GK')!;
    const labels = keyAttributes(projectPlayerCard(keeper, 25).attributes, true).map((item) => item.label);
    expect(labels).toEqual(['Refleks', 'Çeviklik', 'Top tutma', 'Dağıtım', 'Pozisyon alma']);
  });

  it('kendi oyuncuda liste düğmeleri, ilandaysa "Listeden çıkar"; başka kulüpte düğme yok', () => {
    const { data, clubId, roster } = managed();
    const player = roster[0]!;
    const info = { listings: [], rosterSize: roster.length, windowClosed: false };
    const html = playerCardScreen(player, '', 1, 1, [], clubId, [], info);
    expect(html).toContain('Transfer listesine ekle');
    expect(html).toContain('Kiralık listesine ekle');
    const listed = playerCardScreen(player, '', 1, 1, [], clubId, [], { ...info,
      listings: [{ id: 'l1', playerId: player.id, kind: 'loan', status: 'listed' }] });
    expect(listed).toContain('data-transfer-cancel="l1"');
    expect(listed).toContain('Listeden çıkar (kiralık)');
    expect(listed).not.toContain('Kiralık listesine ekle');
    const small = playerCardScreen(player, '', 1, 1, [], clubId, [], { ...info, rosterSize: 20 });
    expect(small).toContain('Kadron 20/20 alt sınırda');
    expect(small).toMatch(/data-list-player="[^"]+" data-list-kind="permanent"/);
    expect(small).toContain('disabled');
    const outsider = data.players.find((item) => item.clubId && item.clubId !== clubId)!;
    const other = playerCardScreen(outsider, '', 1, 1, [], clubId, [], info);
    expect(other).not.toContain('data-list-player');
    expect(other).not.toContain('Transfer listesine ekle');
  });
});
