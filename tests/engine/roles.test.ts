import { describe, expect, it } from 'vitest';
import { roleSkill } from '../../src/engine/match/players';
import { ROLE_WEIGHTS } from '../../src/engine/match/calibration';
import { makePlayer } from './helpers';
import { ROLE_CATALOG, ROLE_IDS } from '../../src/sim/world/squad/tactics/roles';

const positions = ['GK', 'DC', 'MC', 'ST'] as const;

describe('oyuncu rol becerisi', () => {
  it('14 rolün her biri mevcut K3 mevki beceri tablosuna bağlanır', () => {
    expect(ROLE_IDS).toHaveLength(14);
    for (const role of ROLE_IDS) {
      const definition = ROLE_CATALOG[role];
      for (const position of positions) {
        const player = makePlayer(`${role}-${position}`, 8);
        expect(roleSkill(new Float64Array(Object.values(player.attributes)), position)).toBeGreaterThan(0);
        expect(definition.keyAttributes).not.toHaveProperty('consistency');
      }
    }
  });

  it('K3 becerisi öncelikli görünür mevki niteliği yükselince azalmaz', () => {
    for (const position of positions) {
      const low = makePlayer(`low-${position}`, 8);
      const high = makePlayer(`high-${position}`, 8);
      const priority = Object.keys(ROLE_WEIGHTS[position])[0]!;
      (high.attributes as Record<string, number>)[priority] = 16;
      const lowValues = new Float64Array(Object.values(low.attributes));
      const highValues = new Float64Array(Object.values(high.attributes));
      expect(roleSkill(highValues, position)).toBeGreaterThanOrEqual(roleSkill(lowValues, position));
    }
  });
});
