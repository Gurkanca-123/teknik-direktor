export interface MatchResult { homeClubId: string; awayClubId: string; homeGoals: number; awayGoals: number; }
export interface Standing { clubId: string; played: number; wins: number; draws: number; losses: number; goalsFor: number; goalsAgainst: number; goalDifference: number; points: number; }

export function calculateStandings(clubIds: readonly string[], results: readonly MatchResult[]): Standing[] {
  const rows = new Map(clubIds.map((clubId) => [clubId, { clubId, played: 0, wins: 0, draws: 0, losses: 0, goalsFor: 0, goalsAgainst: 0, goalDifference: 0, points: 0 }]));
  for (const result of results) {
    const home = rows.get(result.homeClubId); const away = rows.get(result.awayClubId);
    if (!home || !away || result.homeGoals < 0 || result.awayGoals < 0) throw new RangeError('Result references unknown club or invalid score.');
    home.played += 1; away.played += 1;
    home.goalsFor += result.homeGoals; home.goalsAgainst += result.awayGoals;
    away.goalsFor += result.awayGoals; away.goalsAgainst += result.homeGoals;
    if (result.homeGoals > result.awayGoals) { home.wins += 1; home.points += 3; away.losses += 1; }
    else if (result.homeGoals < result.awayGoals) { away.wins += 1; away.points += 3; home.losses += 1; }
    else { home.draws += 1; away.draws += 1; home.points += 1; away.points += 1; }
  }
  for (const row of rows.values()) row.goalDifference = row.goalsFor - row.goalsAgainst;
  return [...rows.values()].sort((a, b) => b.points - a.points || b.goalDifference - a.goalDifference || b.goalsFor - a.goalsFor || a.clubId.localeCompare(b.clubId));
}
