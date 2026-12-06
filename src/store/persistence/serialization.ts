import type { World } from '../../data/generators/world';
import type { Player } from '../../data/generators/player';

export interface PersistedWorld { world: World; players: Player[]; fixtures: Record<string, unknown>; }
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
function validatePayload(raw: unknown): asserts raw is PersistedWorld {
  if (!isRecord(raw) || !isRecord(raw.world) || !isRecord(raw.world.country) || !Array.isArray(raw.world.leagues) || raw.world.leagues.length !== 2 || !Array.isArray(raw.world.clubs) || !Array.isArray(raw.players) || !isRecord(raw.fixtures)) throw new Error('Dünya verisi geçersiz.');
  const world = raw.world as Record<string, unknown>;
  const country = world.country as Record<string, unknown>;
  const clubs = world.clubs as unknown[];
  const leagues = world.leagues as unknown[];
  if (country.name !== 'Veyruna' || typeof country.id !== 'string' || typeof country.cultureId !== 'string' || typeof country.footballCultureId !== 'string' || !number(country.population) || !number(country.wealthIndex, 0, 100) || typeof country.currencyId !== 'string' || !(typeof world.seed === 'string' || number(world.seed))) throw new Error('Ülke şeması geçersiz.');
  const clubIds = new Set<string>();
  if (clubs.length !== 24) throw new Error('Kulüp sayısı geçersiz.');
  for (const club of clubs) {
    if (!isRecord(club) || typeof club.id !== 'string' || typeof club.name !== 'string' || typeof club.city !== 'string' || typeof club.shortName !== 'string' || club.countryId !== country.id || typeof club.leagueId !== 'string' || !number(club.reputation, 0, 100) || !number(club.balance) || !number(club.transferBudget) || !number(club.wageBudgetWeekly) || !number(club.fanBase) || !number(club.fanLoyalty, 0, 100) || !number(club.stadiumCapacity) || !number(club.crestSeed) || clubIds.has(club.id)) throw new Error('Kulüp şeması geçersiz.');
    clubIds.add(club.id);
  }
  const leagueIds = new Set<string>();
  const leagueMembership = new Map<string, string[]>();
  for (const league of leagues) {
    if (!isRecord(league) || typeof league.id !== 'string' || typeof league.name !== 'string' || league.countryId !== country.id || !number(league.tier, 1, 2) || league.teamCount !== 12 || league.pointsWin !== 3 || league.rounds !== 2 || !number(league.reputation) || !Array.isArray(league.clubIds) || league.clubIds.length !== 12 || new Set(league.clubIds).size !== 12 || leagueIds.has(league.id) || league.clubIds.some((id) => typeof id !== 'string' || !clubIds.has(id))) throw new Error('Lig şeması geçersiz.');
    leagueIds.add(league.id);
    leagueMembership.set(league.id, league.clubIds as string[]);
  }
  if (leagueIds.size !== 2 || clubs.some((club) => !isRecord(club) || !leagueIds.has(String(club.leagueId)) || !leagueMembership.get(String(club.leagueId))?.includes(String(club.id)))) throw new Error('Lig üyeliği geçersiz.');
  const seenPlayers = new Set<string>();
  for (const player of raw.players) {
    if (!isRecord(player) || typeof player.id !== 'string' || seenPlayers.has(player.id) || typeof player.givenName !== 'string' || typeof player.familyName !== 'string' || typeof player.countryId !== 'string' || typeof player.cultureId !== 'string' || !number(player.birthDay) || !isRecord(player.positions) || Object.entries(player.positions).some(([key, value]) => !['GK','DC','DL','DR','DM','MC','ML','MR','AMC','ST'].includes(key) || !number(value, 1, 100)) || !Array.isArray(player.attributes) || player.attributes.length !== 49 || !player.attributes.every((v) => number(v, 1, 20) && Number.isInteger(v)) || !Array.isArray(player.hiddenTraits) || player.hiddenTraits.length !== 16 || !player.hiddenTraits.every((v) => number(v, 1, 20) && Number.isInteger(v)) || !Array.isArray(player.potentialRange) || player.potentialRange.length !== 2 || !player.potentialRange.every((v) => number(v, 1, 200)) || !Array.isArray(player.formHistory) || player.formHistory.length !== 10 || !number(player.ca, 0, 200) || !number(player.pa, 0, 200) || !number(player.heightCm, 100, 250) || player.weightKg !== null && !number(player.weightKg, 30, 200) || player.clubId !== null && (typeof player.clubId !== 'string' || !clubIds.has(player.clubId))) throw new Error('Oyuncu şeması geçersiz.');
    seenPlayers.add(player.id);
  }
  for (const [leagueId, weeks] of Object.entries(raw.fixtures)) {
    const league = leagues.find((item) => isRecord(item) && item.id === leagueId);
    const members = leagueMembership.get(leagueId) ?? [];
    if (!league || !Array.isArray(weeks) || weeks.length !== 22 || weeks.some((week) => !Array.isArray(week) || week.length !== 6 || week.some((match) => !isRecord(match) || typeof match.homeClubId !== 'string' || typeof match.awayClubId !== 'string' || !clubIds.has(match.homeClubId) || !clubIds.has(match.awayClubId) || !members.includes(match.homeClubId) || !members.includes(match.awayClubId) || match.homeClubId === match.awayClubId))) throw new Error('Fikstür şeması geçersiz.');
    for (const week of weeks as unknown[][]) { const seen = new Set<string>(); for (const match of week) { if (!isRecord(match) || seen.has(String(match.homeClubId)) || seen.has(String(match.awayClubId))) throw new Error('Fikstür haftası geçersiz.'); seen.add(String(match.homeClubId)); seen.add(String(match.awayClubId)); } }
  }
  if (Object.keys(raw.fixtures).length !== 2) throw new Error('Fikstür eksik.');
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
