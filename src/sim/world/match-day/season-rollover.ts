import { calculateStandings, transitionSeason } from '../season';
import { generateLeagueFixtures } from '../competitions/league';
import type { MatchDayWorld, StoredResult } from './types';
import { MATCH_DAY_ERRORS } from './errors';
import { initialCupByes, initialCupRound } from '../competitions/cup';
import { returnSeasonLoans } from '../transfer';
import { addAcademyPlayers } from '../training/academy';
import { tickWeeklySystemsThrough } from '../weekly-tick';
import { closeSeasonAccounts } from '../economy/season-close';
import { objectiveForClub } from '../management/objectives';
import { chooseValidLineup } from '../squad/selection';
import { allocateTransferBudgets } from '../economy/budget';

export type RolloverResult =
  | { ok: true; data: MatchDayWorld }
  | { ok: false; code: string; message: string };

function expired(player: MatchDayWorld['players'][number], season: number): boolean {
  return Boolean(player.contract && (player.contract.until.season < season
    || player.contract.until.season === season && player.contract.until.week <= 46));
}

function settleExpiredContracts(players: MatchDayWorld['players'],
  clubs: MatchDayWorld['world']['clubs'], season: number): MatchDayWorld['players'] {
  const keep = new Map<string, number>();
  for (const club of clubs) {
    const roster = players.filter((player) => player.clubId === club.id);
    const safe = roster.filter((player) => !expired(player, season));
    let wageLoad = safe.reduce((sum, player) => sum + (player.contract?.wageWeekly ?? 0), 0);
    let renewed = 0;
    const candidates = roster.filter((player) => expired(player, season))
      .sort((a, b) => b.marketValue - a.marketValue || a.id.localeCompare(b.id));
    for (const player of candidates) {
      if (safe.length + renewed >= 20) break;
      const remainingSlots = 20 - safe.length - renewed;
      const remainingBudget = club.wageBudgetWeekly - wageLoad;
      const wage = Math.min(player.contract?.wageWeekly ?? 100,
        Math.floor(remainingBudget / remainingSlots));
      if (wage < 100) continue;
      keep.set(player.id, wage);
      renewed += 1;
      wageLoad += wage;
    }
  }
  return players.map((player) => {
    if (!expired(player, season)) return player;
    if (keep.has(player.id)) return { ...player, contract: { ...player.contract!,
      wageWeekly: keep.get(player.id)!,
      until: { season: season + 1, week: 46 } } };
    return { ...player, clubId: null, contractId: null, contract: null, loan: null };
  });
}

function renewAffectedSelections(
  selections: NonNullable<MatchDayWorld['squadSelections']>,
  players: MatchDayWorld['players'], clubs: MatchDayWorld['world']['clubs'],
): NonNullable<MatchDayWorld['squadSelections']> {
  return Object.fromEntries(Object.entries(selections).map(([clubId, selection]) => {
    const rosterIds = new Set(players.filter((player) => player.clubId === clubId).map((player) => player.id));
    const selectedIds = [...Object.values(selection.lineup), ...selection.substitutes]
      .filter((id): id is string => typeof id === 'string' && id.length > 0);
    const invalid = selectedIds.some((id) => !rosterIds.has(id));
    if (!invalid) return [clubId, selection];
    const club = clubs.find((item) => item.id === clubId);
    return [clubId, club ? chooseValidLineup(players.filter((player) => player.clubId === clubId),
      selection.formation) : selection];
  }));
}

