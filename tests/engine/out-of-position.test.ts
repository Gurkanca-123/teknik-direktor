import { describe, expect, it } from 'vitest';
import { familiarityFactor } from '../../src/engine/match/players';
import { FAMILIARITY } from '../../src/engine/match/calibration';
import { headToHead, makePlayer, makeTeam } from './helpers';
import type { TeamInput } from '../../src/engine/match/types';

describe('mevki esnekliği: motor uyum cezasını uygular', () => {
  it('aşinalık çarpanı uyumla monoton artar; 0 uyum tabanı, doğal mevki 1', () => {
    const at = (rating: number) => familiarityFactor(makePlayer('p', 10, {}, { positions: { ST: rating } }), 'ST', 0);
    expect(at(90)).toBeCloseTo(1, 6);
    expect(at(0)).toBeCloseTo(FAMILIARITY.floor, 1);
    expect(at(30)).toBeGreaterThan(at(0));
    expect(at(60)).toBeGreaterThan(at(30));
    expect(at(60)).toBeLessThan(1);
  });

  it('tüm yuvalarda mevki dışı oynayan takım, aynı niteliklerle doğal takıma karşı daha az beklenen gol üretir', () => {
    const natural = makeTeam('NAT');
    const misplaced: TeamInput = { ...natural, teamId: 'OOP', lineup: natural.lineup.map((slot) => ({
      ...slot, player: { ...slot.player, positions: { [slot.position === 'GK' ? 'ST' : 'GK']: 95 } },
    })) };
    const result = headToHead(misplaced, makeTeam('REF'), 60, 'oop');
    expect(result.lnRatioXg).toBeLessThan(0);
    expect(result.points / result.n).toBeLessThan(0.5);
  });

  it('kısmen uyumlu (55) oyuncular tam doğala göre daha az, tam mevki dışına göre daha çok ceza yer', () => {
    const build = (rating: number): TeamInput => {
      const team = makeTeam('T');
      return { ...team, lineup: team.lineup.map((slot) => ({ ...slot,
        player: { ...slot.player, positions: { [slot.position]: rating } } })) };
    };
    const ref = makeTeam('REF');
    const natural = headToHead(build(95), ref, 60, 'fit').lnRatioXg;
    const partial = headToHead(build(55), ref, 60, 'fit').lnRatioXg;
    const none = headToHead(build(0), ref, 60, 'fit').lnRatioXg;
    expect(natural).toBeGreaterThan(partial);
    expect(partial).toBeGreaterThan(none);
  });
});
