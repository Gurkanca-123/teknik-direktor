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

export const countries = [
  { code: 'VEY', name: 'Veyruna', cultureId: 'arel', colors: ['#167C80', '#E7B84B'] },
  { code: 'OSK', name: 'Oskelith', cultureId: 'vorn', colors: ['#514987', '#C9B8E8'] },
  { code: 'NAM', name: 'Namaruq', cultureId: 'maruq', colors: ['#A34D38', '#E2C27A'] },
  { code: 'ELT', name: 'Eltavren', cultureId: 'teyra', colors: ['#39734F', '#D5D7A0'] },
  { code: 'QOR', name: 'Qorvassa', cultureId: 'qalun', colors: ['#654333', '#D99A69'] },
  { code: 'ILD', name: 'Ildemora', cultureId: 'odrin', colors: ['#386C9A', '#C8D9E8'] },
  { code: 'TAZ', name: 'Tazhiren', cultureId: 'eshai', colors: ['#98537B', '#E4B5C4'] },
  { code: 'ULV', name: 'Ulveth', cultureId: 'yulvek', colors: ['#6E7540', '#D8D5A0'] },
] as const;
export type CountryCode = typeof countries[number]['code'];
export function getCountry(code: string) {
  const country = countries.find((entry) => entry.code === code);
  if (!country) throw new RangeError(`Unknown fictional country code: ${code}`);
  return country;
}

export function getCulture(id: string): Culture {
  const culture = cultures.find((entry) => entry.id === id);
  if (!culture) throw new RangeError(`Unknown fictional culture: ${id}`);
  return culture;
}
