import { SIM_VERSION, SCHEMA_VERSION, WORLD_CONFIG, type WorldConfig } from '../../shared/constants';
import { checksum, stableJson, worldHash, decodeWorld, type PersistedWorld } from '../persistence';
import { migrateExportPayload } from '../migrations';
export interface ExportFile { header: 'TEKNIK-DIREKTOR-SAVE'; schemaVersion: number; simVersion: string; checksum: string; worldHash: string; payload: PersistedWorld; }
export function exportSave(data: PersistedWorld): string {
  const payload = JSON.parse(stableJson(data)) as PersistedWorld;
  const body = stableJson(payload);
  const file: ExportFile = { header: 'TEKNIK-DIREKTOR-SAVE', schemaVersion: SCHEMA_VERSION, simVersion: SIM_VERSION, checksum: checksum(body), worldHash: worldHash(data), payload };
  return JSON.stringify(file, null, 2);
}
export function importSave(text: string, config: WorldConfig = WORLD_CONFIG): PersistedWorld {
  let file: unknown; try { file = JSON.parse(text); } catch { throw new Error('Dosya geçerli JSON değil.'); }
  if (!file || typeof file !== 'object') throw new Error('Dışa aktarma dosyası geçersiz.');
  const value = file as Partial<ExportFile>;
  if (value.header !== 'TEKNIK-DIREKTOR-SAVE') throw new Error('Dosya başlığı tanınmıyor.');
  if (value.simVersion !== SIM_VERSION) throw new Error('Simülasyon sürümü uyumsuz.');
  if (!value.payload || typeof value.checksum !== 'string' || typeof value.worldHash !== 'string') throw new Error('Dosyada zorunlu alan eksik.');
  if (checksum(stableJson(value.payload)) !== value.checksum) throw new Error('Dosya sağlama toplamı hatalı.');
  if (!Number.isInteger(value.schemaVersion) || value.schemaVersion! < 1 || value.schemaVersion! > SCHEMA_VERSION) throw new Error('Dosya şema sürümü desteklenmiyor.');
  const sourceVersion = value.schemaVersion!;
  const migrated = migrateExportPayload(value.payload, sourceVersion);
  const payload = decodeWorld(JSON.stringify(migrated.payload), config);
  if (sourceVersion === SCHEMA_VERSION && worldHash(payload) !== value.worldHash) throw new Error('Dünya hash değeri hatalı.');
  return payload;
}
export function downloadSave(data: PersistedWorld, filename = 'teknik-direktor-kayit.json'): void {
  const url = URL.createObjectURL(new Blob([exportSave(data)], { type: 'application/json' })); const link = document.createElement('a'); link.href = url; link.download = filename; link.click(); URL.revokeObjectURL(url);
}
