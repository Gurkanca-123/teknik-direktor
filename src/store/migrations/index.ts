import { SCHEMA_VERSION } from '../../shared/constants';
import type { SaveRecord } from '../persistence';
import { countries } from '../../data/cultures';
import { checksum, stableJson } from '../persistence/serialization';
import { createDefaultTacticPackage } from '../../sim/world/squad/tactics';
import { initialCupByes, initialCupRound } from '../../sim/world/competitions/cup';

type LegacyPayload = Record<string, unknown> & {
  players?: Array<Record<string, unknown>>;
  world?: { leagues?: Array<{ id: string; tier?: number; clubIds: string[] }> };
  fixtures?: Record<string, unknown[][]>;
  career?: { season?: number; results?: Record<string, unknown>; archive?: unknown[];
    cupFixtures?: unknown[]; cupByes?: string[]; cupResults?: unknown[]; cupChampions?: unknown[];
    [key: string]: unknown };
  fixtureStatus?: Record<string, unknown>;
};

function migrateTransferFields(payload: LegacyPayload): LegacyPayload {
  const season = Number(payload.career?.season ?? 1);
  const seed = String((payload.world as { seed?: unknown } | undefined)?.seed ?? 'legacy');
  const leagues = payload.world?.leagues ?? [];
  const clubs = ((payload.world as { clubs?: Array<Record<string, unknown>> } | undefined)?.clubs ?? []);
  const clubById = new Map(clubs.map((club) => [String(club.id), club]));
  const tierByClub = new Map<string, number>();
  for (const league of leagues) for (const clubId of league.clubIds) {
    tierByClub.set(clubId, Number(league.tier ?? 2));
  }
  const players = (payload.players ?? []).map((player) => {
    const attrs = Array.isArray(player.attributes) ? player.attributes
      : player.attributes instanceof Uint8Array ? Array.from(player.attributes) : [];
    const positionRatings = player.positions && typeof player.positions === 'object'
      ? player.positions as Record<string, unknown> : {};
    const bestPosition = Object.entries(positionRatings).sort(([left, leftRating], [right, rightRating]) =>
      Number(rightRating) - Number(leftRating) || left.localeCompare(right))[0]?.[0] ?? 'MC';
    const attributeGroups: Record<string, number[]> = {
      GK: [40, 41, 42, 43, 44, 45, 46, 47, 48],
      DC: [10, 11, 12, 13, 22, 23, 34, 37, 25, 21],
      DL: [10, 11, 22, 31, 32, 36, 7, 24, 33, 21],
      DR: [10, 11, 22, 31, 32, 36, 7, 24, 33, 21],
      DM: [10, 11, 22, 0, 8, 24, 36, 17, 26, 21],
      MC: [0, 1, 18, 17, 24, 36, 9, 26, 19, 29],
      ML: [2, 7, 31, 32, 1, 20, 9, 36, 0, 33],
      MR: [2, 7, 31, 32, 1, 20, 9, 36, 0, 33],
      AMC: [1, 0, 18, 2, 9, 29, 20, 5, 19, 17],
      ST: [5, 4, 20, 1, 19, 31, 32, 13, 21, 34],
    };
    const keys = attributeGroups[bestPosition] ?? attributeGroups.MC!;
    const visible = keys.reduce((sum, index) => sum + (Number(attrs[index]) || 1), 0)
      / keys.length;
    const club = player.clubId ? clubById.get(String(player.clubId)) : undefined;
    const reputation = Number(club?.reputation ?? 25);
    const tier = tierByClub.get(String(player.clubId)) ?? 2;
    const age = Math.floor(40 - Number(player.birthDay ?? 0) / 52);
    const ageFactor = age < 21 ? 1.12 : age <= 27 ? 1.08 : age <= 30 ? 0.94 : age <= 33 ? 0.76 : 0.56;
    const history = Array.isArray(player.formHistory) ? player.formHistory
      : player.formHistory instanceof Int8Array ? Array.from(player.formHistory) : [];
    const averageForm = history.length
      ? history.reduce((sum, value) => sum + Number(value), 0) / history.length : 0;
    const formFactor = Math.max(0.9, Math.min(1.1, 1 + averageForm / 1_000));
    const potential = Number(player.potentialKnowledge ?? 0);
    const potentialFactor = potential >= 75 ? 1.15 : potential >= 50 ? 1.08 : potential >= 25 ? 1 : 0.94;
    const oldContract = player.contract as Record<string, unknown> | null | undefined;
    const expiresSeason = Number(oldContract?.expiresSeason ?? season + 1);
    const remaining = Math.max(0, (expiresSeason - season) * 46 + 46);
    const contractFactor = oldContract ? Math.max(0.65, Math.min(1.12, 0.65 + remaining / (46 * 5))) : 0.82;
    const variance = 0.98 + (Number.parseInt(checksum(`${seed}:${String(player.id)}`), 16) % 401) / 10_000;
    const value = Math.max(1_000, Math.round(visible * visible * (220 + reputation * 4)
      * (tier === 1 ? 1.15 : 0.9) * ageFactor * potentialFactor * formFactor * contractFactor * variance));
    const contract = oldContract ? {
      wageWeekly: Number(oldContract.wageWeekly) || 0,
      until: { season: Number(oldContract.expiresSeason) || season + 1, week: 46 },
    } : null;
    return { ...player,
      attributes: ArrayBuffer.isView(player.attributes)
        ? Array.from(player.attributes as unknown as ArrayLike<number>) : player.attributes,
      hiddenTraits: ArrayBuffer.isView(player.hiddenTraits)
        ? Array.from(player.hiddenTraits as unknown as ArrayLike<number>) : player.hiddenTraits,
      potentialRange: ArrayBuffer.isView(player.potentialRange)
        ? Array.from(player.potentialRange as unknown as ArrayLike<number>) : player.potentialRange,
      formHistory: ArrayBuffer.isView(player.formHistory)
        ? Array.from(player.formHistory as unknown as ArrayLike<number>) : player.formHistory,
      marketValue: value, contract, loan: null };
  });
  const career = payload.career ? { ...payload.career,
    transferOffers: [], transferHistory: [], negotiations: [], lastTransferTickWeek: -1,
  } : payload.career;
  return { ...payload, players, ...(career ? { career } : {}) };
}

