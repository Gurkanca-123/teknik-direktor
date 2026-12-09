import type { World } from '../../data/generators/world';
import type { Player } from '../../data/generators/player';
import { MATCH_ARCHIVE_LIMIT, WORLD_CONFIG, type WorldConfig } from '../../shared/constants';
import type { SquadSelection } from '../../sim/world/squad';
import { formations } from '../../sim/world/squad/formations';
import { isLocalPlayer } from '../../shared/nationality';
import type { TacticPackage } from '../../sim/world/squad/tactics';
import { createDefaultTacticPackage, validateTacticPackage } from '../../sim/world/squad/tactics';
import type { CupFixture, CupTieResult } from '../../sim/world/competitions/cup';
import { initialCupByes, initialCupRound } from '../../sim/world/competitions/cup';
import { validatePlayer } from './player-validation';
export interface PersistedWorld {
  world: World;
  players: Player[];
  fixtures: Record<string, unknown>;
  squadSelections?: Record<string, SquadSelection>;
  tacticalPackages?: Record<string, TacticPackage>;
  career?: { season: number; currentWeek: number; calendarWeek?: number; dayOfWeek?: number;
    results: Record<string, unknown>; archive: unknown[];
    userClubId?: string; seasonMessage?: string; cupFixtures?: CupFixture[]; cupByes?: string[];
    cupResults?: CupTieResult[]; cupChampion?: { season: number; clubId: string };
    cupChampions?: Array<{ season: number; clubId: string }>;
    rolloverAppliedForSeason?: number };
  fixtureStatus?: Record<string, 'scheduled' | 'played'>;
}
function normalize(value: unknown): unknown {
  if (value instanceof Uint8Array || value instanceof Int8Array) return Array.from(value);
  if (Array.isArray(value)) return value.map(normalize);
  if (value && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
      .sort(([a], [b]) => a.localeCompare(b));
    return Object.fromEntries(entries.map(([key, item]) => [key, normalize(item)]));
  }
  return value;
}
export function stableJson(value: unknown): string { return JSON.stringify(normalize(value)); }
export function checksum(value: string): string {
  let a = 0x811c9dc5;
  for (let i = 0; i < value.length; i += 1) a = Math.imul(a ^ value.charCodeAt(i), 0x01000193);
  return (a >>> 0).toString(16).padStart(8, '0');
}
function withCurrentDefaults(data: PersistedWorld): PersistedWorld {
  const tacticalPackages = data.tacticalPackages ?? Object.fromEntries(
    data.world.clubs.map((club) => [club.id, createDefaultTacticPackage(club.id)]),
  );
  const baseCareer = data.career ?? { season: 1, currentWeek: 0, results: {}, archive: [] };
  const clubIds = data.world.clubs.map((club) => club.id);
  const career = { ...baseCareer, dayOfWeek: baseCareer.dayOfWeek ?? 0,
    calendarWeek: baseCareer.calendarWeek ?? baseCareer.currentWeek,
    cupFixtures: baseCareer.cupFixtures ?? initialCupRound(clubIds, data.world.seed, baseCareer.season),
    cupByes: baseCareer.cupByes ?? initialCupByes(clubIds, data.world.seed, baseCareer.season),
    cupResults: baseCareer.cupResults ?? [],
    cupChampions: baseCareer.cupChampions ?? (baseCareer.cupChampion ? [baseCareer.cupChampion] : []),
    archive: baseCareer.archive.slice(-MATCH_ARCHIVE_LIMIT),
  };
  const fixtureStatus = data.fixtureStatus ?? Object.fromEntries(
    Object.values(data.fixtures).flatMap((weeks) => (weeks as unknown[][]).flatMap((week) =>
      week.filter(isRecord).map((match) => [String(match.id), 'scheduled' as const]))),
  );
  return { ...data, tacticalPackages, career, fixtureStatus };
}
export function worldHash(data: PersistedWorld): string { return checksum(stableJson(withCurrentDefaults(data))); }
export function encodeWorld(data: PersistedWorld): string { return stableJson(withCurrentDefaults(data)); }
function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}
function number(value: unknown, min = 0, max = Number.MAX_SAFE_INTEGER): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
}
function integer(value: unknown, min = 0, max = Number.MAX_SAFE_INTEGER): value is number {
  return number(value, min, max) && Number.isInteger(value);
}
function validatePayloadShape(raw: unknown, config: WorldConfig): asserts raw is PersistedWorld {
  if (!isRecord(raw) || !isRecord(raw.world) || !isRecord(raw.world.country)
    || !Array.isArray(raw.world.leagues) || raw.world.leagues.length !== config.leagueCount
    || !Array.isArray(raw.world.clubs) || !Array.isArray(raw.players) || !isRecord(raw.fixtures)) {
    throw new Error('Dünya verisi geçersiz.');
  }
}
function validateCountry(world: Record<string, unknown>): Record<string, unknown> {
  const country = world.country as Record<string, unknown>;
  const validCountry = country.name === 'Veyruna'
    && typeof country.id === 'string'
    && typeof country.cultureId === 'string'
    && typeof country.footballCultureId === 'string'
    && number(country.population)
    && number(country.wealthIndex, 0, 100)
    && typeof country.currencyId === 'string'
    && (typeof world.seed === 'string' || number(world.seed));
  if (!validCountry) throw new Error('Ülke şeması geçersiz.');
  return country;
}
function validateClub(club: unknown, countryId: string, ids: Set<string>): asserts club is Record<string, unknown> {
  if (!isRecord(club)) throw new Error('Kulüp şeması geçersiz.');
  const validClub = typeof club.id === 'string' && typeof club.name === 'string'
    && typeof club.city === 'string' && typeof club.shortName === 'string'
    && club.countryId === countryId && typeof club.leagueId === 'string'
    && number(club.reputation, 0, 100) && number(club.balance)
    && number(club.transferBudget) && number(club.wageBudgetWeekly)
    && number(club.fanBase) && number(club.fanLoyalty, 0, 100)
    && number(club.stadiumCapacity) && number(club.crestSeed) && !ids.has(club.id);
  if (!validClub) throw new Error('Kulüp şeması geçersiz.');
  ids.add(club.id as string);
}
function validateLeague(
  league: unknown,
  countryId: string,
  clubIds: Set<string>,
  leagueIds: Set<string>,
  memberships: Map<string, string[]>,
  config: WorldConfig,
): asserts league is Record<string, unknown> {
  if (!isRecord(league)) throw new Error('Lig şeması geçersiz.');
  const members = league.clubIds;
  const validLeague = typeof league.id === 'string' && typeof league.name === 'string'
    && league.countryId === countryId && number(league.tier, 1, config.leagueCount)
    && league.teamCount === config.clubsPerLeague && league.pointsWin === 3
    && league.rounds === 2 && number(league.reputation) && Array.isArray(members)
    && members.length === config.clubsPerLeague
    && new Set(members).size === config.clubsPerLeague && !leagueIds.has(league.id)
    && members.every((id) => typeof id === 'string' && clubIds.has(id));
  if (!validLeague) throw new Error('Lig şeması geçersiz.');
  leagueIds.add(league.id as string);
  memberships.set(league.id as string, members as string[]);
}
function validFixtureMatch(match: unknown, members: string[], clubIds: Set<string>): boolean {
  return isRecord(match)
    && typeof match.homeClubId === 'string' && typeof match.awayClubId === 'string'
    && clubIds.has(match.homeClubId) && clubIds.has(match.awayClubId)
    && members.includes(match.homeClubId) && members.includes(match.awayClubId)
    && match.homeClubId !== match.awayClubId;
}
function validateFixtureShape(
  weeks: unknown,
  league: unknown,
  members: string[],
  clubIds: Set<string>,
  config: WorldConfig,
): asserts weeks is unknown[][] {
  const expectedWeeks = (config.clubsPerLeague - 1) * 2;
  const validShape = league && Array.isArray(weeks) && weeks.length === expectedWeeks
    && weeks.every((week) => Array.isArray(week)
      && week.length === config.clubsPerLeague / 2
      && week.every((match) => validFixtureMatch(match, members, clubIds)));
  if (!validShape) throw new Error('Fikstür şeması geçersiz.');
}
function validateFixturePairs(weeks: unknown[][], members: string[], config: WorldConfig): void {
  const pairCounts = new Map<string, number>();
  const orientations = new Set<string>();
  const appearances = new Map(members.map((id) => [id, 0]));
  for (const week of weeks) {
    const seen = new Set<string>();
    for (const match of week) {
      if (!isRecord(match) || seen.has(String(match.homeClubId))
        || seen.has(String(match.awayClubId))) throw new Error('Fikstür haftası geçersiz.');
      const homeId = String(match.homeClubId);
      const awayId = String(match.awayClubId);
      seen.add(homeId);
      seen.add(awayId);
      appearances.set(homeId, (appearances.get(homeId) ?? 0) + 1);
      appearances.set(awayId, (appearances.get(awayId) ?? 0) + 1);
      const pair = [homeId, awayId].sort().join(':');
      pairCounts.set(pair, (pairCounts.get(pair) ?? 0) + 1);
      const orientation = `${homeId}>${awayId}`;
      if (orientations.has(orientation)) throw new Error('Fikstür eşleşmesi yineleniyor.');
      orientations.add(orientation);
    }
  }
  const expectedPairs = config.clubsPerLeague * (config.clubsPerLeague - 1) / 2;
  const hasExpectedPairs = pairCounts.size === expectedPairs
    && [...pairCounts.values()].every((count) => count === 2)
    && orientations.size === expectedPairs * 2;
  const expectedWeeks = (config.clubsPerLeague - 1) * 2;
  if (!hasExpectedPairs || [...appearances.values()].some((count) => count !== expectedWeeks)) {
    throw new Error('Fikstür eşleşme yapısı geçersiz.');
  }
}
function validatePayload(raw: unknown, config: WorldConfig): asserts raw is PersistedWorld {
  validatePayloadShape(raw, config);
  const world = raw.world as unknown as Record<string, unknown>;
  const country = validateCountry(world);
  const clubs = world.clubs as unknown[];
  const leagues = world.leagues as unknown[];
  const clubIds = new Set<string>();
  if (clubs.length !== config.leagueCount * config.clubsPerLeague) throw new Error('Kulüp sayısı geçersiz.');
  for (const club of clubs) {
    validateClub(club, String(country.id), clubIds);
  }
  if (raw.squadSelections !== undefined) {
    if (!isRecord(raw.squadSelections)) throw new Error('Kadro seçimleri geçersiz.');
    const playerById = new Map(raw.players.filter(isRecord).map((player) => [String(player.id), player]));
    for (const [clubId, value] of Object.entries(raw.squadSelections)) {
      if (!clubIds.has(clubId) || !isRecord(value) || value.clubId !== clubId
        || typeof value.formation !== 'string' || !Object.hasOwn(formations, value.formation)
        || !isRecord(value.lineup) || !Array.isArray(value.substitutes) || value.substitutes.length > 7
        || Object.keys(value.lineup).length > 11) throw new Error('Kadro seçimi şeması geçersiz.');
      const slots = new Set(formations[value.formation as keyof typeof formations].slots.map((slot) => slot.id));
      const selected = [
        ...Object.entries(value.lineup),
        ...value.substitutes.map((id) => ['', id] as [string, unknown]),
      ];
      const selectedIds = selected.map(([, id]) => id);
      if (selected.some(([slot, id]) => typeof id !== 'string' || (slot && !slots.has(slot))
        || playerById.get(String(id))?.clubId !== clubId)
        || selectedIds.some((id, index) => selectedIds.indexOf(id) !== index)) {
        throw new Error('Kadro seçimi oyuncuları geçersiz.');
      }
      const foreignCount = selectedIds.filter((id) => {
        const player = playerById.get(String(id));
        return player && !isLocalPlayer(player as { nationality: string; secondNationality?: string });
      }).length;
      if (foreignCount > config.foreignMatchLimit) throw new Error('Kadro seçiminde yabancı sınırı aşıldı.');
    }
  }
  if (raw.tacticalPackages !== undefined) {
    if (!isRecord(raw.tacticalPackages)) throw new Error('Taktik paketleri geçersiz.');
    for (const [clubId, tactic] of Object.entries(raw.tacticalPackages)) {
      if (!clubIds.has(clubId) || validateTacticPackage(tactic, clubId).length > 0) {
        throw new Error('Taktik paketi şeması geçersiz.');
      }
    }
  }
  if (raw.career !== undefined && (!isRecord(raw.career) || !integer(raw.career.season, 1)
    || !integer(raw.career.currentWeek, 0, config.matchWeekCount) || !isRecord(raw.career.results)
    || raw.career.dayOfWeek !== undefined && !integer(raw.career.dayOfWeek, 0, 6)
    || raw.career.calendarWeek !== undefined && !integer(raw.career.calendarWeek, 0, config.matchWeekCount)
    || !Array.isArray(raw.career.archive)
    || raw.career.cupFixtures !== undefined && (!Array.isArray(raw.career.cupFixtures)
      || raw.career.cupFixtures.some((fixture) => !isRecord(fixture)
        || typeof fixture.id !== 'string' || !integer(fixture.round, 1, 5)
        || typeof fixture.homeClubId !== 'string' || !clubIds.has(fixture.homeClubId)
        || typeof fixture.awayClubId !== 'string' || !clubIds.has(fixture.awayClubId)
        || fixture.homeClubId === fixture.awayClubId))
    || raw.career.cupByes !== undefined && (!Array.isArray(raw.career.cupByes)
      || raw.career.cupByes.some((clubId) => typeof clubId !== 'string' || !clubIds.has(clubId)))
    || raw.career.cupResults !== undefined && (!Array.isArray(raw.career.cupResults)
      || raw.career.cupResults.some((result) => !isRecord(result)
        || typeof result.id !== 'string' || !integer(result.round, 1, 5)
        || typeof result.homeClubId !== 'string' || !clubIds.has(result.homeClubId)
        || typeof result.awayClubId !== 'string' || !clubIds.has(result.awayClubId)
        || !integer(result.homeGoals) || !integer(result.awayGoals)
        || result.winnerClubId !== result.homeClubId && result.winnerClubId !== result.awayClubId
        || result.decider !== 'normal' && result.decider !== 'penalties'))
    || raw.career.cupChampion !== undefined && (!isRecord(raw.career.cupChampion)
      || !integer(raw.career.cupChampion.season, 1) || typeof raw.career.cupChampion.clubId !== 'string'
      || !clubIds.has(raw.career.cupChampion.clubId))
    || raw.career.cupChampions !== undefined && (!Array.isArray(raw.career.cupChampions)
      || raw.career.cupChampions.some((champion) => !isRecord(champion)
        || !integer(champion.season, 1) || typeof champion.clubId !== 'string'
        || !clubIds.has(champion.clubId)))
    || (raw.career.userClubId !== undefined
      && (typeof raw.career.userClubId !== 'string' || !clubIds.has(raw.career.userClubId)))
    || (raw.career.seasonMessage !== undefined && typeof raw.career.seasonMessage !== 'string'))) {
    throw new Error('Kariyer sezon durumu geçersiz.');
  }
  if (isRecord(raw.career)) {
    const fixtures = Array.isArray(raw.career.cupFixtures) ? raw.career.cupFixtures : [];
    const results = Array.isArray(raw.career.cupResults) ? raw.career.cupResults : [];
    const fixtureIds = fixtures.map((item) => (item as unknown as { id: unknown }).id);
    const resultIds = results.map((item) => (item as unknown as { id: unknown }).id);
    if (new Set(fixtureIds).size !== fixtureIds.length || new Set(resultIds).size !== resultIds.length
      || fixtureIds.some((id) => resultIds.includes(id))) {
      throw new Error('Kupa fikstür ve sonuç kimlikleri benzersiz olmalı.');
    }
    const champions = Array.isArray(raw.career.cupChampions) ? raw.career.cupChampions : [];
    const championSeasons = champions.map((item) => (item as Record<string, unknown>).season);
    if (championSeasons.some((season, index) => index > 0
      && Number(season) <= Number(championSeasons[index - 1]))) {
      throw new Error('Kupa şampiyon geçmişi sezon sırasına uymalı.');
    }
    if (raw.career.rolloverAppliedForSeason !== undefined
      && !integer(raw.career.rolloverAppliedForSeason, 1)) throw new Error('Sezon geçiş işareti geçersiz.');
  }
  if (raw.fixtureStatus !== undefined && !isRecord(raw.fixtureStatus)) {
    throw new Error('Fikstür durumları geçersiz.');
  }
  const leagueIds = new Set<string>();
  const leagueMembership = new Map<string, string[]>();
  for (const league of leagues) {
    validateLeague(league, String(country.id), clubIds, leagueIds, leagueMembership, config);
  }
  const hasValidMembership = clubs.every((club) => isRecord(club)
    && leagueIds.has(String(club.leagueId))
    && leagueMembership.get(String(club.leagueId))?.includes(String(club.id)));
  if (leagueIds.size !== config.leagueCount || !hasValidMembership) {
    throw new Error('Lig üyeliği geçersiz.');
  }
  const seenPlayers = new Set<string>();
  for (const player of raw.players) {
    validatePlayer(player, seenPlayers, clubIds);
  }
  const freeAgentCount = raw.players.filter((player) => isRecord(player) && player.clubId === null).length;
  if (freeAgentCount !== config.freeAgentCount) throw new Error('Serbest oyuncu havuzu boyutu geçersiz.');
  for (const club of clubs) {
    if (!isRecord(club)) continue;
    const count = raw.players.filter((player) => isRecord(player) && player.clubId === club.id).length;
    if (count < config.squadMin || count > config.squadMax) throw new Error('Kulüp kadro boyutu geçersiz.');
  }
  for (const [leagueId, weeks] of Object.entries(raw.fixtures)) {
    const league = leagues.find((item) => isRecord(item) && item.id === leagueId);
    const members = leagueMembership.get(leagueId) ?? [];
    validateFixtureShape(weeks, league, members, clubIds, config);
    validateFixturePairs(weeks, members, config);
  }
  if (Object.keys(raw.fixtures).length !== config.leagueCount) throw new Error('Fikstür eksik.');
}
export function decodeWorld(json: string, config: WorldConfig = WORLD_CONFIG): PersistedWorld {
  const raw: unknown = JSON.parse(json);
  validatePayload(raw, config);
  const value = raw;
  Object.assign(value, withCurrentDefaults(value));
  value.players = value.players.map((player) => ({
    ...player,
    attributes: Uint8Array.from(player.attributes),
    hiddenTraits: Uint8Array.from(player.hiddenTraits),
    potentialRange: Uint8Array.from(player.potentialRange),
    formHistory: Int8Array.from(player.formHistory),
  }));
  return value;
}
