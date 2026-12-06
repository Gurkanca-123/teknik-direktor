import type { Random } from '../../shared/random/random';
import { MULTIPLIERS } from './calibration';

export const sigmoid = (z: number): number => 1 / (1 + Math.exp(-z));
export const clamp = (value: number, min: number, max: number): number => (value < min ? min : value > max ? max : value);
/** N(a) = (a − 1)/19, 1–20 → [0,1] (MAC_MOTORU §3.1). */
export const norm = (attribute: number): number => (attribute - 1) / 19;
/** Kaydırıcı [0,1] → d ∈ [−1,1]. */
export const centred = (value: number): number => 2 * (value - 0.5);

/** K4 birleşik tavan: M = 1 + w·tanh((ΠM − 1)/w), w = 0.10 → (0.90, 1.10). */
export function capMultiplier(product: number): number {
  const w = MULTIPLIERS.capWidth;
  return 1 + w * Math.tanh((product - 1) / w);
}

/** Gamma(şekil, ölçek) — Marsaglia–Tsang (şekil ≥ 1; daha küçük şekil için yükseltme). */
export function sampleGamma(rng: Random, shape: number, scale: number): number {
  if (shape < 1) {
    const u = rng.next();
    return sampleGamma(rng, shape + 1, scale) * Math.pow(u === 0 ? 1e-12 : u, 1 / shape);
  }
  const d = shape - 1 / 3;
  const c = 1 / Math.sqrt(9 * d);
  for (;;) {
    let x: number;
    let v: number;
    do {
      x = rng.normal();
      v = 1 + c * x;
    } while (v <= 0);
    v = v * v * v;
    const u = rng.next();
    if (u < 1 - 0.0331 * x * x * x * x) return d * v * scale;
    if (Math.log(u === 0 ? 1e-300 : u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v * scale;
  }
}

export function sampleBeta(rng: Random, a: number, b: number): number {
  const x = sampleGamma(rng, a, 1);
  const y = sampleGamma(rng, b, 1);
  return x / (x + y);
}

/** Ağırlıklı indeks seçimi (toplam > 0 varsayılır; aksi hâlde −1). */
export function pickWeighted(rng: Random, weights: ArrayLike<number>, count: number): number {
  let total = 0;
  for (let i = 0; i < count; i += 1) total += weights[i]!;
  if (total <= 0) return -1;
  let needle = rng.next() * total;
  for (let i = 0; i < count; i += 1) {
    needle -= weights[i]!;
    if (needle < 0) return i;
  }
  for (let i = count - 1; i >= 0; i -= 1) if (weights[i]! > 0) return i;
  return -1;
}
