import type { PersistedWorld } from '../../store/persistence';
export function fixturesScreen(_data: PersistedWorld, nav: string, storage: string): string {
  return `<header><h1>Fikstür</h1>${nav}</header><label>Hafta <select id="week">${Array.from({ length: 22 }, (_, index) => `<option>${index + 1}</option>`).join('')}</select></label><div id="matches"></div>${storage}`;
}
