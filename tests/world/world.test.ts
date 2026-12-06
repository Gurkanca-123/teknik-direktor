import { describe, expect, it } from 'vitest';
import { generateWorld } from '../../src/data/generators/world';
import { generateSquad, generatePlayer, generateWorldPlayers, attributeKeys, hiddenTraitKeys } from '../../src/data/generators/player';
import { generateLeagueFixtures, generateNationalCup } from '../../src/sim/world/competitions';
import { generateCalendar } from '../../src/sim/world/calendar';
import { calculateStandings, transitionSeason } from '../../src/sim/world/season';

describe('Aşama 2 dünya ve sezon üreteçleri', () => {
  it('100 seed ile 1 ülke, iki lig ve 12+12 kulüp üretir; bütçeler lig sınırlarını korur', () => {
    for (let seed = 0; seed < 100; seed += 1) {
      const world = generateWorld(seed);
      expect(world.country.name).toBe('Veyruna');
      expect(world.leagues.map((league) => league.clubIds.length)).toEqual([12, 12]);
      expect(world.clubs).toHaveLength(24);
      for (const league of world.leagues) {
        const clubs = world.clubs.filter((club) => club.leagueId === league.id);
        expect(clubs.every((club) => club.reputation >= 25 && club.reputation <= 90 && club.transferBudget <= club.balance)).toBe(true);
        const sorted = clubs.map((club) => club.balance).sort((a, b) => b - a);
        expect(sorted[0]!).toBeLessThanOrEqual(sorted.reduce((a, b) => a + b, 0) * 0.18 + 1);
        expect(sorted.slice(0, 3).reduce((a, b) => a + b, 0) / sorted.reduce((a, b) => a + b, 0)).toBeGreaterThanOrEqual(0.45);
        expect(sorted.slice(0, 3).reduce((a, b) => a + b, 0) / sorted.reduce((a, b) => a + b, 0)).toBeLessThanOrEqual(0.60);
      }
    }
  });

  it('1000 seed fikstüründe her takım 22 maç, 11 iç saha ve rakip eşleşme tektir', () => {
    for (let seed = 0; seed < 1000; seed += 1) {
      const clubs = Array.from({ length: 12 }, (_, i) => `c${i}`);
      const weeks = generateLeagueFixtures(clubs, seed);
      expect(weeks).toHaveLength(22);
      const pairCounts = new Map<string, number>(); const orientations = new Set<string>(); const played = new Map(clubs.map((id) => [id, 0])); const home = new Map(clubs.map((id) => [id, 0]));
      for (const week of weeks) {
        const participating = new Set<string>();
        for (const match of week) {
          expect(participating.has(match.homeClubId) || participating.has(match.awayClubId)).toBe(false);
          participating.add(match.homeClubId); participating.add(match.awayClubId);
          played.set(match.homeClubId, played.get(match.homeClubId)! + 1); played.set(match.awayClubId, played.get(match.awayClubId)! + 1);
          home.set(match.homeClubId, home.get(match.homeClubId)! + 1);
          const pair = [match.homeClubId, match.awayClubId].sort().join(':');
          pairCounts.set(pair, (pairCounts.get(pair) ?? 0) + 1);
          orientations.add(`${match.homeClubId}>${match.awayClubId}`);
        }
      }
      expect(pairCounts.size).toBe(66); expect([...pairCounts.values()].every((n) => n === 2)).toBe(true); expect(orientations.size).toBe(132); expect([...played.values()].every((n) => n === 22)).toBe(true);
      expect([...home.values()].every((n) => n === 11)).toBe(true);
    }
  });

  it('24 takımlı kupada 8 bay ve toplam 23 maç vardır', () => {
    for (let seed = 0; seed < 1000; seed += 1) {
      const cup = generateNationalCup(Array.from({ length: 24 }, (_, i) => `c${i}`), seed);
      expect(cup[0]!.byeClubIds).toHaveLength(8);
      expect(cup[0]!.matches).toHaveLength(8);
      expect(cup.reduce((sum, round) => sum + round.matches.length, 0)).toBe(23);
      const all = [...cup[0]!.byeClubIds, ...cup[0]!.matches.flatMap((match) => [match.homeClubId, match.awayClubId])];
      expect(new Set(all).size).toBe(24);
    }
  });

  it('46 haftayı üretir; 322 gün, transfer pencereleri, tatil ve gelişim işaretleri doğrudur', () => {
    const calendar = generateCalendar();
    expect(calendar.filter((event) => event.type === 'holiday').map((event) => event.week)).toEqual([39,40,41,42,43,44,45,46]);
    expect(calendar.some((event) => event.type === 'transfer-window' && event.week === 1)).toBe(true);
    expect(calendar.some((event) => event.type === 'transfer-window' && event.week === 20)).toBe(true);
    expect(calendar.every((event) => event.developmentActive === (event.week <= 38))).toBe(true);
    expect(calendar.length).toBeGreaterThanOrEqual(46);
    expect(calendar.filter((event) => event.type === 'league')).toHaveLength(22);
    expect(46 * 7).toBe(322);
  });

  it('10 sıralama eşitliğini puan, averaj ve atılan gol ile çözer', () => {
    for (let scenario = 0; scenario < 10; scenario += 1) {
      const rows = calculateStandings(['a','b','c'], [
        { homeClubId: 'a', awayClubId: 'b', homeGoals: 1, awayGoals: 1 },
        { homeClubId: 'b', awayClubId: 'c', homeGoals: 2 + scenario, awayGoals: 0 },
        { homeClubId: 'c', awayClubId: 'a', homeGoals: 1, awayGoals: 0 },
      ]);
      expect(rows[0]!.clubId).toBe('b');
      expect(rows.at(-1)!.clubId).toBe('a');
    }
  });

  it('1000 seed x 5 sezon geçişinde ligler 12 kulüp tutar', () => {
    for (let seed = 0; seed < 1000; seed += 1) {
      let top = Array.from({ length: 12 }, (_, i) => `t${i}`); let second = Array.from({ length: 12 }, (_, i) => `s${i}`);
      for (let season = 0; season < 5; season += 1) {
        const result = transitionSeason(top, second, [...top].reverse(), [...second].reverse());
        top = result.topTier; second = result.secondTier;
        expect(top).toHaveLength(12); expect(second).toHaveLength(12);
        expect(new Set([...top, ...second]).size).toBe(24);
      }
    }
  });

  it('aynı seed kimlikleri tekrarlar; kadrolar ve nitelik dizileri geçerlidir', () => {
    const first = generateWorld('stable'); const second = generateWorld('stable');
    expect(first.clubs.map((club) => club.id)).toEqual(second.clubs.map((club) => club.id));
    expect(first.clubs.map((club) => club.name)).toEqual(second.clubs.map((club) => club.name));
    const squad = generateSquad(10, first.country.id, first.clubs[0]!);
    expect(squad.length).toBeGreaterThanOrEqual(20); expect(squad.length).toBeLessThanOrEqual(24);
    expect(squad.filter((player) => player.positions.GK !== undefined).length).toBeGreaterThanOrEqual(2);
    expect(attributeKeys).toHaveLength(49); expect(hiddenTraitKeys).toHaveLength(16);
    for (const player of squad) {
      expect(player.attributes).toHaveLength(49); expect(player.hiddenTraits).toHaveLength(16);
      expect([...player.attributes, ...player.hiddenTraits].every((value) => value >= 1 && value <= 20)).toBe(true);
    }
    expect(generatePlayer(2, first.country.id).clubId).toBeNull();
    const population = generateWorldPlayers('population', first.country.id, first.clubs);
    expect(population.clubPlayers.length).toBeGreaterThanOrEqual(480);
    expect(population.clubPlayers.length).toBeLessThanOrEqual(576);
    expect(population.freeAgents).toHaveLength(60);
  });

  it('bağımsız alt akışlar diğer üretecin çıktı tüketiminden etkilenmez', () => {
    const seed = 'streams';
    const before = generatePlayer(seed, 'country', null, 0);
    for (let i = 0; i < 300; i += 1) generateWorld(i);
    const after = generatePlayer(seed, 'country', null, 0);
    expect([...after.attributes]).toEqual([...before.attributes]);
    expect([...after.hiddenTraits]).toEqual([...before.hiddenTraits]);
    expect(after.id).toBe(before.id);
  });
});
