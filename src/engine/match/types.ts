/**
 * Maç motoru girdi/çıktı tipleri (SOZLUK_ARAYUZ C.1/C.2 kanonik adlarına uyarlanmış, hızlı model alt kümesi).
 * Motor başka oyun modüllerini import etmez (MIMARI §3.2); Player → EnginePlayer dönüşümü adapter.ts'dedir.
 */

/** Mevki kodları (veri modelindeki Position ile yapısal olarak aynı). */
export type EnginePosition = 'GK' | 'DC' | 'DL' | 'DR' | 'DM' | 'MC' | 'ML' | 'MR' | 'AMC' | 'ST';

/** Motorun okuduğu görünür nitelik anahtarları (SOZLUK A.1 kanonik anahtarlarının alt kümesi), 1–20. */
export const ENGINE_ATTRIBUTE_KEYS = [
  'passing', 'first_touch', 'dribbling', 'technique', 'shooting', 'finishing', 'long_shots', 'crossing',
  'marking', 'tackling', 'aerial_ability', 'penalties', 'set_piece_taking', 'versatility',
  'decision_making', 'vision', 'composure', 'anticipation', 'off_the_ball', 'positioning', 'concentration',
  'work_rate', 'teamwork', 'aggression',
  'acceleration', 'pace', 'agility', 'strength', 'stamina', 'natural_fitness', 'injury_resistance',
  'reflexes', 'goalkeeper_positioning', 'one_on_ones', 'handling', 'goalkeeper_aerial_ability',
  'distribution', 'command_of_area', 'goalkeeper_decision_making', 'goalkeeper_agility',
] as const;
export type EngineAttributeKey = (typeof ENGINE_ATTRIBUTE_KEYS)[number];
export type EngineAttributes = Readonly<Record<EngineAttributeKey, number>>;

/** Motorun okuduğu gizli özellikler (SOZLUK A.2), 1–20. Eksikse 10 varsayılır. */
export const ENGINE_HIDDEN_KEYS = ['consistency', 'discipline', 'temperament', 'injury_proneness', 'professionalism', 'big_match_temperament'] as const;
export type EngineHiddenKey = (typeof ENGINE_HIDDEN_KEYS)[number];
export type EngineHiddenTraits = Readonly<Partial<Record<EngineHiddenKey, number>>>;

export interface EnginePlayer {
  playerId: string;
  /** Görünür nitelikler, 1–20 (kesirli değer kabul edilir). */
  attributes: EngineAttributes;
  hiddenTraits?: EngineHiddenTraits;
  /** Son dönem formu, 1–20 (VERI_MODELI §9.5 dönüşümü). Varsayılan 10.5 (nötr). */
  form?: number;
  /** Maç başı kondisyon 0–100. Varsayılan 100. */
  condition?: number;
  /** Moral 0–100. Varsayılan 50 (nötr). */
  morale?: number;
  /** Mevki aşinalığı 0–100 (positions). Eksik mevki 0 sayılır; alan hiç yoksa her mevki doğal kabul edilir. */
  positions?: Readonly<Partial<Record<EnginePosition, number>>>;
}

export interface LineupSlot {
  player: EnginePlayer;
  /** Bu maçta oynadığı mevki (diziliş yuvası). İlk 11'de tam bir GK olmalıdır. */
  position: EnginePosition;
  /** Görev (K23): hat kütlesini öne/geriye kaydırır. Yoksa destek. */
  duty?: SlotDuty;
}

export type SlotDuty = 'defend' | 'support' | 'attack';

export type AttackPlan = 'short_buildup' | 'long_ball' | 'wing_play' | 'central_attack' | 'through_balls' | 'slow_buildup' | 'fast_transition';
export type DefencePlan = 'high_press' | 'deep_block' | 'back_three' | 'wide_block' | 'counter';

/**
 * Basit taktik paketi (TAKTIK §5.2 `tactics.team.*` motor değerleri; kanonik snake_case adlar).
 * Tüm alanlar isteğe bağlıdır; eksik alan TAKTIK §5.2 varsayılanını alır.
 */
export interface TacticsInput {
  /** Hücum planı (§9.1 satırı). Varsayılan `fast_transition` (en düşük varyanslı plan). */
  attack_plan?: AttackPlan;
  /** Savunma planı (§9.1 sütunu). Varsayılan `wide_block`. */
  defence_plan?: DefencePlan;
  /** Mentalite / hücumda oyuncu sayısı [0,1], 0.5 dengeli. */
  attacking_commitment?: number;
  /** Tempo [0,1]. */
  tempo_intent?: number;
  /** Pres yoğunluğu [0,1]. */
  press_intensity?: number;
  /** Savunma çizgisi [0,1] (0 derin, 1 önde). */
  defensive_line_height?: number;
  /** Hücum genişliği [0,1]. */
  attack_width?: number;
  /** Topa sahip olma sabrı [0,1]. */
  possession_patience?: number;
  /** Pas uzunluğu [−1,1]. */
  pass_length_bias?: number;
  /** Kontra atak niyeti {0, 0.5, 1}. */
  counterattack_intent?: number;
  /** Mücadele sertliği [0,1]. */
  challenge_intensity?: number;
  /** Penaltı atıcısı: lineup indeksi. Yoksa en yüksek `penalties`. */
  penalty_taker?: number;
}

export interface TeamStateInput {
  /** Takım uyumu/kimya 0–100 → Chemistry = 0.96 + 0.08·cohesion/100 (K4). Varsayılan 50. */
  cohesion?: number;
  /** Takım güveni 0–100 (MentalFactor). Varsayılan 50. */
  confidence?: number;
  /** Kadro × taktik uyumu 0–100; K4 içinde ±%4 etki. */
  tacticalFit?: number;
}

