/**
 * Oyuncu hazırlığı: nitelik dizisi, rol etkin yeteneği (K3), bağlam çarpanı (K4),
 * performans varyansı (§4.5) ve kondisyon parametreleri (K5).
 */
import type { Random } from '../../shared/random/random';
import { FAMILIARITY, FATIGUE, GENERAL_ATTRIBUTES, MULTIPLIERS, PERFORMANCE_VARIANCE, POSITION_WEIGHT, ROLE_GENERAL_SHARE, ROLE_WEIGHTS, SHOT_TREE, ELO_BRIDGE } from './calibration';
import { capMultiplier, clamp, norm } from './math';
import { ENGINE_ATTRIBUTE_KEYS, type EngineAttributeKey, type EnginePlayer, type EnginePosition } from './types';

const ATTRIBUTE_INDEX: Readonly<Record<EngineAttributeKey, number>> = Object.fromEntries(
  ENGINE_ATTRIBUTE_KEYS.map((key, index) => [key, index]),
) as Record<EngineAttributeKey, number>;
export const attrIndex = (key: EngineAttributeKey): number => ATTRIBUTE_INDEX[key];

/** Rol ağırlıkları indeks dizisine çevrilir (sıcak yolda nesne araması yok). */
const ROLE_TABLE: Readonly<Record<EnginePosition, { idx: Int32Array; w: Float64Array }>> = Object.fromEntries(
  (Object.keys(ROLE_WEIGHTS) as EnginePosition[]).map((position) => {
    const entries = Object.entries(ROLE_WEIGHTS[position]) as [EngineAttributeKey, number][];
    return [position, { idx: Int32Array.from(entries.map(([key]) => ATTRIBUTE_INDEX[key])), w: Float64Array.from(entries.map(([, w]) => w)) }];
  }),
) as Record<EnginePosition, { idx: Int32Array; w: Float64Array }>;

const GENERAL_IDX = Int32Array.from(GENERAL_ATTRIBUTES.map((key) => ATTRIBUTE_INDEX[key]));

/**
 * Rol etkin yetenek (0–100; 1 nitelik puanı = 5 yetenek puanı), mevki aşinalığı hariç.
 * = 5·[(1 − γ)·Σ_rol w·a + γ·ortalama(GENEL)]; γ saha oyuncusunda ROLE_GENERAL_SHARE.outfield, kalecide 0.
 */
export function roleSkill(attrs: Float64Array, position: EnginePosition): number {
  const table = ROLE_TABLE[position];
  let sum = 0;
  for (let i = 0; i < table.idx.length; i += 1) sum += table.w[i]! * attrs[table.idx[i]!]!;
  const gamma = position === 'GK' ? ROLE_GENERAL_SHARE.GK : ROLE_GENERAL_SHARE.outfield;
  if (gamma > 0) {
    let general = 0;
    for (let i = 0; i < GENERAL_IDX.length; i += 1) general += attrs[GENERAL_IDX[i]!]!;
    sum = (1 - gamma) * sum + gamma * (general / GENERAL_IDX.length);
  }
  return sum * ELO_BRIDGE.skillPerAttributePoint;
}

export function familiarityFactor(player: EnginePlayer, position: EnginePosition, versatility: number): number {
  if (!player.positions) return 1;
  const rating = player.positions[position] ?? 0;
  const base = FAMILIARITY.floor + (1 - FAMILIARITY.floor) * Math.min(1, rating / FAMILIARITY.naturalAt);
  return base + (1 - base) * FAMILIARITY.versatilityRelief * norm(versatility);
}

export interface PreparedPlayer {
  playerId: string;
  /** Takım kadrosu indeksi (0–10 ilk 11, 11+ yedek). */
  index: number;
  source: EnginePlayer;
  attrs: Float64Array;
  consistency: number;
  discipline: number;
  temperament: number;
  injuryProneness: number;
  professionalism: number;
  bigMatch: number;
  /** K4 birleşik bağlam çarpanı (seyirci dahil / hariç). */
  multiplier: number;
  multiplierNoCrowd: number;
  /** Maç başında bir kez çekilen performans kayması ε (ortalama 0). */
  epsilon: number;
  conditionStart: number;
  condition: number;
  /** §8.6 birey çarpanı K ve toparlanma (10 dk başına). */
  drainK: number;
  recovery: number;
  /** Kaleci bileşiği N(kaleci_bileşik) (§4.6). */
  gkComposite: number;
}

const hidden = (player: EnginePlayer, key: 'consistency' | 'discipline' | 'temperament' | 'injury_proneness' | 'professionalism' | 'big_match_temperament'): number =>
  clamp(player.hiddenTraits?.[key] ?? 10, 1, 20);

