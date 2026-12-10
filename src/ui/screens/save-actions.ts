import { loadSlot, saveSlot, type PersistedWorld } from '../../store/persistence';
import { downloadSave, importSave } from '../../store/export';
import type { SquadSelection } from '../../sim/world/squad';

/** Kayıt yuvaları, dışa ve içe aktarma düğmeleri. Yüklenen kariyer `onLoaded` ile uygulamaya verilir. */
export function bindSaveActions(root: HTMLElement, getData: () => PersistedWorld | null,
  selections: Record<string, SquadSelection>, onLoaded: (data: PersistedWorld) => void): void {
  root.querySelectorAll<HTMLButtonElement>('[data-save]').forEach((button) => {
    button.onclick = async () => {
      const data = getData();
      if (!data) return;
      data.squadSelections = { ...selections };
      await saveSlot(Number(button.dataset.save), data);
      alert('Kariyer kaydedildi.');
    };
  });
  root.querySelectorAll<HTMLButtonElement>('[data-load]').forEach((button) => {
    button.onclick = async () => {
      const loaded = await loadSlot(Number(button.dataset.load));
      if (!loaded) { alert('Bu yuva boş.'); return; }
      Object.assign(selections, loaded.squadSelections ?? {});
      onLoaded(loaded);
    };
  });
  root.querySelector('#export')?.addEventListener('click', () => {
    const data = getData();
    if (data) downloadSave(data);
  });
  root.querySelector('#import-file')?.addEventListener('change', async (event) => {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) onLoaded(importSave(await file.text()));
  });
}