function migrateTransferCommands(payload: LegacyPayload): LegacyPayload {
  if (!payload.career) return payload;
  return { ...payload, career: { ...payload.career, transferListings: [], transferCommandIds: [] } };
}

function migrateFixtureIds(payload: LegacyPayload): LegacyPayload {
  if (!payload.fixtures || !payload.world?.leagues) return payload;
  const season = payload.career?.season ?? 1;
  const mappings = new Map<string, string>();
  const fixtures = Object.fromEntries(Object.entries(payload.fixtures).map(([leagueId, weeks]) => [leagueId,
    weeks.map((week) => week.map((fixture) => {
      if (!fixture || typeof fixture !== 'object') return fixture;
      const match = fixture as Record<string, unknown>;
      const id = `${leagueId}:${season}:${String(match.round)}:${String(match.homeClubId)}-${String(match.awayClubId)}`;
      mappings.set(`${leagueId}:${String(match.id)}`, id);
      return { ...match, id };
    }))]));
  const leagueForMatch = (match: Record<string, unknown>): string | undefined =>
    payload.world!.leagues!.find((league) => league.clubIds.includes(String(match.homeClubId)))?.id;
  const fixtureStatus: Record<string, 'scheduled' | 'played'> = {};
  for (const [leagueId, status] of Object.entries(payload.fixtureStatus ?? {})) {
    if (!status || typeof status !== 'object') continue;
    for (const [oldId, value] of Object.entries(status as Record<string, unknown>)) {
      const newId = mappings.get(`${leagueId}:${oldId}`);
      if (newId && (value === 'played' || value === 'scheduled')) fixtureStatus[newId] = value;
    }
  }
  for (const weeks of Object.values(fixtures)) {
    for (const match of weeks.flat()) {
      if (match && typeof match === 'object') {
        const item = match as Record<string, unknown>;
        if (!fixtureStatus[String(item.id)]) fixtureStatus[String(item.id)] = 'scheduled';
      }
    }
  }
  const remapId = (leagueId: string | undefined, oldId: unknown): string | undefined => {
    if (!leagueId) return undefined;
    const value = String(oldId);
    return mappings.get(`${leagueId}:${value}`)
      ?? mappings.get(`${leagueId}:${value.startsWith(`${leagueId}:`) ? value.slice(leagueId.length + 1) : value}`);
  };
  const results: Record<string, unknown> = {};
  for (const [oldKey, value] of Object.entries(payload.career?.results ?? {})) {
    if (!value || typeof value !== 'object') continue;
    const result = value as Record<string, unknown>;
    const leagueId = leagueForMatch(result);
    const id = remapId(leagueId, result.fixtureId ?? oldKey) ?? remapId(leagueId, oldKey);
    const fixtureId = id ?? String(result.fixtureId ?? oldKey);
    results[fixtureId] = { ...result, fixtureId };
  }
  const archive = (payload.career?.archive ?? []).map((entry) => {
    if (!entry || typeof entry !== 'object') return entry;
    const item = entry as Record<string, unknown>;
    const output = item.output as { teamStats?: Array<{ teamId?: string }> } | undefined;
    const homeClubId = typeof item.homeClubId === 'string' ? item.homeClubId : output?.teamStats?.[0]?.teamId;
    const awayClubId = typeof item.awayClubId === 'string' ? item.awayClubId : output?.teamStats?.[1]?.teamId;
    const archiveFixtureId = String(item.fixtureId ?? '');
    const leagueId = typeof homeClubId === 'string'
      ? payload.world!.leagues!.find((league) => league.clubIds.includes(homeClubId))?.id
      : leagueForMatch(item) ?? payload.world!.leagues!.find((league) =>
        archiveFixtureId.startsWith(`${league.id}:`))?.id;
    const id = leagueId && Number.isInteger(item.season) && Number.isInteger(item.week)
      && typeof homeClubId === 'string' && typeof awayClubId === 'string'
      ? `${leagueId}:${String(item.season)}:${String(item.week)}:${homeClubId}-${awayClubId}`
      : (item.season === season ? remapId(leagueId, item.fixtureId) : undefined)
        ?? (leagueId && Number.isInteger(item.season) && Number.isInteger(item.week)
          ? `${leagueId}:${String(item.season)}:${String(item.week)}:legacy-${String(item.fixtureId)}`
          : undefined);
    return id ? { ...item, fixtureId: id } : item;
  });
  return { ...payload, fixtures, fixtureStatus,
    ...(payload.career ? { career: { ...payload.career, results, archive } } : {}) };
}

