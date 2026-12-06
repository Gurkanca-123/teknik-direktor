import { describe, expect, it } from 'vitest';
import { generatePlayer, generateWorldPlayers } from '../../src/data/generators/player';
import { generateWorld } from '../../src/data/generators/world';
import { countries } from '../../src/data/cultures';
import { attributeKeys } from '../../src/data/generators/player';
import { Random } from '../../src/shared/random';
import { ageFromBirthDay } from '../../src/data/generators/player/age';
import { squadScreen } from '../../src/ui/screens/squad';
import { isLocalPlayer } from '../../src/shared/nationality';

describe('oyuncu üretimi', () => {
  it('CA ile mevkiye uygun nitelik ortalaması arasında Spearman ρ ≥ 0,6 vardır', () => {
    const sample = Array.from({ length: 10_000 }, (_, index) => {
      const player = generatePlayer(index + 800_000, 'world', null, index);
      const goalkeeper = Object.hasOwn(player.positions, 'GK');
      const values = [...player.attributes].filter((_, attrIndex) => {
        const key = attributeKeys[attrIndex]!;
        const isKeeper = key.startsWith('goalkeeper_') || ['reflexes','one_on_ones','handling','distribution','command_of_area'].includes(key);
        return goalkeeper === isKeeper;
      });
      return { ca: player.ca, average: values.reduce((sum, value) => sum + value, 0) / values.length };
    });
    const ranks = (key: 'ca' | 'average') => {
      const sorted = sample.map((entry, index) => ({ value: entry[key], index })).sort((a, b) => a.value - b.value);
      const result = Array<number>(sample.length);
      sorted.forEach((entry, index) => { result[entry.index] = index; });
      return result;
    };
    const x = ranks('ca'); const y = ranks('average');
    const meanX = x.reduce((a, b) => a + b, 0) / x.length; const meanY = y.reduce((a, b) => a + b, 0) / y.length;
    const covariance = x.reduce((sum, value, index) => sum + (value - meanX) * (y[index]! - meanY), 0);
    const varianceX = x.reduce((sum, value) => sum + (value - meanX) ** 2, 0);
    const varianceY = y.reduce((sum, value) => sum + (value - meanY) ** 2, 0);
    expect(covariance / Math.sqrt(varianceX * varianceY)).toBeGreaterThanOrEqual(0.6);
  }, 30_000);

  it('uyruk kodlarını, kültüre uygun isimleri ve ikinci uyruk ayrımını üretir', () => {
    const cultureByCode = new Map<string, string>(countries.map((country) => [country.code, country.cultureId]));
    let clubPlayerCount = 0;
    let freeAgentCount = 0;
    let totalCount = 0;
    let secondNationalityCount = 0;
    const ageGroups = [0, 0, 0, 0, 0, 0];
    for (let seed = 0; seed < 100; seed += 1) {
      const world = generateWorld(seed);
      const generated = generateWorldPlayers(seed, world.country.id, world.clubs);
      const roster = generated.clubPlayers;
      clubPlayerCount += roster.length;
      freeAgentCount += generated.freeAgents.length;
      totalCount += roster.length + generated.freeAgents.length;
      const all = [...roster, ...generated.freeAgents];
      for (const player of all) {
        expect(cultureByCode.get(player.nationality)).toBe(player.cultureId);
        expect(countries.some((country) => country.code === player.nationality)).toBe(true);
        if (player.secondNationality) {
          secondNationalityCount += 1;
          expect(player.secondNationality).not.toBe(player.nationality);
        }
        const age = ageFromBirthDay(player.birthDay);
        const group = age <= 17 ? 0 : age <= 21 ? 1 : age <= 26 ? 2 : age <= 30 ? 3 : age <= 35 ? 4 : 5;
        ageGroups[group] = ageGroups[group]! + 1;
      }
      for (const club of world.clubs) {
        const players = roster.filter((player) => player.clubId === club.id);
        const localShare = players.filter((player) => isLocalPlayer(player)).length / players.length;
        expect(localShare).toBeGreaterThanOrEqual(0.65);
        expect(localShare).toBeLessThanOrEqual(0.85);
      }
    }
    expect(clubPlayerCount / 100).toBeGreaterThanOrEqual(480);
    expect(clubPlayerCount / 100).toBeLessThanOrEqual(576);
    expect(freeAgentCount / 100).toBeGreaterThanOrEqual(50);
    expect(freeAgentCount / 100).toBeLessThanOrEqual(70);
    expect(totalCount / 100).toBeGreaterThanOrEqual(540);
    expect(totalCount / 100).toBeLessThanOrEqual(640);
    expect(secondNationalityCount / totalCount).toBeGreaterThanOrEqual(0.08);
    expect(secondNationalityCount / totalCount).toBeLessThanOrEqual(0.12);
    const expectedBands = [[0.08, 0.12], [0.18, 0.24], [0.25, 0.32], [0.20, 0.26], [0.10, 0.16], [0, 0.03]] as const;
    ageGroups.forEach((count, index) => {
      const share = count / totalCount;
      expect(share).toBeGreaterThanOrEqual(expectedBands[index]![0] - 0.05);
      expect(share).toBeLessThanOrEqual(expectedBands[index]![1] + 0.05);
    });
  }, 120_000);

  it('100.000 deterministik oyuncu kimliği benzersiz ve CA/PA kanonik aralıktadır', () => {
    const ids = new Set<string>();
    for (let index = 0; index < 100_000; index += 1) {
      const player = generatePlayer(index, 'world', null, index);
      expect(player.id.length).toBeGreaterThan(0);
      expect(ids.has(player.id)).toBe(false);
      ids.add(player.id);
      expect(player.ca).toBeGreaterThanOrEqual(1);
      expect(player.pa).toBeLessThanOrEqual(100);
      expect(player.ca).toBeLessThanOrEqual(player.pa);
      expect(player.birthDay).toBeGreaterThanOrEqual(0);
      expect(player.birthDay).toBeLessThanOrEqual(25 * 52);
      expect(player.attributes).toHaveLength(49);
      expect(attributeKeys).toHaveLength(49);
    }
  }, 120_000);

  it('oyuncu üretimi rastgele akışını sabit tutar', () => {
    const a = generatePlayer(new Random(9).derive('player').int(0, 0xffffffff), 'world');
    const b = generatePlayer(new Random(9).derive('player').int(0, 0xffffffff), 'world');
    expect(a).toEqual(b);
  });

  it('kulüp kadrolarında yaş dağılımı ve genç oyuncu CA gerçekçidir', () => {
    for (let seed = 0; seed < 100; seed += 1) {
      const world = generateWorld(seed);
      const { clubPlayers } = generateWorldPlayers(seed, world.country.id, world.clubs);
      for (const club of world.clubs) {
        const roster = clubPlayers.filter((player) => player.clubId === club.id);
        const ages = roster.map((player) => ageFromBirthDay(player.birthDay));
        const screen = squadScreen({ world, players: clubPlayers, fixtures: {} }, club.id, '');
        const shownAges = [...screen.matchAll(/data-age="(\d+)"/g)].map((match) => Number(match[1]));
        expect(shownAges).toEqual(ages);
        const under19 = ages.filter((age) => age < 19).length;
        const over34 = ages.filter((age) => age >= 35).length;
        const productionAverage = ages.reduce((sum, age) => sum + age, 0) / ages.length;
        expect(productionAverage).toBeGreaterThanOrEqual(25);
        expect(productionAverage).toBeLessThanOrEqual(27);
        expect(under19).toBeLessThanOrEqual(3);
        expect(over34).toBeLessThanOrEqual(2);
        const fifteen = roster.find((player) => ageFromBirthDay(player.birthDay) === 15);
        if (fifteen) expect(fifteen.ca).toBeLessThan(roster.reduce((sum, player) => sum + player.ca, 0) / roster.length - 8);
      }
    }
  }, 120_000);

  it('10.000 üretilen oyuncuda yaş dönüşümü üretim yaşıyla aynıdır', () => {
    for (let index = 0; index < 10_000; index += 1) {
      const player = generatePlayer(index, 'world');
      const age = ageFromBirthDay(player.birthDay);
      expect(age).toBeGreaterThanOrEqual(15);
      expect(age).toBeLessThanOrEqual(40);
      expect(player.birthDay).toBe((40 - age) * 52);
    }
  }, 120_000);
});
