import { describe, expect, it } from 'vitest';
import { Random } from '../../src/shared/random';
import { IdFactory } from '../../src/shared/ids';

describe('seeded random streams', () => {
  it('repeats one million draws exactly and is statistically balanced', () => {
    const first = new Random('world-seed');
    const second = new Random('world-seed');
    for (let block = 0; block < 100; block += 1) {
      const left = Array.from({ length: 10_000 }, () => first.next());
      const right = Array.from({ length: 10_000 }, () => second.next());
      expect(left).toEqual(right);
    }
    const random = new Random('mean-check');
    let sum = 0;
    for (let index = 0; index < 1_000_000; index += 1) sum += random.next();
    expect(Math.abs(sum / 1_000_000 - 0.5)).toBeLessThan(0.001);
  });

  it('keeps derived streams independent and weakly correlated', () => {
    const root = new Random('streams');
    const first = root.derive('clubs');
    const second = root.derive('players');
    let sumA = 0; let sumB = 0; let sumAA = 0; let sumBB = 0; let sumAB = 0;
    for (let index = 0; index < 10_000; index += 1) {
      const a = first.next(); const b = second.next();
      sumA += a; sumB += b; sumAA += a * a; sumBB += b * b; sumAB += a * b;
    }
    const covariance = sumAB / 10_000 - (sumA / 10_000) * (sumB / 10_000);
    const varianceA = sumAA / 10_000 - (sumA / 10_000) ** 2;
    const varianceB = sumBB / 10_000 - (sumB / 10_000) ** 2;
    expect(Math.abs(covariance / Math.sqrt(varianceA * varianceB))).toBeLessThan(0.02);
  });

  it('provides bounded helpers and deterministic IDs', () => {
    const random = new Random(15);
    for (let i = 0; i < 100; i += 1) expect(random.int(3, 7)).toBeGreaterThanOrEqual(3);
    expect(new Random('a').derive('x').next()).toBe(new Random('a').derive('x').next());
    expect(new IdFactory(4).next('club')).toBe(new IdFactory(4).next('club'));
    expect(new IdFactory(4).next('world')).not.toBe(new IdFactory(5).next('world'));
  });
});
