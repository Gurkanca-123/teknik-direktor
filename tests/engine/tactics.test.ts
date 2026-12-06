import { describe, expect, it } from 'vitest';
import { simulateMatch } from '../../src/engine/match';
import { ATTACK_PLANS, DEFENCE_PLANS, TACTIC_MATRIX } from '../../src/engine/match/calibration';
import type { TacticsInput } from '../../src/engine/match/types';
import { fmt, makeTeam, neutral } from './helpers';

describe('K6 taktik uyum matrisi (§9.1)', () => {
  it('sıfır toplamlı, ±0.08 içinde, zayıf baskınlık yok, maximin ≈ 0', () => {
    expect(TACTIC_MATRIX.length).toBe(ATTACK_PLANS.length);
    for (const row of TACTIC_MATRIX) {
      expect(row.length).toBe(DEFENCE_PLANS.length);
      expect(Math.abs(row.reduce((a, b) => a + b, 0))).toBeLessThan(1e-9);
      for (const v of row) expect(Math.abs(v)).toBeLessThanOrEqual(0.08);
    }
    for (let c = 0; c < DEFENCE_PLANS.length; c += 1) expect(Math.abs(TACTIC_MATRIX.reduce((a, row) => a + row[c]!, 0))).toBeLessThan(1e-9);
    for (let i = 0; i < TACTIC_MATRIX.length; i += 1) for (let j = 0; j < TACTIC_MATRIX.length; j += 1) {
      if (i === j) continue;
      const a = TACTIC_MATRIX[i]!; const b = TACTIC_MATRIX[j]!;
      const dominates = a.every((v, k) => v >= b[k]!) && a.some((v, k) => v > b[k]!);
      expect(dominates).toBe(false);
    }
    expect(Math.max(...TACTIC_MATRIX.map((row) => Math.min(...row)))).toBeLessThanOrEqual(0);
  });

  it('K11: en iyi / en kötü eşleşme ≈ ±0.15…0.30 gol farkı (alarm 0.10–0.40)', () => {
    const n = 6000;
    const diff = (attack: TacticsInput, defence: TacticsInput): number => {
      let d = 0;
      for (let i = 0; i < n; i += 1) {
        const out = simulateMatch({ matchId: 't', seed: `tac:${i}`, homeTeam: makeTeam('A', 10.5, { tactics: attack }), awayTeam: makeTeam('D', 10.5, { tactics: defence }), environment: neutral });
        d += out.score.homeGoals - out.score.awayGoals;
      }
      return d / n;
    };
    // Referans: matris hücresi 0.00 (hızlı geçiş × üçlü savunma). Rakibin kendi hücum bonusu her senaryoda aynı.
    const reference = diff({ attack_plan: 'fast_transition', defence_plan: 'wide_block' }, { attack_plan: 'fast_transition', defence_plan: 'back_three' });
    const best = diff({ attack_plan: 'through_balls', defence_plan: 'wide_block' }, { attack_plan: 'fast_transition', defence_plan: 'high_press' });
    const worst = diff({ attack_plan: 'short_buildup', defence_plan: 'wide_block' }, { attack_plan: 'fast_transition', defence_plan: 'high_press' });
    console.table([{ referans: fmt(reference), 'en iyi (+0.07)': fmt(best - reference), 'en kötü (−0.07)': fmt(worst - reference), hedef: '±0.15…0.30' }]);
    expect(best - reference).toBeGreaterThan(0.10);
    expect(best - reference).toBeLessThan(0.40);
    expect(worst - reference).toBeLessThan(-0.10);
    expect(worst - reference).toBeGreaterThan(-0.40);
  }, 120_000);
});