export function rollOverSeason(data: MatchDayWorld): RolloverResult {
  const sourceCareer = data.career!;
  if (sourceCareer.rolloverAppliedForSeason === sourceCareer.season) return { ok: true, data };
  const fromWeek = sourceCareer.finances?.lastTick?.season === sourceCareer.season
    ? sourceCareer.finances.lastTick.week + 1 : 1;
  data = tickWeeklySystemsThrough(data, sourceCareer.season, fromWeek, 46);
  const career = data.career!;
  const topLeague = data.world.leagues.find((league) => league.tier === 1);
  const secondLeague = data.world.leagues.find((league) => league.tier === 2);
  if (!topLeague || !secondLeague) {
    return { ok: false, code: 'LIG_YAPISI_GECERSIZ', message: MATCH_DAY_ERRORS.LIG_YAPISI_GECERSIZ! };
  }
  const getResults = (clubIds: string[]): StoredResult[] => Object.entries(career.results).flatMap(
    ([id, item]) => typeof item === 'object' && item !== null && id.includes(`:${career.season}:`)
      && clubIds.includes((item as StoredResult).homeClubId) ? [item as StoredResult] : [],
  );
  const topTable = calculateStandings(topLeague.clubIds, getResults(topLeague.clubIds));
  const secondTable = calculateStandings(secondLeague.clubIds, getResults(secondLeague.clubIds));
  if (topTable.length !== topLeague.clubIds.length || secondTable.length !== secondLeague.clubIds.length) {
    return { ok: false, code: 'TABLO_EKSIK', message: MATCH_DAY_ERRORS.TABLO_EKSIK! };
  }
  data = closeSeasonAccounts(data);
  const closedCareer = data.career!;
  let promoted;
  try {
    promoted = transitionSeason(topLeague.clubIds, secondLeague.clubIds,
      topTable.map((row) => row.clubId), secondTable.map((row) => row.clubId), 2);
  } catch {
    return { ok: false, code: 'TABLO_EKSIK', message: 'Sezon geçişi için lig tablosu geçersiz.' };
  }
  const leagues = data.world.leagues.map((league) => ({
    ...league,
    clubIds: league.id === topLeague.id ? promoted.topTier
      : league.id === secondLeague.id ? promoted.secondTier : league.clubIds,
  }));
  const season = career.season + 1;
  const fixtures = Object.fromEntries(leagues.map((league) => [league.id,
    generateLeagueFixtures(league.clubIds, `${data.world.seed}:${season}:${league.id}`, league.id, season)]));
  const fixtureStatus = Object.fromEntries(Object.values(fixtures).flatMap((rounds) =>
    rounds.flat().map((fixture) => [fixture.id, 'scheduled' as const])));
  const clubs = data.world.clubs.map((club) => ({
    ...club,
    leagueId: leagues.find((league) => league.clubIds.includes(club.id))?.id ?? club.leagueId,
  }));
  const returned = returnSeasonLoans({ ...data, world: { ...data.world,
    leagues: leagues as typeof data.world.leagues, clubs },
    career: { ...career, calendarWeek: 0 } }, career.season);
  const expiredPlayers = settleExpiredContracts(returned.players, clubs, career.season);
  const academy = addAcademyPlayers(expiredPlayers, clubs, data.world.seed, season,
    career.userClubId);
  const budgetedClubs = allocateTransferBudgets(clubs, academy.players);
  const news = [...(career.news ?? []), ...academy.news];
  const name = (id: string) => clubs.find((club) => club.id === id)?.name ?? 'Kulüp';
  const promotedNames = promoted.topTier.slice(0, 2).map(name).join(', ');
  const relegatedNames = promoted.secondTier.slice(-2).map(name).join(', ');
  const managerClub = budgetedClubs.find((club) => club.id === career.userClubId);
  const managerLeague = managerClub && leagues.find((league) => league.id === managerClub.leagueId);
  const oldManagerLeague = career.userClubId
    ? data.world.leagues.find((league) => league.clubIds.includes(career.userClubId!)) : undefined;
  const managerRow = career.userClubId && oldManagerLeague
    ? (oldManagerLeague.tier === 1 ? topTable : secondTable)
      .find((row) => row.clubId === career.userClubId) : undefined;
  const management = closedCareer.management;
  const missedTarget = management?.objective.league === 'title' && managerRow?.clubId
      !== (oldManagerLeague?.tier === 1 ? topTable[0]?.clubId : secondTable[0]?.clubId)
    || management?.objective.league === 'avoid-relegation' && managerRow !== undefined
      && managerRow.points < 15;
  const trust = Math.max(0, (management?.trust ?? 70) - (missedTarget ? 20 : 0));
  const fired = Boolean(management && management.status === 'in-charge'
    && (missedTarget && trust < 40 || trust < 25));
  const jobOffers = fired && managerClub ? budgetedClubs.filter((club) => club.id !== managerClub.id)
    .sort((a, b) => Math.abs(a.reputation - managerClub.reputation)
      - Math.abs(b.reputation - managerClub.reputation) || a.id.localeCompare(b.id)).slice(0, 3)
    .map((club) => ({ id: `job_${season}_${club.id}`, clubId: club.id,
      reputation: club.reputation, createdSeason: season })) : management?.jobOffers ?? [];
  const nextManagement = management ? { ...management, trust,
    status: fired ? 'dismissed' as const : management.status,
    lowTrustWeeks: fired ? Math.max(3, management.lowTrustWeeks) : 0, jobOffers,
    ...(managerClub && managerLeague && !fired
      ? { objective: objectiveForClub(managerClub, managerLeague, season, budgetedClubs, academy.players) } : {}) }
    : undefined;
  const priorFinances = closedCareer.finances ?? { lastTick: null, ledger: [], seasons: [] };
  const nextFinances = { ...priorFinances, lastTick: { season, week: 0 },
    seasons: [...priorFinances.seasons, ...clubs.map((club) => ({ clubId: club.id, season,
      openingBalance: club.balance, income: 0, expenses: 0, totals: {} }))] };
  return {
    ok: true,
    data: {
      ...data,
      world: { ...data.world, leagues: leagues as typeof data.world.leagues, clubs: budgetedClubs },
      players: academy.players,
      ...(returned.squadSelections ? { squadSelections: renewAffectedSelections(returned.squadSelections,
        academy.players, clubs) } : {}),
      fixtures,
      fixtureStatus,
      career: {
        season,
        rolloverAppliedForSeason: season,
        currentWeek: 0,
        results: {},
        archive: career.archive,
        transferOffers: career.transferOffers ?? [],
        transferHistory: returned.career?.transferHistory ?? career.transferHistory ?? [],
        negotiations: career.negotiations ?? [],
        transferListings: career.transferListings ?? [],
        transferCommandIds: career.transferCommandIds ?? [],
        lastTransferTickWeek: -1,
        training: career.training ?? { focus: 'balanced', intensity: 'normal', individual: {} },
        lastTrainingTick: null,
        news,
        finances: nextFinances,
        contractOffers: (closedCareer.contractOffers ?? []).filter((offer) =>
          offer.status === 'accepted' || offer.status === 'rejected'),
        managementCommandIds: closedCareer.managementCommandIds ?? [],
        ...(nextManagement ? { management: nextManagement } : {}),
        cupFixtures: initialCupRound(leagues.flatMap((league) => league.clubIds), data.world.seed, season),
        cupByes: initialCupByes(leagues.flatMap((league) => league.clubIds), data.world.seed, season),
        cupResults: [],
        ...(career.cupChampion ? { cupChampion: career.cupChampion } : {}),
        cupChampions: career.cupChampions ?? (career.cupChampion ? [career.cupChampion] : []),
        ...(career.userClubId ? { userClubId: career.userClubId } : {}),
        seasonMessage: `Sezon tamamlandı. Üst lige yükselenler: ${promotedNames}. `
          + `Alt lige düşenler: ${relegatedNames}.`,
      },
    },
  };
}
