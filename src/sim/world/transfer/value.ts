import type { Player } from '../../../data/generators/player';
import { ageFromBirthDay } from '../../../data/generators/player/age';
import { visibleOverall } from '../squad/visibleRating';
import type { TransferWorld } from './types';

export type PotentialHint = 'sınırlı' | 'dengeli' | 'yüksek' | 'çok yüksek';

/** Public scout knowledge is shown as a coarse category; PA is never read. */
export function potentialHintCategory(player: Player): PotentialHint {
  if (player.potentialKnowledge < 25) return 'sınırlı';
  if (player.potentialKnowledge < 50) return 'dengeli';
  if (player.potentialKnowledge < 75) return 'yüksek';
  return 'çok yüksek';
}

function contractFactor(player: Player, season: number, week: number): number {
  if (!player.contract) return 0.82;
  const remaining = Math.max(0, (player.contract.until.season - season) * 46
    + player.contract.until.week - week);
  return Math.max(0.65, Math.min(1.12, 0.65 + remaining / (46 * 5)));
}

function potentialFactor(player: Player): number {
  return { sınırlı: 0.94, dengeli: 1, yüksek: 1.08, 'çok yüksek': 1.15 }[potentialHintCategory(player)];
}

/** Returns a rounded public estimate in fictional currency minor units. */
export function estimateMarketValue(
  player: Player,
  world: TransferWorld,
  season = world.career?.season ?? 1,
  week = world.career?.calendarWeek ?? world.career?.currentWeek ?? 0,
): number {
  const club = world.world.clubs.find((item) => item.id === player.clubId);
  const league = world.world.leagues.find((item) => item.id === club?.leagueId);
  const age = ageFromBirthDay(player.birthDay);
  const ageFactor = age < 21 ? 1.12 : age <= 27 ? 1.08 : age <= 30 ? 0.94 : age <= 33 ? 0.76 : 0.56;
  const form = player.formHistory.length
    ? player.formHistory.reduce((sum, item) => sum + item, 0) / player.formHistory.length : 0;
  const formFactor = Math.max(0.9, Math.min(1.1, 1 + form / 1_000));
  const leagueFactor = Math.max(0.75, 1.2 - ((league?.tier ?? 2) - 1) * 0.15);
  const rating = visibleOverall(player);
  return Math.max(1_000, Math.round(rating ** 2 * 240 * ageFactor * potentialFactor(player)
    * contractFactor(player, season, week) * formFactor * leagueFactor));
}
