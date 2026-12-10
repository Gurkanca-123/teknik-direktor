import { describe, expect, it } from 'vitest';
import { makeCareer } from '../world/match-world';
import { clubCardInfo, clubConfirmMarkup, clubSelectScreen } from '../../src/ui/screens/club-select';

describe('kulüp seçimi kartları', () => {
  it('her kulüp için kart: isim, güç, bütçe, lig kademesi; liste/select yok', () => {
    const data = makeCareer();
    const html = clubSelectScreen(data);
    expect(html.match(/data-club-pick=/g)).toHaveLength(data.world.clubs.length);
    expect(html).not.toContain('<select');
    for (const label of ['Güç', 'Bütçe', 'Lig']) expect(html).toContain(label);
    expect(html).toContain('1. kademe');
    expect(html).toContain('data-club-confirm');
    expect(html).not.toContain('id="confirm-club"');
  });

  it('güç en iyi 11 oyuncunun görünür genel ortalamasıdır; onay şeridi "Bu kulüple başla" içerir', () => {
    const data = makeCareer();
    const info = clubCardInfo(data, data.world.clubs[0]!);
    expect(info.strength).toBeGreaterThan(0);
    expect(info.strength).toBeLessThanOrEqual(20);
    expect(info.rosterSize).toBe(data.players.filter((player) => player.clubId === info.club.id).length);
    const confirm = clubConfirmMarkup(info);
    expect(confirm).toContain('Bu kulüple başla');
    expect(confirm).toContain(info.club.name);
  });
});
