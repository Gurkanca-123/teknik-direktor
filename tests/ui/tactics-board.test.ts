import { describe, expect, it } from 'vitest';
import { makeCareer } from '../world/match-world';
import { formations } from '../../src/sim/world/squad/formations';
import { fitTone, slotCoordinates, suggestedFor, teamScore, defaultBoardUi }
  from '../../src/ui/screens/tactics-board';
import { tacticsScreen } from '../../src/ui/screens/tactics';
import { createDefaultTacticPackage } from '../../src/sim/world/squad/tactics';
import type { FormationId } from '../../src/sim/world/squad/types';

describe('taktik tahtası görünümü', () => {
  it('her dizilişte 11 yuva sahada, birbirinden ayrık konumda', () => {
    for (const id of Object.keys(formations) as FormationId[]) {
      const coordinates = Object.values(slotCoordinates(id));
      expect(coordinates).toHaveLength(11);
      for (const point of coordinates) {
        expect(point.x).toBeGreaterThan(0); expect(point.x).toBeLessThan(100);
        expect(point.y).toBeGreaterThan(0); expect(point.y).toBeLessThan(100);
      }
      const keys = new Set(coordinates.map((point) => `${Math.round(point.x)}:${Math.round(point.y)}`));
      expect(keys.size).toBe(11);
    }
  });

  it('kartlar, sekmeler, takım puanı ve uyum renkleri; gizli değer yok', () => {
    const data = makeCareer();
    const clubId = data.world.clubs[0]!.id;
    const selection = data.squadSelections![clubId]!;
    const tactic = createDefaultTacticPackage(clubId, selection.formation);
    const html = tacticsScreen(data, clubId, tactic, '', { ...defaultBoardUi(), tab: 'roles' });
    expect(html.match(/data-drop-slot=/g)).toHaveLength(11);
    for (const name of ['Kadro', 'Diziliş', 'Talimatlar', 'Roller']) expect(html).toContain(`>${name}</button>`);
    expect(html).toContain('data-board-panel="roles">');
    expect(html).toMatch(/data-board-panel="squad" hidden/);
    expect(html).toContain('Takım puanı');
    expect(html).not.toMatch(/hiddenTraits|currentAbility|potentialAbility|\bCA\b|\bPA\b/);
    const players = data.players.filter((player) => player.clubId === clubId);
    const score = teamScore(selection, players);
    expect(score).toBeGreaterThan(0); expect(score).toBeLessThanOrEqual(100);
    expect(fitTone(90)).toBe('good'); expect(fitTone(50)).toBe('partial'); expect(fitTone(10)).toBe('bad');
  });

  it('seçili yuva için en uygun üç kadro dışı oyuncuyu vurgular', () => {
    const data = makeCareer();
    const clubId = data.world.clubs[0]!.id;
    const selection = data.squadSelections![clubId]!;
    const players = data.players.filter((player) => player.clubId === clubId);
    const slot = formations[selection.formation].slots[0]!.id;
    const suggested = suggestedFor(selection, players, slot);
    expect(suggested.size).toBeLessThanOrEqual(3);
    for (const id of suggested) expect(Object.values(selection.lineup)).not.toContain(id);
    const html = tacticsScreen(data, clubId, createDefaultTacticPackage(clubId, selection.formation), '',
      { tab: 'squad', pick: { slot }, message: '' });
    expect(html).toContain('en uygun oyuncular vurgulandı');
    expect(html.match(/board-card[^"]*suggested/g)?.length ?? 0).toBe(suggested.size);
  });
});

describe('önerilen yedekler ve diziliş geri bildirimi', () => {
  it('her hattan ilk 11 dışı, oynayabilir en uygun oyuncuları uyum yüzdesiyle önerir', async () => {
    const { makeCareer } = await import('../world/match-world');
    const { recommendedSubs, recommendedMarkup, formationChangeText, defaultBoardUi: ui } =
      await import('../../src/ui/screens/tactics-board');
    const data = makeCareer();
    const clubId = data.world.clubs[0]!.id;
    const selection = data.squadSelections![clubId]!;
    const roster = data.players.filter((player) => player.clubId === clubId);
    const subs = recommendedSubs(selection, roster);
    expect(subs.length).toBeGreaterThan(0);
    expect(subs.length).toBeLessThanOrEqual(5);
    const starters = new Set(Object.values(selection.lineup));
    for (const item of subs) {
      expect(starters.has(item.player.id)).toBe(false);
      expect(item.fit).toBeGreaterThanOrEqual(40);
      expect(item.fit).toBeLessThanOrEqual(100);
    }
    expect(new Set(subs.map((item) => item.player.id)).size).toBe(subs.length);
    const html = recommendedMarkup(selection, roster, ui());
    expect(html).toContain('Önerilen yedekler');
    expect(html.match(/data-recommend-player=/g)).toHaveLength(subs.length);
    expect(html).toMatch(/%\d+/);
    expect(formationChangeText('4-4-2', '4-3-3', 70, 67, 61))
      .toBe('4-4-2 → 4-3-3: takım puanı 67 (−3) · taktik uyumu 61');
  });
});
