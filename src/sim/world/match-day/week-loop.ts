import { SIM_VERSION, WORLD_CONFIG } from '../../../shared/constants';
import { calculateTacticalFit } from '../squad/tactics';
import { simulateFixture } from './service';
import { applyMatchResult } from './apply-result';
import { buildMatchTeam } from './team-input';
import { matchDayError } from './errors';
import { rollOverSeason } from './season-rollover';
import type { Fixture, MatchDayWorld } from './types';
import { cupRoundForWeek, decideCupTie, initialCupByes, initialCupRound, nextCupRound,
  type CupFixture, type CupTieResult } from '../competitions/cup';
import { Random } from '../../../shared/random';
import { generateCalendar } from '../calendar';
import { advanceRestWeek } from '../squad/condition';
import { isWindowOpen, tickTransferMarket } from '../transfer';
import { tickWeeklySystemsThrough } from '../weekly-tick';
import { chooseValidLineup } from '../squad/selection';
import { isUnavailable } from '../squad/eligibility';
import { createDefaultTacticPackage } from '../squad/tactics';
import { formations } from '../squad/formations';
import { positionFit } from '../squad/eligibility';

/** Haftanın maç günü: 0 = Pazartesi, 5 = Cumartesi. */
export const MATCH_DAY_OF_WEEK = 5;
export const LEAGUE_WEEK_COUNT = (WORLD_CONFIG.clubsPerLeague - 1) * 2;

export type WeekLoopResult =
  | { ok: true; data: MatchDayWorld; fixtureId: string }
  | { ok: false; code: string; message: string };

export function fixturesForWeek(data: MatchDayWorld, leagueRound: number): Fixture[] {
  if (leagueRound < 1) return [];
  return Object.values(data.fixtures).flatMap((rounds) => {
    const fixtures = rounds as Fixture[][];
    return fixtures[leagueRound - 1] ?? [];
  }).sort((a, b) => a.id.localeCompare(b.id));
}

function errorResult(error: unknown): WeekLoopResult {
  const code = error instanceof Error ? error.message : 'KADRO_GECERSIZ';
  return { ok: false, ...matchDayError(code) };
}

