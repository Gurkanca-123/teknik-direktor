import type { Player } from '../../data/generators/player';
import { historyPoint } from '../../sim/world/player-history';
import type { LegacyPayload } from './index';

/** v11 → v12: gelişim grafiği için `career.playerHistory`; kullanıcı kadrosunun bugünkü noktasıyla başlar. */
export function migratePlayerHistory(payload: LegacyPayload): LegacyPayload {
  const career = payload.career;
  if (!career) return payload;
  if (career.playerHistory && typeof career.playerHistory === 'object') return payload;
  const userClubId = typeof career.userClubId === 'string' ? career.userClubId : undefined;
  const season = typeof career.season === 'number' ? career.season : 1;
  const rawWeek = typeof career.calendarWeek === 'number' ? career.calendarWeek
    : typeof career.currentWeek === 'number' ? career.currentWeek : 0;
  const week = Math.max(0, Math.min(46, Math.trunc(rawWeek)));
  const playerHistory = Object.fromEntries((payload.players ?? [])
    .filter((player) => userClubId && player.clubId === userClubId
      && Array.isArray(player.attributes) && player.positions && typeof player.positions === 'object')
    .map((player) => [String(player.id), [historyPoint(player as unknown as Player, season, week)]]));
  return { ...payload, career: { ...career, playerHistory } };
}
