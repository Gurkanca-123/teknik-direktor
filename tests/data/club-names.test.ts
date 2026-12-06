import { describe, expect, it } from 'vitest';
import { generateWorld } from '../../src/data/generators/world';
import { ProhibitedNameChecker, loadProhibitedEntries } from '../../src/data/prohibited';

describe('kurgusal kulüp adları', () => {
  it('tohumlar farklı şehir ve kulüp adı kümeleri üretir', () => {
    const signatures = new Set<string>();
    for (let seed = 0; seed < 20; seed += 1) {
      const names = generateWorld(seed).clubs.map((club) => club.name);
      expect(new Set(names).size).toBe(24);
      signatures.add([...names].sort().join('|'));
    }
    expect(signatures.size).toBeGreaterThanOrEqual(18);
  });
  it('100 tohumda adlar benzersiz, okunaklı ve yasaklı listeden uzaktır', () => {
    const checker = new ProhibitedNameChecker(loadProhibitedEntries());
    for (let seed = 0; seed < 100; seed += 1) {
      const world = generateWorld(seed);
      const names = world.clubs.map((club) => club.name);
      expect(new Set(names).size).toBe(24);
      expect(names.every((name) => /^[\p{Lu}][\p{L}]+(?: [\p{Lu}][\p{L}]+)*$/u.test(name))).toBe(true);
      expect(names.every((name) => checker.check(name, 'club').accepted)).toBe(true);
      for (const league of world.leagues) {
        const forms = world.clubs.filter((club) => club.leagueId === league.id).map((club) => club.name.split(' ').at(-1));
        const counts = new Map<string | undefined, number>();
        for (const form of forms) counts.set(form, (counts.get(form) ?? 0) + 1);
        expect(Math.max(...counts.values())).toBeLessThanOrEqual(league.teamCount / 2);
      }
    }
  });
});
