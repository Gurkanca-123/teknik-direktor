import { createFastSession, replayFastSession, type FastSession, type LiveCommandRecord } from '../../../engine/match/session';
import type { FastCommand } from '../../../engine/match/commands';
import type { MatchInput, TeamSide } from '../../../engine/match/types';
import { Random } from '../../../shared/random';
import { SIM_VERSION, WORLD_CONFIG } from '../../../shared/constants';
import { generateCalendar } from '../calendar';
import { advanceRestWeek } from '../squad/condition';
import { buildMatchTeam } from './team-input';
import { fixtureSeed } from './service';
import type { Fixture, MatchDayWorld } from './types';
import { instructionsToTacticsInput, type TacticPackage } from '../squad/tactics';

export interface LiveMatchState {
  fixtureId: string;
  seed: number;
  inputId: string;
  input: MatchInput;
  userSide: TeamSide;
  commands: LiveCommandRecord[];
  playedMinute: number;
}

export type LiveCommand =
  | { type: 'oyuncu-degisikligi'; outPlayerId: string; inPlayerId: string }
  | { type: 'taktik'; package: TacticPackage };

export type LiveResult<T> = { ok: true; data: T } | { ok: false; code: string; message: string };

function fail(code: string): LiveResult<never> {
  const messages: Record<string, string> = {
    MAC_BULUNAMADI: 'Bu haftaya ait kullanıcı maçı bulunamadı.',
    MAC_OYNANMIS: 'Bu maç daha önce oynandı.',
    CANLI_MAC_VAR: 'Önce devam eden canlı maçı tamamlayın.',
    CANLI_MAC_YOK: 'Devam eden canlı maç bulunamadı.',
    OYUNCU_BULUNAMADI: 'Değişiklikte seçilen oyuncu bulunamadı.',
    TAKTIK_GECERSIZ: 'Taktik paketi bu maç için geçerli değil.',
    KOMUT_GECERSIZ: 'Maç komutu geçerli değil.',
    ILK_ON_BIR_TAM_OLMALI: 'İlk 11 için 11 oyuncu seçin.',
    OYUNCU_UYGUN_DEGIL: 'Sakat veya cezalı oyuncu ilk 11’de olamaz.',
    POZISYON_UYGUN_DEGIL: 'Bir oyuncu seçildiği mevkiye uygun değil.',
    DIZILIS_UYUSMAZ: 'İlk 11 dizilişi ile taktik dizilişi eşleşmiyor.',
    YABANCI_SINIRI_ASILDI: 'Maç kadrosunda yabancı oyuncu sınırı aşıldı.',
  };
  return { ok: false, code, message: messages[code] ?? 'Maç günü işlemi tamamlanamadı.' };
}

function leagueFixtures(data: MatchDayWorld, round: number): Fixture[] {
  return Object.values(data.fixtures).flatMap((entry) =>
    (entry as Fixture[][])[round - 1] ?? []).sort((a, b) => a.id.localeCompare(b.id));
}

function prepareWorld(data: MatchDayWorld, week: number): MatchDayWorld {
  let next = structuredClone(data);
  const from = (data.career?.currentWeek ?? 0) + 1;
  for (let index = from; index < week; index += 1) {
    next = { ...next, players: next.players.map(advanceRestWeek) };
  }
  return next;
}

function findFixture(data: MatchDayWorld, fixtureId?: string): { fixture: Fixture; week: number } | null {
  const userClubId = data.career?.userClubId;
  if (!userClubId || !fixtureId || data.career?.results[fixtureId]
    || data.fixtureStatus?.[fixtureId] === 'played') return null;
  for (let week = (data.career?.currentWeek ?? 0) + 1; week <= WORLD_CONFIG.matchWeekCount; week += 1) {
    const event = generateCalendar().find((item) => item.week === week && item.type === 'league');
    const round = event ? Number(event.label.replace('Lig haftası ', '')) : 0;
    const fixture = leagueFixtures(data, round).find((item) => item.id === fixtureId
      && (item.homeClubId === userClubId || item.awayClubId === userClubId));
    if (fixture) return { fixture: { ...fixture, round: week }, week };
  }
  return null;
}

function buildInput(data: MatchDayWorld, fixture: Fixture): { input: MatchInput; side: TeamSide } {
  const userClubId = data.career?.userClubId!;
  const home = buildMatchTeam(data, fixture.homeClubId, fixture.homeClubId === userClubId);
  const away = buildMatchTeam(data, fixture.awayClubId, fixture.awayClubId === userClubId);
  const seed = fixtureSeed(fixture.id, data.career?.season ?? 1, SIM_VERSION);
  return {
    side: fixture.homeClubId === userClubId ? 0 : 1,
    input: { matchId: fixture.id, seed, homeTeam: home.team, awayTeam: away.team, modelMode: 'fast' },
  };
}

