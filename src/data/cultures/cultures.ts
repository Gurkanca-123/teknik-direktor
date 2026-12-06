export interface Culture {
  id: string;
  consonants: string;
  vowels: string;
  givenPatterns: readonly string[];
  familyPatterns: readonly string[];
}

export const cultures: readonly Culture[] = [
  { id: 'arel', consonants: 'lnvrmstd', vowels: 'aeiou', givenPatterns: ['CV-CV', 'CVC-CV'], familyPatterns: ['CVC-CV', 'CV-CVC-CV'] },
  { id: 'vorn', consonants: 'vrnkdglt', vowels: 'aeou', givenPatterns: ['CVC', 'CVCC-CV'], familyPatterns: ['CVC-CVC', 'CVCC-CVC'] },
  { id: 'eshai', consonants: 'shlnvrm', vowels: 'aeiou', givenPatterns: ['CV-shV', 'V-CVC'], familyPatterns: ['CV-shVC', 'V-CVC-CV'] },
  { id: 'qalun', consonants: 'qklmnrt', vowels: 'auo', givenPatterns: ['QV-CVC', 'CVC-V'], familyPatterns: ['QV-CVC-CV', 'CVC-V-CVC'] },
  { id: 'teyra', consonants: 'trlvnm', vowels: 'aeiou', givenPatterns: ['CV-rV-CV', 'CV-CV'], familyPatterns: ['CV-rV-CVC', 'CV-CV-CV'] },
  { id: 'odrin', consonants: 'dgnrktlm', vowels: 'aeiou', givenPatterns: ['CVC-CVC', 'CV-CVC'], familyPatterns: ['CVC-CVC-CV', 'CV-CVC-CVC'] },
  { id: 'yulvek', consonants: 'yvkltrmn', vowels: 'aeou', givenPatterns: ['CV-yVC', 'CVC-kV'], familyPatterns: ['CV-yVC-CV', 'CVC-kVC'] },
  { id: 'maruq', consonants: 'mrqnlkt', vowels: 'auo', givenPatterns: ['CV-CVQ', 'CVC-V'], familyPatterns: ['CV-CVQ-CV', 'CVC-V-CVC'] },
] as const;

export function getCulture(id: string): Culture {
  const culture = cultures.find((entry) => entry.id === id);
  if (!culture) throw new RangeError(`Unknown fictional culture: ${id}`);
  return culture;
}
