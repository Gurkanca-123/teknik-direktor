export const SIM_VERSION = 'v0.1';
export const SCHEMA_VERSION = 10;
export const MATCH_ARCHIVE_LIMIT = 400;
export interface WorldConfig {
  leagueCount: number;
  clubsPerLeague: number;
  squadMin: number;
  squadMax: number;
  freeAgentCount: number;
  foreignMatchLimit: number;
  matchWeekCount: number;
  cupEntrantCount: number;
  developmentWeekCount: number;
}
export const WORLD_CONFIG: Readonly<WorldConfig> = Object.freeze({
  leagueCount: 2,
  clubsPerLeague: 12,
  squadMin: 20,
  squadMax: 24,
  freeAgentCount: 60,
  foreignMatchLimit: 6,
  matchWeekCount: 46,
  cupEntrantCount: 24,
  developmentWeekCount: 38,
});
export const TOTAL_CLUB_COUNT = WORLD_CONFIG.leagueCount * WORLD_CONFIG.clubsPerLeague;
