import { SIM_VERSION, SCHEMA_VERSION } from '../../shared/constants';
import { checksum, stableJson, worldHash, decodeWorld, type PersistedWorld } from '../persistence';
export interface ExportFile { header: 'TEKNIK-DIREKTOR-SAVE'; schemaVersion: number; simVersion: string; checksum: string; worldHash: string; payload: PersistedWorld; }
export function exportSave(data: PersistedWorld): string {
  const payload = JSON.parse(stableJson(data)) as PersistedWorld;
  const body = stableJson(payload);
  const file: ExportFile = { header: 'TEKNIK-DIREKTOR-SAVE', schemaVersion: SCHEMA_VERSION, simVersion: SIM_VERSION, checksum: checksum(body), worldHash: worldHash(data), payload };
  return JSON.stringify(file, null, 2);
}
export function importSave(text: string): PersistedWorld {
  let file: unknown; try { file = JSON.parse(text); } catch { throw new Error('Dosya geçerli JSON değil.'); }
  if (!file || typeof file !== 'object') throw new Error('Dışa aktarma dosyası geçersiz.');
  const value = file as Partial<ExportFile>;
  if (value.header !== 'TEKNIK-DIREKTOR-SAVE') throw new Error('Dosya başlığı tanınmıyor.');
  if (value.schemaVersion !== SCHEMA_VERSION) throw new Error('Dosya şema sürümü desteklenmiyor.');
  if (value.simVersion !== SIM_VERSION) throw new Error('Simülasyon sürümü uyumsuz.');
  if (!value.payload || typeof value.checksum !== 'string' || typeof value.worldHash !== 'string') throw new Error('Dosyada zorunlu alan eksik.');
  if (checksum(stableJson(value.payload)) !== value.checksum) throw new Error('Dosya sağlama toplamı hatalı.');
  const payload = decodeWorld(JSON.stringify(value.payload));
  if (worldHash(payload) !== value.worldHash) throw new Error('Dünya hash değeri hatalı.');
  return payload;
}
export function downloadSave(data: PersistedWorld, filename = 'teknik-direktor-kayit.json'): void {
  const url = URL.createObjectURL(new Blob([exportSave(data)], { type: 'application/json' })); const link = document.createElement('a'); link.href = url; link.download = filename; link.click(); URL.revokeObjectURL(url);
}
