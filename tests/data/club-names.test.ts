import { describe, expect, it } from 'vitest';
import { generateWorld } from '../../src/data/generators/world';
import { ProhibitedNameChecker, loadProhibitedEntries } from '../../src/data/prohibited';
import { NameGenerator } from '../../src/data/names';
import { generateClubs } from '../../src/data/generators/club';
import type { League } from '../../src/data/generators/club';
import { WORLD_CONFIG } from '../../src/shared/constants';
import { cultures } from '../../src/data/cultures';

describe('kurgusal kulüp adları', () => {
  it('1000 seed boyunca kişi, soyad, şehir ve kulüp adlarında biçim sızıntısı üretmez', () => {
    const config = { ...WORLD_CONFIG, leagueCount: 1, clubsPerLeague: 4 };
    const noPlaceholderOrBadCase = (value: string, club = false) => {
      expect(value).toMatch(/^[\p{L} ]+$/u);
      for (const word of value.split(' ')) {
        if (club && (word === 'SK' || word === 'FK')) continue;
        expect(word).toMatch(/^[\p{Lu}][\p{Ll}]*$/u);
      }
    };
    let cityLetters = 0;
    let cityQ = 0;

    for (let seed = 0; seed < 1_000; seed += 1) {
      const generator = new NameGenerator(seed);
      const person = generator.personFromCulture(cultures[seed % cultures.length]!.id).name;
      const [givenName, familyName] = person.split(' ');
      noPlaceholderOrBadCase(givenName!);
      noPlaceholderOrBadCase(familyName!);
      const extraPerson = generator.personFromCulture(cultures[seed % cultures.length]!.id).name;
      for (const word of extraPerson.split(' ')) noPlaceholderOrBadCase(word);

      const league: League = {
        id: 'league', countryId: 'vey', name: 'Deneme Ligi', tier: 1,
        teamCount: config.clubsPerLeague, pointsWin: 3, rounds: 2, clubIds: [], reputation: 60,
      };
      const clubs = generateClubs(seed, 'vey', [league], config);
      for (const club of clubs) {
        expect([...club.city].filter((letter) => /\p{L}/u.test(letter)).length).toBeGreaterThanOrEqual(4);
        cityLetters += [...club.city].filter((letter) => /\p{L}/u.test(letter)).length;
        cityQ += [...club.city.toLocaleLowerCase('tr')].filter((letter) => letter === 'q').length;
        noPlaceholderOrBadCase(club.city);
        noPlaceholderOrBadCase(club.name, true);
      }
    }
    expect(cityQ / cityLetters).toBeLessThan(0.1);
  });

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
      expect(names.every((name) => /^[\p{L} ]+$/u.test(name))).toBe(true);
      expect(names.every((name) => name.split(' ').every((word) => word === 'SK' || word === 'FK' || /^[\p{Lu}][\p{Ll}]*$/u.test(word)))).toBe(true);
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
