import { describe, expect, it } from 'vitest';
import { simulateMatch } from '../../src/engine/match';
import { ATTACK_PLANS, DEFENCE_PLANS, TACTIC_MATRIX } from '../../src/engine/match/calibration';
import type { TacticsInput } from '../../src/engine/match/types';
import { fmt, makeTeam, neutral } from './helpers';
import { pairedSE, sFromXg, tacticMetrics, type TacticRun } from './tacticSweep';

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

describe('T2 uç ayarlar bedelsiz değil (hepsi max / hepsi min)', () => {
  it('hepsi max: yenen gol ve kondisyon bedeli; hepsi min: atılan gol bedeli; ikisi de baskın değil', () => {
    const n = 3000;
    const all = (v: number): TacticsInput => ({
      attacking_commitment: v, tempo_intent: v, press_intensity: v, defensive_line_height: v, attack_width: v,
      possession_patience: v, pass_length_bias: 2 * v - 1, counterattack_intent: v, challenge_intensity: v,
    });
    const base = tacticMetrics({}, {}, n, 't2-extreme');
    const max = tacticMetrics(all(1), {}, n, 't2-extreme');
    const min = tacticMetrics(all(0), {}, n, 't2-extreme');
    // Gerçekleşen puan etkisi (varsayılana göre), eşli jackknife SE ile (ortak tohumlar).
    const dS = (m: TacticRun) => m.s - base.s;
    const seS = (m: TacticRun) => pairedSE(base, m, (a, b) => b.s - a.s);
    const row = (name: string, m: TacticRun) => ({
      ayar: name, 'xG atılan': fmt(m.xgFor), 'xG yenen': fmt(m.xgAgainst), 'kondisyon 90': fmt(m.condition, 1), faul: fmt(m.fouls, 2),
      'S (gerçek)': fmt(m.s, 4), 'ΔS gerçek ± SE': m === base ? '—' : `${fmt(dS(m), 4)} ± ${fmt(seS(m), 4)}`,
      '|ΔS|+2SE (≤ 0.05)': m === base ? '—' : fmt(Math.abs(dS(m)) + 2 * seS(m), 4), 'S (beklenen gol, tanı)': fmt(sFromXg(m)),
    });
    console.table([row('varsayılan', base), row('hepsi max', max), row('hepsi min', min)]);
    // Hepsi max: kazanç (atılan ↑) bedelsiz değil → yenen ↑, kondisyon en az 10 puan ↓, faul ↑.
    expect(max.xgFor).toBeGreaterThan(base.xgFor);
    expect(max.xgAgainst - base.xgAgainst).toBeGreaterThan(0.10);
    expect(base.condition - max.condition).toBeGreaterThanOrEqual(10);
    expect(max.fouls).toBeGreaterThan(base.fouls);
    // Hepsi min: daha az yenen ama atılan da belirgin ↓ (bedel), kondisyon korunur.
    expect(min.xgAgainst).toBeLessThan(base.xgAgainst);
    expect(base.xgFor - min.xgFor).toBeGreaterThan(0.10);
    expect(min.condition).toBeGreaterThan(base.condition);
    // Hiçbiri "bedava galibiyet" değil: GERÇEKLEŞEN puan etkisi küçük, iki standart hata payıyla
    // (|ΔS_gerçek| + 2·SE ≤ 0.05; TEST_PLANI §6.7 iki-SE koşulu). Beklenen-gol tabanlı ΔS ek koşul (tek ölçüt değil).
    for (const [name, m] of [['hepsi max', max], ['hepsi min', min]] as const) {
      expect(Math.abs(dS(m)) + 2 * seS(m), `${name}: |ΔS_gerçek| + 2·SE`).toBeLessThanOrEqual(0.05);
      expect(Math.abs(sFromXg(m) - sFromXg(base)), `${name}: |ΔS_xG| (ek koşul)`).toBeLessThanOrEqual(0.05);
    }
  }, 120_000);
});
