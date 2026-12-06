/**
 * K1 şut konumu + xG lojiti ve K2 tek koşullu şut ağacı (MAC_MOTORU §7.8–7.10).
 */
import { Random } from '../../shared/random/random';
import { REFERENCE_N, SHOT_LOCATION, SHOT_TREE, XG_LOGIT } from './calibration';
import { clamp, sampleBeta, sampleGamma, sigmoid } from './math';

export interface ShotContext {
  x: number;
  y: number;
  theta: number;
  d: number;
  pressure: number;
  blockers: number;
}

/** Kale açıklık açısı θ = |atan2(7.32·x, x² + y² − 3.66²)| (rad). */
export function openingAngle(x: number, y: number): number {
  const h = SHOT_LOCATION.goalHalfWidth;
  return Math.abs(Math.atan2(2 * h * x, x * x + y * y - h * h));
}

/** K1 dağılımından bir şut noktası ve bağlam örnekler. */
export function sampleShotContext(rng: Random): ShotContext {
  const x = SHOT_LOCATION.xOffset + sampleGamma(rng, SHOT_LOCATION.xGammaShape, SHOT_LOCATION.xGammaScale);
  const sd = SHOT_LOCATION.ySdBase + SHOT_LOCATION.ySdPerX * x;
  let y = rng.normal(0, sd);
  // |y| ≤ 30: dışarı düşen örnek yeniden çekilir (kesik normal).
  while (y > SHOT_LOCATION.yMaxAbs || y < -SHOT_LOCATION.yMaxAbs) y = rng.normal(0, sd);
  const pressure = sampleBeta(rng, SHOT_LOCATION.pressureBeta[0], SHOT_LOCATION.pressureBeta[1]);
  const blockers = sampleBeta(rng, SHOT_LOCATION.blockersBeta[0], SHOT_LOCATION.blockersBeta[1]);
  return { x, y, theta: openingAngle(x, y), d: Math.sqrt(x * x + y * y), pressure, blockers };
}

/** z_xG = a + 0.80·ln(max(θ, 0.08)) − 0.095·d − 0.75·Pressure − 0.35·Blockers + düzeltmeler (K1). */
export function zXg(theta: number, d: number, pressure: number, blockers: number, modifiers = 0): number {
  return XG_LOGIT.a + XG_LOGIT.lnTheta * Math.log(Math.max(theta, XG_LOGIT.thetaFloor)) + XG_LOGIT.distance * d
    + XG_LOGIT.pressure * pressure + XG_LOGIT.blockers * blockers + modifiers;
}

/** xG_ham = clamp(σ(z), 0.01, 0.85) — yalnız referans/kalibrasyon içindir; sonuç ağaçtan gelir. */
export const rawXg = (z: number): number => clamp(sigmoid(z), XG_LOGIT.rawMin, XG_LOGIT.rawMax);

/** (1) Blok olasılığı. */
export function pBlock(pressure: number, blockers: number): number {
  const b = SHOT_TREE.block;
  return clamp(sigmoid(b.c + b.blockers * (blockers - b.blockersMean) + b.pressure * (pressure - b.pressureMean)), b.min, b.max);
}

/** (2) İsabet | bloksuz. nTechnique = N(shooting) (d ≤ 18) veya N(long_shots). */
export function pOnTarget(nTechnique: number, pressure: number, z: number): number {
  const o = SHOT_TREE.onTarget;
  return clamp(sigmoid(o.c + o.technique * (nTechnique - 0.5) + o.pressure * (pressure - o.pressureMean) + o.zxg * (z - SHOT_TREE.zBar)), o.min, o.max);
}

/** (3) Gol | isabet — kaleci YALNIZ burada (K2). */
export function pGoalGivenOnTarget(z: number, nFinishing: number, nGoalkeeper: number): number {
  const g = SHOT_TREE.goal;
  return clamp(sigmoid(g.c + g.zxg * (z - SHOT_TREE.zBar) + g.finishing * (nFinishing - 0.5) + g.goalkeeper * (nGoalkeeper - 0.5)), g.min, g.max);
}