export interface TeamInput {
  teamId: string;
  /** İlk 11 (kaleci dahil). */
  lineup: readonly LineupSlot[];
  /** Yedekler (hedef 9; boş olabilir → değişiklik yapılmaz). */
  substitutes?: readonly EnginePlayer[];
  tactics?: TacticsInput;
  teamState?: TeamStateInput;
}

export interface EnvironmentInput {
  /** Ev desteği 0–1 (nötr saha 0). Varsayılan 1. */
  homeAdvantage?: number;
  /** Seyirci yoğunluğu 0–1. Varsayılan 0.5 (lig ortalaması). */
  crowdIntensity?: number;
  /** Maç önemi 0–1. Varsayılan 0.5. */
  matchImportance?: number;
  referee?: { strictness?: number; contactTolerance?: number };
  weather?: { temperatureC?: number };
}

export type ModelMode = 'fast' | 'spatial';

export interface MatchInput {
  matchId: string;
  seed: number | string;
  homeTeam: TeamInput;
  awayTeam: TeamInput;
  environment?: EnvironmentInput;
  modelMode?: ModelMode;
  /**
   * Lig toplam gol parametresi (λ_ev + λ_dep), K3: 2.75–3.44. Varsayılan calibration.ELO_BRIDGE.leagueTotalGoals.
   */
  leagueTotalGoals?: number;
}

// ---------------------------------------------------------------------------
// Çıktı
// ---------------------------------------------------------------------------

export type TeamSide = 0 | 1; // 0 ev, 1 deplasman

export type ShotOutcome = 'goal' | 'saved' | 'blocked' | 'off_target' | 'post';

export type MatchEventType =
  | 'shot' | 'goal' | 'corner' | 'foul' | 'yellow' | 'red' | 'offside' | 'penalty_awarded'
  | 'injury' | 'substitution' | 'half_time' | 'full_time';

export interface MatchEvent {
  minute: number;
  /** Aynı dakikadaki olayların sırası (§2.5 sequenceIndex). */
  seq: number;
  type: MatchEventType;
  team: TeamSide;
  /** Takım kadrosundaki oyuncu indeksi: 0–10 ilk 11, 11+ yedekler (substitutes[i] → 11 + i). −1: oyuncusuz olay. */
  player: number;
  /** Şut: sonuç; gol: asist yapan oyuncu indeksi (yoksa −1); değişiklik: giren oyuncu indeksi. */
  outcome?: ShotOutcome;
  secondaryPlayer?: number;
  /** Şut: raporlanan xG (ortalama bitirici/kaleci ile ağaçtan, K2). */
  xg?: number;
  /** Şut konumu (m): x kale çizgisine dik uzaklık, y merkezden sapma. */
  x?: number;
  y?: number;
  penalty?: boolean;
  header?: boolean;
  setPiece?: boolean;
}

export interface TeamStats {
  goals: number;
  shots: number;
  shotsOnTarget: number;
  blocked: number;
  offTarget: number;
  posts: number;
  xg: number;
  corners: number;
  fouls: number;
  yellows: number;
  reds: number;
  offsides: number;
  penalties: number;
  penaltyGoals: number;
  /** Topa sahip olma payı 0–1 (iki takım toplamı 1). */
  possession: number;
  chains: number;
  /** Rakip yarı alanın son %40'ında top kazanma (pres göstergesi, K5). */
  highRecoveries: number;
}

export interface PlayerStats {
  team: TeamSide;
  index: number;
  playerId: string;
  position: EnginePosition;
  started: boolean;
  minutes: number;
  shots: number;
  shotsOnTarget: number;
  goals: number;
  assists: number;
  xg: number;
  fouls: number;
  yellows: number;
  red: boolean;
  saves: number;
  goalsConceded: number;
  injured: boolean;
  rating: number;
}

export interface PlayerFatigue {
  team: TeamSide;
  index: number;
  playerId: string;
  conditionStart: number;
  conditionEnd: number;
}

export interface MatchDiagnostics {
  /** Maç başı takım gücü G (0–100). */
  strength: [number, number];
  /** Maç başı ΔE = 12·(G_ev − G_dep) (Elo). */
  deltaElo: number;
  /** Maç başı beklenen gol (gamma çarpanı öncesi, taktik dahil). */
  lambda: [number, number];
  /** Maç-takım gamma çarpanı (K3; σ_m kalibrasyon değeri calibration.ts ELO_BRIDGE.gammaSigma). */
  gamma: [number, number];
  /**
   * Gerçek nitelikli beklenen gol: her şutun GERÇEK şutçu/kaleci nitelikleriyle ağaçtan hesaplanan gol olasılığı
   * (1 − P_blok)·P_isabet·P_gol|isabet + penaltı gol olasılıklarının toplamı. Raporlanan xG'den farkı: xG ortalama
   * nitelik (N = 0.5) varsayar. Sonucu etkilemez; kalibrasyon testlerinde düşük gürültülü gol tahmincisidir.
   */
  expectedGoals: [number, number];
  /** Birleşik bağlam çarpanı ortalaması (K4). */
  multiplier: [number, number];
  /** Maç ölçekli ev avantajı h·s. */
  homeAdvantage: number;
}

export interface MatchOutput {
  matchId: string;
  engineVersion: string;
  calibrationProfileId: string;
  modelUsed: ModelMode;
  score: { homeGoals: number; awayGoals: number };
  teamStats: [TeamStats, TeamStats];
  events: MatchEvent[];
  playerStats: PlayerStats[];
  fatigue: PlayerFatigue[];
  diagnostics: MatchDiagnostics;
}
