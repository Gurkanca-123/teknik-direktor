import { buildTeamInput } from '../../engine/match/adapter';
import { SIM_VERSION, WORLD_CONFIG } from '../../shared/constants';
import { createDefaultTacticPackage, calculateTacticalFit } from '../../sim/world/squad/tactics';
import { chooseBestLineup, isReadyForMatch } from '../../sim/world/squad';
import { advanceRestWeek } from '../../sim/world/squad/condition';
import { calculateStandings, transitionSeason } from '../../sim/world/season';
import { generateLeagueFixtures } from '../../sim/world/competitions/league';
import { archiveEntry } from '../../sim/world/match-day/service';
import { summarizeMatch } from '../../sim/world/match-day/summary';
import { explainMatch } from '../../sim/world/match-day/explanation';
import type { PersistedWorld } from '../persistence';

type Fixture = { id: string; round: number; homeClubId: string; awayClubId: string };
type StoredResult = { fixtureId: string; homeClubId: string; awayClubId: string; homeGoals: number; awayGoals: number };
const errors: Record<string, string> = {
  MAC_OYNANMIS: 'Bu maç daha önce oynandı.',
  MAC_BULUNAMADI: 'Bu haftaya ait maç bulunamadı.',
  ILK_ON_BIR_TAM_OLMALI: 'İlk 11 için 11 oyuncu seçin.',
  OYUNCU_UYGUN_DEGIL: 'Sakat veya cezalı oyuncu ilk 11’de olamaz.',
  POZISYON_UYGUN_DEGIL: 'Bir oyuncu seçildiği mevkiye uygun değil.',
  KADRO_GECERSIZ: 'İlk 11 seçimi geçersiz.',
};

function allFixtures(data: PersistedWorld, week: number): Fixture[] {
  return Object.entries(data.fixtures).flatMap(([leagueId, rounds]) => {
    const fixtures = rounds as Fixture[][];
    return (fixtures[week - 1] ?? []).map((fixture) => ({ ...fixture, id: `${leagueId}:${fixture.id}` }));
  });
}

function statusKey(fixture: Fixture): string {
  return fixture.id.slice(fixture.id.indexOf(':') + 1);
}

function getTeam(data: PersistedWorld, clubId: string, fixture: Fixture) {
  const clubPlayers = data.players.filter((player) => player.clubId === clubId);
  const selection = data.squadSelections?.[clubId] ?? chooseBestLineup(clubPlayers, '4-4-2');
  const tactic = data.tacticalPackages?.[clubId] ?? createDefaultTacticPackage(clubId, selection.formation);
  const validation = isReadyForMatch(selection, clubPlayers, WORLD_CONFIG);
  if (!validation.valid) throw new Error(validation.errors[0] ?? 'KADRO_GECERSIZ');
  const slots = importFormation(tactic.formation).slots;
  const lineup = slots.map((slot) => {
    const id = selection.lineup[slot.id];
    const player = clubPlayers.find((item) => item.id === id);
    if (!player) throw new Error('ILK_ON_BIR_TAM_OLMALI');
    return { player, position: slot.position };
  });
  const team = buildTeamInput({ teamId: clubId, lineup,
    substitutes: selection.substitutes.flatMap((id) => {
      const player = clubPlayers.find((item) => item.id === id);
      return player ? [player] : [];
    }), tacticPackage: tactic });
  return { team, lineup, tactic };
}

function importFormation(id: string) {
  return formations[id as keyof typeof formations];
}

import { formations } from '../../sim/world/squad/formations';

function applyOutput(data: PersistedWorld, fixture: Fixture, output: ReturnType<typeof simulateFixture>, week: number,
  tacticalFit: [number, number]): PersistedWorld {
  const career = data.career ?? { season: 1, currentWeek: 0, results: {}, archive: [] };
  const result: StoredResult = { fixtureId: fixture.id, homeClubId: fixture.homeClubId,
    awayClubId: fixture.awayClubId, ...output.score };
  const results = { ...career.results, [fixture.id]: result };
  const fatigue = new Map(output.fatigue.map((item) => [item.playerId, item.conditionEnd]));
  const grades = new Map(output.playerStats.map((item) => [item.playerId, Math.round((item.rating - 6) * 20)]));
  const players = data.players.map((player) => {
    if (player.clubId !== fixture.homeClubId && player.clubId !== fixture.awayClubId) return player;
    const condition = fatigue.get(player.id);
    if (condition === undefined) return advanceRestWeek(player);
    const history = [...player.formHistory, grades.get(player.id) ?? 0].slice(-10);
    return { ...player, condition: Math.max(0, Math.min(100, Math.round(condition))),
      fitness: Math.max(0, Math.min(100, Math.round(condition))), formHistory: Int8Array.from(history) };
  });
  const matchArchive = archiveEntry(fixture, career.season, SIM_VERSION, output);
  const archive = [...career.archive, {
    ...matchArchive,
    summary: summarizeMatch(output),
    explanation: explainMatch(output, tacticalFit),
    output: undefined,
  }];
  const fixtureStatus = { ...data.fixtureStatus,
    [findLeagueId(data, fixture.homeClubId)]: {
      ...data.fixtureStatus?.[findLeagueId(data, fixture.homeClubId)],
      [statusKey(fixture)]: 'played' as const,
      [fixture.id]: 'played' as const,
    } };
  return { ...data, players, career: { ...career, results, archive }, fixtureStatus };
}

