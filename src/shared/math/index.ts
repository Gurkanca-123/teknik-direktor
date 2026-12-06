export function normalizeAttribute(value: number): number {
  if (!Number.isFinite(value) || value < 1 || value > 20) throw new RangeError('Nitelik 1–20 aralığında olmalı.');
  return (value - 1) / 19;
}

export function sigmoid(value: number): number {
  if (value >= 0) { const z = Math.exp(-value); return 1 / (1 + z); }
  const z = Math.exp(value); return z / (1 + z);
}

export function logit(probability: number): number {
  if (!(probability > 0 && probability < 1)) throw new RangeError('Olasılık 0 ile 1 arasında olmalı.');
  return Math.log(probability / (1 - probability));
}

export function capContextMultipliers(factors: readonly number[]): number {
  const product = factors.reduce((result, value) => result * value, 1);
  return Math.max(0.90 + Number.EPSILON, Math.min(1.10 - Number.EPSILON, 1 + 0.10 * Math.tanh((product - 1) / 0.10)));
}
