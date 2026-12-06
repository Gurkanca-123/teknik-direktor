import { getCulture, cultures, type Culture } from '../cultures';
import { loadProhibitedEntries, normalizeName, ProhibitedNameChecker } from '../prohibited';
import { Random, type Seed } from '../../shared/random';

export type NameKind = 'person' | 'club';
export interface GeneratedName { name: string; normalized: string; fallback: boolean }

function syllables(pattern: string, culture: Culture, random: Random): string {
  const parts = pattern.split('-');
  const result = parts.map((syllable, partIndex) => [...syllable].map((symbol, symbolIndex) => {
    if (symbol.toUpperCase() === 'C') {
      const consonants = [...culture.consonants].filter((letter) => letter !== 'q' || (partIndex === 0 && symbolIndex === 0 && syllable[symbolIndex + 1]?.toUpperCase() === 'V'));
      return random.pick(consonants);
    }
    if (symbol.toUpperCase() === 'V') return random.pick([...culture.vowels]);
    if (symbol.toUpperCase() === 'Q') return partIndex === 0 && symbolIndex === 0 ? 'q' : '';
    return symbol.toLocaleLowerCase('tr');
  }).join('')).join('');
  return titleCase(result);
}

function titleCase(value: string): string {
  const lower = value.toLocaleLowerCase('tr');
  return lower.charAt(0).toLocaleUpperCase('tr') + lower.slice(1);
}

export class NameGenerator {
  private readonly used = new Set<string>();
  private readonly proximityIndex = new Map<string, Set<string>>();
  private readonly random: Random;
  private readonly prohibitedChecker: ProhibitedNameChecker;
  private fallbackSequence = 0;

  constructor(seed: Seed, private readonly checker?: ProhibitedNameChecker) {
    this.random = new Random(seed).derive('names');
    this.prohibitedChecker = checker ?? new ProhibitedNameChecker(loadProhibitedEntries());
  }

  person(cultureId?: string): GeneratedName {
    for (let attempt = 0; attempt < 20; attempt += 1) {
      const firstCulture = cultureId ? getCulture(cultureId) : this.random.pick(cultures);
      const familyCulture = this.random.next() < 0.8 ? firstCulture : this.random.pick(cultures);
      const first = syllables(this.random.pick(firstCulture.givenPatterns), firstCulture, this.random);
      const family = syllables(this.random.pick(familyCulture.familyPatterns), familyCulture, this.random);
      const name = `${first} ${family}`;
      if (this.accept(name, 'person')) return { name, normalized: normalizeName(name).key, fallback: false };
    }
    return this.fallback('person');
  }

  personFromCulture(cultureId: string): GeneratedName {
    const culture = getCulture(cultureId);
    for (let attempt = 0; attempt < 20; attempt += 1) {
      const first = syllables(this.random.pick(culture.givenPatterns), culture, this.random);
      const family = syllables(this.random.pick(culture.familyPatterns), culture, this.random);
      const name = `${first} ${family}`;
      if (this.accept(name, 'person')) return { name, normalized: normalizeName(name).key, fallback: false };
    }
    return this.fallback('person');
  }

  club(): GeneratedName {
    const placeCulture = this.random.pick(cultures);
    for (let attempt = 0; attempt < 20; attempt += 1) {
      const place = syllables(this.random.pick(placeCulture.familyPatterns), placeCulture, this.random);
      const name = `${place} Spor`;
      if (this.accept(name, 'club')) return { name, normalized: normalizeName(name).key, fallback: false };
    }
    return this.fallback('club');
  }

  private accept(name: string, kind: NameKind): boolean {
    const key = normalizeName(name).key;
    if (this.used.has(key) || this.tooClose(key)) return false;
    if (!this.prohibitedChecker.check(name, kind === 'club' ? 'club' : 'person', this.used).accepted) return false;
    this.remember(key);
    return true;
  }

  private tooClose(key: string): boolean {
    if (key.length <= 4) return false;
    const limit = key.length > 8 ? 2 : 1;
    for (const variant of deletionKeys(key, limit)) {
      for (const previous of this.proximityIndex.get(variant) ?? []) {
        if (distanceAtMost(key, previous, limit)) return true;
      }
    }
    return false;
  }

  private remember(key: string): void {
    this.used.add(key);
    if (key.length <= 4) return;
    for (const variant of deletionKeys(key, key.length > 8 ? 2 : 1)) {
      const values = this.proximityIndex.get(variant) ?? new Set<string>();
      values.add(key);
      this.proximityIndex.set(variant, values);
    }
  }

  private fallback(kind: NameKind): GeneratedName {
    for (let attempt = 0; attempt < 10_000; attempt += 1) {
      this.fallbackSequence += 1;
      const name = kind === 'club' ? `Aruven ${this.fallbackSequence} Birligi` : `Aruven ${this.fallbackSequence}`;
      const key = normalizeName(name).key;
      if (!this.used.has(key) && !this.tooClose(key) && this.prohibitedChecker.check(name, kind, this.used).accepted) {
        this.remember(key);
        return { name, normalized: key, fallback: true };
      }
    }
    throw new Error('Name fallback capacity exhausted.');
  }
}

function deletionKeys(value: string, maximum: number): Set<string> {
  const keys = new Set([value]);
  let frontier = new Set([value]);
  for (let depth = 0; depth < maximum; depth += 1) {
    const next = new Set<string>();
    for (const current of frontier) {
      for (let index = 0; index < current.length; index += 1) {
        const shortened = current.slice(0, index) + current.slice(index + 1);
        if (!keys.has(shortened)) {
          keys.add(shortened);
          next.add(shortened);
        }
      }
    }
    frontier = next;
  }
  return keys;
}

function distanceAtMost(left: string, right: string, limit: number): boolean {
  if (Math.abs(left.length - right.length) > limit) return false;
  let previous = Array.from({ length: right.length + 1 }, (_, index) => index);
  for (let i = 1; i <= left.length; i += 1) {
    const current = [i];
    let rowMinimum = i;
    for (let j = 1; j <= right.length; j += 1) {
      current[j] = Math.min(current[j - 1]! + 1, previous[j]! + 1, previous[j - 1]! + Number(left[i - 1] !== right[j - 1]));
      rowMinimum = Math.min(rowMinimum, current[j]!);
    }
    if (rowMinimum > limit) return false;
    previous = current;
  }
  return previous[right.length]! <= limit;
}
