import { describe, expect, it } from 'vitest';
import { makeCareer } from './match-world';
import { playUserMatch } from '../../src/store/commands/match-day';

describe('kondisyon toparlanması', () => {
  it('art arda 8 maç haftasında ilk 11 kondisyonu çökmez', () => {
    let data = makeCareer();
    const userClubId = data.world.clubs[0]!.id;
    data.career = { ...data.career!, userClubId };
    for (let week = 0; week < 8; week += 1) {
      const result = playUserMatch(data);
      if (!result.ok) throw new Error(result.message);
      data = result.data;
    }
    const ids = Object.values(data.squadSelections![userClubId]!.lineup);
    const conditions = data.players.filter((player) => ids.includes(player.id)).map((player) => player.condition);
    const average = conditions.reduce((sum, value) => sum + value, 0) / conditions.length;
    expect(average).toBeGreaterThan(60);
    expect(Math.min(...conditions)).toBeGreaterThan(30);
  });
});
