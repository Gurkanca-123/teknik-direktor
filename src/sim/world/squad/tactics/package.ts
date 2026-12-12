import type { TacticsInput } from '../../../../engine/match/types';
import { formations } from '../formations';
import type { FormationId } from '../types';
import { DEFAULT_ROLE_BY_POSITION, isRoleAllowed } from './roles';
import { TEAM_INSTRUCTION_KEYS, type InstructionSetting, type RoleId, type TacticPackage } from './types';

const DEFAULT_RAW: Record<(typeof TEAM_INSTRUCTION_KEYS)[number], number> = {
  possession_patience: 50, pass_length_bias: 50, tempo_intent: 50, attack_width: 50,
  press_intensity: 50, defensive_line_height: 50, attacking_commitment: 50,
  counterattack_intent: 50, challenge_intensity: 50,
};

function normalized(key: (typeof TEAM_INSTRUCTION_KEYS)[number], raw: number): number {
  return key === 'pass_length_bias' ? (raw - 50) / 50 : raw / 100;
}

export function defaultInstructions(): TacticPackage['instructions'] {
  return Object.fromEntries(TEAM_INSTRUCTION_KEYS.map((key) => {
    const raw = DEFAULT_RAW[key];
    return [key, { raw, value: normalized(key, raw) }];
  })) as TacticPackage['instructions'];
}

/** Kadro tercihlerine göre dengeli ve motorun varsayılan planlarıyla uyumlu paket üretir. */
export function createDefaultTacticPackage(clubId: string, formation: FormationId = '4-4-2'): TacticPackage {
  const roles = Object.fromEntries(formations[formation].slots.map((slot) => [
    slot.id,
    DEFAULT_ROLE_BY_POSITION[slot.position],
  ])) as Record<string, RoleId>;
  return {
    clubId,
    version: 1,
    conversionVersion: 1,
    formation,
    attackPlan: 'fast_transition',
    defencePlan: 'wide_block',
    instructions: defaultInstructions(),
    roles,
  };
}

export function validateTacticPackage(value: unknown, clubId?: string): string[] {
  const errors: string[] = [];
  if (!value || typeof value !== 'object' || Array.isArray(value)) return ['TAKTIK_PAKETI_GECERSIZ'];
  const item = value as Partial<TacticPackage>;
  if (typeof item.clubId !== 'string' || (clubId !== undefined && item.clubId !== clubId)) errors.push('TAKTIK_KULUP_GECERSIZ');
  if (!Number.isInteger(item.version) || (item.version ?? 0) < 1) errors.push('TAKTIK_SURUM_GECERSIZ');
  if (item.conversionVersion !== 1) errors.push('TALIMAT_DONUSUM_SURUMU_GECERSIZ');
  if (typeof item.formation !== 'string' || !Object.hasOwn(formations, item.formation)) return [...errors, 'TAKTIK_DIZILIS_GECERSIZ'];
  const attackPlans = ['short_buildup', 'long_ball', 'wing_play', 'central_attack',
    'through_balls', 'slow_buildup', 'fast_transition'];
  const defencePlans = ['high_press', 'deep_block', 'back_three', 'wide_block', 'counter'];
  if (!attackPlans.includes(String(item.attackPlan))) errors.push('HUCUM_PLANI_GECERSIZ');
  if (!defencePlans.includes(String(item.defencePlan))) errors.push('SAVUNMA_PLANI_GECERSIZ');
  const slots = formations[item.formation].slots;
  if (!item.roles || typeof item.roles !== 'object' || Array.isArray(item.roles)) errors.push('ROL_ESLEMESI_GECERSIZ');
  else {
    const roleMap = item.roles as Record<string, unknown>;
    if (Object.keys(roleMap).length !== 11
      || slots.some((slot) => !Object.hasOwn(roleMap, slot.id))) errors.push('ROL_ESLEMESI_TAM_OLMALI');
    for (const slot of slots) {
      const role = roleMap[slot.id];
      if (typeof role !== 'string' || !isRoleAllowed(role as RoleId, slot.position)) {
        errors.push('ROL_MEVCUT_MEKKIYE_UYGUN_DEGIL');
      }
    }
  }
  if (!item.instructions || typeof item.instructions !== 'object' || Array.isArray(item.instructions)) errors.push('TAKIM_TALIMATLARI_GECERSIZ');
  else {
    const instructions = item.instructions as Record<string, unknown>;
    if (Object.keys(instructions).length !== TEAM_INSTRUCTION_KEYS.length) errors.push('TAKIM_TALIMATLARI_TAM_OLMALI');
    for (const key of TEAM_INSTRUCTION_KEYS) {
      const setting = instructions[key] as InstructionSetting | undefined;
      if (!setting || !Number.isInteger(setting.raw) || setting.raw < 0 || setting.raw > 100
        || !Number.isFinite(setting.value) || setting.value < -1 || setting.value > 1
        || Math.abs(setting.value - normalized(key, setting.raw)) > 1e-9) {
        errors.push('TAKIM_TALIMATI_GECERSIZ');
      }
    }
  }
  if (item.penaltyTakerId !== undefined
    && (typeof item.penaltyTakerId !== 'string' || !item.penaltyTakerId)) {
    errors.push('PENALTI_ATICISI_GECERSIZ');
  }
  if (item.duties !== undefined) {
    const duties = item.duties as unknown;
    if (!duties || typeof duties !== 'object' || Array.isArray(duties)
      || Object.values(duties).some((duty) => !['defend', 'support', 'attack'].includes(duty as string))) {
      errors.push('GOREV_GECERSIZ');
    }
  }
  return [...new Set(errors)];
}

export function instructionsToTacticsInput(pkg: TacticPackage): TacticsInput {
  const i = pkg.instructions;
  return {
    attack_plan: pkg.attackPlan,
    defence_plan: pkg.defencePlan,
    possession_patience: i.possession_patience.value,
    pass_length_bias: i.pass_length_bias.value,
    tempo_intent: i.tempo_intent.value,
    attack_width: i.attack_width.value,
    press_intensity: i.press_intensity.value,
    defensive_line_height: i.defensive_line_height.value,
    attacking_commitment: i.attacking_commitment.value,
    counterattack_intent: i.counterattack_intent.value,
    challenge_intensity: i.challenge_intensity.value,
  };
}
