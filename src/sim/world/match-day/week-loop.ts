import { SIM_VERSION, WORLD_CONFIG } from '../../../shared/constants';
import { calculateTacticalFit } from '../squad/tactics';
import { simulateFixture } from './service';
import { applyMatchResult } from './apply-result';
import { buildMatchTeam } from './team-input';
import { matchDayError } from './errors';
import { rollOverSeason } from './season-rollover';
import type { Fixture, MatchDayWorld } from './types';

export const LEAGUE_WEEK_COUNT = (WORLD_CONFIG.clubsPerLeague - 1) * 2;

export type WeekLoopResult =
  | { ok: true; data: MatchDayWorld; fixtureId: string }
  | { ok: false; code: string; message: string };

function fixturesForWeek(data: MatchDayWorld, week: number): Fixture[] {
  return Object.values(data.fixtures).flatMap((rounds) => {
    const fixtures = rounds as Fixture[][];
    return fixtures[week - 1] ?? [];
  }).sort((a, b) => a.id.localeCompare(b.id));
}

function errorResult(error: unknown): WeekLoopResult {
  const code = error instanceof Error ? error.message : 'KADRO_GECERSIZ';
  return { ok: false, ...matchDayError(code) };
}

export function playWeek(data: MatchDayWorld, requestedFixtureId?: string): WeekLoopResult {
  if (requestedFixtureId && data.career?.results[requestedFixtureId]) {
    return { ok: false, ...matchDayError('MAC_OYNANMIS') };
  }
  const week = (data.career?.currentWeek ?? 0) + 1;
  if (week > LEAGUE_WEEK_COUNT) return { ok: false, ...matchDayError('MAC_OYNANMIS') };
  const fixtures = fixturesForWeek(data, week);
  const userClubId = data.career?.userClubId;
  const userFixture = fixtures.find((fixture) => fixture.homeClubId === userClubId
    || fixture.awayClubId === userClubId);
  if (!fixtures.length || !userClubId || !userFixture
    || (requestedFixtureId && userFixture.id !== requestedFixtureId)) {
    return { ok: false, ...matchDayError('MAC_BULUNAMADI') };
  }
  if (fixtures.some((fixture) => data.career?.results[fixture.id]
    || data.fixtureStatus?.[fixture.id] === 'played')) {
    return { ok: false, ...matchDayError('MAC_OYNANMIS') };
  }
  const orderedFixtures = [userFixture, ...fixtures.filter((fixture) => fixture.id !== userFixture.id)];

  // Build every input and simulate every fixture before changing the persisted world.
  const staged: Array<{ fixture: Fixture; output: ReturnType<typeof simulateFixture>;
    fit: [number, number] }> = [];
  try {
    for (const fixture of orderedFixtures) {
      const home = buildMatchTeam(data, fixture.homeClubId, fixture.homeClubId === userClubId);
      const away = buildMatchTeam(data, fixture.awayClubId, fixture.awayClubId === userClubId);
      const output = simulateFixture(fixture, data.career?.season ?? 1, SIM_VERSION,
        home.team, away.team);
      staged.push({
        fixture,
        output,
        fit: [calculateTacticalFit(home.lineup, home.tactic),
          calculateTacticalFit(away.lineup, away.tactic)],
      });
    }
  } catch (error) {
    return errorResult(error);
  }
  let next = staged.reduce((current, item) =>
    applyMatchResult(current, item.fixture, item.output, item.fit), data);
  next = { ...next, career: { ...next.career!, currentWeek: week } };
  if (week !== LEAGUE_WEEK_COUNT) return { ok: true, data: next, fixtureId: userFixture.id };
  const rollover = rollOverSeason(next);
  if (!rollover.ok) return rollover;
  return { ok: true, data: rollover.data, fixtureId: userFixture.id };
}
