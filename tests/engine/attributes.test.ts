import { describe, expect, it } from 'vitest';
import { eloFromExpectedScore, simulateMatch } from '../../src/engine/match';
import { ELO_BRIDGE } from '../../src/engine/match/calibration';
import { ENGINE_ATTRIBUTE_KEYS, type EngineAttributeKey, type TeamInput } from '../../src/engine/match/types';
import { FORMATION_442, fmt, makeTeam, neutral } from './helpers';

const GK_ALL: EngineAttributeKey[] = ['reflexes', 'goalkeeper_positioning', 'goalkeeper_agility', 'one_on_ones', 'handling', 'goalkeeper_aerial_ability', 'distribution', 'command_of_area', 'goalkeeper_decision_making'];
const N = 6_000;

/** Varyant takımı referansa karşı (nötr saha, taraflar dönüşümlü, ortak tohumlar). */
function measure(team: TeamInput, label: string): { s: number; lnRatio: number } {
  const ref = makeTeam('R');
  let points = 0; let gf = 0; let ga = 0;
  for (let i = 0; i < N; i += 1) {
    const home = i % 2 === 0;
    const out = simulateMatch({ matchId: `${label}-${i}`, seed: `attr:${i}`, homeTeam: home ? team : ref, awayTeam: home ? ref : team, environment: neutral });
    const mine = home ? out.score.homeGoals : out.score.awayGoals;
    const theirs = home ? out.score.awayGoals : out.score.homeGoals;
    gf += mine; ga += theirs; points += mine > theirs ? 1 : mine === theirs ? 0.5 : 0;
  }
  return { s: points / N, lnRatio: Math.log(gf / ga) };
}

function deltaElo(a: { s: number; lnRatio: number }, b: { s: number; lnRatio: number }): { fromS: number; fromGoals: number } {
  return { fromS: eloFromExpectedScore(b.s) - eloFromExpectedScore(a.s), fromGoals: (b.lnRatio - a.lnRatio) / ELO_BRIDGE.lnRatioPerElo };
}

const withPlayer = (index: number, attrs: Partial<Record<EngineAttributeKey, number>>): TeamInput => makeTeam('V', 10.5, { overrides: (i) => (i === index ? attrs : {}) });

describe('Nitelik 8→16 ΔElo sınırları (K2/K3, TEST_PLANI T4)', { timeout: 120_000 }, () => {
  it('kaleci tüm bileşenleri 8→16: ≤ +50 Elo (kesinlikle +100 yakınında değil)', () => {
    const low = Object.fromEntries(GK_ALL.map((k) => [k, 8]));
    const high = Object.fromEntries(GK_ALL.map((k) => [k, 16]));
    const d = deltaElo(measure(withPlayer(0, low), 'gk8'), measure(withPlayer(0, high), 'gk16'));
    console.table([{ senaryo: 'Kaleci tüm bileşenler 8→16', hedef: '≈ +33 (≤ +50)', 'ΔElo (S)': fmt(d.fromS, 1), 'ΔElo (gol oranı)': fmt(d.fromGoals, 1) }]);
    expect(d.fromGoals).toBeGreaterThan(15);
    expect(d.fromGoals).toBeLessThanOrEqual(50);
    expect(d.fromS).toBeLessThanOrEqual(60); // S tahmini daha gürültülü (±8); yalnız +100'den uzak olduğu doğrulanır
  });

  it('forvet tek nitelik (şut ağacı: bitiricilik, şut) 8→16: ≤ +25 Elo (uyarı +40)', () => {
    const stIndex = FORMATION_442.indexOf('ST');
    const base = measure(withPlayer(stIndex, { finishing: 8, shooting: 8, long_shots: 8 }), 'st-base');
    const fin = deltaElo(base, measure(withPlayer(stIndex, { finishing: 16, shooting: 8, long_shots: 8 }), 'st-fin'));
    const sho = deltaElo(base, measure(withPlayer(stIndex, { finishing: 8, shooting: 16, long_shots: 8 }), 'st-sho'));
    console.table([
      { nitelik: 'ST finishing 8→16', hedef: '≈ +12 (≤ 25)', 'ΔElo (S)': fmt(fin.fromS, 1), 'ΔElo (gol oranı)': fmt(fin.fromGoals, 1) },
      { nitelik: 'ST shooting 8→16', hedef: '≈ +18 (≤ 25)', 'ΔElo (S)': fmt(sho.fromS, 1), 'ΔElo (gol oranı)': fmt(sho.fromGoals, 1) },
    ]);
    for (const d of [fin, sho]) {
      if (d.fromGoals > 25) console.warn(`UYARI: tek nitelik ΔElo ${d.fromGoals.toFixed(1)} > 25`);
      expect(d.fromGoals).toBeGreaterThan(0);
      expect(d.fromGoals).toBeLessThanOrEqual(40);
    }
  });

  it('G kanalındaki her nitelik × her mevki 8→16: ≤ +25 Elo (analitik, ΔE = 12·ΔG)', () => {
    const ref = makeTeam('R');
    const strengthOf = (team: TeamInput): number => simulateMatch({ matchId: 'g', seed: 'g-probe', homeTeam: team, awayTeam: ref, environment: neutral }).diagnostics.strength[0];
    let worst = { position: '', key: '', elo: 0 };
    const perPosition: Record<string, string> = {};
    for (let index = 0; index < 11; index += 1) {
      let posWorst = { key: '', elo: 0 };
      for (const key of ENGINE_ATTRIBUTE_KEYS) {
        const elo = ELO_BRIDGE.eloPerG * (strengthOf(withPlayer(index, { [key]: 16 })) - strengthOf(withPlayer(index, { [key]: 8 })));
        if (elo > posWorst.elo) posWorst = { key, elo };
      }
      perPosition[`${index}:${FORMATION_442[index]}`] = `${posWorst.key} +${posWorst.elo.toFixed(1)}`;
      if (posWorst.elo > worst.elo) worst = { position: FORMATION_442[index]!, key: posWorst.key, elo: posWorst.elo };
    }
    console.table(perPosition);
    console.log(`En büyük tek nitelik G etkisi: ${worst.position} ${worst.key} +${worst.elo.toFixed(1)} Elo`);
    expect(worst.elo).toBeLessThanOrEqual(25);
  });
});
