import { playWeek as playWorldWeek, LEAGUE_WEEK_COUNT } from '../../sim/world/match-day/week-loop';
import type { PersistedWorld } from '../persistence';
import { advanceLive as advanceLiveWorld, applyLiveCommand as applyLiveCommandWorld,
  liveOutput, startLiveMatch as startLiveMatchWorld, type LiveCommand } from '../../sim/world/match-day/live';

export { LEAGUE_WEEK_COUNT };

export type MatchCommand =
  | { ok: true; data: PersistedWorld; fixtureId: string }
  | { ok: false; code: string; message: string };

export function playUserMatch(data: PersistedWorld, fixtureId?: string): MatchCommand {
  return playWorldWeek(data, fixtureId) as MatchCommand;
}

export type LiveMatchCommand = { ok: true; data: PersistedWorld } | { ok: false; code: string; message: string };

export function startLiveMatch(data: PersistedWorld, fixtureId: string): LiveMatchCommand {
  return startLiveMatchWorld(data, fixtureId) as LiveMatchCommand;
}

export function applyLiveCommand(data: PersistedWorld, command: LiveCommand): LiveMatchCommand {
  return applyLiveCommandWorld(data, command) as LiveMatchCommand;
}

export function advanceLive(data: PersistedWorld, target: number | 'halftime' | 'end'): LiveMatchCommand {
  return advanceLiveWorld(data, target) as LiveMatchCommand;
}

export function finishLiveMatch(data: PersistedWorld): MatchCommand {
  const state = data.career?.liveMatch;
  if (!state) return { ok: false, code: 'CANLI_MAC_YOK', message: 'Devam eden canlı maç bulunamadı.' };
  const output = liveOutput(state);
  if (!output) return { ok: false, code: 'MAC_BITTI', message: 'Canlı maç sonucu üretilemedi.' };
  const result = playWorldWeek(data, state.fixtureId, output) as MatchCommand;
  if (!result.ok) return result;
  const career = result.data.career;
  if (!career) return result;
  const { liveMatch: _liveMatch, ...completedCareer } = career;
  return { ...result, data: { ...result.data, career: completedCareer } };
}
