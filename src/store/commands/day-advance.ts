import type { PersistedWorld } from '../persistence';
import { tickTransferMarket } from '../../sim/world/transfer';
import { tickWeeklySystemsThrough } from '../../sim/world/weekly-tick';
import { matchDayStatus } from '../../sim/world/match-day/schedule';
import { playWeek } from '../../sim/world/match-day/week-loop';

export type DayAdvanceResult =
  | { ok: true; data: PersistedWorld; routeToMatchDay: boolean }
  | { ok: false; code: string; message: string; routeToMatchDay?: boolean };

export const MATCH_DAY_BLOCK_MESSAGE = 'Bugün maç günü. Takvimi ilerletmeden önce maçı izle ya da hızlı oyna.';

/**
 * Takvimi bir gün ilerletir. Maç günü kullanıcının maçı oynanmadan geçilemez; kullanıcının
 * oynamadığı (yalnız diğer kulüplerin) maç haftaları gün geçerken otomatik simüle edilir.
 */
export function advanceCareerDay(data: PersistedWorld): DayAdvanceResult {
  let career = data.career;
  if (!career?.userClubId) {
    return { ok: false, code: 'KARIYER_YOK', message: 'Önce yöneteceğin kulübü seç.' };
  }
  if (career.liveMatch) {
    return { ok: false, code: 'CANLI_MAC_SURUYOR', message: 'Önce canlı maçı bitir.', routeToMatchDay: true };
  }
  let current = data;
  // Kullanıcının maçı yoksa diğer kulüplerin gecikmiş haftalarını gün geçmeden önce oynat.
  for (let guard = 0; guard < 4; guard += 1) {
    const status = matchDayStatus(current);
    if (!status?.due) break;
    if (status.userPlays) {
      return { ok: false, code: 'MAC_GUNU', message: MATCH_DAY_BLOCK_MESSAGE, routeToMatchDay: true };
    }
    const played = playWeek(current);
    if (!played.ok) return played;
    current = played.data as PersistedWorld;
  }
  career = current.career!;
  const priorWeek = career.calendarWeek ?? career.currentWeek;
  const dayOfWeek = ((career.dayOfWeek ?? 0) + 1) % 7;
  const calendarWeek = Math.min(46, priorWeek + (dayOfWeek === 0 ? 1 : 0));
  let advanced: PersistedWorld = { ...current, career: { ...career, dayOfWeek, calendarWeek } };
  if (calendarWeek !== priorWeek) {
    advanced = tickTransferMarket(advanced, calendarWeek) as PersistedWorld;
    advanced = tickWeeklySystemsThrough(advanced, career.season, calendarWeek, calendarWeek) as PersistedWorld;
  }
  const status = matchDayStatus(advanced);
  return { ok: true, data: advanced, routeToMatchDay: Boolean(status?.due && status.userPlays) };
}
