export type CalendarEventType = 'league'|'cup'|'transfer-window'|'holiday'|'preseason'|'season-end';
export interface CalendarEvent { week: number; type: CalendarEventType; label: string; developmentActive: boolean; }
import { WORLD_CONFIG, type WorldConfig } from '../../../shared/constants';
import { CUP_WEEKS } from '../competitions/cup';

export function generateCalendar(config: WorldConfig = WORLD_CONFIG): CalendarEvent[] {
  const events: CalendarEvent[] = [];
  const firstHalfRounds = config.clubsPerLeague - 1;
  const leagueSchedule = new Map<number, number>();
  const secondHalfStart = Math.round(config.matchWeekCount * 0.435);
  for (let round = 0; round < firstHalfRounds; round += 1) leagueSchedule.set(6 + round, round + 1);
  for (let round = 0; round < firstHalfRounds; round += 1) leagueSchedule.set(secondHalfStart + round, firstHalfRounds + round + 1);
  const cupRoundCount = Math.ceil(Math.log2(config.cupEntrantCount));
  const cupWeeks = Array.from({ length: cupRoundCount }, (_, index) => CUP_WEEKS[index]
    ?? Math.round(9 + index * (Math.max(1, config.matchWeekCount - 14)
      / Math.max(1, cupRoundCount - 1)))).filter((week) => week <= config.matchWeekCount);
  for (let week = 1; week <= config.matchWeekCount; week += 1) {
    const developmentActive = week <= config.developmentWeekCount;
    if (week > config.developmentWeekCount) events.push({ week, type: 'holiday', label: 'Tatil', developmentActive: false });
    else if (week > config.developmentWeekCount - 6) events.push({ week, type: 'season-end', label: 'Sezon kapanışı', developmentActive });
    else if (week === 32 && cupWeeks.includes(week)) { /* Kupa finali haftasında lig dışı ana olay yok. */ }
    else if (week <= 5) events.push({ week, type: 'preseason', label: 'Sezon öncesi', developmentActive });
    else if (leagueSchedule.has(week)) events.push({ week, type: 'league', label: `Lig haftası ${leagueSchedule.get(week)}`, developmentActive });
    else events.push({ week, type: 'season-end', label: 'Sezon arası', developmentActive });
    if (week <= 9 || (week >= 17 && week <= 20)) {
      events.push({ week, type: 'transfer-window',
        label: week <= 9 ? 'Yaz transfer penceresi' : 'Kış transfer penceresi', developmentActive });
    }
    const cupRoundIndex = cupWeeks.indexOf(week);
    if (cupRoundIndex >= 0) events.push({ week, type: 'cup', label: cupRoundIndex === cupWeeks.length - 1 ? 'Kupa finali' : `Kupa ${cupRoundIndex + 1}. tur`, developmentActive });
  }
  for (let week = 1; week <= config.matchWeekCount; week += 1) {
    if (!events.some((event) => event.week === week)) events.push({ week, type: 'season-end', label: 'Sezon arası', developmentActive: week <= config.developmentWeekCount });
  }
  return events;
}
