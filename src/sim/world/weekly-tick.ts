import type { MatchDayWorld } from './match-day/types';
import { tickTrainingThrough } from './training/tick';
import { tickEconomyAndManagement } from './economy/weekly';
import { recordPlayerHistory } from './player-history';

/** Shared idempotent weekly systems entry point for calendar and match-week progression. */
export function tickWeeklySystemsThrough(data: MatchDayWorld, season: number,
  fromWeek: number, throughWeek: number): MatchDayWorld {
  let next = data;
  for (let week = Math.max(1, fromWeek); week <= throughWeek; week += 1) {
    next = tickTrainingThrough(next, season, week, week);
    next = tickEconomyAndManagement(next, season, week);
    next = recordPlayerHistory(next, season, week);
  }
  return next;
}
