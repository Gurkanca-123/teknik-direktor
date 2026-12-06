import { describe, expect, it } from 'vitest';
import { attributeKeys, hiddenTraitKeys, type Player, type Position } from '../../src/data/generators/player/types';
import { simulateMatch } from '../../src/engine/match';
import { autoSelectTeam, buildTeamInput, formFromHistory, playerToEngine } from '../../src/engine/match/adapter';
import { ENGINE_ATTRIBUTE_KEYS, ENGINE_HIDDEN_KEYS } from '../../src/engine/match/types';

function fakePlayer(id: string, position: Position, base: number): Player {
  const attributes = Uint8Array.from(attributeKeys.map((_, i) => Math.max(1, Math.min(20, base + ((i * 7) % 5) - 2))));
  return {
    id, givenName: 'Deneme', familyName: 'Oyuncu', countryId: 'c', cultureId: 'k', birthDay: 0, preferredFoot: 'right',
    positions: { [position]: 95 }, attributes, hiddenTraits: Uint8Array.from(hiddenTraitKeys.map(() => 12)), ca: base * 5, pa: base * 5,
    potentialRange: Uint8Array.from([1, 2]), heightCm: 180, weightKg: 75, reputation: 10, potentialKnowledge: 0,
    fitness: 100, condition: 95, sharpness: 50, morale: 70, formHistory: new Int8Array([20, 40, -10, 0, 0, 0, 0, 0, 0, 0]),
    injuryStatus: 'none', injuryDaysRemaining: 0, clubId: null, contractId: null, contract: null,
  } as Player;
}

const squad = (prefix: string, base: number): Player[] => {
  const positions: Position[] = ['GK', 'DL', 'DC', 'DC', 'DR', 'ML', 'MC', 'MC', 'MR', 'ST', 'ST', 'GK', 'DC', 'DL', 'MC', 'MR', 'AMC', 'ST', 'DM', 'DR'];
  return positions.map((p, i) => fakePlayer(`${prefix}${i}`, p, base));
};

describe('Player → motor girdisi uyum katmanı', { timeout: 60_000 }, () => {
  it('motor anahtarları veri modelindeki anahtarların alt kümesi', () => {
    for (const key of ENGINE_ATTRIBUTE_KEYS) expect(attributeKeys as readonly string[]).toContain(key);
    for (const key of ENGINE_HIDDEN_KEYS) expect(hiddenTraitKeys as readonly string[]).toContain(key);
  });

  it('nitelik/gizli/form/kondisyon dönüşümü', () => {
    const p = fakePlayer('x', 'ST', 12);
    const e = playerToEngine(p);
    expect(e.playerId).toBe('x');
    expect(e.attributes.finishing).toBe(p.attributes[attributeKeys.indexOf('finishing')]);
    expect(e.hiddenTraits?.consistency).toBe(12);
    expect(e.condition).toBe(95);
    expect(e.positions?.ST).toBe(95);
    expect(e.form).toBe(formFromHistory(p.formHistory));
    expect(formFromHistory(new Int8Array(10))).toBe(11); // m = 0 → round(10.5)
    expect(formFromHistory(new Int8Array(10).fill(100))).toBe(20);
    expect(formFromHistory(new Int8Array(10).fill(-100))).toBe(1);
  });

  it('otomatik kadro + maç: güçlü kadro daha çok kazanır', () => {
    const strong = buildTeamInput(autoSelectTeam('S', squad('s', 14)));
    const weak = buildTeamInput(autoSelectTeam('W', squad('w', 8)));
    expect(strong.lineup.length).toBe(11);
    expect(strong.lineup[0]!.position).toBe('GK');
    expect(strong.substitutes?.length).toBe(9);
    let points = 0;
    for (let i = 0; i < 300; i += 1) {
      const out = simulateMatch({ matchId: `ad${i}`, seed: i, homeTeam: strong, awayTeam: weak });
      points += out.score.homeGoals > out.score.awayGoals ? 1 : out.score.homeGoals === out.score.awayGoals ? 0.5 : 0;
    }
    expect(points / 300).toBeGreaterThan(0.75);
  });
});
