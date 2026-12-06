import { SCHEMA_VERSION } from '../../shared/constants';
import type { SaveRecord } from '../persistence';
import { countries } from '../../data/cultures';
import { checksum, stableJson } from '../persistence/serialization';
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
    } else throw new Error(`Şema ${current.schemaVersion} için göç tanımlı değil.`);
  }
  return current;
}

export function migrateExportPayload(payload: unknown, fromVersion: number): { payload: unknown; schemaVersion: number } {
  if (fromVersion > SCHEMA_VERSION || fromVersion < 1 || !Number.isInteger(fromVersion)) throw new Error('Dosya şema sürümü desteklenmiyor.');
  let version = fromVersion;
  let current = payload;
  while (version < SCHEMA_VERSION) {
    if (version !== 1 || !current || typeof current !== 'object' || !Array.isArray((current as { players?: unknown }).players)) throw new Error('Şema 1 oyuncu listesi geçersiz.');
    const legacy = current as { players: Array<Record<string, unknown>> };
    current = { ...legacy, players: legacy.players.map((player) => {
      const nation = countries.find((country) => country.cultureId === player.cultureId);
      if (!nation) throw new Error(`Bilinmeyen oyuncu kültürü: ${String(player.cultureId)}`);
      return { ...player, nationality: nation.code };
    }) };
    version = 2;
  }
  return { payload: current, schemaVersion: version };
}
