import { expect } from 'vitest';
import { ROLE_WEIGHTS } from '../../src/engine/match/calibration';
import type { EngineAttributeKey, EnginePosition, TeamInput } from '../../src/engine/match/types';
import { FORMATION_442, FORMATION_DIAMOND, eloFromGoalRatio, fmt, headToHead, makeTeam } from './helpers';

/**
 * K3 "bir oyuncunun TÜM rol nitelikleri 8→16": kaleci ≤ +50, saha oyuncusu ≤ +45 Elo.
 * Ölçüm maç simülasyonuyla (G kanalı + şut ağacı BİRLİKTE): varyant takım (tek oyuncunun rol nitelikleri 8 ya da 16,
 * diğer her şey 10.5) referans takıma karşı nötr sahada, taraflar dönüşümlü, iki varyantta ORTAK tohumlar.
 * Gol oranı farkı K3 dönüşümüyle Elo'ya çevrilir: ΔE = Δln(gol_atılan/gol_yenen)/0.0045.
 *
 * Karar ölçütü: gerçek nitelikli BEKLENEN gol oranı (diagnostics.expectedGoals — aynı maçların şut başı gol
 * olasılıkları; beklentisi gerçekleşen golle aynı, Bernoulli sonuç gürültüsü yok: N = 5000'de SE ≈ 1.5 Elo).
 * Gerçekleşen gol oranından ΔE (SE ≈ 5 Elo) yanında raporlanır.
 *
 * Rol nitelik kümesi: calibration.ts ROLE_WEIGHTS[mevki] anahtarları (G kanalı) ∪ {shooting, finishing, long_shots}
 * (her saha oyuncusu şut atar; ağaç kanalı). Kafa vuruşu tekniği aerial_ability'dir (rolde varsa dahil).
 * Kaleci: 9 kaleci niteliğinin tamamı. DR/MR, DL/ML ile aynı rol ağırlıklarına sahiptir (simetri ayrıca doğrulanır).
 */
export const ROLE_N = 5000;
export const TREE_KEYS: readonly EngineAttributeKey[] = ['shooting', 'finishing', 'long_shots'];
export const GK_ALL: readonly EngineAttributeKey[] = ['reflexes', 'goalkeeper_positioning', 'goalkeeper_agility', 'one_on_ones', 'handling', 'goalkeeper_aerial_ability', 'distribution', 'command_of_area', 'goalkeeper_decision_making'];

export function roleKeys(position: EnginePosition): EngineAttributeKey[] {
  if (position === 'GK') return [...GK_ALL];
  return [...new Set([...(Object.keys(ROLE_WEIGHTS[position]) as EngineAttributeKey[]), ...TREE_KEYS])];
}

export const formationFor = (position: EnginePosition): readonly EnginePosition[] =>
  FORMATION_442.includes(position) ? FORMATION_442 : FORMATION_DIAMOND;

export interface AttributeEloResult { label: string; xg: number; goals: number; sLow: number; sHigh: number }

/** Tek oyuncu (mevkideki ilk yuva), verilen nitelikler 8 ↔ 16. */
export function measureAttributes(position: EnginePosition, keys: readonly EngineAttributeKey[], label: string, n = ROLE_N): AttributeEloResult {
  const formation = formationFor(position);
  const index = formation.indexOf(position);
  const build = (v: number): TeamInput => makeTeam('V', 10.5, { formation, overrides: (i) => (i === index ? Object.fromEntries(keys.map((k) => [k, v])) : {}) });
  const ref = makeTeam('R', 10.5, { formation });
  const lo = headToHead(build(8), ref, n, `role-${label}`);
  const hi = headToHead(build(16), ref, n, `role-${label}`);
  return { label, xg: eloFromGoalRatio(lo, hi, true), goals: eloFromGoalRatio(lo, hi), sLow: lo.s, sHigh: hi.s };
}

export function checkRoles(positions: EnginePosition[]): void {
  const rows = positions.map((position) => {
    const keys = roleKeys(position);
    const r = measureAttributes(position, keys, `all-${position}`);
    const cap = position === 'GK' ? 50 : 45;
    return { position, cap, nNitelik: keys.length, r };
  });
  console.table(rows.map(({ position, cap, nNitelik, r }) => ({
    mevki: position, nitelikSayisi: nNitelik, sinir: `≤ +${cap}`, 'ΔElo (beklenen gol)': fmt(r.xg, 1), 'ΔElo (gerçek gol)': fmt(r.goals, 1),
    'S 8→16': `${fmt(r.sLow, 3)} → ${fmt(r.sHigh, 3)}`,
  })));
  for (const { position, cap, r } of rows) {
    expect(r.xg, `${position} tüm rol 8→16 ΔElo`).toBeLessThanOrEqual(cap);
    // Nitelikler gerçekten etkili olmalı (K11): tüm rol 8→16 en az +20 Elo.
    expect(r.xg, `${position} tüm rol 8→16 ΔElo (K11 alt sınır)`).toBeGreaterThan(20);
  }
}
