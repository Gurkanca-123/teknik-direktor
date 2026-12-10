/** Cihaza özel arayüz tercihleri (kayıt dosyasına girmez). Ses varsayılan kapalı, titreşim açık. */
export type Preferences = { sound: boolean; vibrate: boolean };

const KEY = 'td.preferences';
const DEFAULTS: Preferences = { sound: false, vibrate: true };

function storage(): Storage | undefined {
  try { return typeof localStorage === 'undefined' ? undefined : localStorage; } catch { return undefined; }
}

export function readPreferences(): Preferences {
  try {
    const raw = storage()?.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) as Partial<Preferences> : {};
    return { sound: parsed.sound === true, vibrate: parsed.vibrate !== false };
  } catch {
    return { ...DEFAULTS };
  }
}

export function writePreference(key: keyof Preferences, value: boolean): Preferences {
  const next = { ...readPreferences(), [key]: value };
  try { storage()?.setItem(KEY, JSON.stringify(next)); } catch { /* özel mod: yalnız oturum */ }
  return next;
}
