import { describe, expect, it } from 'vitest';
import { simulateMatch } from '../../src/engine/match';
import type { MatchOutput, TacticsInput } from '../../src/engine/match/types';
import { fmt, makeTeam } from './helpers';

/** Yedeksiz takım (değişiklik yok) → 90. dakika kondisyonu doğrudan ölçülür. Saha oyuncusu ortalaması (4-4-2 koşu yükü ort. 0.53). */
function profile(tactics: TacticsInput, n = 200): { condition: number; highRecoveries: number; goalsFor: number } {
  let cond = 0; let count = 0; let hr = 0; let gf = 0;
  for (let i = 0; i < n; i += 1) {
    const out: MatchOutput = simulateMatch({ matchId: `f${i}`, seed: `fatigue:${i}`, homeTeam: makeTeam('T', 10.5, { tactics }), awayTeam: makeTeam('O'), environment: { homeAdvantage: 0 } });
    for (const f of out.fatigue) {
      if (f.team !== 0 || f.index === 0) continue;
      const ps = out.playerStats.find((p) => p.team === 0 && p.index === f.index)!;
      if (ps.minutes < 90) continue;
      cond += f.conditionEnd; count += 1;
    }
    // Yüksek top kazanımı: bu takımın presi (rakip zincirlerinde).
    hr += out.teamStats[0].highRecoveries; gf += out.score.homeGoals;
  }
  return { condition: cond / count, highRecoveries: hr / n, goalsFor: gf / n };
}

describe('K5 kondisyon ve pres bedeli', { timeout: 60_000 }, () => {
  it('90. dk kondisyon hedefleri ve yüksek pres kazanımı', () => {
    const low = profile({ tempo_intent: 0.25, press_intensity: 0.25 });
    const mid = profile({ tempo_intent: 0.5, press_intensity: 0.5 });
    const high = profile({ tempo_intent: 1, press_intensity: 1 });
    const gain = high.highRecoveries / mid.highRecoveries - 1;
    console.table([
      { profil: 'Düşük tempo / derin', hedef: '80–82', olculen: fmt(low.condition, 1), yuksekKazanim: fmt(low.highRecoveries, 2) },
      { profil: 'Orta', hedef: '70–75', olculen: fmt(mid.condition, 1), yuksekKazanim: fmt(mid.highRecoveries, 2) },
      { profil: 'Yüksek pres + tempo', hedef: '58–62', olculen: fmt(high.condition, 1), yuksekKazanim: fmt(high.highRecoveries, 2) },
      { profil: 'Yüksek pres kazanımı', hedef: '+%30–40', olculen: `${fmt(gain * 100, 1)}%`, yuksekKazanim: '' },
      { profil: 'Kondisyon farkı orta − yüksek', hedef: '12–15', olculen: fmt(mid.condition - high.condition, 1), yuksekKazanim: '' },
    ]);
    expect(low.condition).toBeGreaterThanOrEqual(79.5);
    expect(low.condition).toBeLessThanOrEqual(82.5);
    expect(mid.condition).toBeGreaterThanOrEqual(70);
    expect(mid.condition).toBeLessThanOrEqual(75);
    expect(high.condition).toBeGreaterThanOrEqual(58);
    expect(high.condition).toBeLessThanOrEqual(62);
    expect(mid.condition - high.condition).toBeGreaterThanOrEqual(12);
    expect(mid.condition - high.condition).toBeLessThanOrEqual(15.5);
    expect(gain).toBeGreaterThanOrEqual(0.25);
    expect(gain).toBeLessThanOrEqual(0.45);
  });

  it('FatigueFactor = 0.70 + 0.30·C/100; düşük kondisyonla başlayan takım daha zayıf', async () => {
    const { fatigueFactor } = await import('../../src/engine/match/players');
    expect(fatigueFactor(100)).toBe(1);
    expect(fatigueFactor(50)).toBeCloseTo(0.85, 10);
    expect(fatigueFactor(0)).toBeCloseTo(0.70, 10);
    const tired = makeTeam('T');
    const tiredTeam = { ...tired, lineup: tired.lineup.map((slot) => ({ ...slot, player: { ...slot.player, condition: 60 } })) };
    const a = simulateMatch({ matchId: 'c', seed: 9, homeTeam: tiredTeam, awayTeam: makeTeam('O'), environment: { homeAdvantage: 0 } });
    const b = simulateMatch({ matchId: 'c', seed: 9, homeTeam: makeTeam('T'), awayTeam: makeTeam('O'), environment: { homeAdvantage: 0 } });
    expect(a.diagnostics.strength[0]).toBeLessThan(b.diagnostics.strength[0]);
  });
});
