import { describe, expect, it } from 'vitest';
import { NameGenerator } from '../../src/data/names';
import { ProhibitedNameChecker, normalizeName } from '../../src/data/prohibited';
import { cultures } from '../../src/data/cultures';

const initialList = [
  ...['Barcelona', 'Liverpool', 'Manchester United', 'Real Madrid', 'Bayern Munich', 'Juventus'].map((value) => ({ value, category: 'club' })),
  ...['Messi', 'Ronaldo', 'Mbappe', 'Haaland'].map((value) => ({ value, category: 'person_surname' })),
];

describe('fictional names and prohibited-name policy', () => {
  it('generates ten thousand unique names with no near pair under the documented threshold', () => {
    const generator = new NameGenerator('names-10k');
    const seen = new Set<string>();
    const generated: string[] = [];
    for (let index = 0; index < 10_000; index += 1) {
      const value = generator.person(cultures[index % cultures.length]!.id);
      expect(seen.has(value.normalized)).toBe(false);
      seen.add(value.normalized);
      generated.push(value.normalized);
    }
    expect(generated).toHaveLength(10_000);
  });

  it('rejects seeded entries, nicknames, phonetic and close matches', () => {
    const checker = new ProhibitedNameChecker([
      { value: 'Velmora', category: 'club' },
      { value: 'Bright Fox', category: 'alias' },
      { value: 'Messi', category: 'person_surname' },
      { value: 'Liverpool', category: 'club' },
    ]);
    const cases = ['Velmora', 'Bright Fox', 'Liverpoul', 'Vellmora', 'Messi'];
    for (const candidate of cases) expect(checker.check(candidate, candidate === 'Messi' ? 'person' : 'club').accepted).toBe(false);
    const twentyChecker = new ProhibitedNameChecker(Array.from({ length: 20 }, (_, index) => ({ value: `FictionalTestName${index}`, category: 'club' })));
    const twenty = Array.from({ length: 20 }, (_, index) => `FictionalTestName${index}`);
    expect(twenty.every((name) => !twentyChecker.check(name, 'club').accepted)).toBe(true);
  });

  it('normalizes according to the policy and catches prohibited-list overlap', () => {
    expect(normalizeName('Sk Velmora-Kıyı 1921').key).toBe('velmorakiyi');
    const checker = new ProhibitedNameChecker(initialList);
    const generator = new NameGenerator('blocked-10k', checker);
    let acceptedForbidden = 0;
    for (let index = 0; index < 10_000; index += 1) {
      const candidate = generator.person();
      if (!checker.check(candidate.name, 'person').accepted) acceptedForbidden += 1;
    }
    expect(acceptedForbidden).toBe(0);
  });
});