function findLeagueId(data: PersistedWorld, clubId: string): string {
  return data.world.leagues.find((league) => league.clubIds.includes(clubId))?.id ?? '';
}

function simulateFixture(fixture: Fixture, season: number, homeTeam: ReturnType<typeof getTeam>['team'], awayTeam: ReturnType<typeof getTeam>['team']) {
  return simulateFixtureCore(fixture, season, SIM_VERSION, homeTeam, awayTeam);
}

import { simulateFixture as simulateFixtureCore } from '../../sim/world/match-day/service';

export type MatchCommand = { ok: true; data: PersistedWorld; fixtureId: string } | { ok: false; code: string; message: string };

function playFixture(data: PersistedWorld, fixture: Fixture, week: number): MatchCommand {
  const leagueId = findLeagueId(data, fixture.homeClubId);
  if (data.fixtureStatus?.[leagueId]?.[fixture.id] === 'played'
    || data.fixtureStatus?.[leagueId]?.[statusKey(fixture)] === 'played') {
    return { ok: false, code: 'MAC_OYNANMIS', message: errors.MAC_OYNANMIS! };
  }
  try {
    const home = getTeam(data, fixture.homeClubId, fixture);
    const away = getTeam(data, fixture.awayClubId, fixture);
    const output = simulateFixture(fixture, data.career?.season ?? 1, home.team, away.team);
    const fit: [number, number] = [calculateTacticalFit(home.lineup, home.tactic), calculateTacticalFit(away.lineup, away.tactic)];
    return { ok: true, data: applyOutput(data, fixture, output, week, fit), fixtureId: fixture.id };
  } catch (error) {
    const code = error instanceof Error ? error.message : 'KADRO_GECERSIZ';
    return { ok: false, code, message: errors[code] ?? errors.KADRO_GECERSIZ! };
  }
}

export function playUserMatch(data: PersistedWorld, fixtureId: string): MatchCommand {
  const week = (data.career?.currentWeek ?? 0) + 1;
  const fixture = allFixtures(data, week).find((match) => match.id === fixtureId);
  if (!fixture) return { ok: false, code: 'MAC_BULUNAMADI', message: errors.MAC_BULUNAMADI! };
  return playFixture(data, fixture, week);
}

export function advanceWeek(data: PersistedWorld): MatchCommand {
  const week = (data.career?.currentWeek ?? 0) + 1;
  const weekFixtures = allFixtures(data, week);
  if (!weekFixtures.length) return { ok: false, code: 'MAC_BULUNAMADI', message: errors.MAC_BULUNAMADI! };
  let current = data;
  for (const fixture of weekFixtures) {
    const leagueId = findLeagueId(current, fixture.homeClubId);
    if (current.fixtureStatus?.[leagueId]?.[fixture.id] === 'played'
      || current.fixtureStatus?.[leagueId]?.[statusKey(fixture)] === 'played') continue;
    const result = playFixture(current, fixture, week);
    if (!result.ok) return result;
    current = result.data;
  }
  current = { ...current, career: { ...current.career!, currentWeek: week } };
  const finished = week === 22;
  if (!finished) return { ok: true, data: current, fixtureId: weekFixtures[0]!.id };
  const tables = current.world.leagues.map((league) => calculateStandings(league.clubIds,
    Object.values(current.career!.results).filter((item): item is StoredResult =>
      typeof item === 'object' && item !== null && league.clubIds.includes((item as StoredResult).homeClubId))));
  const promoted = transitionSeason(current.world.leagues[0].clubIds, current.world.leagues[1].clubIds,
    tables[0]!.map((row) => row.clubId), tables[1]!.map((row) => row.clubId), 2);
  const leagues = current.world.leagues.map((league, index) => ({ ...league,
    clubIds: index === 0 ? promoted.topTier : index === 1 ? promoted.secondTier : league.clubIds }));
  const season = current.career!.season + 1;
  const seasonFixtures = Object.fromEntries(leagues.map((league) => [league.id,
    generateLeagueFixtures(league.clubIds, `${current.world.seed}:${season}:${league.id}`)]));
  const fixtureStatus = Object.fromEntries(leagues.map((league) => [league.id,
    Object.fromEntries(seasonFixtures[league.id]!.flat().map((fixture) => [fixture.id, 'scheduled' as const]))]));
  const clubs = current.world.clubs.map((club) => ({ ...club,
    leagueId: leagues.find((league) => league.clubIds.includes(club.id))?.id ?? club.leagueId }));
  return { ok: true, fixtureId: weekFixtures[0]!.id, data: { ...current,
    world: { ...current.world, leagues: leagues as typeof current.world.leagues, clubs },
    fixtures: seasonFixtures, fixtureStatus,
    career: { season, currentWeek: 0, results: {}, archive: current.career!.archive } } };
}

