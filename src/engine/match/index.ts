/**
 * Maç motoru genel API'si. Saf ve deterministik: aynı MatchInput (seed dahil) → aynı MatchOutput.
 * Web Worker içinde çalışabilir (DOM, saat, küresel RNG kullanılmaz).
 */
import { simulateFast } from './fast';
import type { MatchInput, MatchOutput } from './types';

export * from './types';
export { runFastMatch, simulateFast } from './fast';
export type { FastPausePoint } from './fast';
export { createFastSession, replayFastSession } from './session';
export type { FastSession, LiveCommandRecord } from './session';
export type { FastCommand, FastCommandError, CommandResult } from './commands';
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
