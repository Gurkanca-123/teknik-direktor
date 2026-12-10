import { describe, expect, it } from 'vitest';
import { titleScreen, slotSummary } from '../../src/ui/screens/title-screen';
import { makeCareer } from '../world/match-world';

describe('açılış ekranı', () => {
  it('logo, slogan, büyük Yeni kariyer, 3 yuva kartı ve gizli Gelişmiş bölümü içerir', () => {
    const html = titleScreen('77');
    expect(html).toContain('Kendi kariyerini yaz.');
    expect(html).toContain('<svg class="logo-mark"');
    expect(html).toMatch(/id="start"[^>]*>Yeni kariyer</);
    expect(html.match(/data-slot-card=/g)).toHaveLength(3);
    expect(html).toContain('Kayıtlarım');
    const advanced = html.slice(html.indexOf('<details'));
    expect(advanced).toContain('Kariyer tohumu');
    expect(advanced).toContain('import-file');
    expect(html.slice(0, html.indexOf('<details'))).not.toContain('id="seed"');
    expect(html).not.toMatch(/https?:\/\//);
  });

  it('yuva özeti kulüp, sezon ve haftayı verir', () => {
    const data = makeCareer();
    data.career = { ...data.career!, userClubId: data.world.clubs[0]!.id, season: 2, calendarWeek: 9 };
    expect(slotSummary(2, data, 1)).toEqual({ slot: 2, club: data.world.clubs[0]!.name, season: 2, week: 9,
      updatedAt: 1 });
  });
});
