import { describe, expect, it } from 'vitest';
import { makeCareer } from '../world/match-world';
import { ensureUserSelection } from '../../src/store/commands/ensure-selection';
import { formations } from '../../src/sim/world/squad/formations';

function managed() {
  const data = makeCareer();
  const clubId = data.world.clubs[0]!.id;
  data.career = { ...data.career!, userClubId: clubId, calendarWeek: 1, dayOfWeek: 0 };
  return { data: ensureUserSelection(data), clubId };
}

describe('ilk 11 boşlukları', () => {
  it('seçimi olmayan (eski/içe aktarılan) kayıtta ilk 11 ve yedekleri kurar', () => {
    const { data, clubId } = managed();
    const stripped = { ...data, squadSelections: {} };
    const fixed = ensureUserSelection(stripped);
    const selection = fixed.squadSelections![clubId]!;
    const slots = formations[selection.formation].slots;
    expect(slots.every((slot) => Boolean(selection.lineup[slot.id]))).toBe(true);
    expect(selection.substitutes.length).toBe(7);
  });

  it('boşaltılmış yuvayı ve sakat oyuncunun yuvasını doldurur', () => {
    const { data, clubId } = managed();
    const selection = data.squadSelections![clubId]!;
    const slots = formations[selection.formation].slots;
    const lineup = { ...selection.lineup };
    delete lineup[slots[0]!.id];
    const injuredId = lineup[slots[1]!.id]!;
    const players = data.players.map((player) => player.id === injuredId
      ? { ...player, injuryStatus: 'injured' as const, injuryDaysRemaining: 10 } : player);
    const fixed = ensureUserSelection({ ...data, players,
      squadSelections: { ...data.squadSelections, [clubId]: { ...selection, lineup } } });
    const next = fixed.squadSelections![clubId]!;
    expect(slots.every((slot) => Boolean(next.lineup[slot.id]))).toBe(true);
    expect(next.lineup[slots[1]!.id]).not.toBe(injuredId);
  });

  it('eksiksiz seçimi değiştirmez', () => {
    const { data } = managed();
    expect(ensureUserSelection(data)).toBe(data);
  });
});
