import type { Club } from '../../../data/generators/club';
import type { Player } from '../../../data/generators/player';

export const TRANSFER_BUDGET_VALUE_MIN = 0.3;
export const TRANSFER_BUDGET_VALUE_TARGET = 0.6;
export const TRANSFER_BUDGET_CASH_SHARE = 0.6;

export function calibrateInitialClubFinance(clubs: readonly Club[], players: readonly Player[]): Club[] {
  const calibrated = clubs.map((club) => {
    const roster = players.filter((player) => player.clubId === club.id);
    const value = roster.reduce((sum, player) => sum + player.marketValue, 0);
    const wages = roster.reduce((sum, player) => sum + (player.contract?.wageWeekly ?? 0), 0);
    return { ...club, balance: Math.max(0, Math.round(Math.max(value * 4, wages * 92))),
      wageBudgetWeekly: Math.max(100, Math.round(wages * 1.25)) };
  });
  return allocateTransferBudgets(calibrated, players);
}

export function allocateTransferBudgets(clubs: readonly Club[], players: readonly Player[]): Club[] {
  return clubs.map((club) => {
    const rosterValue = players.filter((player) => player.clubId === club.id)
      .reduce((sum, player) => sum + player.marketValue, 0);
    if (!rosterValue) return { ...club, transferBudget: 0 };
    const cashLimit = Math.floor(Math.max(0, club.balance) * TRANSFER_BUDGET_CASH_SHARE);
    const target = Math.round(rosterValue * TRANSFER_BUDGET_VALUE_TARGET);
    const floor = Math.round(rosterValue * TRANSFER_BUDGET_VALUE_MIN);
    return { ...club, transferBudget: Math.min(cashLimit, Math.max(floor, target)) };
  });
}
