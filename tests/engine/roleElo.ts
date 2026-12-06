import { expect } from 'vitest';
import { eloFromExpectedScore, simulateMatch } from '../../src/engine/match';
import { ROLE_WEIGHTS, SHOT_TREE } from '../../src/engine/match/calibration';
import type { EngineAttributeKey, EnginePosition, TeamInput } from '../../src/engine/match/types';
import { FORMATION_442, FORMATION_DIAMOND, fmt, makeTeam, neutral } from './helpers';

/**
 * K3 "bir oyuncunun TÜM rol nitelikleri 8→16": kaleci ≤ +50, saha oyuncusu ≤ +45 Elo (TEST_PLANI §6.7 T4-b).
 * Ölçüm maç simülasyonuyla (G kanalı + şut ağacı BİRLİKTE): varyant takım (tek oyuncunun rol nitelikleri 8 ya da 16,
 * diğer her şey 10.5) referans takıma karşı nötr sahada, taraflar dönüşümlü, iki varyantta ORTAK tohumlar
 * (maç i'nin 8'li ve 16'lı koşusu aynı tohumu kullanır → eşli örneklem).
 *
 * İKİ BAĞIMSIZ TAHMİNCİ (aynı maçlardan):
 *  (1) Beklenen-gol tahmincisi — SERT SINIR bunun üzerindedir: ΔE_xG = Δln(xG_atılan/xG_yenen)/0.0045
 *      (diagnostics.expectedGoals: aynı maçların şut başı gol olasılıkları; Bernoulli sonuç gürültüsü yok).
 *  (2) Gerçekleşen puan tahmincisi — TEST_PLANI T4'ün tarif ettiği yöntem: gerçekleşen maç puanı S (G 1, B ½)
 *      K3 analitik eğrisinin tersiyle (eloModel.eloFromExpectedScore; klasik Elo formülü DEĞİL) Elo'ya çevrilir:
 *      ΔE_S = E⁻¹(S_16) − E⁻¹(S_8). Ters çevirmede toplam gol, ölçülen maçların gol/maç ortalamasıdır (nötr saha).
 *  Tutarlılık: |ΔE_S − ΔE_xG| ≤ 3·SE(fark). SE, B = 25 parti üzerinden "bir parti çıkar" jackknife ile hesaplanır
 *  (eşli maçlar ve iki tahmincinin aynı maçlardan gelmesinden doğan korelasyon fark SE'sine dahildir).
 *  Ayrıca ΔE_S − 2·SE ≤ sınır (gerçekleşen puan da sınırı anlamlı biçimde aşmaz).
 *
 * TEST EDİLEN NİTELİK KÜMESİ (K3 rol tanımı ↔ kod):
 *  K3: G = Σ w_i·RolEtkinYetenek_i; RolEtkinYetenek, mevkinin rol niteliklerinden kurulur. Kodda bu küme
 *  calibration.ts ROLE_WEIGHTS[mevki] anahtarlarıdır (players.ts slotSkill; genel pay γ da aynı oyuncunun nitelikleridir,
 *  rol anahtarları GENERAL kümesindeyse ortalamaya da girer — bu, aynı niteliğin aynı kanalıdır, ayrı nitelik değildir).
 *  K2 gereği şut/bitiricilik/uzaktan şut ve kaleci kurtarış bileşenleri G'ye GİRMEZ, yalnız şut ağacındadır; ancak
 *  oyuncunun "tüm rol nitelikleri"ne aittir (her saha oyuncusu şut atar), bu yüzden kümeye eklenir:
 *    saha: ROLE_WEIGHTS[mevki] ∪ {shooting, finishing, long_shots}
 *    kaleci: ROLE_WEIGHTS.GK ∪ SHOT_TREE.gkComposite (9 kaleci niteliğinin tamamı)
 *  Dışarıda kalanlar (bilinçli): penalties ve set_piece_taking (duran top uzmanlığı; atıcı/servisçi takımdaki en iyi
 *  değere göre seçilir, yani etki tek oyuncunun 8↔16'sında asimetrik açılıp kapanır — rol niteliği değildir) ve
 *  fiziksel/gizli yan nitelikler (natural_fitness, injury_resistance, aggression, versatility: rol ağırlığı yok).
 */
