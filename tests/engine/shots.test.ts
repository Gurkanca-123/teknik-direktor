import { describe, expect, it } from 'vitest';
import { Random } from '../../src/shared/random/random';
import { SHOT_TREE } from '../../src/engine/match/calibration';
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

describe('K2 şut ağacı (MAC_MOTORU §7.9)', () => {
  it('z̄ kalibrasyon sabiti ölçülen değerle uyumlu', () => {
    const zbar = measuredZBar();
    console.log(`z̄ ölçülen = ${zbar.toFixed(3)} (sabit ${SHOT_TREE.zBar})`);
    expect(Math.abs(zbar - SHOT_TREE.zBar)).toBeLessThan(0.02);
  });

  it('ortalama oranlar: blok ≈ 0.26, isabet/şut ≈ 0.34, ağaç gol/şut ≈ 0.099 (§12.9), gol|isabet ≈ 0.29', () => {
    const r = referenceTreeRates();
    const sotPerShot = (1 - r.block) * r.onTargetGivenUnblocked;
    console.table([{ blok: r.block, isabetBloksuz: r.onTargetGivenUnblocked, isabetSut: sotPerShot, golIsabet: r.goalGivenOnTarget, agacXg: r.reported, xgHam: r.rawXg }]);
    expect(Math.abs(r.block - 0.26)).toBeLessThan(0.01);
    expect(Math.abs(sotPerShot - 0.34)).toBeLessThan(0.01);
    expect(Math.abs(r.reported - 0.099)).toBeLessThan(0.002);
    expect(r.goalGivenOnTarget).toBeGreaterThan(0.27);
    expect(r.goalGivenOnTarget).toBeLessThan(0.32);
    expect(expectedGoalPerShot(0)).toBeCloseTo(r.reported, 6);
  });

  it('kaleci yalnız gol düğümünde; bitirici/kaleci yönleri doğru', async () => {
    const { pGoalGivenOnTarget } = await import('../../src/engine/match/shots');
    const z = SHOT_TREE.zBar;
    expect(pGoalGivenOnTarget(z, 0.5, 0.8)).toBeLessThan(pGoalGivenOnTarget(z, 0.5, 0.2));
    expect(pGoalGivenOnTarget(z, 0.8, 0.5)).toBeGreaterThan(pGoalGivenOnTarget(z, 0.2, 0.5));
    // Kaleci bileşiği 8→16 (ΔN = 0.421): kurtarış yaklaşık +4 puan (K2).
    const n8 = 7 / 19; const n16 = 15 / 19;
    const save8 = 1 - pGoalGivenOnTarget(z, 0.5, n8); const save16 = 1 - pGoalGivenOnTarget(z, 0.5, n16);
    console.log(`kurtarış (ortalama şut) kaleci 8 → 16: ${(save8 * 100).toFixed(1)}% → ${(save16 * 100).toFixed(1)}%`);
    expect(save16 - save8).toBeGreaterThan(0.03);
    expect(save16 - save8).toBeLessThan(0.05);
  });
});
