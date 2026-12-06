import { describe, expect, it } from 'vitest';
import { ATTACK_PLANS, DEFENCE_PLANS, TACTIC_MATRIX } from '../../src/engine/match/calibration';
import { simulateMatch } from '../../src/engine/match';
import type { AttackPlan } from '../../src/engine/match/types';
import { makeTeam, neutral } from './helpers';

const N = 10_000;
const better = { attack_plan: 'through_balls' as const, defence_plan: 'wide_block' as const };
const weaker = { attack_plan: 'wing_play' as const, defence_plan: 'wide_block' as const };
const opponent = { attack_plan: 'fast_transition' as const, defence_plan: 'high_press' as const };

function simulateVariant(attackPlan: AttackPlan) {
  const xg: number[] = [];
  const points: number[] = [];
  let goals = 0;
  let goalsFor = 0;
  let goalsAgainst = 0;
  let wins = 0;
  let draws = 0;
  let losses = 0;
  const own = makeTeam('same-eleven', 10.5, { tactics: { ...better, attack_plan: attackPlan } });
  const rival = makeTeam('same-rival', 10.5, { tactics: opponent });
  for (let i = 0; i < N; i += 1) {
    const result = simulateMatch({
      matchId: `tactics-${attackPlan}-${i}`, seed: `a4-06-paired-${i}`,
      homeTeam: own, awayTeam: rival, environment: neutral,
    });
    xg.push(result.diagnostics.expectedGoals[0]);
    goals += result.score.homeGoals + result.score.awayGoals;
    goalsFor += result.score.homeGoals;
    goalsAgainst += result.score.awayGoals;
    if (result.score.homeGoals > result.score.awayGoals) wins += 1;
    else if (result.score.homeGoals === result.score.awayGoals) draws += 1;
    else losses += 1;
    const score = result.score;
    points.push(score.homeGoals > score.awayGoals ? 1 : score.homeGoals === score.awayGoals ? 0.5 : 0);
  }
  return { xg, points, goals, goalsFor, goalsAgainst, wins, draws, losses };
}

function pairedSummary(a: number[], b: number[]) {
  const diffs = a.map((value, index) => value - b[index]!);
  const mean = diffs.reduce((sum, value) => sum + value, 0) / diffs.length;
  const variance = diffs.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (diffs.length - 1);
  const half = 1.96 * Math.sqrt(variance / diffs.length);
  return { mean, low: mean - half, high: mean + half };
}

describe('A4-06 taktik etkisi ölçümü ve K6/K11 kapısı', () => {
  it('K6 matris sıfır toplamlı, hücre sınırında ve baskınlıksızdır', () => {
    expect(TACTIC_MATRIX).toHaveLength(ATTACK_PLANS.length);
    for (const row of TACTIC_MATRIX) {
      expect(row).toHaveLength(DEFENCE_PLANS.length);
      expect(Math.abs(row.reduce((sum, value) => sum + value, 0))).toBeLessThan(1e-9);
      for (const cell of row) expect(Math.abs(cell)).toBeLessThanOrEqual(0.08);
    }
    for (let column = 0; column < DEFENCE_PLANS.length; column += 1) {
      const sum = TACTIC_MATRIX.reduce((total, row) => total + row[column]!, 0);
      expect(Math.abs(sum)).toBeLessThan(1e-9);
    }
    for (let a = 0; a < TACTIC_MATRIX.length; a += 1) {
      for (let b = 0; b < TACTIC_MATRIX.length; b += 1) {
        if (a === b) continue;
        expect(TACTIC_MATRIX[a]!.every((cell, column) => cell >= TACTIC_MATRIX[b]![column]!)
          && TACTIC_MATRIX[a]!.some((cell, column) => cell > TACTIC_MATRIX[b]![column]!)).toBe(false);
      }
    }
    expect(Math.max(...TACTIC_MATRIX.map((row) => Math.min(...row)))).toBeLessThanOrEqual(0.01);
  });

  it('10.000 ortak seedli maçta xG/puan farkını ve lig gol ortalamasını raporlar', () => {
    const good = simulateVariant(better.attack_plan);
    const bad = simulateVariant(weaker.attack_plan);
    const xg = pairedSummary(good.xg, bad.xg);
    const points = pairedSummary(good.points, bad.points);
    const leagueGoals = (good.goals + bad.goals) / (2 * N);
    console.table([{
      seed: 'a4-06-paired-i', matches: N, betterXg: good.xg.reduce((s, v) => s + v, 0) / N,
      weakerXg: bad.xg.reduce((s, v) => s + v, 0) / N, xgDiff: xg.mean,
      xg95: `[${xg.low.toFixed(4)}, ${xg.high.toFixed(4)}]`, pointsDiff: points.mean,
      points95: `[${points.low.toFixed(4)}, ${points.high.toFixed(4)}]`,
      betterWdl: `${good.wins}/${good.draws}/${good.losses}`,
      weakerWdl: `${bad.wins}/${bad.draws}/${bad.losses}`,
      betterGfGa: `${(good.goalsFor / N).toFixed(3)}/${(good.goalsAgainst / N).toFixed(3)}`,
      weakerGfGa: `${(bad.goalsFor / N).toFixed(3)}/${(bad.goalsAgainst / N).toFixed(3)}`,
      leagueGoals,
    }]);
    expect(xg.mean).toBeGreaterThanOrEqual(0.15);
    expect(xg.mean).toBeLessThanOrEqual(0.30);
    expect(points.low).toBeGreaterThan(0);
    expect(leagueGoals).toBeGreaterThanOrEqual(2.75);
    expect(leagueGoals).toBeLessThanOrEqual(3.44);
  }, 60_000);
});