export const ROLE_N = 4000;
const BATCHES = 25;
export const TREE_KEYS: readonly EngineAttributeKey[] = ['shooting', 'finishing', 'long_shots'];
export const GK_ALL: readonly EngineAttributeKey[] = ['reflexes', 'goalkeeper_positioning', 'goalkeeper_agility', 'one_on_ones', 'handling', 'goalkeeper_aerial_ability', 'distribution', 'command_of_area', 'goalkeeper_decision_making'];

export function roleKeys(position: EnginePosition): EngineAttributeKey[] {
  if (position === 'GK') return [...GK_ALL];
  return [...new Set([...(Object.keys(ROLE_WEIGHTS[position]) as EngineAttributeKey[]), ...TREE_KEYS])];
}

/** Test edilen kümenin kod tanımıyla (ROLE_WEIGHTS + K2 ağaç nitelikleri) birebir eşleştiğini doğrular. */
export function checkRoleKeyDefinition(position: EnginePosition): void {
  const keys = new Set(roleKeys(position));
  const expected = position === 'GK'
    ? new Set<string>([...Object.keys(ROLE_WEIGHTS.GK), ...Object.keys(SHOT_TREE.gkComposite)])
    : new Set<string>([...Object.keys(ROLE_WEIGHTS[position]), ...TREE_KEYS]);
  expect([...keys].sort(), `${position} test kümesi = rol tanımı`).toEqual([...expected].sort());
}

export const formationFor = (position: EnginePosition): readonly EnginePosition[] =>
  FORMATION_442.includes(position) ? FORMATION_442 : FORMATION_DIAMOND;

/** Parti toplamları: [0] = 8'li varyant, [1] = 16'lı varyant. */
interface Sums { pts: [number, number]; xf: [number, number]; xa: [number, number]; gf: [number, number]; ga: [number, number]; n: number }
const emptySums = (): Sums => ({ pts: [0, 0], xf: [0, 0], xa: [0, 0], gf: [0, 0], ga: [0, 0], n: 0 });

export interface RoleEstimate { xg: number; s: number; goals: number; sLow: number; sHigh: number }
export interface AttributeEloResult extends RoleEstimate { label: string; seXg: number; seS: number; seDiff: number; n: number }

function estimate(t: Sums): RoleEstimate {
  const total = (t.gf[0] + t.ga[0] + t.gf[1] + t.ga[1]) / (2 * t.n);
  const sLow = t.pts[0] / t.n; const sHigh = t.pts[1] / t.n;
  return {
    xg: (Math.log(t.xf[1] / t.xa[1]) - Math.log(t.xf[0] / t.xa[0])) / 0.0045,
    goals: (Math.log(t.gf[1] / t.ga[1]) - Math.log(t.gf[0] / t.ga[0])) / 0.0045,
    s: eloFromExpectedScore(sHigh, total) - eloFromExpectedScore(sLow, total),
    sLow, sHigh,
  };
}

