import { describe, expect, it } from 'vitest';
import { fmt, makeTeam, runMany, type Aggregate } from './helpers';

/**
 * Lig profili (orta, V0.1): eşit güçlü takımlar, ev avantajı h = 0.20 (homeAdvantage 1, crowd 0.5),
 * 9 yedekli kadrolar. Hedefler KARARLAR K1/K2/K3/K7, MAC_MOTORU §12.1, TEST_PLANI §6.2–6.3.
 * 16 000 maç: gol/maç standart hatası ≈ 0.014, ev galibiyeti ≈ 0.4 puan.
 */
const N = 16_000;
let agg: Aggregate | null = null;
const league = (): Aggregate => {
  agg ??= runMany(N, (i) => ({ matchId: `league-${i}`, seed: `league:${i}`, homeTeam: makeTeam('H', 10.5, { bench: 9 }), awayTeam: makeTeam('A', 10.5, { bench: 9 }) }));
  return agg;
};

describe('Lig ortalaması kalibrasyonu (eşit güç + ev avantajı)', () => {
  it('hedef / ölçülen tablosu ve K1/K2/K3/K7 toleransları', () => {
    const a = league();
    const n = a.n;
    const m = {
      goals: a.goals / n, shots: a.shots / n, xgPerShot: a.xg / a.shots, sotRate: a.sot / a.shots, goalPerSot: a.goals / a.sot,
      sot: a.sot / n, blockRate: a.blocked / a.shots, corners: a.corners / n, fouls: a.fouls / n, yellows: a.yellows / n,
      reds: a.reds / n, offsides: a.offsides / n, penalties: a.penalties / n, homeDiff: (a.homeGoals - a.awayGoals) / n,
      home: a.homeWin / n, draw: a.draw / n, away: a.awayWin / n, chains: a.chains / n, xgMinusGoals: (a.xg - a.goals) / n,
    };
    console.table([
      { metrik: 'Gol/maç', hedef: '3.05 (bant 2.95–3.15)', olculen: fmt(m.goals) },
      { metrik: 'Şut/maç', hedef: '29 ± 1.5', olculen: fmt(m.shots, 2) },
      { metrik: 'xG/şut (penaltı DAHİL)', hedef: '0.105 ± 0.005', olculen: fmt(m.xgPerShot, 4) },
      { metrik: 'İsabet oranı', hedef: '0.34 ± 0.015', olculen: fmt(m.sotRate, 4) },
      { metrik: 'Gol | isabet (penaltı dahil)', hedef: '0.30 ± 0.02 (kurtarış ≈ %70)', olculen: fmt(m.goalPerSot, 4) },
      { metrik: 'İsabetli şut/maç', hedef: '9.9 ± 0.7', olculen: fmt(m.sot, 2) },
      { metrik: 'Blok oranı', hedef: '≈ 0.26', olculen: fmt(m.blockRate, 3) },
      { metrik: 'Zincir/maç', hedef: '≈ 180', olculen: fmt(m.chains, 1) },
      { metrik: 'Şut/zincir', hedef: '≈ 0.16', olculen: fmt(m.shots / m.chains, 3) },
      { metrik: 'Korner', hedef: '9.2–9.9 ± 0.7', olculen: fmt(m.corners, 2) },
      { metrik: 'Faul', hedef: '22–25 ± 1.5', olculen: fmt(m.fouls, 2) },
      { metrik: 'Sarı kart', hedef: '3.3–3.7 ± 0.4', olculen: fmt(m.yellows, 2) },
      { metrik: 'Kırmızı kart', hedef: '0.03–0.20 (0.07)', olculen: fmt(m.reds, 3) },
      { metrik: 'Ofsayt', hedef: '≈ 3.8', olculen: fmt(m.offsides, 2) },
      { metrik: 'Penaltı', hedef: '≈ 0.28', olculen: fmt(m.penalties, 3) },
      { metrik: 'Ev gol farkı', hedef: '+0.30 ± 0.10', olculen: fmt(m.homeDiff) },
      { metrik: 'Ev galibiyeti', hedef: '43–49', olculen: fmt(m.home * 100, 1) },
      { metrik: 'Beraberlik', hedef: '18–28', olculen: fmt(m.draw * 100, 1) },
      { metrik: 'Deplasman galibiyeti', hedef: '28–34', olculen: fmt(m.away * 100, 1) },
      { metrik: 'xG − gol / maç', hedef: '±0.20', olculen: fmt(m.xgMinusGoals) },
    ]);
    expect(m.goals).toBeGreaterThanOrEqual(2.95);
    expect(m.goals).toBeLessThanOrEqual(3.15);
    expect(Math.abs(m.shots - 29)).toBeLessThanOrEqual(1.5);
    // K2 tek hedef: penaltılar dahil xG/şut 0.105 (ağaç-içi 0.0986 türetilmiş; bkz. shots.test.ts).
    expect(Math.abs(m.xgPerShot - 0.105)).toBeLessThanOrEqual(0.005);
    expect(Math.abs(m.sotRate - 0.34)).toBeLessThanOrEqual(0.015);
    expect(Math.abs(m.goalPerSot - 0.30)).toBeLessThanOrEqual(0.02);
    expect(Math.abs(m.sot - 9.9)).toBeLessThanOrEqual(0.7);
    expect(m.corners).toBeGreaterThanOrEqual(9.2 - 0.7);
    expect(m.corners).toBeLessThanOrEqual(9.9 + 0.7);
    expect(m.fouls).toBeGreaterThanOrEqual(22 - 1.5);
    expect(m.fouls).toBeLessThanOrEqual(25 + 1.5);
    expect(m.yellows).toBeGreaterThanOrEqual(3.3 - 0.4);
    expect(m.yellows).toBeLessThanOrEqual(3.7 + 0.4);
    expect(m.reds).toBeGreaterThanOrEqual(0.03);
    expect(m.reds).toBeLessThanOrEqual(0.20);
    expect(Math.abs(m.penalties - 0.28)).toBeLessThanOrEqual(0.06);
    expect(Math.abs(m.homeDiff - 0.30)).toBeLessThanOrEqual(0.10);
    expect(m.home).toBeGreaterThanOrEqual(0.43);
    expect(m.home).toBeLessThanOrEqual(0.49);
    expect(m.draw).toBeGreaterThanOrEqual(0.18);
    expect(m.draw).toBeLessThanOrEqual(0.28);
    expect(m.away).toBeGreaterThanOrEqual(0.28);
    expect(m.away).toBeLessThanOrEqual(0.34);
    expect(Math.abs(m.xgMinusGoals)).toBeLessThanOrEqual(0.20);
  }, 120_000);
});
