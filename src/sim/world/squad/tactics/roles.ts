/**
 * V0.1 rol kataloğu (TAKTIK §4.2, 14 rol) ve rol → mevki grubu eşlemesi.
 * `positions` alanındaki her mevki K3 `ROLE_WEIGHTS` anahtarıdır: rolün takım gücüne (G) katkısı
 * yuvanın mevki ağırlıklarıyla hesaplanır; rol yalnız öncelikli nitelikleri (A4-04 rol uygunluğu) belirler.
 * Nitelik adı eşlemesi TAKTIK §4.2: "Hız" = acceleration + pace, "Kafa" = aerial_ability (+ jumping),
 * "Sırtı dönük oyun" = first_touch + strength, kalecide "pas" = distribution.
 */
import type { EnginePosition } from '../../../../engine/match/types';
import { attributeKeys, type Player } from '../../../../data/generators/player';
import type { PositionGroup, RoleDefinition, RoleId } from './types';

export const ROLE_IDS = [
  'safe_goalkeeper', 'sweeper_goalkeeper',
  'fixed_centre_back', 'passing_centre_back',
  'wide_fullback', 'attacking_fullback',
  'holding_midfielder', 'box_to_box_midfielder', 'deep_playmaker',
  'touchline_winger', 'inverted_attacker',
  'target_forward', 'channel_runner', 'box_finisher',
] as const satisfies readonly RoleId[];

export const POSITION_GROUP: Readonly<Record<EnginePosition, PositionGroup>> = {
  GK: 'goalkeeper',
  DC: 'defence', DL: 'defence', DR: 'defence',
  DM: 'midfield', MC: 'midfield', ML: 'midfield', MR: 'midfield', AMC: 'midfield',
  ST: 'attack',
};

const goalkeeperRoles: RoleDefinition[] = [
  {
    id: 'safe_goalkeeper', label: 'Güvenli kaleci', catalogGroup: 'K', group: 'goalkeeper', duty: 'gk_defend',
    positions: ['GK'],
    keyAttributes: { reflexes: 0.25, handling: 0.25, goalkeeper_positioning: 0.25, goalkeeper_decision_making: 0.25 },
  },
  {
    id: 'sweeper_goalkeeper', label: 'Süpürücü kaleci', catalogGroup: 'K', group: 'goalkeeper', duty: 'gk_sweeper',
    positions: ['GK'],
    keyAttributes: { acceleration: 0.15, pace: 0.10, anticipation: 0.25, distribution: 0.25, one_on_ones: 0.25 },
  },
];

const defenceRoles: RoleDefinition[] = [
  {
    id: 'fixed_centre_back', label: 'Sabit stoper', catalogGroup: 'ST', group: 'defence', duty: 'defend',
    positions: ['DC'],
    keyAttributes: { marking: 0.25, aerial_ability: 0.20, jumping: 0.05, positioning: 0.25, strength: 0.25 },
  },
  {
    id: 'passing_centre_back', label: 'Pasör stoper', catalogGroup: 'ST', group: 'defence', duty: 'support',
    positions: ['DC'],
    keyAttributes: { passing: 0.25, composure: 0.25, vision: 0.25, first_touch: 0.25 },
  },
  {
    id: 'wide_fullback', label: 'Geniş bek', catalogGroup: 'B', group: 'defence', duty: 'support',
    positions: ['DL', 'DR'],
    keyAttributes: { stamina: 0.25, crossing: 0.25, acceleration: 0.125, pace: 0.125, positioning: 0.25 },
  },
  {
    id: 'attacking_fullback', label: 'İleri bek', catalogGroup: 'B', group: 'defence', duty: 'attack',
    positions: ['DL', 'DR'],
    keyAttributes: { acceleration: 0.125, pace: 0.125, crossing: 0.25, stamina: 0.25, off_the_ball: 0.25 },
  },
];

