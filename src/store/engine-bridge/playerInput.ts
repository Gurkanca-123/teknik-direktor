import type { Player, AttributeKey, HiddenTraitKey } from '../../data/generators/player';
import { attributeKeys, hiddenTraitKeys } from '../../data/generators/player';
import { normalizeAttribute } from '../../shared/math';

const matchHidden = [
  'pressure_resilience',
  'big_match_temperament',
  'consistency',
  'injury_proneness',
  'professionalism',
  'ambition',
  'discipline',
] as const;

export interface PlayerInput {
  playerId: string;
  attributes: Record<AttributeKey, number>;
  hiddenTraits: Record<typeof matchHidden[number], number>;
  derived: { speed: number; card_tendency: number; experience: number };
  form: number;
  condition: number;
  sharpness: number;
  morale: number;
  positions: { position: string; rating: number }[];
  preferredFoot: Player['preferredFoot'];
  heightCm: number;
  weightKg: number | null;
  injuryState: { status: Player['injuryStatus']; daysRemaining: number; restriction: number | null };
  minutesRecent: number;
  relationshipVector: Record<string, number>;
  disciplineState: { suspendedMatches: number };
  roleAssignments: {
    role: string;
    duty: string;
    role_fit: number;
    position_familiarity: number;
  }[];
}

export function projectPlayerInput(player: Player): PlayerInput {
  const attributes = Object.fromEntries(attributeKeys.map((key, index) => [
    key,
    player.attributes[index]!,
  ])) as Record<AttributeKey, number>;
  const hiddenTraits = Object.fromEntries(matchHidden.map((key) => [
    key,
    player.hiddenTraits[hiddenTraitKeys.indexOf(key as HiddenTraitKey)]!,
  ])) as PlayerInput['hiddenTraits'];
  const formMean = player.formHistory.length
    ? player.formHistory.reduce((sum, value) => sum + value, 0) / player.formHistory.length
    : 0;
  const form = Math.max(1, Math.min(20, Math.round(1 + 19 * (formMean + 100) / 200)));
  const speed = Math.round((attributes.acceleration + attributes.pace) / 2);
  const temperament = player.hiddenTraits[hiddenTraitKeys.indexOf('temperament')]!;
  const cardTendency = Math.round(1 + 19 * Math.max(0, Math.min(1,
    0.60 * (1 - normalizeAttribute(hiddenTraits.discipline))
      + 0.40 * normalizeAttribute(temperament))));
  const positions = Object.entries(player.positions)
    .map(([position, rating]) => ({ position, rating: rating! }))
    .sort((a, b) => a.position.localeCompare(b.position));

  return {
    playerId: player.id,
    attributes,
    hiddenTraits,
    derived: { speed, card_tendency: cardTendency, experience: 10 },
    form,
    condition: player.condition,
    sharpness: player.sharpness,
    morale: player.morale,
    positions,
    preferredFoot: player.preferredFoot,
    heightCm: player.heightCm,
    weightKg: player.weightKg,
    injuryState: {
      status: player.injuryStatus,
      daysRemaining: player.injuryDaysRemaining,
      restriction: player.injuryStatus === 'rehab' ? 60 : null,
    },
    minutesRecent: 0,
    relationshipVector: {},
    disciplineState: { suspendedMatches: player.suspendedMatches ?? 0 },
    roleAssignments: [],
  };
}
