import { levenshtein, normalizeName, phoneticKey } from './normalize';

export type RejectionReason = 'TAM' | 'TAKMA' | 'PARCA' | 'FONETIK' | 'YAKIN' | 'TEKIL' | 'KISA';
export interface ProhibitedEntry { value: string; category: string }
export interface NameCheck { accepted: boolean; reason?: RejectionReason }

export class ProhibitedNameChecker {
  private readonly entries: { value: string; category: string; key: string; tokens: string[] }[];
  constructor(entries: readonly ProhibitedEntry[]) {
    this.entries = entries.map((entry) => ({ ...entry, ...normalizeName(entry.value) }));
  }

  check(candidate: string, category: string, used: ReadonlySet<string> = new Set()): NameCheck {
    const normalized = normalizeName(candidate);
    if (normalized.key.length <= 2) return { accepted: false, reason: 'KISA' };
    if (used.has(normalized.key)) return { accepted: false, reason: 'TEKIL' };
    for (const entry of this.entries) {
      const relatedCategory = entry.category === category
        || category === 'person' && ['person_surname', 'person_full'].includes(entry.category)
        || ['club', 'league', 'cup', 'stadium'].includes(category) && ['club', 'league', 'cup', 'stadium'].includes(entry.category);
      if (!relatedCategory && entry.category !== 'alias' && entry.category !== 'short') continue;
      if (normalized.key === entry.key) return { accepted: false, reason: 'TAM' };
      if ((entry.category === 'alias' || entry.category === 'short') && (normalized.tokens.some((token) => token.length >= 3 && entry.key === token) || entry.key === normalized.key)) return { accepted: false, reason: 'TAKMA' };
      if (['person_surname', 'club'].includes(entry.category) && entry.key.length >= 5 && normalized.tokens.includes(entry.key)) return { accepted: false, reason: 'PARCA' };
      if (phoneticKey(normalized.key) === phoneticKey(entry.key)) return { accepted: false, reason: 'FONETIK' };
      if (normalized.key.length > 4 && levenshtein(normalized.key, entry.key) <= (normalized.key.length > 8 ? 2 : 1)) return { accepted: false, reason: 'YAKIN' };
    }
    return { accepted: true };
  }
}
