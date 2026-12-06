import type { ProhibitedEntry } from './checker';

interface ViteImportMeta extends ImportMeta {
  glob<T>(pattern: string, options: { eager: true; query: '?raw'; import: 'default' }): Record<string, T>;
}

const listModules = (import.meta as ViteImportMeta).glob<string>('../../../data/yasakli/*.txt', {
  eager: true,
  query: '?raw',
  import: 'default',
});

const categoryMap: Record<string, string> = {
  kulup: 'club', kulup_kisa: 'short', lig: 'league', kupa: 'cup', stadyum: 'stadium',
  ulke_kita: 'country', kisi_tam_ad: 'person_full', kisi_soyad: 'person_surname',
  takma_ad: 'alias', marka: 'brand', riskli_kalip: 'risky_pattern', onceden_reddedilen: 'rejected', ekler: 'suffix',
};

export function loadProhibitedEntries(): ProhibitedEntry[] {
  const entries: ProhibitedEntry[] = [];
  for (const [path, contents] of Object.entries(listModules)) {
    const file = path.split('/').at(-1)?.replace(/\.txt$/, '') ?? '';
    const category = categoryMap[file];
    if (!category) continue;
    for (const line of contents.split(/\r?\n/)) {
      const value = line.trim();
      if (!value || value.startsWith('#')) continue;
      if (category === 'alias' && value.includes('=>')) {
        entries.push({ value: value.split('=>', 1)[0]!.trim(), category });
      } else {
        entries.push({ value, category });
      }
    }
  }
  return entries;
}
