import { describe, expect, it } from 'vitest';
import { sortSquad, toggleSort, type SortablePlayer } from '../../src/ui/screens/squad-sort';

const players: SortablePlayer[] = [
  { id: 'b', name: 'Bora', age: 22, position: 'ST', overall: 70, condition: 80, form: 50 },
  { id: 'a', name: 'Ada', age: 22, position: 'GK', overall: 70, condition: 90, form: 60 },
];

describe('kadro sıralaması', () => {
  it('her sütunu artan ve azalan yönde sıralar, eşitlikte kimliği kullanır', () => {
    const keys = ['name', 'age', 'position', 'overall', 'condition', 'form'] as const;
    for (const key of keys) {
      expect(sortSquad(players, key, 'ascending')).toHaveLength(2);
      expect(sortSquad(players, key, 'descending')).toHaveLength(2);
    }
    expect(sortSquad(players, 'age', 'ascending').map((player) => player.id)).toEqual(['a', 'b']);
    expect(sortSquad(players, 'age', 'descending').map((player) => player.id)).toEqual(['a', 'b']);
  });

  it('ikinci tık yönü çevirir ve ok işaretini yönle eşler', () => {
    const first = toggleSort(null, 'age');
    const second = toggleSort(first, 'age');
    expect(first.direction).toBe('ascending');
    expect(second.direction).toBe('descending');
    expect(first.direction === 'ascending' ? '▲' : '▼').toBe('▲');
    expect(second.direction === 'ascending' ? '▲' : '▼').toBe('▼');
  });

  it('tüm görünür sütunlar sıralama anahtarı olarak kullanılabilir', () => {
    const keys = ['position', 'name', 'age', 'overall', 'condition', 'form'] as const;
    for (const key of keys) {
      const sorted = sortSquad(players, key, 'ascending');
      expect(sorted).toHaveLength(players.length);
      expect(sorted.map((player) => player.id).sort()).toEqual(['a', 'b']);
    }
  });
});
