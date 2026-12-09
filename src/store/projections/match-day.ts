import { calculateStandings } from '../../sim/world/season';
import type { PersistedWorld } from '../persistence';

interface StoredResult {
  homeClubId: string;
  awayClubId: string;
  homeGoals: number;
  awayGoals: number;
}

export function matchReport(data: PersistedWorld, fixtureId: string) {
  const entry = data.career?.archive.find((item) => typeof item === 'object' && item !== null
    && (item as { fixtureId?: string }).fixtureId === fixtureId) as {
      summary?: unknown;
      explanation?: unknown;
    } | undefined;
  return entry?.summary && entry.explanation
    ? { summary: entry.summary, explanation: entry.explanation }
    : null;
}

export function leagueTable(data: PersistedWorld, leagueId: string) {
  const league = data.world.leagues.find((item) => item.id === leagueId);
  if (!league) return [];
  const results = Object.values(data.career?.results ?? {}).filter((item): item is StoredResult =>
    typeof item === 'object' && item !== null
      && league.clubIds.includes((item as StoredResult).homeClubId));
  return calculateStandings(league.clubIds, results);
}

export function playedLeagueWeeks(data: PersistedWorld, leagueId: string): number {
  const rows = leagueTable(data, leagueId);
  return rows.length ? Math.min(...rows.map((row) => row.played)) : 0;
}
