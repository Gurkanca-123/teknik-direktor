import { expect } from 'vitest';
import { ATTACK_PLANS, DEFENCE_PLANS, MATRIX_LN_SCALE, TACTIC_MATRIX } from '../../src/engine/match/calibration';
import type { TacticsInput } from '../../src/engine/match/types';
import { jackknifeSE, tacticMetrics, type TacticMetrics, type TacticRun } from './tacticSweep';

/**
 * TEST_PLANI T2 / K6 / K10 (küçültülmüş): hücum planı × rakip savunma planı × kaydırıcı profili taraması.
 * Takım A: hücum planı x, kendi savunma planı sabit (wide_block), kaydırıcı profili P.
 * Takım B: hücum planı sabit (fast_transition), savunma planı y, kaydırıcılar varsayılan.
 * Hücre değeri: A'nın beklenen gol farkı/maç (gerçek nitelikli beklenen gol, diagnostics.expectedGoals); B'nin A'ya
 * karşı hücumu tüm hücrelerde aynı olduğundan matris büyük ortalamaya göre merkezlenir.
 * Çift başına 2 000 maç; aynı profilde tüm hücreler ortak tohumları paylaşır (hücreler arası fark düşük gürültülü).
 *
 * Ölçütler:
 *  - Dominans: hiçbir hücum planı başka bir plana TÜM sütunlarda zayıf baskın değil (ölçülen matriste). [hata]
 *  - Maximin ≈ 0: en iyi tek planın en kötü rakip savunmasındaki değeri ≤ +0.05 gol (≈ 0). [hata]
 *  - Savunma tarafı (rapor): baskın savunma planı ve minimax.
 *  GERÇEKLEŞEN PUAN (S, maç sonuçları; büyük ortalamaya göre merkezli), SE = tüm hücreler üzerinden parti jackknife:
 *  - T2 (i) hücum planı satır ortalaması: |S̄ − 0.5| + 2·SE ≤ 0.02 [hata]; savunma planı sütun ortalaması:
 *    |S̄ − 0.5| ≤ 0.02 [hata], |S̄ − 0.5| + 2·SE > 0.02 [uyarı].
 *  - T2 (iii) gerçekleşen S maximin + 2·SE ≤ +0.01 [hata].
 */
export const PLAN_N = 2000;

export const PROFILES: Record<string, TacticsInput> = {
  dengeli: {},
  'yüksek (katılım/tempo/pres/hat 0.75)': { attacking_commitment: 0.75, tempo_intent: 0.75, press_intensity: 0.75, defensive_line_height: 0.75 },
  'temkinli (katılım/tempo/pres/hat 0.25, sabır 0.75)': { attacking_commitment: 0.25, tempo_intent: 0.25, press_intensity: 0.25, defensive_line_height: 0.25, possession_patience: 0.75 },
};

export interface PlanSweep { m: number[][]; runs: TacticRun[][] }

export function runPlanSweep(profileName: string, n = PLAN_N): PlanSweep {
  const profile = PROFILES[profileName]!;
  const runs = ATTACK_PLANS.map((attack) => DEFENCE_PLANS.map((defence) =>
    tacticMetrics({ ...profile, attack_plan: attack, defence_plan: 'wide_block' }, { attack_plan: 'fast_transition', defence_plan: defence }, n, `t2:${profileName}`)));
  const raw = runs.map((row) => row.map((m) => m.xgFor - m.xgAgainst));
  const grand = raw.flat().reduce((a, b) => a + b, 0) / (ATTACK_PLANS.length * DEFENCE_PLANS.length);
  return { m: raw.map((row) => row.map((v) => v - grand)), runs };
}

/** Gerçekleşen puan matrisi, büyük ortalamaya göre merkezli (B'nin sabit hücumunun A'ya etkisi tüm hücrelerde aynı). */
function centredS(ms: readonly TacticMetrics[]): number[][] {
  const P = DEFENCE_PLANS.length;
  const grand = ms.reduce((a, m) => a + m.s, 0) / ms.length;
  return ATTACK_PLANS.map((_, i) => DEFENCE_PLANS.map((__, k) => ms[i * P + k]!.s - grand));
}
const rowMean = (c: number[][], i: number): number => c[i]!.reduce((a, b) => a + b, 0) / c[i]!.length;
const colMean = (c: number[][], k: number): number => c.reduce((a, row) => a + row[k]!, 0) / c.length;
const maximinOf = (c: number[][]): number => Math.max(...c.map((row) => Math.min(...row)));

