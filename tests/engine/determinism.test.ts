import { afterEach, describe, expect, it, vi } from 'vitest';
import { simulateMatch } from '../../src/engine/match';
import type { MatchInput } from '../../src/engine/match/types';
import { makeTeam } from './helpers';

const input = (seed: number | string): MatchInput => ({
  matchId: 'det', seed,
  homeTeam: makeTeam('H', 11, { bench: 9, tactics: { press_intensity: 0.8, attack_plan: 'wing_play' } }),
  awayTeam: makeTeam('A', 10, { bench: 9, tactics: { defence_plan: 'deep_block' } }),
  environment: { crowdIntensity: 0.7, referee: { strictness: 0.6 } },
});

describe('Determinizm (§2.6, TEST_PLANI §3)', () => {
  afterEach(() => vi.restoreAllMocks());

  it('aynı girdi + aynı seed → bit-bit aynı çıktı (deep equal, 20 tekrar)', () => {
    const first = simulateMatch(input(12345));
    for (let i = 0; i < 20; i += 1) expect(simulateMatch(input(12345))).toEqual(first);
    expect(JSON.stringify(simulateMatch(input('abc')))).toBe(JSON.stringify(simulateMatch(input('abc'))));
  });

  it('farklı seed → farklı maç', () => {
    const outs = [1, 2, 3, 4, 5].map((s) => JSON.stringify(simulateMatch(input(s)).events));
    expect(new Set(outs).size).toBe(5);
  });

  it('çağrı sırası sonucu etkilemez; Math.random ve Date kullanılmaz; girdi değiştirilmez', () => {
    const random = vi.spyOn(Math, 'random').mockImplementation(() => { throw new Error('Math.random used'); });
    const now = vi.spyOn(Date, 'now').mockImplementation(() => { throw new Error('Date.now used'); });
    const a = simulateMatch(input(7));
    simulateMatch(input(8));
    const frozen = input(7);
    const snapshot = JSON.stringify(frozen);
    const b = simulateMatch(frozen);
    expect(b).toEqual(a);
    expect(JSON.stringify(frozen)).toBe(snapshot);
    expect(random).not.toHaveBeenCalled();
    expect(now).not.toHaveBeenCalled();
  });
});
