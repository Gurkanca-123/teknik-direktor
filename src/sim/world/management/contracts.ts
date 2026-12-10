import type { Player } from '../../../data/generators/player';

export const CONTRACT_MAX_YEARS = 5;
export const CONTRACT_COUNTER_ROUNDS = 2;
export const CONTRACT_DEMAND_FLOOR = 100;

function visibleRating(player: Player): number {
  return player.attributes.reduce((sum, value) => sum + value, 0) / player.attributes.length;
}

export function requestedWeeklyWage(player: Player): number {
  const age = Math.floor(40 - player.birthDay / 52);
  const ageFactor = age < 21 ? 0.86 : age <= 29 ? 1.08 : age <= 33 ? 0.9 : 0.72;
  const valueFactor = Math.sqrt(Math.max(1_000, player.marketValue) / 500_000);
  const moraleFactor = 0.9 + player.morale / 500;
  return Math.max(CONTRACT_DEMAND_FLOOR, Math.round(visibleRating(player) * 85
    * ageFactor * Math.min(2.2, valueFactor) * moraleFactor));
}

export function counterWage(player: Player, offered: number): number {
  return Math.max(requestedWeeklyWage(player), Math.round(offered * 1.08));
}

export function projectedPayroll(players: readonly Player[], clubId: string, playerId: string,
  wageWeekly: number): number {
  return players.filter((player) => player.clubId === clubId && player.id !== playerId
    && player.contract).reduce((sum, player) => sum + (player.contract?.wageWeekly ?? 0), wageWeekly);
}
