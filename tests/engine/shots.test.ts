import { describe, expect, it } from 'vitest';
import { Random } from '../../src/shared/random/random';
import { EVENT_PROFILE, SHOT_LOCATION, SHOT_TREE } from '../../src/engine/match/calibration';

const fmt4 = (v: number): string => v.toFixed(4);
import {
  expectedGoalPerShot, measuredZBar, openingAngle, pBlock, pOnTarget, rawXg, referenceTreeRates, sampleShotContext, zXg,
} from '../../src/engine/match/shots';

const xgAt = (x: number, y: number, pressure = 0.3, blockers = 0.2): number => {
  const theta = openingAngle(x, y);
  return rawXg(zXg(theta, Math.hypot(x, y), pressure, blockers));
};

describe('K1 xG lojiti (MAC_MOTORU §7.8)', () => {
  it('referans noktalar ±0.01', () => {
    const rows: [string, number, number, number][] = [
      ['6 m merkez', 6, 0, 0.40], ['11 m merkez', 11, 0, 0.21], ['16 m merkez', 16, 0, 0.11],
      ['16 m kanat (y=12)', 16, 12, 0.06], ['25 m merkez', 25, 0, 0.037], ['30 m merkez', 30, 0, 0.020],
    ];
    const table = rows.map(([label, x, y, target]) => ({ konum: label, hedef: target, olculen: Number(xgAt(x, y).toFixed(3)) }));
    console.table(table);
    for (const row of table) expect(Math.abs(row.olculen - row.hedef)).toBeLessThanOrEqual(0.01);
    expect(openingAngle(16, 0)).toBeCloseTo(0.45, 2);
  });

  it('T8 baskı 0.1/0.3/0.5/0.7 duyarlılığı (penaltı noktası, Blockers 0.2)', () => {
    const pressures = [0.1, 0.3, 0.5, 0.7];
    const xgTarget = [0.24, 0.21, 0.19, 0.17];
    const blockTarget = [0.23, 0.24, 0.26, 0.28];
    const table = pressures.map((p, i) => {
      const z = zXg(openingAngle(11, 0), 11, p, 0.2);
      return { pressure: p, xg: Number(rawXg(z).toFixed(3)), xgHedef: xgTarget[i], pBlock: Number(pBlock(p, 0.2).toFixed(3)), blokHedef: blockTarget[i], pIsabet: Number(pOnTarget(0.5, p, z).toFixed(3)) };
    });
    console.table(table);
    table.forEach((row, i) => {
      expect(Math.abs(row.xg - xgTarget[i]!)).toBeLessThanOrEqual(0.01);
      expect(Math.abs(row.pBlock - blockTarget[i]!)).toBeLessThanOrEqual(0.01);
      if (i > 0) expect(row.pIsabet).toBeLessThan(table[i - 1]!.pIsabet);
    });
  });
});

describe('K1 şut konumu dağılımı (T9)', () => {
  it('ortalama d ≈ 18.5 m, θ ≈ 0.41 rad, |y| ≤ 30, xG_ham ≈ 0.105', () => {
    const rng = new Random('t9-shot-distribution');
    const n = 100_000;
    let d = 0; let theta = 0; let raw = 0; let maxY = 0; let x = 0;
    for (let i = 0; i < n; i += 1) {
      const s = sampleShotContext(rng);
      d += s.d; theta += s.theta; x += s.x; maxY = Math.max(maxY, Math.abs(s.y));
      raw += rawXg(zXg(s.theta, s.d, s.pressure, s.blockers));
    }
    const row = { x: x / n, d: d / n, theta: theta / n, xgHam: raw / n, maxAbsY: maxY };
    console.table([row]);
    expect(row.x).toBeCloseTo(16.5, 0);
    expect(Math.abs(row.d - 18.5)).toBeLessThanOrEqual(0.5);
    expect(Math.abs(row.theta - 0.41)).toBeLessThanOrEqual(0.02);
    expect(Math.abs(row.xgHam - 0.105)).toBeLessThanOrEqual(0.005);
    expect(row.maxAbsY).toBeLessThanOrEqual(30);
  });
});

