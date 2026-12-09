import { describe, expect, it } from 'vitest';
import goldens from './hashes.json';
import { generateWorld } from '../../../src/data/generators/world';
import { generateLeagueFixtures } from '../../../src/sim/world/competitions';
import { NameGenerator } from '../../../src/data/names';
import { checksum, stableJson } from '../../../src/store/persistence';
const seeds = [1, 2, 3, 42, 2026] as const;
describe('simVersion v0.1 golden hashes', () => {
  it('world hashes stay stable across five seeds', () => {
    for (const seed of seeds) expect(checksum(stableJson(generateWorld(seed))), `World golden mismatch for seed ${seed}; review and run npm run golden:update`).toBe(goldens.world[String(seed) as keyof typeof goldens.world]);
  });
  it('fixture hashes stay stable across five seeds', () => {
    for (const seed of seeds) { const world = generateWorld(seed); const value = world.leagues.map((league) => generateLeagueFixtures(league.clubIds, `${seed}:${league.id}`, league.id, 1)); expect(checksum(stableJson(value)), `Fixture golden mismatch for seed ${seed}; review and run npm run golden:update`).toBe(goldens.fixtures[String(seed) as keyof typeof goldens.fixtures]); }
  });
  it('name hashes stay stable across five seeds', () => {
    for (const seed of seeds) { const names = new NameGenerator(seed); const value = Array.from({ length: 40 }, () => names.person('arel')); expect(checksum(stableJson(value)), `Name golden mismatch for seed ${seed}; review and run npm run golden:update`).toBe(goldens.names[String(seed) as keyof typeof goldens.names]); }
  });
});