function refreshUnavailableSelections(data: MatchDayWorld): MatchDayWorld {
  if (!data.squadSelections) return data;
  const selections = { ...data.squadSelections };
  const tacticalPackages = { ...(data.tacticalPackages ?? {}) };
  for (const [clubId, selection] of Object.entries(selections)) {
    // Boş yuva kullanıcı hatasıdır; yalnız uygun olmayan oyuncu yenilemeyi tetikler.
    const selectedIds = [...Object.values(selection.lineup), ...selection.substitutes]
      .filter((id): id is string => typeof id === 'string' && id.length > 0);
    const hasUnavailable = selectedIds.some((id) => {
      const player = data.players.find((item) => item.id === id);
      return !player || isUnavailable(player);
    }) || formations[selection.formation].slots.some((slot) => {
      const player = data.players.find((item) => item.id === selection.lineup[slot.id]);
      return Boolean(player && positionFit(player, slot.position).rating === 0);
    });
    if (!hasUnavailable) continue;
    if (clubId === data.career?.userClubId) {
      const roster = data.players.filter((player) => player.clubId === clubId);
      const lineup = { ...selection.lineup };
      const used = new Set(Object.values(lineup).filter((id): id is string => Boolean(id)
        && roster.some((player) => player.id === id && !isUnavailable(player))));
      const replacements: string[] = [];
      for (const slot of formations[selection.formation].slots) {
        const id = lineup[slot.id];
        const player = roster.find((item) => item.id === id);
        if (player && !isUnavailable(player) && positionFit(player, slot.position).rating > 0) continue;
        const availableMatches = roster.filter((item) => !isUnavailable(item) && !used.has(item.id)
          && positionFit(item, slot.position).rating > 0);
        const replacement = roster.filter((item) => !isUnavailable(item) && !used.has(item.id)
          && (positionFit(item, slot.position).rating > 0 || availableMatches.length === 0))
          .sort((a, b) => positionFit(b, slot.position).rating - positionFit(a, slot.position).rating
            || b.condition - a.condition || a.id.localeCompare(b.id))[0];
        if (!replacement) continue;
        lineup[slot.id] = replacement.id;
        used.add(replacement.id);
        if (player && player.injuryStatus !== 'none') {
          replacements.push(`${player.givenName} ${player.familyName} sakatlandı; ilk 11'de `
            + `${replacement.givenName} ${replacement.familyName} ile değiştirildi.`);
        }
      }
      const substitutes = selection.substitutes.map((id) => {
        const player = roster.find((item) => item.id === id);
        if (player && !isUnavailable(player) && !used.has(id)) { used.add(id); return id; }
        const replacement = roster.filter((item) => !isUnavailable(item) && !used.has(item.id))
          .sort((a, b) => b.condition - a.condition || a.id.localeCompare(b.id))[0];
        if (replacement) used.add(replacement.id);
        return replacement?.id ?? '';
      }).filter(Boolean);
      selections[clubId] = { ...selection, lineup, substitutes };
      if (replacements.length) {
        const career = data.career!;
        const existing = career.news ?? [];
        const extra = replacements.map((text, index) => ({
          id: `news_injury_${career.season}_${career.currentWeek + 1}_${index}`,
          text, season: career.season, week: career.currentWeek + 1, read: false, dismissed: false,
        }));
        data = { ...data, career: { ...career,
          news: [...existing, ...extra.filter((item) => !existing.some((entry) => entry.id === item.id))] } };
      }
      continue;
    }
    if (hasUnavailable) {
      selections[clubId] = chooseValidLineup(data.players.filter((player) => player.clubId === clubId),
        selection.formation);
      const existing = tacticalPackages[clubId];
      if (existing) {
        const formation = selections[clubId]!.formation;
        const defaults = createDefaultTacticPackage(clubId, formation);
        tacticalPackages[clubId] = { ...existing, formation, roles: defaults.roles };
      }
    }
  }
  return { ...data, squadSelections: selections, tacticalPackages };
}