/** Standart normal CDF (Abramowitz–Stegun 7.1.26 erf; hata < 1.5e-7). */
function phiCdf(z: number): number {
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  const erf = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return z >= 0 ? 0.5 * (1 + erf) : 0.5 * (1 - erf);
}

describe('K1 şut konumu dağılım testleri (TEST_PLANI T9: KS + y standart sapması)', () => {
  const n = 100_000;
  const rng = new Random('t9-ks-distribution');
  const xs = new Float64Array(n); const ys = new Float64Array(n);
  for (let i = 0; i < n; i += 1) { const s = sampleShotContext(rng); xs[i] = s.x; ys[i] = s.y; }

  it('x − 5.5 ~ Gamma(2, 5.5): Kolmogorov–Smirnov D ≤ 0.02', () => {
    const t = Array.from(xs, (x) => x - SHOT_LOCATION.xOffset).sort((a, b) => a - b);
    const scale = SHOT_LOCATION.xGammaScale;
    // Gamma(2, θ) CDF: 1 − e^{−t/θ}(1 + t/θ)
    const cdf = (v: number): number => (v <= 0 ? 0 : 1 - Math.exp(-v / scale) * (1 + v / scale));
    let d = 0;
    for (let i = 0; i < n; i += 1) {
      const f = cdf(t[i]!);
      d = Math.max(d, Math.abs(f - i / n), Math.abs((i + 1) / n - f));
    }
    console.log(`KS D = ${d.toFixed(5)} (n = ${n}; eşik 0.02; %95 kritik değer ≈ ${(1.36 / Math.sqrt(n)).toFixed(4)})`);
    expect(t[0]!).toBeGreaterThanOrEqual(0);
    expect(d).toBeLessThanOrEqual(0.02);
  });

  it('x dilimlerinde sd(y) = 6 + 0.15x (|y| ≤ 30 kesik normal düzeltmesiyle) ± %3, ort(y) ≈ 0', () => {
    const edges = [5.5, 10, 14, 18, 24, 32, 80];
    const rows = [];
    for (let s = 0; s + 1 < edges.length; s += 1) {
      let count = 0; let sum = 0; let sumSq = 0; let expVar = 0; let sdPlain = 0;
      for (let i = 0; i < n; i += 1) {
        const x = xs[i]!;
        if (x < edges[s]! || x >= edges[s + 1]!) continue;
        const y = ys[i]!;
        const sigma = SHOT_LOCATION.ySdBase + SHOT_LOCATION.ySdPerX * x;
        const a = SHOT_LOCATION.yMaxAbs / sigma;
        const pdf = Math.exp(-0.5 * a * a) / Math.sqrt(2 * Math.PI);
        expVar += sigma * sigma * (1 - (2 * a * pdf) / (2 * phiCdf(a) - 1));
        sdPlain += sigma;
        count += 1; sum += y; sumSq += y * y;
      }
      const mean = sum / count;
      const sd = Math.sqrt(sumSq / count - mean * mean);
      const expected = Math.sqrt(expVar / count);
      rows.push({ dilim: `${edges[s]}–${edges[s + 1]} m`, n: count, 'ort(y)': mean.toFixed(3), 'sd(y)': sd.toFixed(3), 'hedef (kesik)': expected.toFixed(3), '6+0.15x (kesiksiz)': (sdPlain / count).toFixed(3), 'oran': (sd / expected).toFixed(4) });
      expect(count).toBeGreaterThan(1000);
      expect(Math.abs(sd / expected - 1)).toBeLessThanOrEqual(0.03);
      expect(Math.abs(mean)).toBeLessThanOrEqual(4 * expected / Math.sqrt(count));
    }
    console.table(rows);
  });
});

