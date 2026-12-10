import type { Club } from '../../data/generators/club';

/** Kurgusal arma: crestSeed'den türetilen kalkan, iki renk, desen ve kısaltma (dış varlık yok). */
const crestPalette: ReadonlyArray<readonly [string, string]> = [
  ['#1d4ed8', '#f8fafc'], ['#b91c1c', '#fde68a'], ['#15803d', '#f8fafc'], ['#7c3aed', '#fbbf24'],
  ['#0f766e', '#fef3c7'], ['#c2410c', '#1e293b'], ['#1e293b', '#facc15'], ['#be123c', '#e2e8f0'],
  ['#0369a1', '#fca5a5'], ['#4d7c0f', '#fef9c3'], ['#9333ea', '#e0f2fe'], ['#a16207', '#0f172a'],
];

function escapeText(value: string): string {
  return value.replace(/[&<>"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char]!);
}

export function crestColors(club: Pick<Club, 'crestSeed'>): readonly [string, string] {
  return crestPalette[Math.abs(club.crestSeed) % crestPalette.length] ?? crestPalette[0]!;
}

export function clubCrest(club: Pick<Club, 'id' | 'crestSeed' | 'shortName' | 'name'>, size = 64): string {
  const [main, accent] = crestColors(club);
  const variant = Math.floor(Math.abs(club.crestSeed) / crestPalette.length) % 4;
  const clip = `crest-${club.id.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const shield = 'M32 3 L58 11 V30 C58 46 47 56 32 61 C17 56 6 46 6 30 V11 Z';
  const pattern = variant === 0 ? `<rect x="26" y="0" width="12" height="64" fill="${accent}"/>`
    : variant === 1 ? `<path d="M0 20 L64 50 V64 L0 34 Z" fill="${accent}"/>`
      : variant === 2 ? `<rect x="0" y="22" width="64" height="12" fill="${accent}"/>`
        : `<path d="M6 26 L32 40 L58 26 V36 L32 50 L6 36 Z" fill="${accent}"/>`;
  const initials = escapeText((club.shortName || club.name).slice(0, 3).toLocaleUpperCase('tr'));
  return `<svg class="club-crest" width="${size}" height="${size}" viewBox="0 0 64 64" role="img" `
    + `aria-label="${escapeText(club.name)} arması">`
    + `<defs><clipPath id="${clip}"><path d="${shield}"/></clipPath></defs>`
    + `<g clip-path="url(#${clip})"><rect width="64" height="64" fill="${main}"/>${pattern}</g>`
    + `<path d="${shield}" fill="none" stroke="#f8fafc" stroke-width="2.5"/>`
    + `<circle cx="32" cy="15" r="3" fill="${accent}" stroke="#0f172a" stroke-width="1"/>`
    + `<text x="32" y="37" text-anchor="middle" font-size="13" font-weight="800" fill="#f8fafc" `
    + `stroke="#0f172a" stroke-width="2.4" paint-order="stroke">${initials}</text></svg>`;
}