/** Raporlanan xG: ortalama bitirici ve ortalama kaleci (N = 0.5) ile ağaçtan türeyen gol olasılığı (K2). */
export function reportedXg(pressure: number, blockers: number, z: number): number {
  return (1 - pBlock(pressure, blockers)) * pOnTarget(REFERENCE_N, pressure, z) * pGoalGivenOnTarget(z, REFERENCE_N, REFERENCE_N);
}

// ---------------------------------------------------------------------------
// Referans şut kümesi: K1 dağılımından sabit tohumla üretilmiş örnekler. Beklenen gol/şut (p̄)
// hesabı ve z̄ ölçümü için kullanılır. Deterministik ve salt-okunur (bir kez hesaplanıp önbelleklenir;
// sonuçlar çağrı sırasından bağımsızdır).
// ---------------------------------------------------------------------------
const REFERENCE_SAMPLE_COUNT = 32768;
let referenceSamples: { z: Float64Array; pressure: Float64Array; blockers: Float64Array } | null = null;
const pbarCache = new Map<number, number>();

function getReferenceSamples(): { z: Float64Array; pressure: Float64Array; blockers: Float64Array } {
  if (referenceSamples) return referenceSamples;
  const rng = new Random('k1-reference-shot-distribution');
  const z = new Float64Array(REFERENCE_SAMPLE_COUNT);
  const pressure = new Float64Array(REFERENCE_SAMPLE_COUNT);
  const blockers = new Float64Array(REFERENCE_SAMPLE_COUNT);
  for (let i = 0; i < REFERENCE_SAMPLE_COUNT; i += 1) {
    const s = sampleShotContext(rng);
    z[i] = zXg(s.theta, s.d, s.pressure, s.blockers);
    pressure[i] = s.pressure;
    blockers[i] = s.blockers;
  }
  referenceSamples = { z, pressure, blockers };
  return referenceSamples;
}

/**
 * K1 dağılımında, ortalama nitelikli (N = 0.5) şutçu/kaleci için beklenen gol/şut p̄(Δz).
 * Δz: şut kalitesi kaydırması (vücut parçası, taktik). 0.01 adımla yuvarlanıp önbelleklenir.
 */
export function expectedGoalPerShot(dz = 0): number {
  const key = Math.round(dz * 100);
  const cached = pbarCache.get(key);
  if (cached !== undefined) return cached;
  const shift = key / 100;
  const s = getReferenceSamples();
  let sum = 0;
  for (let i = 0; i < REFERENCE_SAMPLE_COUNT; i += 1) sum += reportedXg(s.pressure[i]!, s.blockers[i]!, s.z[i]! + shift);
  const value = sum / REFERENCE_SAMPLE_COUNT;
  pbarCache.set(key, value);
  return value;
}

/** Referans kümede ölçülen ortalama z_xG (z̄ kalibrasyonu için). */
export function measuredZBar(): number {
  const s = getReferenceSamples();
  let sum = 0;
  for (let i = 0; i < REFERENCE_SAMPLE_COUNT; i += 1) sum += s.z[i]!;
  return sum / REFERENCE_SAMPLE_COUNT;
}

/** Referans kümede ortalama blok / isabet|bloksuz / gol|isabet / xG_ham (N = 0.5). */
export function referenceTreeRates(): { block: number; onTargetGivenUnblocked: number; goalGivenOnTarget: number; rawXg: number; reported: number } {
  const s = getReferenceSamples();
  let block = 0; let unblocked = 0; let onTarget = 0; let goals = 0; let raw = 0;
  for (let i = 0; i < REFERENCE_SAMPLE_COUNT; i += 1) {
    const pb = pBlock(s.pressure[i]!, s.blockers[i]!);
    const po = pOnTarget(REFERENCE_N, s.pressure[i]!, s.z[i]!);
    const pg = pGoalGivenOnTarget(s.z[i]!, REFERENCE_N, REFERENCE_N);
    block += pb; unblocked += 1 - pb; onTarget += (1 - pb) * po; goals += (1 - pb) * po * pg; raw += rawXg(s.z[i]!);
  }
  const n = REFERENCE_SAMPLE_COUNT;
  return { block: block / n, onTargetGivenUnblocked: onTarget / unblocked, goalGivenOnTarget: goals / onTarget, rawXg: raw / n, reported: goals / n };
}
