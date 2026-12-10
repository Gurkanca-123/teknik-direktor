import type { PersistedWorld } from '../../store/persistence';
import { readPreferences, writePreference, type Preferences } from '../preferences';
import { saveSlots } from './save-slots';

/** Ayarlar: kayıt yuvaları + maç geri bildirimi tercihleri. */
export function settingsScreen(data: PersistedWorld | null): string {
  const prefs = readPreferences();
  const toggle = (key: keyof Preferences, label: string, hint: string) => `<label class="pref-row">`
    + `<input type="checkbox" data-pref="${key}" ${prefs[key] ? 'checked' : ''}>`
    + `<span><strong>${label}</strong><small>${hint}</small></span></label>`;
  return '<section class="settings-screen"><header><h1>Ayarlar</h1></header>'
    + '<article class="card"><h2>Maç geri bildirimi</h2>'
    + toggle('sound', 'Gol sesi', 'Golde kısa bir ses çalar (varsayılan kapalı).')
    + toggle('vibrate', 'Titreşim', 'Destekleyen telefonlarda golde kısa titreşim.')
    + `</article><article class="card"><h2>Kayıt</h2>${saveSlots(data)}</article></section>`;
}

export function bindSettings(root: HTMLElement): void {
  root.querySelectorAll<HTMLInputElement>('[data-pref]').forEach((input) => {
    input.addEventListener('change', () => {
      writePreference(input.dataset.pref as keyof Preferences, input.checked);
    });
  });
}
