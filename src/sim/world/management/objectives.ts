import type { Club, League } from '../../../data/generators/club';
import type { Player } from '../../../data/generators/player';
import type { ClubObjective, ManagementState, ObjectiveKind } from './types';

function visiblePower(club: Club, players: readonly Player[]): number {
  const squad = players.filter((player) => player.clubId === club.id);
  if (!squad.length) return club.reputation;
  const attributeMean = squad.reduce((sum, player) => sum + player.attributes.reduce(
    (total, value) => total + value, 0) / player.attributes.length, 0) / squad.length;
  return club.reputation * 0.65 + attributeMean * 5 * 0.35;
}

export function objectiveForClub(club: Club, league: League, season: number,
  clubs: readonly Club[] = [club], players: readonly Player[] = []): ClubObjective {
  const byId = new Map(clubs.map((item) => [item.id, item]));
  const rank = league.clubIds.map((id) => byId.get(id))
    .filter((item): item is Club => Boolean(item))
    .sort((a, b) => visiblePower(b, players) - visiblePower(a, players)
      || a.id.localeCompare(b.id)).findIndex((item) => item.id === club.id) + 1;
  const band: ObjectiveKind = rank <= 2 ? 'title' : rank <= 6 ? 'top-half'
    : rank >= league.clubIds.length - 2 ? 'avoid-relegation' : 'mid-table';
  return { season, league: band, cup: 'reach-quarter-final', finance: 'stable' };
}

export function createManagementState(club: Club, league: League, season: number,
  clubs: readonly Club[], players: readonly Player[]): ManagementState {
  return { status: 'in-charge', trust: 70, lowTrustWeeks: 0,
    objective: objectiveForClub(club, league, season, clubs, players), jobOffers: [], commandIds: [] };
}
