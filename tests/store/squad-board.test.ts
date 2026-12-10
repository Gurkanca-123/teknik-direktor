import { describe, expect, it } from 'vitest';
import { makeCareer } from '../world/match-world';
import { benchPlayer, exchangeSubstitute, placePlayerInSlot, releaseFromMatchSquad, swapLineupSlots }
  from '../../src/store/commands/squad-board';
import { resolveBoardMove } from '../../src/ui/screens/tactics-board-actions';
import { formations } from '../../src/sim/world/squad/formations';
import { isUnavailable, positionFit } from '../../src/sim/world/squad/eligibility';

function setup() {
  const data = makeCareer();
  const clubId = data.world.clubs[0]!.id;
  const players = data.players.filter((player) => player.clubId === clubId)
    .map((player) => ({ ...player, injuryStatus: 'none' as const, injuryDaysRemaining: 0, suspendedMatches: 0 }));
  const state = data.squadSelections![clubId]!;
  return { players, state };
}

describe('taktik tahtası kadro komutları', () => {
  it('iki yuvayı yer değiştirir; kaleci forvet yuvasına da konabilir (uyum düşer)', () => {
    const { players, state } = setup();
    const slots = formations[state.formation].slots;
    const centres = slots.filter((slot) => slot.position === 'DC');
    const swapped = swapLineupSlots(state, centres[0]!.id, centres[1]!.id, players);
    expect(swapped.error).toBeNull();
    expect(swapped.state.lineup[centres[0]!.id]).toBe(state.lineup[centres[1]!.id]);
    const goalkeeper = slots.find((slot) => slot.position === 'GK')!;
    const striker = slots.find((slot) => slot.position === 'ST')!;
    const keeper = players.find((player) => player.id === state.lineup[goalkeeper.id])!;
    const result = swapLineupSlots(state, goalkeeper.id, striker.id, players);
    expect(result.error).toBeNull();
    expect(result.state.lineup[striker.id]).toBe(keeper.id);
    expect(positionFit(keeper, 'ST').rating).toBeLessThan(40);
  });

  it('yedekten yuvaya alınan oyuncunun yerine çıkan yedek sırasına geçer', () => {
    const { players, state } = setup();
    const slot = formations[state.formation].slots.find((item) => item.position === 'MC')!;
    const sub = state.substitutes.find((id) => positionFit(players.find((p) => p.id === id)!, 'MC').rating > 0);
    if (!sub) return;
    const displaced = state.lineup[slot.id]!;
    const result = placePlayerInSlot(state, slot.id, sub, players);
    expect(result.error).toBeNull();
    expect(result.state.lineup[slot.id]).toBe(sub);
    expect(result.state.substitutes).toContain(displaced);
    expect(result.state.substitutes).not.toContain(sub);
  });

  it('yedeğe alma, kadrodan çıkarma ve yedek değişimi', () => {
    const { players, state } = setup();
    const starter = Object.values(state.lineup)[3]!;
    const released = releaseFromMatchSquad(state, state.substitutes[0]!);
    expect(released.state.substitutes).toHaveLength(state.substitutes.length - 1);
    const benched = benchPlayer(released.state, starter, players);
    expect(benched.error).toBeNull();
    expect(Object.values(benched.state.lineup)).not.toContain(starter);
    const reserve = players.find((player) => !Object.values(state.lineup).includes(player.id)
      && !state.substitutes.includes(player.id) && !isUnavailable(player));
    if (reserve) {
      const exchanged = exchangeSubstitute(state, state.substitutes[0]!, reserve.id, players);
      expect(exchanged.error).toBeNull();
      expect(exchanged.state.substitutes[0]).toBe(reserve.id);
    }
  });

  it('dokun-seç/sürükle-bırak hedeflerini doğru komuta yönlendirir', () => {
    const { players, state } = setup();
    const [first, second] = formations[state.formation].slots.filter((slot) => slot.position === 'DC');
    const swap = resolveBoardMove(state, { slot: first!.id, player: state.lineup[first!.id]! },
      { slot: second!.id }, players);
    expect(swap?.state.lineup[second!.id]).toBe(state.lineup[first!.id]);
    expect(resolveBoardMove(state, { player: state.substitutes[0]! }, { zone: 'reserve' }, players)
      ?.state.substitutes).not.toContain(state.substitutes[0]);
    expect(resolveBoardMove(state, {}, { player: state.substitutes[0]! }, players)).toBeNull();
  });
});
