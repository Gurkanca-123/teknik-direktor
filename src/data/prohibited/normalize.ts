const suffixes = new Set('fk sk spor sport kulubu club cf fc ac as sc united utd city athletic atletico real sporting olympic ss calcio kv if bk'.split(' '));

export interface NormalizedName {
  key: string;
  tokens: string[];
}

export function normalizeName(input: string): NormalizedName {
  let text = input.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('tr');
  text = text.replace(/[ç]/g, 'c').replace(/[ğ]/g, 'g').replace(/[ı]/g, 'i').replace(/[ö]/g, 'o')
    .replace(/[ş]/g, 's').replace(/[ü]/g, 'u').replace(/[â]/g, 'a').replace(/[î]/g, 'i').replace(/[û]/g, 'u')
    .replace(/ß/g, 'ss').replace(/æ/g, 'ae').replace(/ø/g, 'o').replace(/å/g, 'a').replace(/ł/g, 'l');
  text = text.replace(/[^\p{L}\p{N}]+/gu, ' ').trim().replace(/\s+/g, ' ');
  const original = text;
  let tokens = text ? text.split(' ') : [];
  let changed = true;
  while (changed && tokens.length > 1) {
    changed = false;
    for (const index of [0, tokens.length - 1]) {
      const token = tokens[index]!;
      if (suffixes.has(token) || /^(18[5-9]\d|19\d\d|20\d\d)$/.test(token)) {
        tokens = tokens.filter((_, tokenIndex) => tokenIndex !== index);
        changed = true;
        break;
      }
    }
  }
  if (tokens.length === 0) tokens = original.split(' ').filter(Boolean);
  return { key: tokens.join(''), tokens };
}

export function levenshtein(left: string, right: string): number {
  let previous = Array.from({ length: right.length + 1 }, (_, index) => index);
  for (let i = 1; i <= left.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= right.length; j += 1) {
      current[j] = Math.min(current[j - 1]! + 1, previous[j]! + 1, previous[j - 1]! + Number(left[i - 1] !== right[j - 1]));
    }
    previous = current;
  }
  return previous[right.length]!;
}

export function phoneticKey(value: string): string {
  let text = value.replace(/ph/g, 'f').replace(/th/g, 't').replace(/ch/g, 'c').replace(/sh/g, 's')
    .replace(/ck/g, 'k').replace(/qu/g, 'k').replace(/q/g, 'k').replace(/w/g, 'v').replace(/x/g, 'ks')
    .replace(/y/g, 'i').replace(/j/g, 'c').replace(/z/g, 's').replace(/gh/g, 'g');
  const groups: Record<string, string> = { b: 'B', p: 'B', c: 'S', s: 'S', d: 'D', t: 'D', g: 'K', k: 'K', v: 'F', f: 'F', l: 'L', r: 'L', m: 'M', n: 'M' };
  let result = '';
  for (const char of text) {
    const mapped = 'aeiou'.includes(char) ? (result.length === 0 ? 'A' : '') : (groups[char] ?? (char === 'h' ? '' : char.toUpperCase()));
    if (mapped && mapped !== result.at(-1)) result += mapped;
  }
  return result.slice(0, 6);
}
