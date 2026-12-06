export type CalendarEventType = 'league'|'cup'|'transfer-window'|'holiday'|'preseason'|'season-end';
export interface CalendarEvent { week: number; type: CalendarEventType; label: string; developmentActive: boolean; }

export function generateCalendar(): CalendarEvent[] {
  const events: CalendarEvent[] = [];
  for (let week = 1; week <= 46; week += 1) {
    const developmentActive = week <= 38;
    if (week >= 39) events.push({ week, type: 'holiday', label: 'Tatil', developmentActive: false });
    else if (week === 32) { /* final event is added below */ }
    else if (week >= 33 && week <= 38) events.push({ week, type: 'season-end', label: 'Sezon kapanışı', developmentActive });
    else if (week <= 5) events.push({ week, type: 'preseason', label: 'Sezon öncesi', developmentActive });
    else if ((week >= 6 && week <= 16) || (week >= 20 && week <= 30)) events.push({ week, type: 'league', label: `Lig haftası ${week <= 16 ? week - 5 : week - 8}`, developmentActive });
    else events.push({ week, type: 'season-end', label: 'Sezon arası', developmentActive });
    if (week <= 9 || (week >= 17 && week <= 20)) events.push({ week, type: 'transfer-window', label: week <= 9 ? 'Yaz transfer penceresi' : 'Kış transfer penceresi', developmentActive });
    const cupRound = new Map([[9, 'Kupa 1. tur'], [13, 'Kupa 2. tur'], [23, 'Kupa çeyrek final'], [27, 'Kupa yarı final']]).get(week);
    if (cupRound) events.push({ week, type: 'cup', label: cupRound, developmentActive });
    if (week === 32) events.push({ week, type: 'cup', label: 'Kupa finali', developmentActive });
  }
  return events;
}