function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    return `{${Object.keys(record).filter((key) => record[key] !== undefined).sort().map((key) =>
      `${JSON.stringify(key)}:${canonicalJson(record[key])}`).join(',')}}`;
  }
  return JSON.stringify(value) ?? 'null';
}

export function liveInputIdentity(input: MatchInput): string {
  return new Random(canonicalJson(input)).derive('live-input').int(0, 0xffffffff).toString(16);
}

export function startLiveMatch(data: MatchDayWorld, fixtureId: string): LiveResult<MatchDayWorld> {
  if (data.career?.liveMatch) return fail('CANLI_MAC_VAR');
  const target = findFixture(data, fixtureId);
  if (!target) return fail(data.career?.results[fixtureId] ? 'MAC_OYNANMIS' : 'MAC_BULUNAMADI');
  try {
    const prepared = prepareWorld(data, target.week);
    const built = buildInput(prepared, target.fixture);
    const seed = Number(built.input.seed);
    const liveMatch: LiveMatchState = {
      fixtureId, seed, inputId: liveInputIdentity(built.input), input: built.input,
      userSide: built.side, commands: [], playedMinute: 0,
    };
    return { ok: true, data: { ...data, career: { ...data.career!, liveMatch } } };
  } catch (error) {
    return fail(error instanceof Error ? error.message : 'KADRO_GECERSIZ');
  }
}

function playerIndex(input: MatchInput, side: TeamSide, id: string): number {
  const team = side === 0 ? input.homeTeam : input.awayTeam;
  const lineup = team.lineup.findIndex((slot) => slot.player.playerId === id);
  if (lineup >= 0) return lineup;
  const substitute = (team.substitutes ?? []).findIndex((player) => player.playerId === id);
  return substitute < 0 ? -1 : 11 + substitute;
}

function toEngineCommand(state: LiveMatchState, command: LiveCommand): FastCommand | null {
  if (command.type === 'oyuncu-degisikligi') {
    const outPlayer = playerIndex(state.input, state.userSide, command.outPlayerId);
    const inPlayer = playerIndex(state.input, state.userSide, command.inPlayerId);
    if (outPlayer < 0 || inPlayer < 11) return null;
    return { type: 'oyuncu-degisikligi', side: state.userSide, outPlayer, inPlayer };
  }
  if (command.package.clubId !== (state.userSide === 0
    ? state.input.homeTeam.teamId : state.input.awayTeam.teamId)) return null;
  return { type: 'taktik', side: state.userSide, tactics: instructionsToTacticsInput(command.package) };
}

function sessionFor(state: LiveMatchState): FastSession {
  const session = createFastSession(state.input, { manualSubsFor: state.userSide });
  for (const record of state.commands) {
    session.advanceToWindow(record.windowId);
    session.applyCommand(record.parameters as FastCommand);
  }
  session.advanceTo(state.playedMinute);
  return session;
}

export function applyLiveCommand(data: MatchDayWorld, command: LiveCommand): LiveResult<MatchDayWorld> {
  const state = data.career?.liveMatch;
  if (!state) return fail('CANLI_MAC_YOK');
  const engineCommand = toEngineCommand(state, command);
  if (!engineCommand) return fail(command.type === 'oyuncu-degisikligi'
    ? 'OYUNCU_BULUNAMADI' : 'TAKTIK_GECERSIZ');
  const session = sessionFor(state);
  const result = session.applyCommand(engineCommand);
  if (!result.ok) return fail(result.code);
  const nextState = { ...state, commands: [...session.log], playedMinute: session.state().minute };
  return { ok: true, data: { ...data, career: { ...data.career!, liveMatch: nextState } } };
}

export function advanceLive(data: MatchDayWorld, target: number | 'halftime' | 'end'):
  LiveResult<MatchDayWorld> {
  const state = data.career?.liveMatch;
  if (!state) return fail('CANLI_MAC_YOK');
  const session = sessionFor(state);
  session.advanceTo(target);
  const nextState = { ...state, playedMinute: session.state().minute };
  return { ok: true, data: { ...data, career: { ...data.career!, liveMatch: nextState } } };
}

/** İzlenen oturumla aynı sonuç: kullanıcı tarafı elle yönetilir (manualSubsFor), komutsuz da olsa. */
export function liveOutput(state: LiveMatchState) {
  return replayFastSession(state.input, { manualSubsFor: state.userSide }, state.commands).result();
}
