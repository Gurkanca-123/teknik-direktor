export type Seed = string | number;

function hashSeed(seed: Seed): number {
  const text = String(seed);
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mix(value: number): number {
  value = Math.imul(value ^ (value >>> 16), 0x21f0aaad);
  value = Math.imul(value ^ (value >>> 15), 0x735a2d97);
  return (value ^ (value >>> 15)) >>> 0;
}

export class Random {
  private state: number;
  private readonly origin: number;
  private spareNormal: number | undefined;

  constructor(seed: Seed) {
    this.state = hashSeed(seed);
    this.origin = this.state;
  }

  next(): number {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let value = this.state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  }

  derive(label: string): Random {
    let labelHash = hashSeed(label);
    labelHash = mix(labelHash ^ this.origin);
    return new Random(labelHash);
  }

  int(minInclusive: number, maxInclusive: number): number {
    if (!Number.isInteger(minInclusive) || !Number.isInteger(maxInclusive) || maxInclusive < minInclusive) {
      throw new RangeError('Expected an inclusive integer range.');
    }
    return minInclusive + Math.floor(this.next() * (maxInclusive - minInclusive + 1));
  }

  pick<T>(items: readonly T[]): T {
    if (items.length === 0) throw new RangeError('Cannot choose from an empty list.');
    return items[this.int(0, items.length - 1)] as T;
  }

  weighted<T>(items: readonly { value: T; weight: number }[]): T {
    if (items.length === 0 || items.some((item) => item.weight < 0 || !Number.isFinite(item.weight))) {
      throw new RangeError('Expected items with non-negative finite weights.');
    }
    const total = items.reduce((sum, item) => sum + item.weight, 0);
    if (total <= 0) throw new RangeError('At least one weight must be positive.');
    let needle = this.next() * total;
    for (const item of items) {
      needle -= item.weight;
      if (needle < 0) return item.value;
    }
    return items[items.length - 1]!.value;
  }

  normal(mean = 0, standardDeviation = 1): number {
    if (standardDeviation < 0) throw new RangeError('Standard deviation cannot be negative.');
    if (this.spareNormal !== undefined) {
      const spare = this.spareNormal;
      this.spareNormal = undefined;
      return mean + spare * standardDeviation;
    }
    let first = 0;
    while (first === 0) first = this.next();
    const second = this.next();
    const radius = Math.sqrt(-2 * Math.log(first));
    const angle = 2 * Math.PI * second;
    this.spareNormal = radius * Math.sin(angle);
    return mean + radius * Math.cos(angle) * standardDeviation;
  }
}

export function randomSeed(): number {
  return globalThis.crypto.getRandomValues(new Uint32Array(1))[0]!;
}