function migrateCupFields(payload: LegacyPayload): LegacyPayload {
  const clubs = payload.world?.leagues?.flatMap((league) => league.clubIds) ?? [];
  if (!payload.career || !clubs.length) return payload;
  const season = payload.career.season ?? 1;
  const seed = String((payload.world as { seed?: unknown }).seed ?? 'legacy');
  // Schema v4 had no cup state to preserve; v4→v5 deterministically creates the season bracket.
  // This restores the missing feature state rather than discarding recorded v4 cup progress.
  return { ...payload, career: { ...payload.career,
    cupFixtures: initialCupRound(clubs, seed, season),
    cupByes: initialCupByes(clubs, seed, season),
    cupResults: [],
    cupChampions: payload.career.cupChampions ?? [],
  } };
}
export async function migrateRecord(record: SaveRecord): Promise<SaveRecord> {
  if (!Number.isInteger(record.schemaVersion) || record.schemaVersion < 1) {
    throw new Error('Kayıt şema sürümü geçersiz.');
  }
  if (record.schemaVersion > SCHEMA_VERSION) throw new Error('Kayıt bu sürümden daha yeni.');
  let current = record;
  while (current.schemaVersion < SCHEMA_VERSION) {
    if (current.schemaVersion === 1) {
      const legacy = JSON.parse(current.json) as { players?: Array<Record<string, unknown>> };
      if (!Array.isArray(legacy.players)) throw new Error('Şema 1 oyuncu listesi geçersiz.');
      legacy.players = legacy.players.map((player) => {
        const nation = countries.find((country) => country.cultureId === player.cultureId);
        if (!nation) throw new Error(`Bilinmeyen oyuncu kültürü: ${String(player.cultureId)}`);
        return { ...player, nationality: nation.code };
      });
      const json = JSON.stringify(legacy);
      current = { ...current, schemaVersion: 2, json, hash: checksum(stableJson(legacy)) };
    } else if (current.schemaVersion === 2) {
      const legacy = JSON.parse(current.json) as Record<string, unknown>;
      const world = legacy.world as { clubs?: Array<{ id: string }> } | undefined;
      if (!Array.isArray(world?.clubs)) throw new Error('Şema 2 kulüp listesi geçersiz.');
      const migrated = {
        ...legacy,
        tacticalPackages: legacy.tacticalPackages ?? Object.fromEntries(world.clubs.map(
          (club) => [club.id, createDefaultTacticPackage(club.id)],
        )),
        career: legacy.career ?? { season: 1, currentWeek: 0, results: {}, archive: [] },
        fixtureStatus: legacy.fixtureStatus,
      };
      const json = stableJson(migrated);
      current = { ...current, schemaVersion: 3, json, hash: checksum(json) };
    } else if (current.schemaVersion === 3) {
      const migrated = migrateFixtureIds(JSON.parse(current.json) as LegacyPayload);
      const json = stableJson(migrated);
      current = { ...current, schemaVersion: 4, json, hash: checksum(json) };
    } else if (current.schemaVersion === 4) {
      const migrated = migrateCupFields(JSON.parse(current.json) as LegacyPayload);
      const json = stableJson(migrated);
      current = { ...current, schemaVersion: 5, json, hash: checksum(json) };
    } else if (current.schemaVersion === 5) {
      const legacy = JSON.parse(current.json) as LegacyPayload;
      const career = legacy.career as Record<string, unknown> | undefined;
      const migrated = { ...legacy, career: { ...(career ?? { season: 1, currentWeek: 0,
        results: {}, archive: [] }), dayOfWeek: career?.dayOfWeek ?? 0 } };
      const json = stableJson(migrated);
      current = { ...current, schemaVersion: 6, json, hash: checksum(json) };
    } else if (current.schemaVersion === 6) {
      const legacy = JSON.parse(current.json) as LegacyPayload;
      const career = legacy.career as Record<string, unknown> | undefined;
      const migrated = { ...legacy, career: { ...(career ?? { season: 1, currentWeek: 0,
        results: {}, archive: [] }), liveMatch: null } };
      const json = stableJson(migrated);
      current = { ...current, schemaVersion: 7, json, hash: checksum(json) };
    } else if (current.schemaVersion === 7) {
      const migrated = migrateTransferFields(JSON.parse(current.json) as LegacyPayload);
      const json = stableJson(migrated);
      current = { ...current, schemaVersion: 8, json, hash: checksum(json) };
    } else if (current.schemaVersion === 8) {
      const migrated = migrateTransferCommands(JSON.parse(current.json) as LegacyPayload);
      const json = stableJson(migrated);
      current = { ...current, schemaVersion: 9, json, hash: checksum(json) };
    } else throw new Error(`Şema ${current.schemaVersion} için göç tanımlı değil.`);
  }
  return current;
}