describe('K2 şut ağacı (MAC_MOTORU §7.9)', () => {
  it('z̄ kalibrasyon sabiti ölçülen değerle uyumlu', () => {
    const zbar = measuredZBar();
    console.log(`z̄ ölçülen = ${zbar.toFixed(3)} (sabit ${SHOT_TREE.zBar})`);
    expect(Math.abs(zbar - SHOT_TREE.zBar)).toBeLessThan(0.02);
  });

  /**
   * TEK BAĞLAYICI HEDEF: xG/şut = 0.105, PENALTILAR DAHİL (maçtaki tüm şutlar; K7: 29 şutun 0.28'i penaltı,
   * penaltı xG 0.76 → gol olasılığı ortalama oyuncu/kaleci ile 0.755). Ağaç (penaltı HARİÇ) ortalaması bundan
   * TÜRETİLİR: (29·0.105 − 0.28·0.755)/28.72 ≈ 0.0986 — ayrı hedef değildir. Gol | isabet hedefi de penaltı dahil
   * ≈ 0.30 (kurtarış ≈ %70, K2). Maç düzeyindeki aynı ölçüm: calibration.test.ts.
   */
  it('K2 oranları: blok ≈ 0.26, isabet/şut ≈ 0.34; xG/şut (penaltı DAHİL) = 0.105 ± 0.002', () => {
    const r = referenceTreeRates();
    const sotPerShot = (1 - r.block) * r.onTargetGivenUnblocked;
    const treeShots = 28.72; const pens = 0.28; const penGoal = 0.755; const penOnTarget = 0.755 + 0.245 * 0.65;
    const xgInclPen = (treeShots * r.reported + pens * EVENT_PROFILE.penalty.xg) / (treeShots + pens);
    const goalsInclPen = treeShots * r.reported + pens * penGoal;
    const goalPerSotInclPen = goalsInclPen / (treeShots * sotPerShot + pens * penOnTarget);
    console.table([{
      blok: fmt4(r.block), isabetBloksuz: fmt4(r.onTargetGivenUnblocked), isabetSut: fmt4(sotPerShot), 'gol|isabet (ağaç)': fmt4(r.goalGivenOnTarget),
      'xG/şut ağaç (pen. hariç, türetilmiş)': fmt4(r.reported), 'xG/şut pen. DAHİL (hedef 0.105)': fmt4(xgInclPen),
      'gol|isabet pen. dahil (≈0.30)': fmt4(goalPerSotInclPen), '29 şut → gol': goalsInclPen.toFixed(2),
    }]);
    expect(Math.abs(r.block - 0.26)).toBeLessThan(0.01);
    expect(Math.abs(sotPerShot - 0.34)).toBeLessThan(0.01);
    expect(Math.abs(xgInclPen - 0.105)).toBeLessThanOrEqual(0.002);
    expect(Math.abs(goalPerSotInclPen - 0.30)).toBeLessThanOrEqual(0.02);
    expect(Math.abs(goalsInclPen - 3.05)).toBeLessThanOrEqual(0.10);
    expect(expectedGoalPerShot(0)).toBeCloseTo(r.reported, 6);
  });

  it('kaleci yalnız gol düğümünde; bitirici/kaleci yönleri doğru', async () => {
    const { pGoalGivenOnTarget } = await import('../../src/engine/match/shots');
    const z = SHOT_TREE.zBar;
    expect(pGoalGivenOnTarget(z, 0.5, 0.8)).toBeLessThan(pGoalGivenOnTarget(z, 0.5, 0.2));
    expect(pGoalGivenOnTarget(z, 0.8, 0.5)).toBeGreaterThan(pGoalGivenOnTarget(z, 0.2, 0.5));
    // Kaleci bileşiği 8→16 (ΔN = 0.421), z = z̄ şutunda: eski K2 sabiti c = −0.806 ile %67.1 → %71.1 (+4.0) idi (KARARLAR K2 artık −1.34 ve ≈ +3.0 yazar);
    // c = −1.34 ile taban kurtarış daha yüksek (%78.3) olduğundan σ eğimi azalır → +3.0 puan. Maç düzeyi etki
    // (kaleci tüm bileşenler 8→16) role-elo.test.ts'de ölçülür (≈ +40 Elo, ≤ +50).
    const n8 = 7 / 19; const n16 = 15 / 19;
    const save8 = 1 - pGoalGivenOnTarget(z, 0.5, n8); const save16 = 1 - pGoalGivenOnTarget(z, 0.5, n16);
    console.log(`kurtarış (ortalama şut) kaleci 8 → 16: ${(save8 * 100).toFixed(1)}% → ${(save16 * 100).toFixed(1)}%`);
    expect(save16 - save8).toBeGreaterThan(0.03);
    expect(save16 - save8).toBeLessThan(0.05);
  });
});
