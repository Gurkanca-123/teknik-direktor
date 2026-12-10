import type { PersistedWorld } from '../persistence';
import { generateCalendar } from '../../sim/world/calendar';
import { cupRoundForWeek } from '../../sim/world/competitions/cup';
import { tickTransferMarket } from '../../sim/world/transfer';
import { tickWeeklySystemsThrough } from '../../sim/world/weekly-tick';

export type DayAdvanceResult =
  | { ok: true; data: PersistedWorld; routeToMatchDay: boolean }
  | { ok: false; code: string; message: string };

/** Advances the deterministic career calendar by one day and surfaces Saturday fixtures. */
export function advanceCareerDay(data: PersistedWorld): DayAdvanceResult {
  const career = data.career;
  if (!career?.userClubId) {
    return { ok: false, code: 'KARIYER_YOK', message: 'Önce yöneteceğin kulübü seç.' };
  }
  const priorDay = career.dayOfWeek ?? 0;
  const dayOfWeek = (priorDay + 1) % 7;
  const calendarWeek = Math.min(46, (career.calendarWeek ?? career.currentWeek) + (dayOfWeek === 0 ? 1 : 0));
  let advanced = { ...data, career: { ...career, dayOfWeek, calendarWeek } };
  if (calendarWeek !== (career.calendarWeek ?? career.currentWeek)) {
    advanced = tickTransferMarket(advanced, calendarWeek) as typeof advanced;
    advanced = tickWeeklySystemsThrough(advanced, career.season, calendarWeek,
      calendarWeek) as typeof advanced;
  }
  const nextWeek = calendarWeek + (dayOfWeek === 5 ? 1 : 0);
  const event = generateCalendar().find((item) => item.week === nextWeek && item.type === 'league');
  const round = event ? Number(event.label.replace('Lig haftası ', '')) : 0;
  const hasLeagueFixture = Object.values(data.fixtures).some((rounds) =>
    ((rounds as Array<Array<{ homeClubId: string; awayClubId: string }>>)[round - 1] ?? [])
      .some((fixture) => fixture.homeClubId === career.userClubId
        || fixture.awayClubId === career.userClubId));
  const hasCupFixture = cupRoundForWeek(nextWeek) !== undefined
    && (career.cupFixtures ?? []).some((fixture) => fixture.round === cupRoundForWeek(nextWeek)
      && (fixture.homeClubId === career.userClubId || fixture.awayClubId === career.userClubId));
  return { ok: true, data: advanced, routeToMatchDay: dayOfWeek === 5
    && (hasLeagueFixture || hasCupFixture) };
}
