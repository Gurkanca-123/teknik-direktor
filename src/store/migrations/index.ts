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
        const nation = countries.find((country) => country.cultureId === player.cultureId) ?? countries[0]!;
        return { ...player, nationality: nation.code };
      });
      const json = JSON.stringify(legacy);
      current = { ...current, schemaVersion: 2, json, hash: checksum(stableJson(legacy)) };
    } else throw new Error(`Şema ${current.schemaVersion} için göç tanımlı değil.`);
  }
  return current;
}
