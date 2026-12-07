import type { PersistedWorld } from '../../store/persistence';
import { LEAGUE_WEEK_COUNT } from '../../store/commands/match-day';
export function fixturesScreen(data: PersistedWorld, nav: string, storage: string): string {
  const weeks = Math.max(0, ...Object.values(data.fixtures).map((value) => Array.isArray(value) ? value.length : 0));
  const currentWeek = data.career?.currentWeek ?? 0;
  return `<header><h1>Fikstür</h1>${nav}</header>
    <p>Sezon ${data.career?.season ?? 1} · Hafta ${currentWeek}/${LEAGUE_WEEK_COUNT}</p>
    <label for="week">Fikstür haftası <select id="week">${Array.from({ length: weeks }, (_, index) =>
      `<option value="${index + 1}" ${index + 1 === currentWeek + 1 ? 'selected' : ''}>${index + 1}</option>`).join('')}</select></label>
    <div id="matches"></div>${storage}`;
}