/** Tek oyuncu (mevkideki ilk yuva), verilen nitelikler 8 ↔ 16; iki tahminci + jackknife SE. */
export function measureAttributes(position: EnginePosition, keys: readonly EngineAttributeKey[], label: string, n = ROLE_N): AttributeEloResult {
  const formation = formationFor(position);
  const index = formation.indexOf(position);
  const build = (v: number): TeamInput => makeTeam('V', 10.5, { formation, overrides: (i) => (i === index ? Object.fromEntries(keys.map((k) => [k, v])) : {}) });
  const variants = [build(8), build(16)] as const;
  const ref = makeTeam('R', 10.5, { formation });
  const batches = Array.from({ length: BATCHES }, emptySums);
  for (let i = 0; i < n; i += 1) {
    const b = batches[i % BATCHES]!;
    const home = i % 2 === 0;
    const me = home ? 0 : 1;
    for (const v of [0, 1] as const) {
      const team = variants[v];
      const out = simulateMatch({ matchId: `role-${label}-${i}`, seed: `role-${label}:${i}`, homeTeam: home ? team : ref, awayTeam: home ? ref : team, environment: neutral });
      const mine = home ? out.score.homeGoals : out.score.awayGoals;
      const theirs = home ? out.score.awayGoals : out.score.homeGoals;
      b.pts[v] += mine > theirs ? 1 : mine === theirs ? 0.5 : 0;
      b.gf[v] += mine; b.ga[v] += theirs;
      b.xf[v] += out.diagnostics.expectedGoals[me]!; b.xa[v] += out.diagnostics.expectedGoals[1 - me]!;
    }
    b.n += 1;
  }
  const add = (acc: Sums, x: Sums, sign: 1 | -1): void => {
    for (const k of ['pts', 'xf', 'xa', 'gf', 'ga'] as const) { acc[k][0] += sign * x[k][0]; acc[k][1] += sign * x[k][1]; }
    acc.n += sign * x.n;
  };
  const total = emptySums();
  for (const b of batches) add(total, b, 1);
  const full = estimate(total);
  // Jackknife (bir parti çıkar).
  const loo = batches.map((b) => { const t = emptySums(); add(t, total, 1); add(t, b, -1); return estimate(t); });
  const jk = (f: (e: RoleEstimate) => number): number => {
    const vals = loo.map(f);
    const mean = vals.reduce((a, c) => a + c, 0) / vals.length;
    return Math.sqrt(((BATCHES - 1) / BATCHES) * vals.reduce((a, c) => a + (c - mean) ** 2, 0));
  };
  return { label, n, ...full, seXg: jk((e) => e.xg), seS: jk((e) => e.s), seDiff: jk((e) => e.s - e.xg) };
}

export function checkRoles(positions: EnginePosition[]): AttributeEloResult[] {
  const rows = positions.map((position) => {
    checkRoleKeyDefinition(position);
    const keys = roleKeys(position);
    const r = measureAttributes(position, keys, `all-${position}`);
    const cap = position === 'GK' ? 50 : 45;
    return { position, cap, nNitelik: keys.length, r };
  });
  console.table(rows.map(({ position, cap, nNitelik, r }) => ({
    mevki: position, nitelik: nNitelik, sinir: `≤ +${cap}`,
    'ΔE beklenen gol (SERT)': `${fmt(r.xg, 1)} ± ${fmt(r.seXg, 1)}`,
    'ΔE gerçekleşen S (K3⁻¹)': `${fmt(r.s, 1)} ± ${fmt(r.seS, 1)}`,
    'fark ± SE': `${fmt(r.s - r.xg, 1)} ± ${fmt(r.seDiff, 1)}`,
    'ΔE gerçek gol': fmt(r.goals, 1),
    'S 8→16': `${fmt(r.sLow, 3)} → ${fmt(r.sHigh, 3)}`,
  })));
  for (const { position, cap, r } of rows) {
    expect(r.xg, `${position} tüm rol 8→16 ΔElo (beklenen gol)`).toBeLessThanOrEqual(cap);
    // Nitelikler gerçekten etkili olmalı (K11): tüm rol 8→16 en az +20 Elo.
    expect(r.xg, `${position} tüm rol 8→16 ΔElo (K11 alt sınır)`).toBeGreaterThan(20);
    // Gerçekleşen puan → K3⁻¹ Elo: beklenen-gol tahmincisiyle standart hata içinde tutarlı.
    expect(Math.abs(r.s - r.xg), `${position} |ΔE_S − ΔE_xG| ≤ 3·SE (SE ${fmt(r.seDiff, 1)})`).toBeLessThanOrEqual(3 * r.seDiff);
    expect(r.s - 2 * r.seS, `${position} gerçekleşen S Elo'su sınırı anlamlı aşmaz`).toBeLessThanOrEqual(cap);
  }
  return rows.map((row) => row.r);
}
