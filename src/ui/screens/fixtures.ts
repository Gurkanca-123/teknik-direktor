import type { PersistedWorld } from '../../store/persistence';
export function fixturesScreen(data: PersistedWorld, nav: string, storage: string): string {
  const weeks = Math.max(0, ...Object.values(data.fixtures).map((value) => Array.isArray(value) ? value.length : 0));
  return `<header><h1>Fikstür</h1>${nav}</header><label>Hafta <select id="week">${Array.from({ length: weeks }, (_, index) => `<option>${index + 1}</option>`).join('')}</select></label><div id="matches"></div>${storage}`;
}