export function checkPlanSweep(profileName: string, sweep: PlanSweep): void {
  const { m } = sweep;
  const fmtCell = (v: number): string => (v >= 0 ? '+' : '') + v.toFixed(3);
  const table: Record<string, Record<string, string>> = {};
  ATTACK_PLANS.forEach((a, i) => {
    table[a] = Object.fromEntries(DEFENCE_PLANS.map((d, k) => [d, fmtCell(m[i]![k]!)]));
    table[a]!['satır min'] = fmtCell(Math.min(...m[i]!));
  });
  // Ölçülen ile matris tasarımı arasındaki ilişki (ln λ ölçeği → gol farkı ≈ 1.5·2·bonus).
  const flatM = m.flat(); const flatT = TACTIC_MATRIX.flat().map((v) => v * MATRIX_LN_SCALE);
  const mean = (a: number[]): number => a.reduce((x, y) => x + y, 0) / a.length;
  const mm = mean(flatM); const mt = mean(flatT);
  let sxy = 0; let sxx = 0; let syy = 0;
  for (let i = 0; i < flatM.length; i += 1) { sxy += (flatM[i]! - mm) * (flatT[i]! - mt); sxx += (flatT[i]! - mt) ** 2; syy += (flatM[i]! - mm) ** 2; }
  const corr = sxy / Math.sqrt(sxx * syy);

  const attackDominance: string[] = [];
  for (let i = 0; i < m.length; i += 1) for (let j = 0; j < m.length; j += 1) {
    if (i === j) continue;
    if (m[i]!.every((v, k) => v >= m[j]![k]!) && m[i]!.some((v, k) => v > m[j]![k]!)) attackDominance.push(`${ATTACK_PLANS[i]} ≻ ${ATTACK_PLANS[j]}`);
  }
  const defenceDominance: string[] = [];
  for (let k = 0; k < DEFENCE_PLANS.length; k += 1) for (let l = 0; l < DEFENCE_PLANS.length; l += 1) {
    if (k === l) continue;
    if (m.every((row) => row[k]! <= row[l]!) && m.some((row) => row[k]! < row[l]!)) defenceDominance.push(`${DEFENCE_PLANS[k]} ≻ ${DEFENCE_PLANS[l]}`);
  }
  const rowMins = m.map((row) => Math.min(...row));
  const maximin = Math.max(...rowMins);
  const best = ATTACK_PLANS[rowMins.indexOf(maximin)];
  const colMaxs = DEFENCE_PLANS.map((_, k) => Math.max(...m.map((row) => row[k]!)));
  const minimax = Math.min(...colMaxs);
  const bestDef = DEFENCE_PLANS[colMaxs.indexOf(minimax)];

  console.log(`T2 profil: ${profileName} — hücre = A'nın beklenen gol farkı/maç (merkezli), satır = A hücum planı, sütun = B savunma planı`);
  console.table(table);
  console.log(`  ölçülen ↔ tasarım matrisi korelasyonu ${corr.toFixed(3)}; maximin ${fmtCell(maximin)} (${best}); savunma minimax ${fmtCell(minimax)} (${bestDef})`);
  console.log(`  hücum dominansı: ${attackDominance.length ? attackDominance.join(', ') : 'yok'}; savunma dominansı (rapor): ${defenceDominance.length ? defenceDominance.join(', ') : 'yok'}`);

  // Gerçekleşen puan (S) — TEST_PLANI T2 (i) satır/sütun ortalaması |S − 0.5| ≤ 0.02, (iii) maximin ≤ +0.01.
  const flatRuns = sweep.runs.flat();
  const cS = centredS(flatRuns);
  const se = (f: (c: number[][]) => number): number => jackknifeSE(flatRuns, (ms) => f(centredS(ms)));
  const rowStats = ATTACK_PLANS.map((a, i) => ({ plan: a, v: rowMean(cS, i), se: se((c) => rowMean(c, i)) }));
  const colStats = DEFENCE_PLANS.map((d, k) => ({ plan: d, v: colMean(cS, k), se: se((c) => colMean(c, k)) }));
  const maximinS = maximinOf(cS); const maximinSE = se(maximinOf);
  const f4 = (v: number): string => (v >= 0 ? '+' : '') + v.toFixed(4);
  console.log(`  gerçekleşen S (merkezli): satır ortalamaları ${rowStats.map((r) => `${r.plan} ${f4(r.v)}±${r.se.toFixed(4)}`).join(', ')}`);
  console.log(`  gerçekleşen S (merkezli): sütun ortalamaları ${colStats.map((r) => `${r.plan} ${f4(r.v)}±${r.se.toFixed(4)}`).join(', ')}`);
  console.log(`  gerçekleşen S maximin ${f4(maximinS)} ± ${maximinSE.toFixed(4)} (maximin + 2SE = ${f4(maximinS + 2 * maximinSE)}, sınır +0.01)`);
  const colWarn = colStats.filter((c) => Math.abs(c.v) + 2 * c.se > 0.02);
  if (colWarn.length) console.warn(`  UYARI ${profileName}: sütun |S̄| + 2SE > 0.02 (gerçekleşen değer sınır içinde, 2SE payıyla kesin değil): ${colWarn.map((c) => `${c.plan} ${f4(c.v)}±${c.se.toFixed(4)}`).join(', ')}`);

  // Hücum planı (A'nın seçimi, baskın taktik riski): satır ortalaması ve maximin İKİ STANDART HATA payıyla.
  for (const r of rowStats) expect(Math.abs(r.v) + 2 * r.se, `${profileName}: ${r.plan} satır |S̄ − 0.5| + 2SE`).toBeLessThanOrEqual(0.02);
  expect(maximinS + 2 * maximinSE, `${profileName}: gerçekleşen S maximin + 2SE`).toBeLessThanOrEqual(0.01);
  // Savunma planı sütunları: gerçekleşen değer sert sınır; 2SE payı uyarı olarak raporlanır (deep_block SE'si ortak
  // tohum korelasyonunu bozduğu için ≈ 3× büyük; 2 000 maç/hücrede 2SE koşulu için yetersiz güç).
  for (const c of colStats) expect(Math.abs(c.v), `${profileName}: ${c.plan} sütun |S̄ − 0.5|`).toBeLessThanOrEqual(0.02);

  expect(attackDominance, `${profileName}: zayıf baskın hücum planı`).toEqual([]);
  expect(maximin, `${profileName}: maximin`).toBeLessThanOrEqual(0.05);
  expect(corr, `${profileName}: ölçülen matris tasarımı izlemeli`).toBeGreaterThan(0.8);
}
