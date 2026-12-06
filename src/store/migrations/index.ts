import { SCHEMA_VERSION } from '../../shared/constants';
import type { SaveRecord } from '../persistence';
export async function migrateRecord(record: SaveRecord): Promise<SaveRecord> {
  if (!Number.isInteger(record.schemaVersion) || record.schemaVersion < 1) throw new Error('Kayıt şema sürümü geçersiz.');
  if (record.schemaVersion > SCHEMA_VERSION) throw new Error('Kayıt bu sürümden daha yeni.');
  let current = record;
  while (current.schemaVersion < SCHEMA_VERSION) throw new Error(`Şema ${current.schemaVersion} için göç henüz tanımlı değil.`);
  return current;
}