const midfieldRoles: RoleDefinition[] = [
  {
    id: 'holding_midfielder', label: 'Alan tutucu orta saha', catalogGroup: 'O', group: 'midfield', duty: 'defend',
    positions: ['DM', 'MC'],
    keyAttributes: { positioning: 0.25, tackling: 0.25, stamina: 0.25, decision_making: 0.25 },
  },
  {
    id: 'box_to_box_midfielder', label: 'İki yönlü orta saha', catalogGroup: 'O', group: 'midfield', duty: 'support',
    positions: ['MC', 'DM', 'AMC'],
    keyAttributes: { stamina: 0.25, off_the_ball: 0.25, passing: 0.25, tackling: 0.25 },
  },
  {
    id: 'deep_playmaker', label: 'Derin kurucu', catalogGroup: 'O', group: 'midfield', duty: 'support',
    positions: ['DM', 'MC'],
    keyAttributes: { passing: 0.25, vision: 0.25, decision_making: 0.25, set_piece_taking: 0.25 },
  },
  {
    id: 'touchline_winger', label: 'Çizgi kanatçısı', catalogGroup: 'KN', group: 'midfield', duty: 'attack',
    positions: ['ML', 'MR'],
    keyAttributes: { acceleration: 0.125, pace: 0.125, dribbling: 0.25, crossing: 0.25, agility: 0.25 },
  },
  {
    id: 'inverted_attacker', label: 'İçe kat eden hücumcu', catalogGroup: 'KN', group: 'midfield', duty: 'attack',
    positions: ['ML', 'MR', 'AMC'],
    keyAttributes: { dribbling: 0.25, shooting: 0.25, acceleration: 0.25, first_touch: 0.25 },
  },
];

const attackRoles: RoleDefinition[] = [
  {
    id: 'target_forward', label: 'Hedef santrfor', catalogGroup: 'H', group: 'attack', duty: 'support',
    positions: ['ST'],
    keyAttributes: { strength: 0.30, aerial_ability: 0.25, jumping: 0.15, first_touch: 0.30 },
  },
  {
    id: 'channel_runner', label: 'Savunma arkası koşucusu', catalogGroup: 'H', group: 'attack', duty: 'attack',
    positions: ['ST'],
    keyAttributes: { pace: 0.25, acceleration: 0.25, off_the_ball: 0.25, finishing: 0.25 },
  },
  {
    id: 'box_finisher', label: 'Ceza alanı bitiricisi', catalogGroup: 'H', group: 'attack', duty: 'attack',
    positions: ['ST'],
    keyAttributes: { finishing: 0.30, composure: 0.25, off_the_ball: 0.25, anticipation: 0.20 },
  },
];

export const ROLE_CATALOG: Readonly<Record<RoleId, RoleDefinition>> = Object.freeze(Object.fromEntries(
  [...goalkeeperRoles, ...defenceRoles, ...midfieldRoles, ...attackRoles].map((role) => [role.id, role]),
) as Record<RoleId, RoleDefinition>);

/** Kadro bilgisi yokken yuva mevkiine göre varsayılan rol. */
export const DEFAULT_ROLE_BY_POSITION: Readonly<Record<EnginePosition, RoleId>> = {
  GK: 'safe_goalkeeper',
  DC: 'fixed_centre_back',
  DL: 'wide_fullback',
  DR: 'wide_fullback',
  DM: 'holding_midfielder',
  MC: 'box_to_box_midfielder',
  ML: 'touchline_winger',
  MR: 'touchline_winger',
  AMC: 'inverted_attacker',
  ST: 'box_finisher',
};

export function isRoleId(value: unknown): value is RoleId {
  return typeof value === 'string' && (ROLE_IDS as readonly string[]).includes(value);
}

export function rolesForPosition(position: EnginePosition): RoleId[] {
  return ROLE_IDS.filter((id) => ROLE_CATALOG[id].positions.includes(position));
}

export function isRoleAllowed(role: RoleId, position: EnginePosition): boolean {
  return isRoleId(role) && ROLE_CATALOG[role].positions.includes(position);
}

/** Rolün öncelikli görünür nitelik ortalaması (1–20), gizli özellik okumaz. */
function roleAttributeAverage(player: Player, role: RoleId): number {
  const definition = ROLE_CATALOG[role];
  let score = 0;
  for (const [key, weight] of Object.entries(definition.keyAttributes)) {
    const index = attributeKeys.indexOf(key as (typeof attributeKeys)[number]);
    score += (player.attributes[index] ?? 10) * (weight ?? 0);
  }
  return score;
}

/** Oyuncunun role uygunluğu: öncelikli nitelikler %70, mevki uyumu ve aşinalık %30. */
export function roleFit(player: Player, role: RoleId, position: EnginePosition): number {
  const definition = ROLE_CATALOG[role];
  const attributeFit = ((roleAttributeAverage(player, role) - 1) / 19) * 100;
  const allowed = definition.positions.includes(position);
  const familiarity = player.positions[position] ?? 0;
  const positionalFit = allowed ? Math.max(60, familiarity) : familiarity * 0.35;
  return Math.max(0, Math.min(100, attributeFit * 0.7 + positionalFit * 0.3));
}
