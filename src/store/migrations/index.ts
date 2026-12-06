import { SCHEMA_VERSION } from '../../shared/constants';
import type { SaveRecord } from '../persistence';
import { countries } from '../../data/cultures';
import { checksum, stableJson } from '../persistence/serialization';
import { createDefaultTacticPackage } from '../../sim/world/squad/tactics';

function initialFixtureStatus(fixtures: unknown): Record<string, Record<string, 'scheduled'>> {
  if (!fixtures || typeof fixtures !== 'object') return {};
  return Object.fromEntries(Object.entries(fixtures).map(([leagueId, weeks]) => [leagueId,
    Object.fromEntries((weeks as unknown[][]).flatMap((week) => week
      .filter((match): match is Record<string, unknown> => !!match && typeof match === 'object')
      .map((match) => [String(match.id), 'scheduled' as const])))]));
}
export async function migrateRecord(record: SaveRecord): Promise<SaveRecord> {
  if (!Number.isInteger(record.schemaVersion) || record.schemaVersion < 1) throw new Error('Kayıt şema sürümü geçersiz.');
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
        tacticalPackages: legacy.tacticalPackages ?? Object.fromEntries(world.clubs.map((club) => [club.id, createDefaultTacticPackage(club.id)])),
        career: legacy.career ?? { season: 1, currentWeek: 0, results: {}, archive: [] },
        fixtureStatus: legacy.fixtureStatus ?? initialFixtureStatus(legacy.fixtures),
      };
      const json = stableJson(migrated);
      current = { ...current, schemaVersion: 3, json, hash: checksum(json) };
    } else throw new Error(`Şema ${current.schemaVersion} için göç tanımlı değil.`);
  }
  return current;
}

export function migrateExportPayload(payload: unknown, fromVersion: number): { payload: unknown; schemaVersion: number } {
  if (fromVersion > SCHEMA_VERSION || fromVersion < 1 || !Number.isInteger(fromVersion)) throw new Error('Dosya şema sürümü desteklenmiyor.');
  let version = fromVersion;
  let current = payload;
  while (version < SCHEMA_VERSION) {
    if (!current || typeof current !== 'object') throw new Error('Kayıt verisi geçersiz.');
    if (version === 1) {
      if (!Array.isArray((current as { players?: unknown }).players)) throw new Error('Şema 1 oyuncu listesi geçersiz.');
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
        tacticalPackages: legacy.tacticalPackages ?? Object.fromEntries(world.clubs.map((club) => [club.id, createDefaultTacticPackage(club.id)])),
        career: legacy.career ?? { season: 1, currentWeek: 0, results: {}, archive: [] },
        fixtureStatus: legacy.fixtureStatus ?? initialFixtureStatus(legacy.fixtures),
      };
      version = 3;
    } else throw new Error(`Şema ${version} için göç tanımlı değil.`);
  }
  return { payload: current, schemaVersion: version };
}
