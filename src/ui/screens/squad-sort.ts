export type SquadSortKey = 'name' | 'age' | 'position' | 'overall' | 'condition' | 'form';
export type SortDirection = 'ascending' | 'descending';

export interface SortablePlayer {
  id: string;
  name: string;
  age: number;
  position: string;
  overall: number;
  condition: number;
  form: number;
}

export function toggleSort(
  current: { key: SquadSortKey; direction: SortDirection } | null,
  key: SquadSortKey,
): { key: SquadSortKey; direction: SortDirection } {
  return { key, direction: current?.key === key && current.direction === 'ascending'
    ? 'descending' : 'ascending' };
}

export function sortSquad<T extends SortablePlayer>(
  players: readonly T[], key: SquadSortKey, direction: SortDirection,
): T[] {
  const sign = direction === 'ascending' ? 1 : -1;
  return [...players].sort((a, b) => {
    const left = a[key];
    const right = b[key];
    const compared = typeof left === 'number' && typeof right === 'number'
      ? left - right : String(left).localeCompare(String(right), 'tr');
    return compared * sign || a.id.localeCompare(b.id);
  });
}
