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
