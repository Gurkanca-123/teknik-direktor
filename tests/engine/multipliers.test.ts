import { describe, expect, it } from 'vitest';
import { capMultiplier, simulateMatch } from '../../src/engine/match';
import { Random } from '../../src/shared/random/random';
import { makeTeam } from './helpers';
import type { TeamInput } from '../../src/engine/match/types';

describe('K4 birleşik çarpan tavanı (T3)', () => {
  it('2⁴ köşe + 10 000 rastgele kombinasyon: 0.90–1.10 ve monoton', () => {
    const ranges = [[0.96, 1.04], [0.96, 1.04], [0.96, 1.04], [0.99, 1.025]] as const; // kimya, form, moral, seyirci
    let min = Infinity; let max = -Infinity;
    for (let mask = 0; mask < 16; mask += 1) {
      const product = ranges.reduce((p, r, i) => p * (mask & (1 << i) ? r[1] : r[0]), 1);
      const m = capMultiplier(product); min = Math.min(min, m); max = Math.max(max, m);
    }
    const rng = new Random('t3');
    for (let i = 0; i < 10_000; i += 1) {
      const product = ranges.reduce((p, r) => p * (r[0] + (r[1] - r[0]) * rng.next()), 1) * (0.97 + 0.06 * rng.next());
      const m = capMultiplier(product); min = Math.min(min, m); max = Math.max(max, m);
    }
    for (let p = 0.7; p < 1.3; p += 0.01) expect(capMultiplier(p + 0.01)).toBeGreaterThan(capMultiplier(p));
    console.table([{ min, max, 'üst uç 1.04^4': capMultiplier(1.04 ** 4), 'alt uç 0.96^4': capMultiplier(0.96 ** 4) }]);
    expect(min).toBeGreaterThanOrEqual(0.90);
    expect(max).toBeLessThanOrEqual(1.10);
    expect(capMultiplier(1.04 ** 4)).toBeCloseTo(1.0935, 3);
    expect(capMultiplier(0.96 ** 4)).toBeCloseTo(0.9094, 3);
  });

  it('motor içinde tüm uçlar (form/moral/uyum/güven/büyük maç/seyirci) 0.90–1.10', () => {
    const extreme = (high: boolean): TeamInput => {
      const team = makeTeam(high ? 'HI' : 'LO');
      return {
        ...team,
        teamState: { cohesion: high ? 100 : 0, confidence: high ? 100 : 0 },
        lineup: team.lineup.map((slot) => ({ ...slot, player: { ...slot.player, form: high ? 20 : 1, morale: high ? 100 : 0, hiddenTraits: { big_match_temperament: high ? 20 : 1 } } })),
      };
    };
    const out1 = simulateMatch({ matchId: 'x', seed: 1, homeTeam: extreme(true), awayTeam: extreme(false), environment: { homeAdvantage: 1, crowdIntensity: 1, matchImportance: 1 } });
    const out2 = simulateMatch({ matchId: 'y', seed: 1, homeTeam: extreme(false), awayTeam: extreme(true), environment: { homeAdvantage: 1, crowdIntensity: 1, matchImportance: 1 } });
    const values = [...out1.diagnostics.multiplier, ...out2.diagnostics.multiplier];
    console.table([{ evUst: out1.diagnostics.multiplier[0], depAlt: out1.diagnostics.multiplier[1], evAlt: out2.diagnostics.multiplier[0], depUst: out2.diagnostics.multiplier[1] }]);
    for (const v of values) { expect(v).toBeGreaterThanOrEqual(0.90); expect(v).toBeLessThanOrEqual(1.10); }
    expect(out1.diagnostics.multiplier[0]).toBeGreaterThan(1.07);
    expect(out2.diagnostics.multiplier[0]).toBeLessThan(0.93);
  });

  it('seyirci çarpanı h ile çift sayılmaz: maç ölçekli ev etkisi = h·s', () => {
    const home = simulateMatch({ matchId: 'h', seed: 3, homeTeam: makeTeam('H'), awayTeam: makeTeam('A') });
    const neutralOut = simulateMatch({ matchId: 'h', seed: 3, homeTeam: makeTeam('H'), awayTeam: makeTeam('A'), environment: { homeAdvantage: 0 } });
    expect(home.diagnostics.homeAdvantage).toBeCloseTo(0.20, 6);
    // G kanalı seyirci çarpanını içerir (ev G'si yükselir) ama λ oranındaki toplam ev etkisi yine tam h = 0.20.
    expect(home.diagnostics.strength[0] - home.diagnostics.strength[1]).toBeGreaterThan(neutralOut.diagnostics.strength[0] - neutralOut.diagnostics.strength[1]);
    const ratio = (o: typeof home): number => Math.log(o.diagnostics.lambda[0] / o.diagnostics.lambda[1]);
    expect(ratio(home) - ratio(neutralOut)).toBeCloseTo(0.20, 6);
  });
});
