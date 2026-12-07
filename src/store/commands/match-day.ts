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
import { formations } from '../../sim/world/squad/formations';
import { simulateFixture as simulateFixtureCore } from '../../sim/world/match-day/service';
import type { Fixture, StoredResult } from '../../sim/world/match-day/types';
import type { PersistedWorld } from '../persistence';

export const LEAGUE_WEEK_COUNT = (WORLD_CONFIG.clubsPerLeague - 1) * 2;

const errors: Record<string, string> = {
  MAC_OYNANMIS: 'Bu maç daha önce oynandı.',
  MAC_BULUNAMADI: 'Bu haftaya ait maç bulunamadı.',
  ILK_ON_BIR_TAM_OLMALI: 'İlk 11 için 11 oyuncu seçin.',
  OYUNCU_UYGUN_DEGIL: 'Sakat veya cezalı oyuncu ilk 11’de olamaz.',
  POZISYON_UYGUN_DEGIL: 'Bir oyuncu seçildiği mevkiye uygun değil.',
  DIZILIS_UYUSMAZ: 'İlk 11 dizilişi ile taktik dizilişi eşleşmiyor.',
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

function getTeam(data: PersistedWorld, clubId: string, requireSelection: boolean) {
  const clubPlayers = data.players.filter((player) => player.clubId === clubId);
  const selection = data.squadSelections?.[clubId]
    ?? (requireSelection ? undefined : chooseBestLineup(clubPlayers, '4-4-2'));
  if (!selection) throw new Error('ILK_ON_BIR_TAM_OLMALI');
  const tactic = data.tacticalPackages?.[clubId] ?? createDefaultTacticPackage(clubId, selection.formation);
  if (selection.formation !== tactic.formation) throw new Error('DIZILIS_UYUSMAZ');
  const validation = isReadyForMatch(selection, clubPlayers, WORLD_CONFIG);
  if (!validation.valid) throw new Error(validation.errors[0] ?? 'KADRO_GECERSIZ');
  const slots = formations[tactic.formation].slots;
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

function applyOutput(data: PersistedWorld, fixture: Fixture, output: ReturnType<typeof simulateFixture>,
  tacticalFit: [number, number]): PersistedWorld {
  const career = data.career ?? { season: 1, currentWeek: 0, results: {}, archive: [] };
  const result: StoredResult = { fixtureId: fixture.id, homeClubId: fixture.homeClubId,
    awayClubId: fixture.awayClubId, ...output.score };
  const results = { ...career.results, [fixture.id]: result };
  const fatigue = new Map(output.fatigue.map((item) => [item.playerId, item.conditionEnd]));
  const grades = new Map(output.playerStats.map((item) => [item.playerId,
    Math.max(-100, Math.min(100, Math.round((item.rating - 6) * 20)))]));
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
    explanation: explainMatch(output, tacticalFit, new Map(data.players.map((player) => [
      player.id, `${player.givenName} ${player.familyName}`,
    ]))),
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

function simulateFixture(
  fixture: Fixture,
  season: number,
  homeTeam: ReturnType<typeof getTeam>['team'],
  awayTeam: ReturnType<typeof getTeam>['team'],
) {
  return simulateFixtureCore(fixture, season, SIM_VERSION, homeTeam, awayTeam);
}

export type MatchCommand =
  | { ok: true; data: PersistedWorld; fixtureId: string }
  | { ok: false; code: string; message: string };

function playFixture(data: PersistedWorld, fixture: Fixture, requiredClubId?: string): MatchCommand {
  const leagueId = findLeagueId(data, fixture.homeClubId);
  if (data.fixtureStatus?.[leagueId]?.[fixture.id] === 'played'
    || data.fixtureStatus?.[leagueId]?.[statusKey(fixture)] === 'played') {
    return { ok: false, code: 'MAC_OYNANMIS', message: errors.MAC_OYNANMIS! };
  }
  try {
    const home = getTeam(data, fixture.homeClubId, fixture.homeClubId === requiredClubId);
    const away = getTeam(data, fixture.awayClubId, fixture.awayClubId === requiredClubId);
    const output = simulateFixture(fixture, data.career?.season ?? 1, home.team, away.team);
    const fit: [number, number] = [
      calculateTacticalFit(home.lineup, home.tactic),
      calculateTacticalFit(away.lineup, away.tactic),
    ];
    return { ok: true, data: applyOutput(data, fixture, output, fit), fixtureId: fixture.id };
  } catch (error) {
    const code = error instanceof Error ? error.message : 'KADRO_GECERSIZ';
    return { ok: false, code, message: errors[code] ?? errors.KADRO_GECERSIZ! };
  }
}

function playWeek(data: PersistedWorld, requestedFixtureId?: string): MatchCommand {
  if (requestedFixtureId && data.career?.results[requestedFixtureId]) {
    return { ok: false, code: 'MAC_OYNANMIS', message: errors.MAC_OYNANMIS! };
  }
  const week = (data.career?.currentWeek ?? 0) + 1;
  if (week > LEAGUE_WEEK_COUNT) return { ok: false, code: 'MAC_OYNANMIS', message: errors.MAC_OYNANMIS! };
  const weekFixtures = allFixtures(data, week).sort((a, b) => a.id.localeCompare(b.id));
  const userClubId = data.career?.userClubId;
  const userFixture = weekFixtures.find((fixture) => fixture.homeClubId === userClubId
    || fixture.awayClubId === userClubId);
  if (!weekFixtures.length || (requestedFixtureId && userFixture?.id !== requestedFixtureId)) {
    return { ok: false, code: 'MAC_BULUNAMADI', message: errors.MAC_BULUNAMADI! };
  }
  if (!userClubId || !userFixture) return { ok: false, code: 'MAC_BULUNAMADI', message: errors.MAC_BULUNAMADI! };
  // Validate the user's squad before simulating or applying any result.
  try {
    getTeam(data, userClubId, true);
  } catch (error) {
    const code = error instanceof Error ? error.message : 'KADRO_GECERSIZ';
    return { ok: false, code, message: errors[code] ?? errors.KADRO_GECERSIZ! };
  }
  const pending = weekFixtures.filter((fixture) => fixture.id !== userFixture.id);
  const ordered = [userFixture, ...pending];
  let current = data;
  for (const fixture of ordered) {
    if (data.career?.results[fixture.id]) {
      return { ok: false, code: 'MAC_OYNANMIS', message: errors.MAC_OYNANMIS! };
    }
    const result = playFixture(current, fixture, userClubId);
    if (!result.ok) return result;
    current = result.data;
  }
  current = { ...current, career: { ...current.career!, currentWeek: week } };
  const finished = week === LEAGUE_WEEK_COUNT;
  if (!finished) return { ok: true, data: current, fixtureId: weekFixtures[0]!.id };
  const tables = current.world.leagues.map((league) => calculateStandings(league.clubIds,
    Object.values(current.career!.results).filter((item): item is StoredResult =>
      typeof item === 'object' && item !== null && league.clubIds.includes((item as StoredResult).homeClubId))));
  const topLeague = current.world.leagues.find((league) => league.tier === 1);
  const secondLeague = current.world.leagues.find((league) => league.tier === 2);
  if (!topLeague || !secondLeague) {
    return { ok: false, code: 'LIG_YAPISI_GECERSIZ', message: 'Sezon geçişi için ligler eksik.' };
  }
  const topTable = tables[current.world.leagues.indexOf(topLeague)];
  const secondTable = tables[current.world.leagues.indexOf(secondLeague)];
  if (!topTable || !secondTable || topTable.length !== topLeague.clubIds.length
    || secondTable.length !== secondLeague.clubIds.length) {
    return { ok: false, code: 'TABLO_EKSIK', message: 'Sezon geçişi için lig tablosu eksik.' };
  }
  let promoted;
  try {
    promoted = transitionSeason(topLeague.clubIds, secondLeague.clubIds,
      topTable.map((row) => row.clubId), secondTable.map((row) => row.clubId), 2);
  } catch {
    return { ok: false, code: 'TABLO_EKSIK', message: 'Sezon geçişi için lig tablosu geçersiz.' };
  }
  const leagues = current.world.leagues.map((league) => ({ ...league,
    clubIds: league.id === topLeague.id ? promoted.topTier
      : league.id === secondLeague.id ? promoted.secondTier : league.clubIds }));
  const season = current.career!.season + 1;
  const seasonFixtures = Object.fromEntries(leagues.map((league) => [league.id,
    generateLeagueFixtures(league.clubIds, `${current.world.seed}:${season}:${league.id}`)]));
  const fixtureStatus = Object.fromEntries(leagues.map((league) => [league.id,
    Object.fromEntries(seasonFixtures[league.id]!.flat().map((fixture) => [fixture.id, 'scheduled' as const]))]));
  const clubs = current.world.clubs.map((club) => ({ ...club,
    leagueId: leagues.find((league) => league.clubIds.includes(club.id))?.id ?? club.leagueId }));
  const clubName = (id: string) => clubs.find((club) => club.id === id)?.name ?? 'Kulüp';
  const promotedNames = promoted.topTier.slice(0, 2).map(clubName).join(', ');
  const relegatedNames = promoted.secondTier.slice(-2).map(clubName).join(', ');
  const seasonMessage = `Sezon tamamlandı. Üst lige yükselenler: ${promotedNames}. `
    + `Alt lige düşenler: ${relegatedNames}.`;
  return { ok: true, fixtureId: weekFixtures[0]!.id, data: { ...current,
    world: { ...current.world, leagues: leagues as typeof current.world.leagues, clubs },
    fixtures: seasonFixtures, fixtureStatus,
    career: { season, currentWeek: 0, results: {}, archive: current.career!.archive,
      ...(current.career!.userClubId ? { userClubId: current.career!.userClubId } : {}),
      seasonMessage } } };
}

export function playUserMatch(data: PersistedWorld, fixtureId: string): MatchCommand {
  return playWeek(data, fixtureId);
}

export function advanceWeek(data: PersistedWorld): MatchCommand {
  return playWeek(data);
}

