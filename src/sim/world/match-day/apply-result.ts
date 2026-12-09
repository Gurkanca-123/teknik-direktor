import { MATCH_ARCHIVE_LIMIT, SIM_VERSION } from '../../../shared/constants';
import { archiveEntry } from './service';
import { summarizeMatch } from './summary';
import { explainMatch } from './explanation';
import type { Fixture, MatchDayWorld, StoredResult } from './types';
import type { MatchOutput } from '../../../engine/match';

export function applyMatchResult(
  data: MatchDayWorld,
  fixture: Fixture,
  output: MatchOutput,
  tacticalFit: [number, number],
  includeInLeagueTable = true,
  excludePlayerStateIds: ReadonlySet<string> = new Set(),
): MatchDayWorld {
  const career = data.career ?? { season: 1, currentWeek: 0, results: {}, archive: [] };
  const result: StoredResult = {
    fixtureId: fixture.id,
    homeClubId: fixture.homeClubId,
    awayClubId: fixture.awayClubId,
    ...output.score,
  };
  const results = includeInLeagueTable ? { ...career.results, [fixture.id]: result } : career.results;
  const fatigue = new Map(output.fatigue.map((item) => [item.playerId, item.conditionEnd]));
  const grades = new Map(output.playerStats.map((item) => [
    item.playerId,
    Math.max(-100, Math.min(100, Math.round((item.rating - 6) * 20))),
  ]));
  const players = data.players.map((player) => {
    if ((player.clubId !== fixture.homeClubId && player.clubId !== fixture.awayClubId)
      || excludePlayerStateIds.has(player.id)) return player;
    const condition = fatigue.get(player.id);
    if (condition === undefined) return player;
    const history = [...player.formHistory, grades.get(player.id) ?? 0].slice(-10);
    return {
      ...player,
      condition: Math.max(0, Math.min(100, Math.round(condition))),
      fitness: Math.max(0, Math.min(100, Math.round(condition))),
      formHistory: Int8Array.from(history),
    };
  });
  const matchArchive = archiveEntry(fixture, career.season, SIM_VERSION, output);
  const names = new Map(data.players.map((player) => [
    player.id,
    `${player.givenName} ${player.familyName}`,
  ]));
  const archive = [...career.archive, {
    ...matchArchive,
    summary: summarizeMatch(output),
    explanation: explainMatch(output, tacticalFit, names),
    output: undefined,
  }].slice(-MATCH_ARCHIVE_LIMIT);
  const fixtureStatus = { ...data.fixtureStatus, [fixture.id]: 'played' as const };
  return { ...data, players, career: { ...career, results, archive }, fixtureStatus };
}
