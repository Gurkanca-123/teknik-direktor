import { describe, expect, it } from 'vitest';
import { modelOutcome } from '../../src/engine/match';
import { fmt, makeTeam, makeTeamWithDeltaG, neutral, runMany } from './helpers';

/**
 * TEST_PLANI §6.6 / T5 / T12: güç farkı → sonuç (nötr saha, h = 0). ΔE, G farkıyla kurulur (ΔG = ΔE/12);
 * şut ağacı nitelikleri iki takımda eşit tutulur (saf K3 köprüsü). Satır başına 10 000 maç
 * (oran standart hatası ≈ 0.5 puan; belgedeki 20 000 maç yerine süre bütçesi için).
 */
const N = 10_000;
const bands = [
  { de: 0, w: [35.5, 40.5], d: [22.5, 27.5], l: [35.5, 40.5], s: [0.48, 0.52] },
  { de: 100, w: [47.5, 52.5], d: [21.5, 26.5], l: [24.5, 29.5], s: [0.60, 0.64] },
  { de: 200, w: [57.5, 65.5], d: [17.5, 23.5], l: [14.5, 21.5], s: [0.685, 0.75] },
  { de: 400, w: [75.5, 84.5], d: [10.5, 17.5], l: [4, 10], s: [0.805, 0.925] },
] as const;

describe('Elo 0/100/200/400 W/D/L (K3/K11)', { timeout: 120_000 }, () => {
  it('kabul bantları içinde', () => {
    const rows = bands.map((band) => {
      const strong = makeTeamWithDeltaG('S', band.de / 12);
      const weak = makeTeam('W');
      // Taraf yanlılığını önlemek için güçlü takım yarı yarıya ev/deplasman (nötr sahada).
      let w = 0; let d = 0; let l = 0;
      for (const parity of [0, 1]) {
        const sub = runMany(N / 2, (k) => {
          const i = 2 * k + parity;
          return { matchId: `elo-${band.de}-${i}`, seed: `elo:${band.de}:${i}`, homeTeam: parity ? weak : strong, awayTeam: parity ? strong : weak, environment: neutral };
        });
        w += parity ? sub.awayWin : sub.homeWin; d += sub.draw; l += parity ? sub.homeWin : sub.awayWin;
      }
      const total = w + d + l;
      const model = modelOutcome(band.de, 0);
      return { band, w: (100 * w) / total, d: (100 * d) / total, l: (100 * l) / total, s: (w + d / 2) / total, model };
    });
    console.table(rows.map((r) => ({
      dE: r.band.de, guclu: fmt(r.w, 1), beraberlik: fmt(r.d, 1), zayif: fmt(r.l, 1), S: fmt(r.s), bantG: r.band.w.join('–'), bantB: r.band.d.join('–'), bantZ: r.band.l.join('–'),
      modelG: fmt(r.model.win * 100, 1), modelB: fmt(r.model.draw * 100, 1), modelZ: fmt(r.model.loss * 100, 1),
    })));
    for (const r of rows) {
      expect(r.w).toBeGreaterThanOrEqual(r.band.w[0]); expect(r.w).toBeLessThanOrEqual(r.band.w[1]);
      expect(r.d).toBeGreaterThanOrEqual(r.band.d[0]); expect(r.d).toBeLessThanOrEqual(r.band.d[1]);
      expect(r.l).toBeGreaterThanOrEqual(r.band.l[0]); expect(r.l).toBeLessThanOrEqual(r.band.l[1]);
      // S, W/D/L'nin türevidir (TEST_PLANI §6.6). Kabul bandı (± 0.02) dışı → CI UYARISI; alarm bandı (± 0.04) dışı → hata (§6.1).
      if (r.s < r.band.s[0] || r.s > r.band.s[1]) console.warn(`UYARI: ΔE=${r.band.de} S=${r.s.toFixed(4)} kabul bandı ${r.band.s.join('–')} dışında (alarm bandı içinde).`);
      expect(r.s).toBeGreaterThanOrEqual(r.band.s[0] - 0.02); expect(r.s).toBeLessThanOrEqual(r.band.s[1] + 0.02);
    }
  });
});
