import type { AttackPlan, DefencePlan, EnginePosition } from '../../../../engine/match/types';
import type { AttributeKey } from '../../../../data/generators/player';
import type { FormationId } from '../types';

export type { AttackPlan, DefencePlan } from '../../../../engine/match/types';

/** V0.1'de seçilebilen 14 rol (TAKTIK §4.2 V0.1 alt kümesi). */
export type RoleId =
  | 'safe_goalkeeper' | 'sweeper_goalkeeper'
  | 'fixed_centre_back' | 'passing_centre_back'
  | 'wide_fullback' | 'attacking_fullback'
  | 'holding_midfielder' | 'box_to_box_midfielder' | 'deep_playmaker'
  | 'touchline_winger' | 'inverted_attacker'
  | 'target_forward' | 'channel_runner' | 'box_finisher';

/** TAKTIK §4.1 görev anahtarları (kaleci görevleri ayrı). */
export type Duty = 'defend' | 'support' | 'attack' | 'gk_defend' | 'gk_balance' | 'gk_sweeper';

/** Dört mevki grubu (A4-04 tablo testi: 14 rol × 4 grup). */
export type PositionGroup = 'goalkeeper' | 'defence' | 'midfield' | 'attack';

/** TAKTIK §4.2 katalog sütunu: K kaleci, ST stoper, B bek, O orta saha, KN kanat, H forvet. */
export type CatalogGroup = 'K' | 'ST' | 'B' | 'O' | 'KN' | 'H';

export interface RoleDefinition {
  id: RoleId;
  /** Arayüz adı (Türkçe). */
  label: string;
  catalogGroup: CatalogGroup;
  group: PositionGroup;
  duty: Duty;
  /** Rolün oynanabildiği yuva mevkileri; her biri K3 ROLE_WEIGHTS anahtarıdır. */
  positions: readonly EnginePosition[];
  /** Öncelikli görünür nitelikler ve ağırlıkları (toplam 1). Gizli özellik YOK. */
  keyAttributes: Readonly<Partial<Record<AttributeKey, number>>>;
}

/** V0.1 takım talimatları (9 ayar). Anahtarlar TAKTIK §5.2 `tactics.team.<alan>` adlarıdır. */
export type TeamInstructionKey =
  | 'possession_patience' | 'pass_length_bias' | 'tempo_intent' | 'attack_width' | 'press_intensity'
  | 'defensive_line_height' | 'attacking_commitment' | 'counterattack_intent'
  | 'challenge_intensity';

export const TEAM_INSTRUCTION_KEYS = [
  'possession_patience', 'pass_length_bias', 'tempo_intent', 'attack_width', 'press_intensity',
  'defensive_line_height', 'attacking_commitment', 'counterattack_intent',
  'challenge_intensity',
] as const satisfies readonly TeamInstructionKey[];

/** Ölçek türü: kaydırıcı 0–100 (birim), yön bildiren kaydırıcı, üç duraklı kategori (0/50/100). */
export type InstructionScale = 'unit' | 'signed' | 'three_step';

/** TAKTIK §2.3: ham değer ve motor değeri birlikte saklanır. */
export interface InstructionSetting {
  raw: number;
  value: number;
}

export type TeamInstructions = Record<TeamInstructionKey, InstructionSetting>;

/** Kulübün kayıtlı taktik paketi (kayıt şeması v3). */
export interface TacticPackage {
  clubId: string;
  /** Paket sürümü; her kayıtta artar (≥ 1). */
  version: number;
  /** Ham → motor değeri dönüştürme sürümü (TAKTIK §2.3 `conversion_version`). */
  conversionVersion: number;
  formation: FormationId;
  attackPlan: AttackPlan;
  defencePlan: DefencePlan;
  instructions: TeamInstructions;
  /** Diziliş yuvası → rol. Dizilişin 11 yuvasının her biri tam bir kez. */
  roles: Record<string, RoleId>;
  /** Penaltı atıcısı; yoksa motor en yüksek `penalties` niteliğini seçer. */
  penaltyTakerId?: string;
  /** K23: yuva → görev (savunma/destek/hücum). Yoksa rolün kendi görevi. */
  duties?: Record<string, 'defend' | 'support' | 'attack'>;
}

export interface TacticValidation {
  valid: boolean;
  errors: string[];
}

/** Takım talimatı dönüşüm tablosu. Her ayar TacticsInput alanına tam bir kez yazılır. */
export const TEAM_INSTRUCTION_MAPPING = {
  possession_patience: { engineField: 'possession_patience', scale: 'unit' },
  pass_length_bias: { engineField: 'pass_length_bias', scale: 'signed' },
  tempo_intent: { engineField: 'tempo_intent', scale: 'unit' },
  attack_width: { engineField: 'attack_width', scale: 'unit' },
  press_intensity: { engineField: 'press_intensity', scale: 'unit' },
  defensive_line_height: { engineField: 'defensive_line_height', scale: 'unit' },
  attacking_commitment: { engineField: 'attacking_commitment', scale: 'unit' },
  counterattack_intent: { engineField: 'counterattack_intent', scale: 'three_step' },
  challenge_intensity: { engineField: 'challenge_intensity', scale: 'unit' },
} as const;
