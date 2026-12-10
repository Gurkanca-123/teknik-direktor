import type { Player } from '../../data/generators/player';
import { visibleOverall } from './squad/visibleRating';

/** Haftalık görünür gelişim noktası (yalnız görünür 1–20 değerler; gizli CA/PA tutulmaz). */
export interface PlayerHistoryPoint {
  season: number;
  week: number;
  overall: number;
  technical: number;
  mental: number;
  physical: number;
}

export type PlayerHistory = Record<string, PlayerHistoryPoint[]>;

/** İki sezonluk haftalık nokta: oyuncu başına üst sınır (kayıt boyutunu sınırlar). */
export const PLAYER_HISTORY_LIMIT = 92;

const average = (player: Player, from: number, to: number): number => {
  let total = 0;
  for (let index = from; index < to; index += 1) total += player.attributes[index] ?? 0;
  return Math.round(total / (to - from) * 10) / 10;
};

export function historyPoint(player: Player, season: number, week: number): PlayerHistoryPoint {
  return { season, week, overall: visibleOverall(player), technical: average(player, 0, 17),
    mental: average(player, 17, 31), physical: average(player, 31, 40) };
}

type HistoryWorld = {
  players: Player[];
  career?: { userClubId?: string; playerHistory?: PlayerHistory } | undefined;
};

/** Kullanıcı kulübünün oyuncuları için o haftanın noktasını ekler; aynı hafta ikinci kez yazılmaz. */
export function recordPlayerHistory<T extends HistoryWorld>(data: T, season: number, week: number): T {
  const career = data.career;
  if (!career?.userClubId) return data;
  const history: PlayerHistory = { ...(career.playerHistory ?? {}) };
  let changed = false;
  for (const player of data.players) {
    if (player.clubId !== career.userClubId) continue;
    const points = history[player.id] ?? [];
    const last = points[points.length - 1];
    if (last && (last.season > season || (last.season === season && last.week >= week))) continue;
    history[player.id] = [...points, historyPoint(player, season, week)].slice(-PLAYER_HISTORY_LIMIT);
    changed = true;
  }
  return changed ? { ...data, career: { ...career, playerHistory: history } } : data;
}

export function validPlayerHistory(value: unknown, playerIds: ReadonlySet<string>): boolean {
  if (value === undefined) return true;
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const finite = (item: unknown, min: number, max: number) => typeof item === 'number' && Number.isFinite(item)
    && item >= min && item <= max;
  return Object.entries(value as Record<string, unknown>).every(([id, points]) => playerIds.has(id)
    && Array.isArray(points) && points.length <= PLAYER_HISTORY_LIMIT
    && points.every((point) => point && typeof point === 'object'
      && Number.isInteger((point as PlayerHistoryPoint).season) && (point as PlayerHistoryPoint).season >= 1
      && Number.isInteger((point as PlayerHistoryPoint).week) && finite((point as PlayerHistoryPoint).week, 0, 46)
      && ['overall', 'technical', 'mental', 'physical'].every((key) =>
        finite((point as unknown as Record<string, unknown>)[key], 0, 20))));
}
