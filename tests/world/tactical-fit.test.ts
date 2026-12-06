import { describe, expect, it } from 'vitest';
import { attributeKeys, type Player } from '../../src/data/generators/player';
import { formations } from '../../src/sim/world/squad/formations';
import { calculateTacticalFit, createDefaultTacticPackage } from '../../src/sim/world/squad/tactics';
import { ROLE_CATALOG, ROLE_IDS, roleFit } from '../../src/sim/world/squad/tactics/roles';

function player(id: string, value: number, position: string): Player {
  const attributes = new Uint8Array(attributeKeys.length).fill(value);
  return {
    id, attributes, positions: { [position]: 95 }, hiddenTraits: new Uint8Array(16).fill(20),
  } as unknown as Player;
}

describe('kadro-taktik uyumu', () => {
  it('100 deterministik kadro/paket örneğinde 0–100 aralığında kalır', () => {
    const formation = formations['4-4-2'];
    for (let sample = 0; sample < 100; sample += 1) {
      const tactic = createDefaultTacticPackage(`club-${sample}`);
      const lineup = formation.slots.map((slot, index) => ({
        player: player(`${sample}-${index}`, 4 + (sample + index) % 17, slot.position),
        position: slot.position,
      }));
      const fit = calculateTacticalFit(lineup, tactic);
      expect(fit).toBeGreaterThanOrEqual(0);
      expect(fit).toBeLessThanOrEqual(100);
      expect(calculateTacticalFit(lineup, tactic)).toBe(fit);
    }
  });

  it('rol kataloğundaki 14 rol için role fit görünür nitelik ve mevkiyle hesaplanır', () => {
    const positions = ['GK', 'DC', 'MC', 'ST'] as const;
    for (const role of ROLE_IDS) {
      for (const position of positions) {
        expect(Object.keys(ROLE_CATALOG[role].keyAttributes).length).toBeGreaterThan(0);
        const fit = roleFit(player(`${role}-${position}`, 12, position), role, position);
        expect(fit).toBeGreaterThanOrEqual(0);
        expect(fit).toBeLessThanOrEqual(100);
      }
    }
  });

  it('56 rol/mevki eşlemesinde öncelikli nitelik 8→16 olduğunda role fit monoton artar', () => {
    const positions = ['GK', 'DC', 'MC', 'ST'] as const;
    for (const role of ROLE_IDS) {
      const key = Object.keys(ROLE_CATALOG[role].keyAttributes)[0]!;
      const keyIndex = attributeKeys.indexOf(key as (typeof attributeKeys)[number]);
      for (const position of positions) {
        const low = player(`low-${role}-${position}`, 8, position);
        const high = player(`high-${role}-${position}`, 8, position);
        high.attributes[keyIndex] = 16;
        expect(roleFit(high, role, position)).toBeGreaterThanOrEqual(roleFit(low, role, position));
      }
    }
  });

  it('uygun ve uygunsuz rol kadroları arasında en az 10 puan fark üretir', () => {
    const slots = formations['4-4-2'].slots;
    const tactic = createDefaultTacticPackage('test');
    const strong = slots.map((slot, index) => ({
      player: player(`strong-${index}`, 18, slot.position), position: slot.position,
    }));
    const weak = slots.map((slot, index) => ({
      player: player(`weak-${index}`, 4, slot.position), position: slot.position,
    }));
    expect(calculateTacticalFit(strong, tactic) - calculateTacticalFit(weak, tactic)).toBeGreaterThanOrEqual(10);
  });
});
