import { attributeKeys, type Player } from '../../../../data/generators/player';
import type { EnginePosition } from '../../../../engine/match/types';
import { formations } from '../formations';
import { roleFit } from './roles';
import type { TacticPackage } from './types';

const indexOf = (key: (typeof attributeKeys)[number]): number => attributeKeys.indexOf(key);

function averageAttribute(player: Player, keys: readonly (typeof attributeKeys)[number][]): number {
  return keys.reduce((sum, key) => sum + player.attributes[indexOf(key)]!, 0) / keys.length;
}

function instructionProfile(player: Player, tactics: TacticPackage): number {
  const i = tactics.instructions;
  const passingNeed = i.possession_patience.value * 0.65 + (1 - i.pass_length_bias.value) * 0.35;
  const paceNeed = i.tempo_intent.value * 0.55 + i.attacking_commitment.value * 0.45;
  const physicalNeed = i.press_intensity.value * 0.65 + i.challenge_intensity.value * 0.35;
  const attributes = [
    [averageAttribute(player, ['passing', 'first_touch', 'decision_making']), passingNeed],
    [averageAttribute(player, ['acceleration', 'pace', 'off_the_ball']), paceNeed],
    [averageAttribute(player, ['stamina', 'work_rate', 'tackling']), physicalNeed],
  ] as const;
  return attributes.reduce((sum, [value, need]) => {
    const normalized = (value - 1) / 19;
    return sum + (100 - Math.abs(normalized - need) * 100);
  }, 0) / attributes.length;
}

/** Deterministik 0–100 kadro/taktik uyumu; yalnız görünür nitelik ve mevki verisi kullanır. */
export function calculateTacticalFit(
  lineup: readonly { player: Player; position: EnginePosition }[],
  tactics: TacticPackage,
): number {
  const slots = formations[tactics.formation].slots;
  if (lineup.length !== 11 || slots.length !== 11) return 0;
  let roleTotal = 0;
  let instructionTotal = 0;
  for (let index = 0; index < lineup.length; index += 1) {
    const entry = lineup[index]!;
    const slot = slots[index]!;
    const role = tactics.roles[slot.id];
    if (!role || entry.position !== slot.position) return 0;
    roleTotal += roleFit(entry.player, role, entry.position);
    instructionTotal += instructionProfile(entry.player, tactics);
  }
  return Math.round(Math.max(0, Math.min(100, roleTotal / 11 * 0.75 + instructionTotal / 11 * 0.25)) * 100) / 100;
}
