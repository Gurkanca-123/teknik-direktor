export type CalendarEventType = 'league'|'cup'|'transfer-window'|'holiday'|'preseason'|'season-end';
export interface CalendarEvent { week: number; type: CalendarEventType; label: string; developmentActive: boolean; }
import { WORLD_CONFIG } from '../../../shared/constants';

export function generateCalendar(): CalendarEvent[] {
  const events: CalendarEvent[] = [];
  const firstHalfRounds = WORLD_CONFIG.clubsPerLeague - 1;
  const secondHalfRounds = firstHalfRounds;
  const leagueSchedule = new Map<number, number>();
  for (let round = 0; round < firstHalfRounds; round += 1) leagueSchedule.set(6 + round, round + 1);
  for (let round = 0; round < secondHalfRounds; round += 1) leagueSchedule.set(20 + round, firstHalfRounds + round + 1);
  const cupWeeks = [9, 13, 23, 27, 32].slice(0, Math.ceil(Math.log2(WORLD_CONFIG.cupEntrantCount)));
  for (let week = 1; week <= WORLD_CONFIG.matchWeekCount; week += 1) {
    const developmentActive = week <= 38;
    if (week >= 39) events.push({ week, type: 'holiday', label: 'Tatil', developmentActive: false });
    else if (week === 32) { /* final event is added below */ }
    else if (week >= 33 && week <= 38) events.push({ week, type: 'season-end', label: 'Sezon kapanışı', developmentActive });
    else if (week <= 5) events.push({ week, type: 'preseason', label: 'Sezon öncesi', developmentActive });
    else if (leagueSchedule.has(week)) events.push({ week, type: 'league', label: `Lig haftası ${leagueSchedule.get(week)}`, developmentActive });
    else events.push({ week, type: 'season-end', label: 'Sezon arası', developmentActive });
    if (week <= 9 || (week >= 17 && week <= 20)) events.push({ week, type: 'transfer-window', label: week <= 9 ? 'Yaz transfer penceresi' : 'Kış transfer penceresi', developmentActive });
    const cupRoundIndex = cupWeeks.indexOf(week);
    if (cupRoundIndex >= 0) events.push({ week, type: 'cup', label: cupRoundIndex === cupWeeks.length - 1 ? 'Kupa finali' : `Kupa ${cupRoundIndex + 1}. tur`, developmentActive });
  }
  return events;
}
