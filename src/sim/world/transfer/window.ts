import { generateCalendar } from '../calendar';

export function transferWindowWeeks(): number[] {
  return generateCalendar().filter((event) => event.type === 'transfer-window').map((event) => event.week);
}

export function isWindowOpen(week: number): boolean {
  return Number.isInteger(week) && transferWindowWeeks().includes(week);
}
