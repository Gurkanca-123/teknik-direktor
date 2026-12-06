/**
 * Uzamsal model iskeleti. TODO(Aşama 5): §5.4 formasyon konumu, §5.5 kayma, §6 karar modeli,
 * §7 aksiyon çözümleri ve 10 Hz fizik adımı. Şimdilik yalnız tip sözleşmesi ve boş uygulama.
 */
import type { MatchEvent, MatchInput, MatchOutput } from '../types';
import { SPATIAL_STEPS_PER_MATCH, type SpatialFrame, type SpatialSimulation, type TacticalState, type TacticsEngine, type Vec2 } from './types';

export * from './types';

export class SpatialNotImplementedError extends Error {
  constructor() {
    super('Spatial (10 Hz) match model is not implemented yet; use modelMode "fast".');
    this.name = 'SpatialNotImplementedError';
  }
}

class SpatialSimulationSkeleton implements SpatialSimulation {
  step = 0;
  constructor(readonly input: MatchInput) {}
  advance(): readonly MatchEvent[] {
    // TODO: oyuncu hedefleri → hız → konum; top fiziği; karar tetikleyicileri.
    this.step += 1;
    return [];
  }
  frame(): SpatialFrame {
    return { step: this.step, players: [], ball: { position: { x: 52.5, y: 34 }, velocity: { x: 0, y: 0 }, height: 0, owner: null } };
  }
  isFinished(): boolean { return this.step >= SPATIAL_STEPS_PER_MATCH; }
  result(): MatchOutput { throw new SpatialNotImplementedError(); }
}

export function createSpatialSimulation(input: MatchInput): SpatialSimulation {
  return new SpatialSimulationSkeleton(input);
}

/** Taktik motoru iskeleti: şimdilik herkes yerinde (TODO §5.4–5.6). */
export const placeholderTacticsEngine: TacticsEngine = {
  targets(state: SpatialFrame): readonly Vec2[] { return state.players.map((player) => player.position); },
  tacticalState(): TacticalState { return { lineX: 15 + 68 * 0.5, width: 0.5, compactness: 0.5, pressTriggerActive: false, counterpressUntilStep: 0 }; },
};
