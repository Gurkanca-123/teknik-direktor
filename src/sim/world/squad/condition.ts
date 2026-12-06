import type { Player } from '../../../data/generators/player';
import { capContextMultipliers } from '../../../shared/math';

export const formMultiplier = (form: number): number => 0.96 + 0.08 * ((Math.max(1, Math.min(20, form)) - 1) / 19);
export const fatigueFactor = (condition: number): number => 0.70 + 0.30 * Math.max(0, Math.min(100, condition)) / 100;
export const combinedMultiplier = capContextMultipliers;
export function advanceRestWeek(player: Player): Player {
  const recover = player.injuryStatus === 'injured' ? 2 : player.injuryStatus === 'rehab' ? 5 : 12;
  return { ...player, condition: Math.min(100, player.condition + recover), fitness: Math.min(100, player.fitness + recover), sharpness: Math.max(0, player.sharpness - 2), morale: Math.max(0, Math.min(100, player.morale + (player.morale < 55 ? 1 : 0))), formHistory: Int8Array.from(player.formHistory.slice(-10)) };
}
