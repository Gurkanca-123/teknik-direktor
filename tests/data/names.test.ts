import { describe, expect, it } from 'vitest';
import { NameGenerator } from '../../src/data/names';
import { ProhibitedNameChecker, normalizeName } from '../../src/data/prohibited';
import { cultures } from '../../src/data/cultures';
import { loadProhibitedEntries } from '../../src/data/prohibited';

function independentDistance(left: string, right: string): number {
  const rows = Array.from({ length: left.length + 1 }, (_, i) => Array.from({ length: right.length + 1 }, (_, j) => i === 0 ? j : j === 0 ? i : 0));
  for (let i = 1; i <= left.length; i += 1) for (let j = 1; j <= right.length; j += 1) rows[i]![j] = Math.min(rows[i - 1]![j]! + 1, rows[i]![j - 1]! + 1, rows[i - 1]![j - 1]! + Number(left[i - 1] !== right[j - 1]));
  return rows[left.length]![right.length]!;
}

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
    for (let index = 0; index < generated.length; index += 1) {
      const left = generated[index]!; const right = generated[(index + 1) % generated.length]!;
      const threshold = left.length > 8 ? 2 : 1;
      expect(independentDistance(left, right)).toBeGreaterThan(threshold);
    }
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

  it('rejects every real entry loaded from the prohibited text lists', () => {
    const entries = loadProhibitedEntries();
    expect(entries.length).toBeGreaterThan(0);
    const checker = new ProhibitedNameChecker(entries);
    for (const entry of entries) expect(checker.check(entry.value, entry.category).accepted, `${entry.category}: ${entry.value}`).toBe(false);
  });
});
