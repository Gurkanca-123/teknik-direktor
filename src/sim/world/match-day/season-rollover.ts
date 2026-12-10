import { calculateStandings, transitionSeason } from '../season';
import { generateLeagueFixtures } from '../competitions/league';
import type { MatchDayWorld, StoredResult } from './types';
import { MATCH_DAY_ERRORS } from './errors';
import { initialCupByes, initialCupRound } from '../competitions/cup';
import { returnSeasonLoans } from '../transfer';
import { addAcademyPlayers } from '../training/academy';
import { tickTrainingThrough } from '../training/tick';

export type RolloverResult =
  | { ok: true; data: MatchDayWorld }
  | { ok: false; code: string; message: string };

export function rollOverSeason(data: MatchDayWorld): RolloverResult {
  const sourceCareer = data.career!;
  if (sourceCareer.rolloverAppliedForSeason === sourceCareer.season) return { ok: true, data };
  const fromWeek = sourceCareer.lastTrainingTick?.season === sourceCareer.season
    ? sourceCareer.lastTrainingTick.week + 1 : 1;
  data = tickTrainingThrough(data, sourceCareer.season, fromWeek, 46);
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
  const academy = addAcademyPlayers(returned.players, clubs, data.world.seed, season,
    career.userClubId);
  const news = [...(career.news ?? []), ...academy.news];
  const name = (id: string) => clubs.find((club) => club.id === id)?.name ?? 'Kulüp';
  const promotedNames = promoted.topTier.slice(0, 2).map(name).join(', ');
  const relegatedNames = promoted.secondTier.slice(-2).map(name).join(', ');
  return {
    ok: true,
    data: {
      ...data,
      world: { ...data.world, leagues: leagues as typeof data.world.leagues, clubs },
      players: academy.players,
      ...(returned.squadSelections ? { squadSelections: returned.squadSelections } : {}),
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
