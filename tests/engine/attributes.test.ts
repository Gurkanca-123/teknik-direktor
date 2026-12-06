import { describe, expect, it } from 'vitest';
import { simulateMatch } from '../../src/engine/match';
import { ELO_BRIDGE } from '../../src/engine/match/calibration';
import { ENGINE_ATTRIBUTE_KEYS, type EngineAttributeKey, type EnginePosition, type TeamInput } from '../../src/engine/match/types';
import { FORMATION_442, FORMATION_DIAMOND, fmt, makeTeam, neutral } from './helpers';
import { measureAttributes } from './roleElo';

/**
 * K3 / TEST_PLANI T4: TEK niteliğin 8→16 olması ≤ +25 Elo (aşan = TEST HATASI); +40 üstü ayrıca ALARM olarak
 * raporlanır (alarm da kabul dışında olduğundan test zaten kırmızıdır; alarm satırı regresyonun büyüklüğünü gösterir).
 *
 * İki katman:
 *  1) G kanalı (analitik, gürültüsüz): her mevki × her nitelik, ΔE = 12·ΔG.
 *  2) Simülasyon (G + şut ağacı + şut payı birlikte): G dışı kanalı olan, en büyük etkiyi üretebilecek
 *     tek nitelikler — bitiricilik/şut/uzaktan (ağaç), topsuz koşu (G + şut payı), hava topu (G + kafa tekniği +
 *     kafa payı), refleks (kaleci ağacı + penaltı). Ölçüm yöntemi roleElo.ts (beklenen gol oranı, ortak tohum).
 */
const ALARM = 40;
const LIMIT = 25;

describe('Tek nitelik 8→16 ΔElo (K3: ≤ +25 hata, +40 alarm)', { timeout: 120_000 }, () => {
  it('simülasyon: ağaç/şut payı kanalı olan nitelikler', () => {
    const cases: [EnginePosition, EngineAttributeKey][] = [
      ['ST', 'finishing'], ['ST', 'shooting'], ['ST', 'off_the_ball'], ['AMC', 'long_shots'], ['DC', 'aerial_ability'], ['GK', 'reflexes'],
    ];
    const rows = cases.map(([position, key]) => ({ position, key, r: measureAttributes(position, [key], `single-${position}-${key}`, 4000) }));
    console.table(rows.map(({ position, key, r }) => ({
      nitelik: `${position} ${key} 8→16`, 'ΔElo (beklenen gol)': `${fmt(r.xg, 1)} ± ${fmt(r.seXg, 1)}`,
      'ΔElo (gerçekleşen S, K3⁻¹; bilgi)': `${fmt(r.s, 1)} ± ${fmt(r.seS, 1)}`, 'ΔElo (gerçek gol)': fmt(r.goals, 1),
      durum: r.xg > ALARM ? `ALARM (> +${ALARM})` : r.xg > LIMIT ? `HATA (> +${LIMIT})` : 'kabul',
    })));
    for (const { position, key, r } of rows) {
      if (r.xg > ALARM) console.error(`ALARM: ${position} ${key} 8→16 = +${r.xg.toFixed(1)} Elo (> +${ALARM})`);
      expect(r.xg, `${position} ${key}`).toBeLessThanOrEqual(LIMIT);
      expect(r.xg, `${position} ${key} yön`).toBeGreaterThan(0);
    }
  });

  it('G kanalı: her nitelik × her mevki (442 + elmas), analitik ΔE = 12·ΔG', () => {
    let worst = { position: '', key: '', elo: 0 };
    const perPosition: Record<string, string> = {};
    for (const formation of [FORMATION_442, FORMATION_DIAMOND]) {
      const ref = makeTeam('R', 10.5, { formation });
      const strengthOf = (team: TeamInput): number => simulateMatch({ matchId: 'g', seed: 'g-probe', homeTeam: team, awayTeam: ref, environment: neutral }).diagnostics.strength[0];
      const withPlayer = (index: number, attrs: Partial<Record<EngineAttributeKey, number>>): TeamInput => makeTeam('V', 10.5, { formation, overrides: (i) => (i === index ? attrs : {}) });
      for (let index = 0; index < 11; index += 1) {
        let posWorst = { key: '', elo: 0 };
        for (const key of ENGINE_ATTRIBUTE_KEYS) {
          const elo = ELO_BRIDGE.eloPerG * (strengthOf(withPlayer(index, { [key]: 16 })) - strengthOf(withPlayer(index, { [key]: 8 })));
          if (elo > posWorst.elo) posWorst = { key, elo };
        }
        perPosition[`${formation === FORMATION_442 ? '442' : 'elmas'} ${index}:${formation[index]}`] = `${posWorst.key} +${posWorst.elo.toFixed(1)}`;
        if (posWorst.elo > worst.elo) worst = { position: formation[index]!, key: posWorst.key, elo: posWorst.elo };
      }
    }
    console.table(perPosition);
    console.log(`En büyük tek nitelik G etkisi: ${worst.position} ${worst.key} +${worst.elo.toFixed(1)} Elo`);
    if (worst.elo > ALARM) console.error(`ALARM: G kanalında tek nitelik +${worst.elo.toFixed(1)} Elo`);
    expect(worst.elo).toBeLessThanOrEqual(LIMIT);
  });
});
