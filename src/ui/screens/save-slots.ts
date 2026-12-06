import { worldHash, type PersistedWorld } from '../../store/persistence';
export function saveSlots(data: PersistedWorld | null): string {
  return `<aside><strong>Kariyer kaydı</strong><div class="slots">${[1, 2, 3].map((slot) => `<span>Yuva ${slot} <button data-save="${slot}" ${data ? '' : 'disabled'}>Kaydet</button><button data-load="${slot}">Yükle</button></span>`).join('')}</div><button id="export">Dışa aktar</button><label class="file-label">İçe aktar<input id="import-file" type="file" accept="application/json"></label><small>Kayıt özeti: ${data ? worldHash(data) : ''}</small></aside>`;
}