export interface MultiplierContext {
  cohesion: number; // 0–100
  confidence: number; // 0–100
  crowd: number; // seyirci çarpanı (ev 1 + 0.025s, dep 1 − 0.010s)
  importance: number; // 0–1
  tacticalFit: number; // 0–100, K4 bileşeni
}

/** K4: kimya × form × moral × seyirci × büyük maç → birleşik tavan 0.90–1.10. */
export function contextMultiplierProduct(player: EnginePlayer, bigMatch: number, ctx: MultiplierContext, withCrowd: boolean): number {
  const chemistry = MULTIPLIERS.chemistryMin + MULTIPLIERS.chemistrySpan * clamp(ctx.cohesion, 0, 100) / 100;
  const form = MULTIPLIERS.formMin + MULTIPLIERS.formSpan * norm(clamp(player.form ?? 10.5, 1, 20));
  const morale = clamp(player.morale ?? 50, 0, 100);
  const mental = clamp(1 + MULTIPLIERS.moraleCoef * (morale - 50) / 50 + MULTIPLIERS.confidenceCoef * (clamp(ctx.confidence, 0, 100) - 50) / 50, MULTIPLIERS.mentalMin, MULTIPLIERS.mentalMax);
  const big = 1 + MULTIPLIERS.bigMatchCoef * (norm(bigMatch) - 0.5) * clamp(ctx.importance, 0, 1);
  const tactical = 0.96 + 0.08 * clamp(ctx.tacticalFit, 0, 100) / 100;
  return chemistry * form * mental * big * tactical * (withCrowd ? ctx.crowd : 1);
}

export function preparePlayer(player: EnginePlayer, index: number, ctx: MultiplierContext, rng: Random): PreparedPlayer {
  const attrs = new Float64Array(ENGINE_ATTRIBUTE_KEYS.length);
  for (let i = 0; i < ENGINE_ATTRIBUTE_KEYS.length; i += 1) {
    const raw = player.attributes[ENGINE_ATTRIBUTE_KEYS[i]!];
    attrs[i] = clamp(Number.isFinite(raw) ? raw : 10, 1, 20);
  }
  const consistency = hidden(player, 'consistency');
  const bigMatch = hidden(player, 'big_match_temperament');
  const sigma = PERFORMANCE_VARIANCE.base * (PERFORMANCE_VARIANCE.a - PERFORMANCE_VARIANCE.b * norm(consistency));
  const epsilon = clamp(rng.normal(0, sigma), -PERFORMANCE_VARIANCE.clipSigmas * sigma, PERFORMANCE_VARIANCE.clipSigmas * sigma);
  const condition = clamp(player.condition ?? 100, 0, 100);
  const nFit = norm(attrs[ATTRIBUTE_INDEX.natural_fitness]!);
  const nSta = norm(attrs[ATTRIBUTE_INDEX.stamina]!);
  const professionalism = hidden(player, 'professionalism');
  const gk = SHOT_TREE.gkComposite;
  return {
    playerId: player.playerId,
    index,
    source: player,
    attrs,
    consistency,
    discipline: hidden(player, 'discipline'),
    temperament: hidden(player, 'temperament'),
    injuryProneness: hidden(player, 'injury_proneness'),
    professionalism,
    bigMatch,
    multiplier: capMultiplier(contextMultiplierProduct(player, bigMatch, ctx, true)),
    multiplierNoCrowd: capMultiplier(contextMultiplierProduct(player, bigMatch, ctx, false)),
    epsilon,
    conditionStart: condition,
    condition,
    drainK: 1 - FATIGUE.kNaturalFitness * (nFit - FATIGUE.kCentre) - FATIGUE.kStamina * (nSta - FATIGUE.kCentre),
    recovery: FATIGUE.recoveryStamina * nSta + FATIGUE.recoveryProfessionalism * norm(professionalism),
    gkComposite: gk.reflexes * norm(attrs[ATTRIBUTE_INDEX.reflexes]!) + gk.goalkeeper_positioning * norm(attrs[ATTRIBUTE_INDEX.goalkeeper_positioning]!)
      + gk.goalkeeper_agility * norm(attrs[ATTRIBUTE_INDEX.goalkeeper_agility]!) + gk.one_on_ones * norm(attrs[ATTRIBUTE_INDEX.one_on_ones]!),
  };
}

/** FatigueFactor(C) = 0.70 + 0.30·C/100 (K5). */
export const fatigueFactor = (condition: number): number => FATIGUE.ffBase + FATIGUE.ffSpan * condition / 100;
/** Teknik/karar uygulamasına yarım ağırlık (§10.1). */
export const techniqueFactor = (condition: number): number => 1 - FATIGUE.techniqueWeight * (1 - fatigueFactor(condition));

export const positionWeight = (position: EnginePosition): number => POSITION_WEIGHT[position];
