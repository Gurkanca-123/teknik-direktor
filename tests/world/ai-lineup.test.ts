import { describe, expect, it } from 'vitest';
import { chooseBestLineup, chooseValidLineup, formations, positionFit } from '../../src/sim/world/squad';
import { makeCareer } from './match-world';

describe('AI kadro yeniden kurulumu', () => {
  it('tercih edilen dizilişte 11 tamamlanamazsa başka dizilişte tam kadro kurar', () => {
    const data = makeCareer();
    const clubId = data.world.clubs[1]!.id;
    const roster = data.players.filter((player) => player.clubId === clubId);
    const slots = formations['4-4-2'].slots;
    const target = slots.find((slot) => slot.position !== 'GK')!;
    const reduced = roster.filter((player) => positionFit(player, target.position).rating === 0);
    const broken = chooseBestLineup(reduced, '4-4-2');
    if (Object.keys(broken.lineup).length === slots.length) return;
    const rebuilt = chooseValidLineup(reduced, '4-4-2');
    expect(chooseValidLineup(reduced, '4-4-2')).toEqual(rebuilt);
    expect(Object.keys(rebuilt.lineup).length).toBe(formations[rebuilt.formation].slots.length);
  });
});