export function migrateExportPayload(
  payload: unknown,
  fromVersion: number,
): { payload: unknown; schemaVersion: number } {
  if (fromVersion > SCHEMA_VERSION || fromVersion < 1 || !Number.isInteger(fromVersion)) {
    throw new Error('Dosya şema sürümü desteklenmiyor.');
  }
  let version = fromVersion;
  let current = payload;
  while (version < SCHEMA_VERSION) {
    if (!current || typeof current !== 'object') throw new Error('Kayıt verisi geçersiz.');
    if (version === 1) {
      if (!Array.isArray((current as { players?: unknown }).players)) {
        throw new Error('Şema 1 oyuncu listesi geçersiz.');
      }
      const legacy = current as { players: Array<Record<string, unknown>> };
      current = { ...legacy, players: legacy.players.map((player) => {
        const nation = countries.find((country) => country.cultureId === player.cultureId);
        if (!nation) throw new Error(`Bilinmeyen oyuncu kültürü: ${String(player.cultureId)}`);
        return { ...player, nationality: nation.code };
      }) };
      version = 2;
    } else if (version === 2) {
      const legacy = current as Record<string, unknown>;
      const world = legacy.world as { clubs?: Array<{ id: string }> } | undefined;
      if (!Array.isArray(world?.clubs)) throw new Error('Şema 2 kulüp listesi geçersiz.');
      current = { ...legacy,
        tacticalPackages: legacy.tacticalPackages ?? Object.fromEntries(world.clubs.map(
          (club) => [club.id, createDefaultTacticPackage(club.id)],
        )),
        career: legacy.career ?? { season: 1, currentWeek: 0, results: {}, archive: [] },
        fixtureStatus: legacy.fixtureStatus,
      };
      version = 3;
    } else if (version === 3) {
      current = migrateFixtureIds(current as LegacyPayload);
      version = 4;
    } else if (version === 4) {
      current = migrateCupFields(current as LegacyPayload);
      version = 5;
    } else if (version === 5) {
      const legacy = current as Record<string, unknown>;
      const career = legacy.career as Record<string, unknown> | undefined;
      current = { ...legacy, career: { ...(career ?? { season: 1, currentWeek: 0,
        results: {}, archive: [] }), dayOfWeek: career?.dayOfWeek ?? 0 } };
      version = 6;
    } else if (version === 6) {
      const legacy = current as Record<string, unknown>;
      const career = legacy.career as Record<string, unknown> | undefined;
      current = { ...legacy, career: { ...(career ?? { season: 1, currentWeek: 0,
        results: {}, archive: [] }), liveMatch: null } };
      version = 7;
    } else if (version === 7) {
      current = migrateTransferFields(current as LegacyPayload);
      version = 8;
    } else if (version === 8) {
      current = migrateTransferCommands(current as LegacyPayload);
      version = 9;
    } else throw new Error(`Şema ${version} için göç tanımlı değil.`);
  }
  return { payload: current, schemaVersion: version };
}