export function playWeek(data: MatchDayWorld, requestedFixtureId?: string,
  suppliedUserOutput?: ReturnType<typeof simulateFixture>): WeekLoopResult {
  if (requestedFixtureId && data.career?.results[requestedFixtureId]) {
    return { ok: false, ...matchDayError('MAC_OYNANMIS') };
  }
  // All work, including rest weeks, is staged on an isolated snapshot. Errors never mutate the caller.
  data = structuredClone(data);
  const currentWeek = data.career?.currentWeek ?? 0;
  const week = findNextMatchWeek(data, currentWeek);
  if (week === undefined) {
    const rested = restThroughSeasonEnd(data, currentWeek);
    const rollover = rollOverSeason(rested);
    return rollover.ok
      ? { ok: true, data: rollover.data, fixtureId: '' }
      : rollover;
  }
  data = restWeeks(data, currentWeek + 1, week - 1);
  data = refreshUnavailableSelections(tickWeeklySystemsThrough(data,
    data.career?.season ?? 1, currentWeek + 1, week));
  const calendarEvent = generateCalendar().find((event) => event.week === week && event.type === 'league');
  const leagueRound = calendarEvent ? Number(calendarEvent.label.replace('Lig haftası ', '')) : 0;
  const fixtures = fixturesForWeek(data, leagueRound);
  const userClubId = data.career?.userClubId;
  const userFixture = fixtures.find((fixture) => fixture.homeClubId === userClubId
    || fixture.awayClubId === userClubId);
  const cupRound = cupRoundForWeek(week);
  const cupFixtures = cupRound === undefined ? [] : getCupFixtures(data, cupRound);
  if (!userClubId
    || (requestedFixtureId && (!userFixture || userFixture.id !== requestedFixtureId))) {
    return { ok: false, ...matchDayError('MAC_BULUNAMADI') };
  }
  if (fixtures.some((fixture) => data.career?.results[fixture.id]
    || data.fixtureStatus?.[fixture.id] === 'played')) {
    return { ok: false, ...matchDayError('MAC_OYNANMIS') };
  }
  const orderedFixtures = userFixture
    ? [userFixture, ...fixtures.filter((fixture) => fixture.id !== userFixture.id)]
    : fixtures;

  // Build every input and simulate every fixture before changing the persisted world.
  const staged: Array<{ fixture: Fixture; output: ReturnType<typeof simulateFixture>;
    fit: [number, number] }> = [];
  try {
    for (const fixture of orderedFixtures.filter((item): item is Fixture => Boolean(item))) {
      const playedFixture = { ...fixture, round: week };
      const home = buildMatchTeam(data, fixture.homeClubId, fixture.homeClubId === userClubId);
      const away = buildMatchTeam(data, fixture.awayClubId, fixture.awayClubId === userClubId);
      const output = fixture.id === requestedFixtureId && suppliedUserOutput
        ? suppliedUserOutput
        : simulateFixture(playedFixture, data.career?.season ?? 1, SIM_VERSION,
          home.team, away.team);
      staged.push({
        fixture: playedFixture,
        output,
        fit: [calculateTacticalFit(home.lineup, home.tactic),
          calculateTacticalFit(away.lineup, away.tactic)],
      });
    }
  } catch (error) {
    return errorResult(error);
  }
  // Cup state is applied first; league results then own player form/condition when both occur this week.
  // League and cup matches share calendar weeks only when their generated calendar says so.
  let next: MatchDayWorld;
  try {
    const leaguePlayerIds = new Set(staged.flatMap((item) =>
      item.output.fatigue.map((entry) => entry.playerId)));
    next = playCupRound(data, cupFixtures, cupRound ?? 0, week, userClubId, leaguePlayerIds);
    next = staged.reduce((current, item) =>
      applyMatchResult(current, item.fixture, item.output, item.fit), next);
  } catch (error) {
    return errorResult(error);
  }
  const playedPlayerIds = new Set(staged.flatMap((item) => item.output.fatigue.map((entry) => entry.playerId)));
  for (const fixture of cupFixtures) {
    const home = buildMatchTeam(data, fixture.homeClubId, fixture.homeClubId === userClubId);
    const away = buildMatchTeam(data, fixture.awayClubId, fixture.awayClubId === userClubId);
    for (const player of [...home.lineup.map((item) => item.player),
      ...away.lineup.map((item) => item.player)]) playedPlayerIds.add(player.id);
  }
  next = { ...next, players: next.players.map((player) =>
    playedPlayerIds.has(player.id) ? player : advanceRestWeek(player)) };
  const { rolloverAppliedForSeason: _rolloverMarker, ...activeCareer } = next.career!;
  // Maç, takvim haftasının cumartesi günü oynanır; erken oynanırsa takvim maç gününe sıçrar.
  const priorCalendar = activeCareer.calendarWeek ?? currentWeek;
  const reachedMatchDay = priorCalendar > week || (priorCalendar === week && (activeCareer.dayOfWeek ?? 0) >= 5);
  next = { ...next, career: { ...activeCareer, currentWeek: week, calendarWeek: Math.max(priorCalendar, week),
    dayOfWeek: reachedMatchDay ? activeCareer.dayOfWeek ?? MATCH_DAY_OF_WEEK : MATCH_DAY_OF_WEEK } };
  for (let transferWeek = currentWeek + 1; transferWeek <= week; transferWeek += 1) {
    if (isWindowOpen(transferWeek)) next = tickTransferMarket(next, transferWeek) as MatchDayWorld;
  }
  if (findNextMatchWeek(next, week) !== undefined) {
    return { ok: true, data: next, fixtureId: userFixture?.id ?? '' };
  }
  const rested = restThroughSeasonEnd(next, week);
  const rollover = rollOverSeason(rested);
  if (!rollover.ok) return rollover;
  return { ok: true, data: rollover.data, fixtureId: userFixture?.id ?? '' };
}

