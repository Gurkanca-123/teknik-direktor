import { generateCalendar } from '../calendar';
import { cupRoundForWeek } from '../competitions/cup';
import type { Fixture, MatchDayWorld } from './types';
import { MATCH_DAY_OF_WEEK, findNextMatchWeek, fixturesForWeek, getCupFixtures } from './week-loop';

export type MatchDayStatus = {
  /** Oynanmamış ilk maç haftası (takvim haftası). */
  week: number;
  leagueRound: number;
  leagueFixture: Fixture | undefined;
  cupFixtureId: string | undefined;
  /** Kullanıcının bu haftada maçı var mı (lig ya da kupa). */
  userPlays: boolean;
  /** Takvim maç gününe (o haftanın cumartesisine) ulaştı ya da geçti. */
  due: boolean;
  /** Kaç gün kaldı; maç günü ya da gecikmişse 0. */
  daysUntil: number;
};

export function leagueRoundForWeek(week: number): number {
  const event = generateCalendar().find((item) => item.week === week && item.type === 'league');
  return event ? Number(event.label.replace('Lig haftası ', '')) : 0;
}

/** Bir sonraki oynanmamış maç haftasını ve kullanıcının maç günü durumunu verir. */
export function matchDayStatus(data: MatchDayWorld): MatchDayStatus | undefined {
  const career = data.career;
  if (!career) return undefined;
  const week = findNextMatchWeek(data, career.currentWeek);
  if (week === undefined) return undefined;
  const userClubId = career.userClubId;
  const leagueRound = leagueRoundForWeek(week);
  const leagueFixture = fixturesForWeek(data, leagueRound).find((fixture) =>
    fixture.homeClubId === userClubId || fixture.awayClubId === userClubId);
  const cupRound = cupRoundForWeek(week);
  const cupFixture = cupRound === undefined ? undefined : getCupFixtures(data, cupRound).find((fixture) =>
    fixture.homeClubId === userClubId || fixture.awayClubId === userClubId);
  const calendarWeek = career.calendarWeek ?? career.currentWeek;
  const day = career.dayOfWeek ?? 0;
  const daysUntil = Math.max(0, (week - calendarWeek) * 7 + MATCH_DAY_OF_WEEK - day);
  return {
    week, leagueRound, leagueFixture, cupFixtureId: cupFixture?.id,
    userPlays: Boolean(leagueFixture || cupFixture),
    due: daysUntil === 0,
    daysUntil,
  };
}
