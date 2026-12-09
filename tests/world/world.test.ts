import { describe, expect, it } from 'vitest';
import { generateWorld } from '../../src/data/generators/world';
import { generateSquad, generatePlayer, generateWorldPlayers, attributeKeys, hiddenTraitKeys } from '../../src/data/generators/player';
import { generateLeagueFixtures, generateNationalCup } from '../../src/sim/world/competitions';
import { generateCalendar } from '../../src/sim/world/calendar';
import { calculateStandings, transitionSeason } from '../../src/sim/world/season';
import { Random } from '../../src/shared/random';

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
      const weeks = generateLeagueFixtures(clubs, seed, 'test-league', 1);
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
      const random = new Random(seed).derive('cup-results');
      const winners = new Map<string, string>();
      const cup = generateNationalCup(Array.from({ length: 24 }, (_, i) => `c${i}`), seed, (_round, homeClubId, awayClubId) => {
        const homeGoals = random.int(0, 4); const awayGoals = random.int(0, 4);
        const winnerClubId = homeGoals === awayGoals ? random.pick([homeClubId, awayClubId]) : homeGoals > awayGoals ? homeClubId : awayClubId;
        winners.set(`${homeClubId}:${awayClubId}`, winnerClubId);
        return { homeGoals, awayGoals, winnerClubId };
      });
      expect(cup[0]!.byeClubIds).toHaveLength(8);
      expect(cup[0]!.matches).toHaveLength(8);
      expect(cup.reduce((sum, round) => sum + round.matches.length, 0)).toBe(23);
      const all = [...cup[0]!.byeClubIds, ...cup[0]!.matches.flatMap((match) => [match.homeClubId, match.awayClubId])];
      expect(new Set(all).size).toBe(24);
      const expectedParticipants = [24, 16, 8, 4, 2];
      const eliminated = new Set<string>();
      for (const [index, round] of cup.entries()) {
        const participants = [...round.byeClubIds, ...round.matches.flatMap((match) => [match.homeClubId, match.awayClubId])];
        expect(participants).toHaveLength(expectedParticipants[index]!);
        expect(new Set(participants).size).toBe(participants.length);
        const roundWinners = round.matches.map((match) => winners.get(`${match.homeClubId}:${match.awayClubId}`)!);
        for (const match of round.matches) {
          const winner = winners.get(`${match.homeClubId}:${match.awayClubId}`)!;
          const loser = winner === match.homeClubId ? match.awayClubId : match.homeClubId;
          expect(eliminated.has(loser)).toBe(false); eliminated.add(loser);
        }
        const next = cup[index + 1];
        if (next) expect([...next.byeClubIds, ...next.matches.flatMap((match) => [match.homeClubId, match.awayClubId])]).toEqual(expect.arrayContaining([...round.byeClubIds, ...roundWinners]));
      }
      expect(eliminated.size).toBe(23);
      const final = cup.at(-1)!.matches[0]!;
      const champion = winners.get(`${final.homeClubId}:${final.awayClubId}`)!;
      expect(Array.from({ length: 24 }, (_, index) => `c${index}`).filter((id) => !eliminated.has(id))).toEqual([champion]);
    }
  });

  it('küçük dört takımlı lig ve kupa yapılandırması çalışır', () => {
    const clubs = ['a', 'b', 'c', 'd'];
    const weeks = generateLeagueFixtures(clubs, 3, 'test-league', 1);
    expect(weeks).toHaveLength(6);
    expect(weeks.every((week) => week.length === 2)).toBe(true);
    const cup = generateNationalCup(clubs, 3, (_round, homeClubId, awayClubId) => ({ homeGoals: homeClubId < awayClubId ? 1 : 0, awayGoals: homeClubId < awayClubId ? 0 : 1 }), clubs.length);
    expect(cup).toHaveLength(2);
    expect(cup.reduce((total, round) => total + round.matches.length, 0)).toBe(3);
  });

  it('46 haftayı üretir; 322 gün, transfer pencereleri, tatil ve gelişim işaretleri doğrudur', () => {
    const calendar = generateCalendar();
    expect(calendar.filter((event) => event.type === 'holiday').map((event) => event.week)).toEqual([39,40,41,42,43,44,45,46]);
    expect(calendar.some((event) => event.type === 'transfer-window' && event.week === 1)).toBe(true);
    expect(calendar.some((event) => event.type === 'transfer-window' && event.week === 20)).toBe(true);
    expect(calendar.every((event) => event.developmentActive === (event.week <= 38))).toBe(true);
    expect(new Set(calendar.map((event) => event.week)).size).toBe(46);
    expect(new Set(calendar.map((event) => `${event.week}:${event.type}`)).size).toBe(calendar.length);
    expect(calendar.filter((event) => event.type === 'league')).toHaveLength(22);
    expect(Math.max(...calendar.map((event) => event.week)) * 7).toBe(322);
    expect(calendar.filter((event) => event.type === 'transfer-window').map((event) => event.week)).toEqual([...Array.from({ length: 9 }, (_, index) => index + 1), 17, 18, 19, 20]);
    expect(calendar.some((event) => event.type === 'season-end' && event.week === 32)).toBe(false);
    expect(calendar.filter((event) => event.type === 'cup' && event.week === 32)).toHaveLength(1);
  });

  it('10 sıralama eşitliğini puan, averaj ve atılan gol ile çözer', () => {
    const cases = [
      { results: [{homeClubId:'a',awayClubId:'b',homeGoals:2,awayGoals:0},{homeClubId:'b',awayClubId:'c',homeGoals:1,awayGoals:0},{homeClubId:'c',awayClubId:'a',homeGoals:1,awayGoals:0}], expected:['a','c','b'] },
      { results: [{homeClubId:'a',awayClubId:'b',homeGoals:1,awayGoals:0},{homeClubId:'b',awayClubId:'c',homeGoals:2,awayGoals:0},{homeClubId:'c',awayClubId:'a',homeGoals:1,awayGoals:0}], expected:['b','a','c'] },
      { results: [{homeClubId:'a',awayClubId:'b',homeGoals:1,awayGoals:1},{homeClubId:'b',awayClubId:'c',homeGoals:2,awayGoals:2},{homeClubId:'c',awayClubId:'a',homeGoals:3,awayGoals:3}], expected:['c','a','b'] },
      { results: [{homeClubId:'a',awayClubId:'b',homeGoals:0,awayGoals:0},{homeClubId:'b',awayClubId:'c',homeGoals:1,awayGoals:1},{homeClubId:'c',awayClubId:'a',homeGoals:2,awayGoals:2}], expected:['c','a','b'] },
      { results: [{homeClubId:'a',awayClubId:'b',homeGoals:1,awayGoals:1},{homeClubId:'b',awayClubId:'c',homeGoals:1,awayGoals:1},{homeClubId:'c',awayClubId:'a',homeGoals:1,awayGoals:1}], expected:['a','b','c'] },
      { results: [{homeClubId:'b',awayClubId:'a',homeGoals:1,awayGoals:1},{homeClubId:'c',awayClubId:'b',homeGoals:1,awayGoals:1},{homeClubId:'a',awayClubId:'c',homeGoals:1,awayGoals:1}], expected:['a','b','c'] },
      { results: [{homeClubId:'a',awayClubId:'b',homeGoals:3,awayGoals:2},{homeClubId:'b',awayClubId:'c',homeGoals:0,awayGoals:0},{homeClubId:'c',awayClubId:'a',homeGoals:0,awayGoals:0}], expected:['a','c','b'] },
      { results: [{homeClubId:'a',awayClubId:'b',homeGoals:0,awayGoals:1},{homeClubId:'b',awayClubId:'c',homeGoals:1,awayGoals:0},{homeClubId:'c',awayClubId:'a',homeGoals:0,awayGoals:0}], expected:['b','a','c'] },
      { results: [{homeClubId:'a',awayClubId:'b',homeGoals:2,awayGoals:2},{homeClubId:'b',awayClubId:'c',homeGoals:4,awayGoals:4},{homeClubId:'c',awayClubId:'a',homeGoals:3,awayGoals:3}], expected:['c','b','a'] },
      { results: [{homeClubId:'a',awayClubId:'b',homeGoals:0,awayGoals:0},{homeClubId:'b',awayClubId:'c',homeGoals:0,awayGoals:0},{homeClubId:'c',awayClubId:'a',homeGoals:0,awayGoals:0}], expected:['a','b','c'] },
    ];
    expect(new Set(cases.map((scenario) => JSON.stringify(scenario.results))).size).toBe(10);
    for (const scenario of cases) {
      const rows = calculateStandings(['a','b','c'], scenario.results);
      expect(rows.map((row) => row.clubId)).toEqual(scenario.expected);
    }
  });

  it('1000 seed x 5 sezon geçişinde ligler 12 kulüp tutar', () => {
    for (let seed = 0; seed < 1000; seed += 1) {
      let top = Array.from({ length: 12 }, (_, i) => `t${i}`); let second = Array.from({ length: 12 }, (_, i) => `s${i}`);
      for (let season = 0; season < 5; season += 1) {
        const random = new Random(`${seed}:${season}`).derive('season-results');
        const topFixtures = generateLeagueFixtures(top, `${seed}:${season}:top`, 'top', season);
        const secondFixtures = generateLeagueFixtures(second, `${seed}:${season}:second`, 'second', season);
        const toResults = (weeks: ReturnType<typeof generateLeagueFixtures>) => weeks.flatMap((week) => week.map((match) => ({ ...match, homeGoals: random.int(0, 5), awayGoals: random.int(0, 5) })));
        const topTable = calculateStandings(top, toResults(topFixtures)).map((row) => row.clubId);
        const secondTable = calculateStandings(second, toResults(secondFixtures)).map((row) => row.clubId);
        const expectedPromoted = new Set(secondTable.slice(0,2)); const expectedRelegated = new Set(topTable.slice(-2));
        const result = transitionSeason(top, second, topTable, secondTable);
        top = result.topTier; second = result.secondTier;
        expect(top).toHaveLength(12); expect(second).toHaveLength(12);
        expect(new Set([...top, ...second]).size).toBe(24);
        expect([...expectedPromoted].every((id) => top.includes(id))).toBe(true);
        expect([...expectedRelegated].every((id) => !top.includes(id))).toBe(true);
        expect([...expectedRelegated].every((id) => second.includes(id))).toBe(true);
        expect([...expectedPromoted].every((id) => !second.includes(id))).toBe(true);
      }
    }
  });

  it('season transition rejects tables with foreign or duplicated membership', () => {
    const top = Array.from({ length: 12 }, (_, index) => `t${index}`);
    const second = Array.from({ length: 12 }, (_, index) => `s${index}`);
    expect(() => transitionSeason(top, second, [...top.slice(1), 'outsider'], second)).toThrow();
    expect(() => transitionSeason(top, second, [...top.slice(1), top[1]!], second)).toThrow();
    expect(() => transitionSeason(top, second, top, [...second.slice(1), 'outsider'])).toThrow();
  });

  it('aynı seed kimlikleri tekrarlar; kadrolar ve nitelik dizileri geçerlidir', () => {
    const first = generateWorld('stable'); const second = generateWorld('stable');
    expect(first.clubs.map((club) => club.id)).toEqual(second.clubs.map((club) => club.id));
    expect(first.clubs.map((club) => club.name)).toEqual(second.clubs.map((club) => club.name));
    const squad = generateSquad(10, first.country.id, first.clubs[0]!);
    expect(squad.length).toBeGreaterThanOrEqual(20); expect(squad.length).toBeLessThanOrEqual(24);
    expect(squad.filter((player) => player.positions.GK !== undefined).length).toBeGreaterThanOrEqual(2);
    expect(squad.filter((player) => player.positions.GK !== undefined).length).toBeLessThanOrEqual(3);
    expect(squad.filter((player) => ['DC','DL','DR'].some((position) => player.positions[position as keyof typeof player.positions] !== undefined)).length).toBeGreaterThanOrEqual(5);
    expect(squad.filter((player) => ['DM','MC','ML','MR','AMC'].some((position) => player.positions[position as keyof typeof player.positions] !== undefined)).length).toBeGreaterThanOrEqual(7);
    expect(squad.filter((player) => player.positions.ST !== undefined).length).toBeGreaterThanOrEqual(2);
    expect(attributeKeys).toHaveLength(49); expect(hiddenTraitKeys).toHaveLength(16);
    for (const player of squad) {
      expect(player.attributes).toHaveLength(49); expect(player.hiddenTraits).toHaveLength(16);
      expect([...player.attributes, ...player.hiddenTraits].every((value) => value >= 1 && value <= 20)).toBe(true);
      if (player.positions.GK !== undefined) expect(Object.keys(player.positions)).toEqual(['GK']);
      else expect(Object.keys(player.positions)).not.toContain('GK');
      expect(player.givenName[0]).toBe(player.givenName[0]!.toLocaleUpperCase('tr'));
      expect(player.familyName[0]).toBe(player.familyName[0]!.toLocaleUpperCase('tr'));
    }
    expect(generatePlayer(42, first.country.id, null, 0).id).not.toBe(generatePlayer(42, first.country.id, null, 1).id);
    expect([...attributeKeys]).toEqual(['passing','first_touch','dribbling','dribbling_technique','shooting','finishing','long_shots','crossing','long_passing','technique','marking','tackling','duelling','aerial_ability','set_piece_taking','penalties','versatility','decision_making','vision','composure','anticipation','off_the_ball','positioning','concentration','work_rate','bravery','teamwork','leadership','determination','creativity','aggression','acceleration','pace','agility','balance','strength','stamina','jumping','natural_fitness','injury_resistance','reflexes','goalkeeper_positioning','one_on_ones','handling','goalkeeper_aerial_ability','distribution','command_of_area','goalkeeper_decision_making','goalkeeper_agility']);
    expect([...hiddenTraitKeys]).toEqual(['pressure_resilience','big_match_temperament','consistency','injury_proneness','professionalism','ambition','loyalty','discipline','temperament','exclusion_sensitivity','confidence_stability','openness_to_learning','greed','adaptability','competitiveness','promise_sensitivity']);
    expect(generatePlayer(2, first.country.id).clubId).toBeNull();
    const population = generateWorldPlayers('population', first.country.id, first.clubs);
    expect(population.clubPlayers.length).toBeGreaterThanOrEqual(480);
    expect(population.clubPlayers.length).toBeLessThanOrEqual(576);
    expect(population.freeAgents).toHaveLength(60);
    for (const club of first.clubs) {
      const roster = population.clubPlayers.filter((player) => player.clubId === club.id);
      expect(roster.filter((player) => player.positions.GK !== undefined).length).toBeGreaterThanOrEqual(2);
      expect(roster.filter((player) => player.positions.GK !== undefined).length).toBeLessThanOrEqual(3);
      expect(roster.filter((player) => ['DC','DL','DR'].some((position) => player.positions[position as keyof typeof player.positions] !== undefined)).length).toBeGreaterThanOrEqual(4);
      expect(roster.filter((player) => ['DM','MC','ML','MR','AMC'].some((position) => player.positions[position as keyof typeof player.positions] !== undefined)).length).toBeGreaterThanOrEqual(5);
      expect(roster.filter((player) => player.positions.ST !== undefined).length).toBeGreaterThanOrEqual(2);
    }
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
