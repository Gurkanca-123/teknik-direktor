import { describe, expect, it } from 'vitest';
import { tacticsScreen, fitText, tacticSummary } from '../../src/ui/screens/tactics';
import { makeCareer } from '../world/match-world';
import { createDefaultTacticPackage, ROLE_CATALOG } from '../../src/sim/world/squad/tactics';
import { calculateTacticalFit } from '../../src/sim/world/squad/tactics';
import { formations } from '../../src/sim/world/squad/formations';
import { saveTactic, loadTactic } from '../../src/store/commands/tactics';

describe('taktik ekranı', () => {
  it('6 diziliş ve 14 rolü görünür, gizli nitelikleri içermez', () => {
    const data = makeCareer();
    const clubId = data.world.clubs[0]!.id;
    const html = tacticsScreen(data, clubId, createDefaultTacticPackage(clubId), '<nav></nav>');
    expect(html.match(/<option/g)?.length).toBeGreaterThanOrEqual(6 + 7 + 5);
    expect(Object.keys(ROLE_CATALOG)).toHaveLength(14);
    expect(html).not.toMatch(/hiddenTraits|\bCA\b|\bPA\b/i);
    expect(fitText(80)).toContain('çok uygun');
  });
  it('paketi kaydet ve aç işlemi içeriği aynen korur', () => {
    const data = makeCareer();
    const clubId = data.world.clubs[0]!.id;
    const tactic = createDefaultTacticPackage(clubId);
    const saved = saveTactic(data, tactic);
    expect(loadTactic(saved, clubId)).toEqual(tactic);
  });
  it('20 taktik ayarı Türkçe özet ve 0–100 uyum değeri üretir', () => {
    const data = makeCareer();
    const clubId = data.world.clubs[0]!.id;
    const attacks = [
      'short_buildup', 'long_ball', 'wing_play', 'central_attack', 'through_balls',
      'slow_buildup', 'fast_transition',
    ] as const;
    const defences = ['high_press', 'deep_block', 'back_three', 'wide_block', 'counter'] as const;
    const attackLabels = ['Kısa pasla çıkış', 'Uzun top', 'Kanat oyunu', 'Merkezden hücum',
      'Savunma arkası pas', 'Sabırlı hücum', 'Hızlı geçiş'];
    const defenceLabels = ['Önde baskı', 'Derin blok', 'Üçlü savunma', 'Geniş blok', 'Kontra atak'];
    for (let index = 0; index < 20; index += 1) {
      const tactic = createDefaultTacticPackage(clubId);
      tactic.attackPlan = attacks[index % attacks.length]!;
      tactic.defencePlan = defences[Math.floor(index / attacks.length)]!;
      const html = tacticsScreen(data, clubId, tactic, '');
      const fit = Number(html.match(/id="fit-value">(\d+)/)?.[1]);
      expect(fit).toBeGreaterThanOrEqual(0);
      expect(fit).toBeLessThanOrEqual(100);
      expect(tacticSummary(tactic)).toContain(attackLabels[index % attacks.length]!);
      expect(tacticSummary(tactic)).toContain(defenceLabels[Math.floor(index / attacks.length)]!);
      expect(html).toContain(tacticSummary(tactic));
    }
  });
  it('rol değişikliği kadro taktik uyum puanını değiştirir', () => {
    const data = makeCareer();
    const clubId = data.world.clubs[0]!.id;
    const selection = data.squadSelections![clubId]!;
    const squad = data.players.filter((player) => player.clubId === clubId);
    const lineup = formations[selection.formation].slots.flatMap((slot) => {
      const player = squad.find((item) => item.id === selection.lineup[slot.id]);
      return player ? [{ player, position: slot.position }] : [];
    });
    const original = createDefaultTacticPackage(clubId);
    const goalkeeperSlot = formations[selection.formation].slots[0]!.id;
    const changed = { ...original,
      roles: { ...original.roles, [goalkeeperSlot]: 'sweeper_goalkeeper' as const } };
    expect(calculateTacticalFit(lineup, changed)).not.toBe(calculateTacticalFit(lineup, original));
  });
});
