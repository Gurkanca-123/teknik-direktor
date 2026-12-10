/**
 * Maç motoru genel API'si. Saf ve deterministik: aynı MatchInput (seed dahil) → aynı MatchOutput.
 * Web Worker içinde çalışabilir (DOM, saat, küresel RNG kullanılmaz).
 */
import { simulateFast } from './fast';
import type { MatchInput, MatchOutput } from './types';

export * from './types';
export { simulateFast } from './fast';
export { createFastSession } from './session';
export type { FastSession } from './session';
export { modelOutcome, eloFromExpectedScore } from './eloModel';
export { capMultiplier } from './math';
export * as calibration from './calibration';
export { createSpatialSimulation, SpatialNotImplementedError } from './spatial';

/**
 * Maçı simüle eder. `modelMode: 'spatial'` henüz uygulanmadığı için hızlı modele düşer
 * (çıktıdaki `modelUsed` alanı bunu gösterir).
 */
export function simulateMatch(input: MatchInput): MatchOutput {
  return simulateFast(input);
}
