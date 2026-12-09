import { describe, expect, it } from 'vitest';
import { playUserMatch } from '../../src/store/commands/match-day';
import { leagueTable } from '../../src/store/projections/match-day';
import { decodeWorld, encodeWorld, type PersistedWorld } from '../../src/store/persistence';
import { generateLeagueFixtures } from '../../src/sim/world/competitions/league';
import { makeCareer } from './match-world';

describe('sezon maç döngüsü', () => {
  it('lig ve kupa takvimini işler, sonuçları tekilleştirir ve sezon sonunda geçiş yapar', () => {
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
    const played = playUserMatch(data);
    expect(played.ok, played.ok ? '' : played.message).toBe(true);
    if (!played.ok) return;
    const replay = playUserMatch(played.data, fixtureId);
    expect(replay.ok).toBe(false);
    data = played.data;
    expect(data.career?.currentWeek).toBe(6);
    expect(Object.keys(data.career?.results ?? {})).toHaveLength(12);
    expect(data.career?.results[fixtureId]).toBeDefined();
    expect(data.career?.archive.filter((entry) => (entry as { fixtureId: string }).fixtureId === fixtureId))
      .toHaveLength(1);
    const firstWeekIds = new Set(data.career?.archive.filter((entry) =>
      (entry as { season: number; week: number }).season === 1
      && (entry as { week: number }).week === 6).map((entry) => (entry as { fixtureId: string }).fixtureId));
    const expectedFirstWeekIds = new Set(Object.values(data.fixtures).flatMap((rounds) =>
      (rounds as ReturnType<typeof generateLeagueFixtures>)[0]!.map((match) => match.id)));
    expect(firstWeekIds).toEqual(expectedFirstWeekIds);
    expect(data.players.find((player) => player.id === starterId)?.condition).toBeLessThan(starterBefore.condition);
    expect(data.players.find((player) => player.id === restingBefore.id)?.condition)
      .toBe(Math.min(100, restingBefore.condition + 72));
    expect(data.players.every((player) => player.formHistory.length <= 10)).toBe(true);

    let firstWeekData: PersistedWorld | undefined = data;
    for (let step = 0; step < 30 && data.career?.season === 1; step += 1) {
      const result = playUserMatch(data);
      expect(result.ok).toBe(true);
      if (!result.ok) throw new Error(result.message);
      data = result.data;
      if (data.career?.season === 1) expect(data.career.currentWeek).toBeGreaterThan(6);
    }
    expect(data.career?.season).toBe(2);
    expect(data.career?.currentWeek).toBe(0);
    const seasonOneArchive = data.career?.archive.filter((entry) =>
      (entry as { season: number }).season === 1) ?? [];
    expect(seasonOneArchive).toHaveLength(287);
    const archivedIds = seasonOneArchive.map((entry) => (entry as { fixtureId: string }).fixtureId);
    expect(new Set(archivedIds).size).toBe(287);
    expect(new Set(archivedIds.filter((id) => !id.startsWith('cup:')))).toEqual(seasonOneFixtureIds);
    expect(leagueTable(firstWeekData!, firstWeekData!.world.leagues[0].id).every((row) => row.played === 1)).toBe(true);
    expect(data.players.every((player) => player.formHistory.length <= 10)).toBe(true);
    expect(leagueTable(data, data.world.leagues[0].id)).toHaveLength(12);
    const restored = decodeWorld(encodeWorld(data));
    expect(restored.career?.season).toBe(2);
    expect(restored.career?.archive.length).toBe(data.career?.archive.length);
  }, 60_000);
});