export function findNextMatchWeek(data: MatchDayWorld, afterWeek: number): number | undefined {
  for (let week = afterWeek + 1; week <= WORLD_CONFIG.matchWeekCount; week += 1) {
    const event = generateCalendar().find((item) => item.week === week && item.type === 'league');
    const round = event ? Number(event.label.replace('Lig haftası ', '')) : 0;
    if (fixturesForWeek(data, round).length > 0) return week;
    const cupRound = cupRoundForWeek(week);
    if (cupRound !== undefined && getCupFixtures(data, cupRound).length > 0) return week;
  }
  return undefined;
}

function restThroughSeasonEnd(data: MatchDayWorld, throughWeek: number): MatchDayWorld {
  const rested = restWeeks(data, throughWeek + 1, WORLD_CONFIG.matchWeekCount);
  return tickWeeklySystemsThrough(rested, data.career?.season ?? 1, throughWeek + 1,
    WORLD_CONFIG.matchWeekCount);
}

function restWeeks(data: MatchDayWorld, fromWeek: number, throughWeek: number): MatchDayWorld {
  let next = data;
  for (let week = fromWeek; week <= throughWeek; week += 1) {
    next = { ...next, players: next.players.map((player) => advanceRestWeek(player)) };
  }
  return next;
}

export function getCupFixtures(data: MatchDayWorld, round: number): CupFixture[] {
  const career = data.career!;
  if (career.cupFixtures) return career.cupFixtures.filter((fixture) => fixture.round === round);
  const clubIds = data.world.clubs.map((club) => club.id);
  const seed = data.world.seed;
  return round === 1 ? initialCupRound(clubIds, seed, career.season)
    : [];
}

function playCupRound(
  data: MatchDayWorld,
  fixtures: CupFixture[],
  round: number,
  week: number,
  userClubId: string,
  leaguePlayerIds: ReadonlySet<string>,
): MatchDayWorld {
  if (!fixtures.length) return data;
  const alreadyPlayed = fixtures.some((fixture) =>
    data.career?.cupResults?.some((result) => result.id === fixture.id));
  if (alreadyPlayed) {
    throw new Error('MAC_OYNANMIS');
  }
  const results: CupTieResult[] = [];
  let next = data;
  for (const cupFixture of fixtures) {
    const fixture = { ...cupFixture, round: week };
    const home = buildMatchTeam(next, fixture.homeClubId, fixture.homeClubId === userClubId);
    const away = buildMatchTeam(next, fixture.awayClubId, fixture.awayClubId === userClubId);
    const output = simulateFixture(
      fixture, data.career!.season, SIM_VERSION, home.team, away.team,
    );
    const seed = new Random(`${fixture.id}:${data.career!.season}:${SIM_VERSION}`)
      .derive('cup-penalties').int(0, 0xffffffff);
    const tie = decideCupTie(cupFixture, output.score.homeGoals, output.score.awayGoals, seed);
    results.push(tie);
    const fit: [number, number] = [calculateTacticalFit(home.lineup, home.tactic),
      calculateTacticalFit(away.lineup, away.tactic)];
    // If a player also appears in this week's league output, league condition/form is applied once later.
    next = applyMatchResult(next, fixture, output, fit, false, leaguePlayerIds);
  }
  const career = next.career!;
  const cupResults = [...(career.cupResults ?? []), ...results];
  const winners = results.map((result) => result.winnerClubId);
  const totalRounds = Math.ceil(Math.log2(data.world.clubs.length));
  const isFinal = round >= totalRounds;
  const allClubs = data.world.clubs.map((club) => club.id);
  const byes = round === 1
    ? career.cupByes ?? initialCupByes(allClubs, data.world.seed, career.season)
    : [];
  const advancing = [...winners, ...byes];
  const cupFixtures = isFinal ? []
    : nextCupRound(advancing, data.world.seed, career.season, round + 1);
  const cupChampion = { season: career.season, clubId: winners[0]! };
  const cupChampions = isFinal ? [...(career.cupChampions ?? []), cupChampion]
    : career.cupChampions ?? [];
  return { ...next, career: { ...career, cupResults, cupFixtures,
    cupChampions, ...(isFinal ? { cupChampion } : {}) } };
}
