import { describe, expect, it } from 'vitest';
import { makeCareer } from './match-world';
import { requestedWeeklyWage } from '../../src/sim/world/management';

describe('sözleşme maaş talebi', () => {
  it('mevcut maaş ölçeğinde kalır (yenileme bedavaya gelmez, uçmaz) ve deterministiktir', () => {
    const data = makeCareer();
    const contracted = data.players.filter((player) => player.contract && player.clubId);
    for (const player of contracted) {
      const ratio = requestedWeeklyWage(player) / Math.max(100, player.contract!.wageWeekly);
      expect(ratio).toBeGreaterThanOrEqual(0.7);
      expect(ratio).toBeLessThanOrEqual(1.4);
      expect(requestedWeeklyWage(player)).toBe(requestedWeeklyWage(player));
    }
    const free = data.players.find((player) => !player.contract);
    if (free) expect(requestedWeeklyWage(free)).toBeGreaterThanOrEqual(100);
  });
});
