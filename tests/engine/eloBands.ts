import { expect } from 'vitest';
import { modelOutcome } from '../../src/engine/match';
import { fmt, makeTeam, makeTeamWithDeltaG, neutral, runMany } from './helpers';

/**
 * TEST_PLANI §6.6 / MAC_MOTORU §12.2 tek tablo (K3/K11): güç farkı → sonuç, nötr saha (h = 0).
 * ΔE, G farkıyla kurulur (ΔG = ΔE/12); şut ağacı nitelikleri iki takımda eşit (saf K3 köprüsü).
 * Satır başına 20 000 maç (oran standart hatası ≈ 0.35 puan, S ≈ 0.003); güçlü takım yarı yarıya ev/deplasman.
 *
 * KABUL bandı dışı = TEST HATASI. ALARM bandı (kabulün dışında, regresyon sınırı) ayrıca raporlanır.
 * - W/D/L kabul: hedef aralık uçlarına ±2.5 puan (K3 tolerans tablosu); alarm ±5 puan.
 *   ΔE=200 güçlü galibiyeti İSTİSNA: kabul doğrudan hedef %60–63 (görev tanımı; gevşetme yok).
 *   ΔE=400 zayıf galibiyeti: kabul %4–10, dışı doğrudan alarm (K11, tek bant).
 * - S kabul: W/D/L hedef bantlarından türetilen S bandı (§6.6 tek kuralı): 0 → 0.48–0.52, 100 → 0.60–0.64,
 *   200 → 0.705–0.73, 400 → 0.845–0.885 (K3'te yazılı 0.85–0.87 bilgi sütunu olarak raporlanır);
 *   alarm = kabul ± 0.02.
 */
export const ELO_N = 20_000;

type Range = readonly [number, number];
export interface EloBand { de: number; target: { w: Range; d: Range; l: Range }; w: Range; d: Range; l: Range; s: Range; sInfo?: Range }

const widen = (r: Range, by: number): Range => [r[0] - by, r[1] + by];

export const ELO_BANDS: Record<number, EloBand> = {
  0: { de: 0, target: { w: [38, 38], d: [25, 25], l: [38, 38] }, w: [35.5, 40.5], d: [22.5, 27.5], l: [35.5, 40.5], s: [0.48, 0.52] },
  100: { de: 100, target: { w: [50, 50], d: [24, 24], l: [27, 27] }, w: [47.5, 52.5], d: [21.5, 26.5], l: [24.5, 29.5], s: [0.60, 0.64] },
  200: { de: 200, target: { w: [60, 63], d: [20, 21], l: [17, 19] }, w: [60, 63], d: [17.5, 23.5], l: [14.5, 21.5], s: [0.705, 0.73] },
  400: { de: 400, target: { w: [78, 82], d: [13, 15], l: [5, 7] }, w: [75.5, 84.5], d: [10.5, 17.5], l: [4, 10], s: [0.845, 0.885], sInfo: [0.85, 0.87] },
};

export interface EloRow { de: number; w: number; d: number; l: number; s: number }

export function runEloRow(de: number, n = ELO_N): EloRow {
  const strong = makeTeamWithDeltaG('S', de / 12);
  const weak = makeTeam('W');
  let w = 0; let d = 0; let l = 0;
  for (const parity of [0, 1]) {
    const sub = runMany(n / 2, (k) => {
      const i = 2 * k + parity;
      return { matchId: `elo-${de}-${i}`, seed: `elo:${de}:${i}`, homeTeam: parity ? weak : strong, awayTeam: parity ? strong : weak, environment: neutral };
    });
    w += parity ? sub.awayWin : sub.homeWin; d += sub.draw; l += parity ? sub.homeWin : sub.awayWin;
  }
  const total = w + d + l;
  return { de, w: (100 * w) / total, d: (100 * d) / total, l: (100 * l) / total, s: (w + d / 2) / total };
}

const inside = (v: number, r: Range): boolean => v >= r[0] && v <= r[1];

/** Tabloyu yazar, alarm durumunu raporlar ve kabul bantlarını doğrular. */
export function checkEloRows(rows: EloRow[]): void {
  const table = rows.map((r) => {
    const b = ELO_BANDS[r.de]!;
    const m = modelOutcome(r.de, 0);
    const alarm: string[] = [];
    if (!inside(r.w, widen(b.w, 2.5))) alarm.push('G');
    if (!inside(r.d, widen(b.d, 2.5))) alarm.push('B');
    if (r.de !== 400 && !inside(r.l, widen(b.l, 2.5))) alarm.push('Z');
    if (!inside(r.s, widen(b.s, 0.02))) alarm.push('S');
    const tgt = (x: Range): string => (x[0] === x[1] ? `${x[0]}` : `${x[0]}–${x[1]}`);
    return {
      dE: r.de, G: fmt(r.w, 1), B: fmt(r.d, 1), 'Z (sürpriz)': fmt(r.l, 1), S: fmt(r.s, 4),
      hedef: `${tgt(b.target.w)} / ${tgt(b.target.d)} / ${tgt(b.target.l)}`,
      kabulS: `${b.s[0]}–${b.s[1]}${b.sInfo ? ` (K3 yazılı ${b.sInfo[0]}–${b.sInfo[1]}: ${inside(r.s, b.sInfo) ? 'içinde' : 'dışında'})` : ''}`,
      model: `${fmt(m.win * 100, 1)}/${fmt(m.draw * 100, 1)}/${fmt(m.loss * 100, 1)} S ${fmt(m.expectedScore, 3)}`,
      alarm: alarm.length ? `ALARM: ${alarm.join(',')}` : 'yok',
    };
  });
  console.table(table);
  for (const r of rows) {
    const b = ELO_BANDS[r.de]!;
    expect(r.w, `ΔE=${r.de} güçlü galibiyet`).toBeGreaterThanOrEqual(b.w[0]);
    expect(r.w, `ΔE=${r.de} güçlü galibiyet`).toBeLessThanOrEqual(b.w[1]);
    expect(r.d, `ΔE=${r.de} beraberlik`).toBeGreaterThanOrEqual(b.d[0]);
    expect(r.d, `ΔE=${r.de} beraberlik`).toBeLessThanOrEqual(b.d[1]);
    expect(r.l, `ΔE=${r.de} zayıf galibiyet`).toBeGreaterThanOrEqual(b.l[0]);
    expect(r.l, `ΔE=${r.de} zayıf galibiyet`).toBeLessThanOrEqual(b.l[1]);
    expect(r.s, `ΔE=${r.de} S`).toBeGreaterThanOrEqual(b.s[0]);
    expect(r.s, `ΔE=${r.de} S`).toBeLessThanOrEqual(b.s[1]);
  }
}
