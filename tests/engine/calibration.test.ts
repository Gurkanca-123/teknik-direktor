import { describe, expect, it } from 'vitest';
import { simulateMatch } from '../../src/engine/match';
import { ELO_BRIDGE } from '../../src/engine/match/calibration';
import { addResult, emptyAggregate, fmt, makeTeam, type Aggregate } from './helpers';

/**
 * Lig profili (orta, V0.1): eşit güçlü takımlar, ev avantajı h = 0.20 (homeAdvantage 1, crowd 0.5),
 * 9 yedekli kadrolar. Hedefler KARARLAR K1/K2/K3/K7, MAC_MOTORU §12.1, TEST_PLANI §6.2–6.3.
 * 20 000 maç: gol/maç standart hatası ≈ 0.014, ev galibiyeti ≈ 0.35 puan, 0-0 oranı ≈ 0.19 puan.
 * Aynı maçlar skor dağılımı testinde de kullanılır (tek koşu).
 */
const N = 20_000;
interface ScoreDist { teamHist: number[]; nilNil: number; fivePlus: number; sumT: number; sumT2: number }
let cache: { agg: Aggregate; dist: ScoreDist } | null = null;
const league = (): { agg: Aggregate; dist: ScoreDist } => {
  if (cache) return cache;
  const agg = emptyAggregate();
  const dist: ScoreDist = { teamHist: [0, 0, 0, 0, 0, 0], nilNil: 0, fivePlus: 0, sumT: 0, sumT2: 0 };
  const home = makeTeam('H', 10.5, { bench: 9 }); const away = makeTeam('A', 10.5, { bench: 9 });
  for (let i = 0; i < N; i += 1) {
    const out = simulateMatch({ matchId: `league-${i}`, seed: `league:${i}`, homeTeam: home, awayTeam: away });
    addResult(agg, out);
    const h = out.score.homeGoals; const a = out.score.awayGoals; const t = h + a;
    dist.teamHist[Math.min(5, h)]! += 1; dist.teamHist[Math.min(5, a)]! += 1;
    if (t === 0) dist.nilNil += 1;
    if (t >= 5) dist.fivePlus += 1;
    dist.sumT += t; dist.sumT2 += t * t;
  }
  cache = { agg, dist };
  return cache;
};

describe('Lig ortalaması kalibrasyonu (eşit güç + ev avantajı)', () => {
  it('hedef / ölçülen tablosu ve K1/K2/K3/K7 toleransları', () => {
    const a = league().agg;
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

  /**
   * Skor dağılımı (σ_m = 0.52 yan etkisi denetimi; σ_m K3'ten sapmadır, bkz. calibration.ts ELO_BRIDGE.gammaSigma).
   * Gerçekçilik bantları (eşit güç + ev avantajı, ≈ 3.0 gol/maç):
   *  - 0-0 oranı %6–10 (kabul = bant).
   *  - Toplam gol varyans/ortalama 1.1–1.4. Saf negatif binomda var/ort = 1 + σ_m²·(λ_ev² + λ_dep²)/(λ_ev + λ_dep):
   *    σ_m 0.52 → ≈ 1.41 (bandın üst ucu, YAPISAL), σ_m 0.30 → ≈ 1.14. Kabul = bant + 0.05 (≈ 3 SE, SE ≈ 0.017);
   *    1.40 üstü "gerçekçi bant üst ucunun dışında" olarak raporlanır (σ_m sapmasının bilinen bedeli).
   *  - 5+ gollü maç payı %15–23 (Poisson, 3.0 gol → %18.5; NB σ_m 0.52 → ≈ %21).
   *  - Takım başı 0 gol %22–32, 5+ gol ≤ %6 (Poisson λ ≈ 1.5 → %22 / %1.9; NB σ_m 0.52 → ≈ %28 / %4).
   * Sürpriz (zayıf kazanır) oranı ΔE 200 / 400: elo.test.ts / elo-b.test.ts "Z (sürpriz)" sütunu ve kabul bantları
   * (200: %14.5–21.5, 400: %4–10 — K11 kuyruğu); aynı 20 000'lik satırlar yeniden koşulmaz.
   * Tek seferlik σ_m 0.30 karşılaştırması (aynı tohumlar, 20 000 maç; test değil): 0-0 %5.9 (bandın ALTINDA),
   * var/ort 1.11, 5+ %19.5, takım 0 gol %24.3, ΔE 200 güçlü G %65.2 (K3 %60–63 bandı DIŞI), ΔE 400 sürpriz %5.2.
   */
  it('skor dağılımı: 0-0, takım gol histogramı, var/ortalama, 5+ gollü maç payı', () => {
    const { agg, dist } = league();
    const n = agg.n;
    const pct = (x: number, of = n): number => (100 * x) / of;
    const mean = dist.sumT / n;
    const varT = dist.sumT2 / n - mean * mean;
    const vm = varT / mean;
    const nil = pct(dist.nilNil);
    const five = pct(dist.fivePlus);
    const team = dist.teamHist.map((c) => pct(c, 2 * n));
    // Analitik NB referansı (ölçülen ev/deplasman ortalamalarıyla, σ_m = ELO_BRIDGE.gammaSigma).
    const lh = agg.homeGoals / n; const la = agg.awayGoals / n; const s2 = ELO_BRIDGE.gammaSigma ** 2; const k = 1 / s2;
    const p0 = (l: number): number => Math.pow(k / (k + l), k);
    const nbNil = 100 * p0(lh) * p0(la);
    const nbVm = 1 + (s2 * (lh * lh + la * la)) / (lh + la);
    const status = (v: number, lo: number, hi: number): string => (v >= lo && v <= hi ? 'bant içinde' : 'BANT DIŞI');
    console.table([
      { metrik: '0-0 oranı (%)', bant: '6–10', olculen: fmt(nil, 2), 'NB analitik': fmt(nbNil, 2), durum: status(nil, 6, 10) },
      { metrik: 'Toplam gol var/ort', bant: '1.1–1.4 (kabul ≤ 1.45)', olculen: fmt(vm, 3), 'NB analitik': fmt(nbVm, 3), durum: status(vm, 1.1, 1.4) },
      { metrik: '5+ gollü maç (%)', bant: '15–23', olculen: fmt(five, 2), 'NB analitik': '—', durum: status(five, 15, 23) },
      { metrik: 'Gol/maç', bant: '2.95–3.15', olculen: fmt(mean, 3), 'NB analitik': '—', durum: status(mean, 2.95, 3.15) },
    ]);
    console.table([{ 'takım golü': 'pay (%)', ...Object.fromEntries(team.map((v, g) => [g === 5 ? '5+' : String(g), fmt(v, 1)])) }]);
    expect(nil).toBeGreaterThanOrEqual(6);
    expect(nil).toBeLessThanOrEqual(10);
    expect(vm).toBeGreaterThanOrEqual(1.1);
    expect(vm).toBeLessThanOrEqual(1.45);
    expect(five).toBeGreaterThanOrEqual(15);
    expect(five).toBeLessThanOrEqual(23);
    expect(team[0]!).toBeGreaterThanOrEqual(22);
    expect(team[0]!).toBeLessThanOrEqual(32);
    expect(team[5]!).toBeLessThanOrEqual(6);
    expect(team.reduce((a, b) => a + b, 0)).toBeCloseTo(100, 6);
  });
});
