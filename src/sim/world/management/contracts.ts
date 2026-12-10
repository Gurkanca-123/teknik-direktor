import type { Player } from '../../../data/generators/player';

export const CONTRACT_MAX_YEARS = 5;
export const CONTRACT_COUNTER_ROUNDS = 2;
export const CONTRACT_DEMAND_FLOOR = 100;

function visibleRating(player: Player): number {
  return player.attributes.reduce((sum, value) => sum + value, 0) / player.attributes.length;
}

/** Görünür veriden maaş talebi: mevcut maaş (yoksa görünür nitelik ortalaması) × yaş × moral × form. */
export const CONTRACT_VISIBLE_WAGE_RATE = 585;
export function requestedWeeklyWage(player: Player): number {
  const age = Math.floor(40 - player.birthDay / 52);
  const ageFactor = age < 21 ? 1.05 : age <= 29 ? 1.12 : age <= 33 ? 1 : 0.85;
  const moraleFactor = 0.9 + Math.max(0, Math.min(100, player.morale)) / 500;
  const history = Array.from(player.formHistory).filter((value) => value !== 0);
  const formMean = history.length ? history.reduce((sum, value) => sum + value, 0) / history.length : 0;
  const formFactor = 1 + Math.max(-0.1, Math.min(0.1, formMean / 400));
  const base = player.contract?.wageWeekly ?? visibleRating(player) * CONTRACT_VISIBLE_WAGE_RATE;
  return Math.max(CONTRACT_DEMAND_FLOOR, Math.round(base * ageFactor * moraleFactor * formFactor / 10) * 10);
}

export function counterWage(player: Player, offered: number): number {
  return Math.max(requestedWeeklyWage(player), Math.round(offered * 1.08));
}

export function projectedPayroll(players: readonly Player[], clubId: string, playerId: string,
  wageWeekly: number): number {
  return players.filter((player) => player.clubId === clubId && player.id !== playerId
    && player.contract).reduce((sum, player) => sum + (player.contract?.wageWeekly ?? 0), wageWeekly);
}
