import { playWeek as playWorldWeek, LEAGUE_WEEK_COUNT } from '../../sim/world/match-day/week-loop';
import type { PersistedWorld } from '../persistence';

export { LEAGUE_WEEK_COUNT };

export type MatchCommand =
  | { ok: true; data: PersistedWorld; fixtureId: string }
  | { ok: false; code: string; message: string };

export function playUserMatch(data: PersistedWorld, fixtureId?: string): MatchCommand {
  return playWorldWeek(data, fixtureId) as MatchCommand;
}
