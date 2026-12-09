import { describe, expect, it } from 'vitest';
import { playUserMatch } from '../../src/store/commands/match-day';
import { leagueTable } from '../../src/store/projections/match-day';
import { decodeWorld, encodeWorld, type PersistedWorld } from '../../src/store/persistence';
import { generateLeagueFixtures } from '../../src/sim/world/competitions/league';
import { makeCareer } from './match-world';

describe('sezon maç döngüsü', () => {
  it('haftalık maçları tekilleştirir, tablo/form/kondisyonu günceller ve 22 haftada sezonu geçirir', () => {
    let data = makeCareer();
    const seasonOneFixtureIds = new Set(Object.values(data.fixtures).flatMap((rounds) =>
      (rounds as ReturnType<typeof generateLeagueFixtures>).flat().map((fixture) => fixture.id)));
    const first = Object.values(data.fixtures)[0] as ReturnType<typeof generateLeagueFixtures>;
    const homeClubId = first[0]![0]!.homeClubId;
    data.career = { ...data.career!, userClubId: homeClubId };
    const fixtureId = first[0]!.find((match) =>
      match.homeClubId === homeClubId || match.awayClubId === homeClubId)!.id;
    const selection = data.squadSelections![homeClubId]!;
    expect(Object.keys(selection.lineup)).toHaveLength(11);
    const starterId = Object.values(selection.lineup)[0]!;
    const starterBefore = data.players.find((player) => player.id === starterId)!;
    const selectedIds = new Set([...Object.values(selection.lineup), ...selection.substitutes]);
    const restingBefore = data.players.find((player) => player.clubId === homeClubId && !selectedIds.has(player.id))!;
    const played = playUserMatch(data, fixtureId);
    expect(played.ok, played.ok ? '' : played.message).toBe(true);
    if (!played.ok) return;
    const replay = playUserMatch(played.data, fixtureId);
    expect(replay.ok).toBe(false);
    data = played.data;
    expect(data.career?.currentWeek).toBe(1);
    expect(Object.keys(data.career?.results ?? {})).toHaveLength(12);
    expect(data.career?.results[fixtureId]).toBeDefined();
    expect(data.career?.archive.filter((entry) => (entry as { fixtureId: string }).fixtureId === fixtureId))
      .toHaveLength(1);
    const firstWeekIds = new Set(data.career?.archive.filter((entry) =>
      (entry as { season: number; week: number }).season === 1
      && (entry as { week: number }).week === 1).map((entry) => (entry as { fixtureId: string }).fixtureId));
    const expectedFirstWeekIds = new Set(Object.values(data.fixtures).flatMap((rounds) =>
      (rounds as ReturnType<typeof generateLeagueFixtures>)[0]!.map((match) => match.id)));
    expect(firstWeekIds).toEqual(expectedFirstWeekIds);
    expect(data.players.find((player) => player.id === starterId)?.condition).toBeLessThan(starterBefore.condition);
    expect(data.players.find((player) => player.id === restingBefore.id)?.condition)
      .toBe(Math.min(100, restingBefore.condition + 12));
    expect(data.players.every((player) => player.formHistory.length <= 10)).toBe(true);

    let firstWeekData: PersistedWorld | undefined = data;
    for (let week = 2; week <= 22; week += 1) {
      const userFixture = Object.values(data.fixtures).flatMap((rounds) =>
        (rounds as ReturnType<typeof generateLeagueFixtures>)[week - 1]!).find((match) =>
        match.homeClubId === homeClubId || match.awayClubId === homeClubId);
      const result = playUserMatch(data, userFixture!.id);
      expect(result.ok).toBe(true);
      if (!result.ok) throw new Error(result.message);
      data = result.data;
      if (week === 1) firstWeekData = data;
      if (week < 22) expect(data.career?.currentWeek).toBe(week);
    }
    expect(data.career?.season).toBe(2);
    expect(data.career?.currentWeek).toBe(0);
    const seasonOneArchive = data.career?.archive.filter((entry) =>
      (entry as { season: number }).season === 1) ?? [];
    expect(seasonOneArchive).toHaveLength(264);
    const archivedIds = seasonOneArchive.map((entry) => (entry as { fixtureId: string }).fixtureId);
    expect(new Set(archivedIds).size).toBe(264);
    expect(new Set(archivedIds)).toEqual(seasonOneFixtureIds);
    expect(leagueTable(firstWeekData!, firstWeekData!.world.leagues[0].id).every((row) => row.played === 1)).toBe(true);
    expect(data.players.every((player) => player.formHistory.length <= 10)).toBe(true);
    expect(leagueTable(data, data.world.leagues[0].id)).toHaveLength(12);
    const restored = decodeWorld(encodeWorld(data));
    expect(restored.career?.season).toBe(2);
    expect(restored.career?.archive.length).toBe(data.career?.archive.length);
  }, 60_000);
});
