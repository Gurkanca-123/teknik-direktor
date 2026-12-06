import type { World } from '../../data/generators/world';
import type { Player } from '../../data/generators/player';
import { countries } from '../../data/cultures';
import { WORLD_CONFIG, TOTAL_CLUB_COUNT } from '../../shared/constants';
import type { SquadSelection } from '../../sim/world/squad';

export interface PersistedWorld { world: World; players: Player[]; fixtures: Record<string, unknown>; squadSelections?: Record<string, SquadSelection>; }
function normalize(value: unknown): unknown {
  if (value instanceof Uint8Array || value instanceof Int8Array) return Array.from(value);
  if (Array.isArray(value)) return value.map(normalize);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value as Record<string, unknown>).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => [k, normalize(v)]));
  }
  return value;
}
export function stableJson(value: unknown): string { return JSON.stringify(normalize(value)); }
export function checksum(value: string): string {
  let a = 0x811c9dc5;
  for (let i = 0; i < value.length; i += 1) a = Math.imul(a ^ value.charCodeAt(i), 0x01000193);
  return (a >>> 0).toString(16).padStart(8, '0');
}
export function worldHash(data: PersistedWorld): string { return checksum(stableJson(data)); }
export function encodeWorld(data: PersistedWorld): string { return stableJson(data); }
function isRecord(value: unknown): value is Record<string, unknown> { return !!value && typeof value === 'object' && !Array.isArray(value); }
function number(value: unknown, min = 0, max = Number.MAX_SAFE_INTEGER): value is number { return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max; }
function integer(value: unknown, min = 0, max = Number.MAX_SAFE_INTEGER): value is number { return number(value, min, max) && Number.isInteger(value); }
function validatePayload(raw: unknown): asserts raw is PersistedWorld {
  if (!isRecord(raw) || !isRecord(raw.world) || !isRecord(raw.world.country) || !Array.isArray(raw.world.leagues) || raw.world.leagues.length !== WORLD_CONFIG.leagueCount || !Array.isArray(raw.world.clubs) || !Array.isArray(raw.players) || !isRecord(raw.fixtures)) throw new Error('Dünya verisi geçersiz.');
  const world = raw.world as Record<string, unknown>;
  const country = world.country as Record<string, unknown>;
  const clubs = world.clubs as unknown[];
  const leagues = world.leagues as unknown[];
  if (country.name !== 'Veyruna' || typeof country.id !== 'string' || typeof country.cultureId !== 'string' || typeof country.footballCultureId !== 'string' || !number(country.population) || !number(country.wealthIndex, 0, 100) || typeof country.currencyId !== 'string' || !(typeof world.seed === 'string' || number(world.seed))) throw new Error('Ülke şeması geçersiz.');
  const clubIds = new Set<string>();
  if (clubs.length !== TOTAL_CLUB_COUNT) throw new Error('Kulüp sayısı geçersiz.');
  for (const club of clubs) {
    if (!isRecord(club) || typeof club.id !== 'string' || typeof club.name !== 'string' || typeof club.city !== 'string' || typeof club.shortName !== 'string' || club.countryId !== country.id || typeof club.leagueId !== 'string' || !number(club.reputation, 0, 100) || !number(club.balance) || !number(club.transferBudget) || !number(club.wageBudgetWeekly) || !number(club.fanBase) || !number(club.fanLoyalty, 0, 100) || !number(club.stadiumCapacity) || !number(club.crestSeed) || clubIds.has(club.id)) throw new Error('Kulüp şeması geçersiz.');
    clubIds.add(club.id);
  }
  const leagueIds = new Set<string>();
  const leagueMembership = new Map<string, string[]>();
  for (const league of leagues) {
    if (!isRecord(league) || typeof league.id !== 'string' || typeof league.name !== 'string' || league.countryId !== country.id || !number(league.tier, 1, WORLD_CONFIG.leagueCount) || league.teamCount !== WORLD_CONFIG.clubsPerLeague || league.pointsWin !== 3 || league.rounds !== 2 || !number(league.reputation) || !Array.isArray(league.clubIds) || league.clubIds.length !== WORLD_CONFIG.clubsPerLeague || new Set(league.clubIds).size !== WORLD_CONFIG.clubsPerLeague || leagueIds.has(league.id) || league.clubIds.some((id) => typeof id !== 'string' || !clubIds.has(id))) throw new Error('Lig şeması geçersiz.');
    leagueIds.add(league.id);
    leagueMembership.set(league.id, league.clubIds as string[]);
  }
  if (leagueIds.size !== WORLD_CONFIG.leagueCount || clubs.some((club) => !isRecord(club) || !leagueIds.has(String(club.leagueId)) || !leagueMembership.get(String(club.leagueId))?.includes(String(club.id)))) throw new Error('Lig üyeliği geçersiz.');
  const seenPlayers = new Set<string>();
  for (const player of raw.players) {
    if (!isRecord(player) || typeof player.id !== 'string' || seenPlayers.has(player.id) || typeof player.givenName !== 'string' || player.givenName.length < 1 || player.givenName.length > 40 || typeof player.familyName !== 'string' || player.familyName.length < 1 || player.familyName.length > 60 || typeof player.countryId !== 'string' || typeof player.cultureId !== 'string' || !countries.some((nation) => nation.code === player.nationality && nation.cultureId === player.cultureId) || player.secondNationality !== undefined && (!countries.some((nation) => nation.code === player.secondNationality) || player.secondNationality === player.nationality) || !integer(player.birthDay) || !['left', 'right', 'both'].includes(String(player.preferredFoot)) || !isRecord(player.positions) || Object.entries(player.positions).some(([key, value]) => !['GK','DC','DL','DR','DM','MC','ML','MR','AMC','ST'].includes(key) || !number(value, 0, 100)) || !Array.isArray(player.attributes) || player.attributes.length !== 49 || !player.attributes.every((v) => integer(v, 1, 20)) || !Array.isArray(player.hiddenTraits) || player.hiddenTraits.length !== 16 || !player.hiddenTraits.every((v) => integer(v, 1, 20)) || !Array.isArray(player.potentialRange) || player.potentialRange.length !== 2 || !player.potentialRange.every((v) => integer(v, 1, 100)) || !Array.isArray(player.formHistory) || player.formHistory.length !== 10 || !player.formHistory.every((v) => integer(v, -100, 100)) || !integer(player.ca, 1, 100) || !integer(player.pa, player.ca, 100) || !number(player.heightCm, 150, 210) || player.weightKg !== null && !number(player.weightKg, 50, 110) || !integer(player.reputation, 0, 100) || !integer(player.potentialKnowledge, 0, 100) || !integer(player.fitness, 0, 100) || !integer(player.condition, 0, 100) || !integer(player.sharpness, 0, 100) || !integer(player.morale, 0, 100) || !['none', 'rehab', 'injured'].includes(String(player.injuryStatus)) || !integer(player.injuryDaysRemaining, 0, 5000) || player.clubId !== null && (typeof player.clubId !== 'string' || !clubIds.has(player.clubId)) || player.contractId !== null && typeof player.contractId !== 'string' || player.contract !== null && (!isRecord(player.contract) || !number(player.contract.wageWeekly) || !integer(player.contract.expiresSeason))) throw new Error('Oyuncu şeması geçersiz.');
    seenPlayers.add(player.id);
  }
  for (const [leagueId, weeks] of Object.entries(raw.fixtures)) {
    const league = leagues.find((item) => isRecord(item) && item.id === leagueId);
    const members = leagueMembership.get(leagueId) ?? [];
    const expectedWeeks = (WORLD_CONFIG.clubsPerLeague - 1) * 2;
    if (!league || !Array.isArray(weeks) || weeks.length !== expectedWeeks || weeks.some((week) => !Array.isArray(week) || week.length !== WORLD_CONFIG.clubsPerLeague / 2 || week.some((match) => !isRecord(match) || typeof match.homeClubId !== 'string' || typeof match.awayClubId !== 'string' || !clubIds.has(match.homeClubId) || !clubIds.has(match.awayClubId) || !members.includes(match.homeClubId) || !members.includes(match.awayClubId) || match.homeClubId === match.awayClubId))) throw new Error('Fikstür şeması geçersiz.');
    const pairCounts = new Map<string, number>(); const orientations = new Set<string>(); const appearances = new Map(members.map((id) => [id, 0]));
    for (const week of weeks as unknown[][]) {
      const seen = new Set<string>();
      for (const match of week) {
        if (!isRecord(match) || seen.has(String(match.homeClubId)) || seen.has(String(match.awayClubId))) throw new Error('Fikstür haftası geçersiz.');
        const homeId = String(match.homeClubId); const awayId = String(match.awayClubId);
        seen.add(homeId); seen.add(awayId);
        appearances.set(homeId, (appearances.get(homeId) ?? 0) + 1); appearances.set(awayId, (appearances.get(awayId) ?? 0) + 1);
        const pair = [homeId, awayId].sort().join(':'); pairCounts.set(pair, (pairCounts.get(pair) ?? 0) + 1);
        const orientation = `${homeId}>${awayId}`;
        if (orientations.has(orientation)) throw new Error('Fikstür eşleşmesi yineleniyor.');
        orientations.add(orientation);
      }
    }
    const expectedPairs = WORLD_CONFIG.clubsPerLeague * (WORLD_CONFIG.clubsPerLeague - 1) / 2;
    if (pairCounts.size !== expectedPairs || [...pairCounts.values()].some((count) => count !== 2) || orientations.size !== expectedPairs * 2 || [...appearances.values()].some((count) => count !== expectedWeeks)) throw new Error('Fikstür eşleşme yapısı geçersiz.');
  }
  if (Object.keys(raw.fixtures).length !== WORLD_CONFIG.leagueCount) throw new Error('Fikstür eksik.');
}
export function decodeWorld(json: string): PersistedWorld {
  const raw: unknown = JSON.parse(json);
  validatePayload(raw);
  const value = raw;
  value.players = value.players.map((player) => ({ ...player,
    attributes: Uint8Array.from(player.attributes as unknown as number[]), hiddenTraits: Uint8Array.from(player.hiddenTraits as unknown as number[]),
    potentialRange: Uint8Array.from(player.potentialRange as unknown as number[]), formHistory: Int8Array.from(player.formHistory as unknown as number[]),
  }));
  return value;
}
