/**
 * Uzamsal 10 Hz 2D model — YALNIZ ARAYÜZ (MAC_MOTORU §5, §11.2). Uygulama sonraki turda.
 * Saha 105 × 68 m; x = 0 kendi kale çizgisi, x = 105 rakip kale çizgisi; y = 0 sol kenar.
 */
import type { MatchEvent, MatchInput, MatchOutput, TeamSide } from '../types';

export const PITCH_LENGTH = 105;
export const PITCH_WIDTH = 68;
export const SPATIAL_HZ = 10;
export const SPATIAL_STEP_SECONDS = 1 / SPATIAL_HZ;
/** 90 dakika ≈ 54 000 adım. */
export const SPATIAL_STEPS_PER_MATCH = 90 * 60 * SPATIAL_HZ;

export interface Vec2 { x: number; y: number }

export interface SpatialPlayerState {
  team: TeamSide;
  index: number;
  position: Vec2;
  velocity: Vec2;
  /** Hedef konum (formasyon + rol kayması §5.5). */
  target: Vec2;
  condition: number;
  onPitch: boolean;
}

export interface BallState { position: Vec2; velocity: Vec2; height: number; owner: { team: TeamSide; index: number } | null }

export interface SpatialFrame {
  /** Adım numarası (0.1 s). */
  step: number;
  players: readonly SpatialPlayerState[];
  ball: BallState;
}

/** Takım hücum/savunma şekli (TAKTIK §3.2; 0–100 normalize koordinatlar). */
export interface ShapeSlot { slotId: number; x: number; y: number; corridor: 'left' | 'half_left' | 'centre' | 'half_right' | 'right' }

/** Taktik motorunun takım başına hesapladığı anlık hedefler (§5.6). */
export interface TacticalState {
  lineX: number; // x_line = 15 + 68L (m)
  width: number; // W
  compactness: number; // C
  pressTriggerActive: boolean;
  counterpressUntilStep: number;
}

export interface SpatialSimulation {
  readonly input: MatchInput;
  readonly step: number;
  /** Bir adım (0.1 s) ilerletir; o adımda oluşan olayları döndürür. */
  advance(): readonly MatchEvent[];
  frame(): SpatialFrame;
  isFinished(): boolean;
  result(): MatchOutput;
}

export interface TacticsEngine {
  /** Şekil + rol + talimatlardan oyuncu hedef konumlarını üretir (§5.4–5.6). */
  targets(state: SpatialFrame, team: TeamSide): readonly Vec2[];
  tacticalState(state: SpatialFrame, team: TeamSide): TacticalState;
}
