import type { MatchDayWorld, StoredResult } from '../match-day/types';
import { calculateStandings } from '../season/standings';
import { postLedger } from './ledger';
import { emptyFinances } from './ledger';
import { createManagementState } from '../management/objectives';

export const BROADCAST_TIER_ONE_SEASON = 3_000_000;
export const BROADCAST_TIER_TWO_SEASON = 1_700_000;
export const SPONSOR_BASE_RATE = 75;
export const LOW_TRUST_THRESHOLD = 25;
export const DISMISSAL_WEEKS = 3;
export const TRUST_WEEKLY_MAX = 5;

function payroll(data: MatchDayWorld, clubId: string): number {
  return data.players.filter((player) => player.clubId === clubId && player.contract)
    .reduce((sum, player) => sum + (player.contract?.wageWeekly ?? 0), 0);
}

function weekEntry(data: MatchDayWorld, clubId: string, season: number, week: number,
  category: 'broadcast' | 'sponsor' | 'wages', amount: number, description: string) {
  return postLedger(data, { id: `weekly:${season}:${week}:${clubId}:${category}`, clubId,
    season, week, category, amount, description });
}

function weeklyCashFlow(data: MatchDayWorld, season: number, week: number): MatchDayWorld {
  const clubs = [...data.world.clubs].sort((a, b) => a.id.localeCompare(b.id));
  let next = data;
  for (const club of clubs) {
    const league = data.world.leagues.find((item) => item.id === club.leagueId);
    const broadcast = Math.round((league?.tier === 1 ? BROADCAST_TIER_ONE_SEASON
      : BROADCAST_TIER_TWO_SEASON) / 46 * (0.8 + club.reputation / 250));
    const sponsor = Math.round(club.reputation ** 2 * SPONSOR_BASE_RATE / 46);
    const wages = payroll(data, club.id);
    next = weekEntry(next, club.id, season, week, 'broadcast', broadcast, 'Yayın payı');
    next = weekEntry(next, club.id, season, week, 'sponsor', sponsor, 'Ana sponsor');
    next = weekEntry(next, club.id, season, week, 'wages', -wages, 'Haftalık maaşlar');
  }
  return next;
}

function userResult(career: NonNullable<MatchDayWorld['career']>, userClubId: string,
  season: number, week: number): StoredResult | undefined {
  const archive = career.archive as Array<Record<string, unknown>>;
  const entry = archive.find((item) => item.season === season && item.week === week
    && (item.homeClubId === userClubId || item.awayClubId === userClubId));
  return entry ? career.results[String(entry.fixtureId)] as StoredResult | undefined : undefined;
}

function trustDelta(result: StoredResult | undefined, userClubId: string, objectiveMet: boolean,
  financeHealthy: boolean): number {
  let change = result ? (result.homeGoals === result.awayGoals ? 0
    : (result.homeGoals > result.awayGoals) === (result.homeClubId === userClubId) ? 2 : -2) : 0;
  change += objectiveMet ? 1 : -1;
  if (!financeHealthy) change -= 2;
  return Math.max(-TRUST_WEEKLY_MAX, Math.min(TRUST_WEEKLY_MAX, change));
}

function updateManagement(data: MatchDayWorld, season: number, week: number): MatchDayWorld {
  const career = data.career;
  const userClubId = career?.userClubId;
  if (!career || !userClubId) return data;
  const club = data.world.clubs.find((item) => item.id === userClubId);
  if (!club) return data;
  const league = data.world.leagues.find((item) => item.id === club.leagueId);
  const state = career.management ?? (league ? createManagementState(club, league, season,
    data.world.clubs, data.players) : undefined);
  if (!state || state.status !== 'in-charge') return data;
  const matches = Object.entries(career.results).filter(([id, item]) => id.includes(`:${season}:`)
    && league?.clubIds.includes((item as StoredResult).homeClubId))
    .map(([, item]) => item as StoredResult);
  const table = league ? calculateStandings(league.clubIds, matches) : [];
  const row = table.find((item) => item.clubId === userClubId);
  const rank = table.findIndex((item) => item.clubId === userClubId) + 1;
  const targetMet = state.objective.league === 'title' ? rank === 1
    : state.objective.league === 'top-half' ? rank > 0 && rank <= Math.ceil(league!.clubIds.length / 2)
      : state.objective.league === 'avoid-relegation' ? (row?.played ?? 0) === 0
        || rank <= league!.clubIds.length - 2
        : true;
  const healthy = club.balance >= 0 && payroll(data, userClubId) <= club.wageBudgetWeekly;
  const result = userResult(career, userClubId, season, week);
  const trust = Math.max(0, Math.min(100, state.trust + trustDelta(result, userClubId,
    targetMet, healthy)));
  const lowTrustWeeks = trust < LOW_TRUST_THRESHOLD ? state.lowTrustWeeks + 1 : 0;
  const dismiss = lowTrustWeeks >= DISMISSAL_WEEKS;
  const offers = dismiss ? data.world.clubs.filter((item) => item.id !== userClubId
    && item.reputation <= club.reputation + 12 && item.reputation >= club.reputation - 25)
    .sort((a, b) => Math.abs(a.reputation - club.reputation) - Math.abs(b.reputation - club.reputation)
      || a.id.localeCompare(b.id)).slice(0, 3).map((item) => ({ id: `job_${season}_${week}_${item.id}`,
      clubId: item.id, reputation: item.reputation, createdSeason: season })) : state.jobOffers;
  return { ...data, career: { ...career, management: { ...state, trust, lowTrustWeeks,
    status: dismiss ? 'dismissed' : state.status, jobOffers: offers } } };
}

export function tickEconomyAndManagement(data: MatchDayWorld, season: number,
  week: number): MatchDayWorld {
  const finance = data.career?.finances ?? emptyFinances();
  const last = finance.lastTick;
  if (last && (last.season > season || last.season === season && last.week >= week)) return data;
  let next = weeklyCashFlow({ ...data, career: { ...data.career!, finances: finance } }, season, week);
  next = { ...next, career: { ...next.career!, finances: {
    ...(next.career?.finances ?? finance), lastTick: { season, week } } } };
  return updateManagement(next, season, week);
}
