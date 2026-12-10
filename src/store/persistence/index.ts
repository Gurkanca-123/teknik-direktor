import { SCHEMA_VERSION } from '../../shared/constants';
import { migrateRecord } from '../migrations';
import { encodeWorld, decodeWorld, worldHash, type PersistedWorld } from './serialization';
export { encodeWorld, decodeWorld, worldHash, stableJson, checksum } from './serialization';
export type { PersistedWorld } from './serialization';
const DB_NAME = 'teknik-direktor';
const STORE = 'slots';
export interface SaveRecord { slot: number; schemaVersion: number; hash: string; json: string; updatedAt: number; }
export function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, SCHEMA_VERSION);
    request.onupgradeneeded = () => { const db = request.result; if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'slot' }); };
    request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
  });
}
export async function saveSlot(slot: number, data: PersistedWorld): Promise<void> {
  if (!Number.isInteger(slot) || slot < 1 || slot > 3) throw new RangeError('Kayıt yuvası 1–3 arasında olmalı.');
  try {
    if (typeof navigator !== 'undefined' && navigator.storage?.persist) await navigator.storage.persist();
    const json = encodeWorld(data); const db = await openDatabase();
    try {
      await new Promise<void>((resolve, reject) => { const tx = db.transaction(STORE, 'readwrite'); tx.objectStore(STORE).put({ slot, schemaVersion: SCHEMA_VERSION, hash: worldHash(data), json, updatedAt: Date.now() } satisfies SaveRecord); tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error); tx.onabort = () => reject(tx.error); });
    } finally { db.close(); }
  } catch (error) { if (error instanceof DOMException && error.name === 'QuotaExceededError') throw new Error('Cihazda kayıt için yeterli alan yok. Eski kayıtları silip yeniden deneyin.'); throw error; }
}
export async function loadSlot(slot: number): Promise<PersistedWorld | null> {
  return (await loadSlotWithMeta(slot))?.data ?? null;
}
export async function loadSlotWithMeta(slot: number): Promise<{ data: PersistedWorld; updatedAt: number } | null> {
  const db = await openDatabase();
  let record: SaveRecord | undefined;
  try { record = await new Promise<SaveRecord | undefined>((resolve, reject) => { const request = db.transaction(STORE).objectStore(STORE).get(slot); request.onsuccess = () => resolve(request.result as SaveRecord | undefined); request.onerror = () => reject(request.error); }); }
  finally { db.close(); }
  if (!record) return null;
  if (!Number.isInteger(record.schemaVersion)) throw new Error('Kayıt şema sürümü eksik.');
  const migrated = await migrateRecord(record); const data = decodeWorld(migrated.json);
  if (worldHash(data) !== migrated.hash) throw new Error('Kayıt sağlama toplamı eşleşmiyor.');
  return { data, updatedAt: record.updatedAt };
}
