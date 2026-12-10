function icon(path: string): string {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" focusable="false">`
    + `<path d="${path}" /></svg>`;
}

/** Basit çizgi ikonları (kendi çizimimiz; dış varlık yok). */
const icons = {
  home: 'M3 10.5L12 3l9 7.5M5 9v12h14V9',
  squad: 'M16 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2m6-10a4 4 0 100-8 4 4 0 000 8m6 2a4 4 0 014 4v2m-2-10a4 4 0 100-8',
  tactics: 'M4 6h16M4 12h16M4 18h16M8 4v4m8 2v4m-5 2v4',
  match: 'M12 3a9 9 0 100 18 9 9 0 000-18m0 4l3 2.5-1 3.5h-4l-1-3.5zM3.5 10l5.5 0M15 10h5.5M10 15l-2 5m6-5l2 5',
  fixtures: 'M4 4h16v17H4zM8 2v4m8-4v4M4 9h16',
  table: 'M3 20h18M5 16V9m7 7V4m7 12v-5',
  lineup: 'M5 3h14v18H5zM5 12h14M12 3v4m0 10v4',
  cup: 'M7 4h10v5a5 5 0 01-10 0zM7 6H4a3 3 0 003 4m10-4h3a3 3 0 01-3 4M12 14v4m-4 3h8',
  clubs: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
  transfer: 'M4 8h13l-3-3m6 11H7l3 3',
  training: 'M6 7v10M18 7v10M3 10v4m18-4v4M6 12h12',
  finance: 'M12 2v20m5-16H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6',
  management: 'M4 21V5l8-3 8 3v16M9 21v-6h6v6M9 9h.01M15 9h.01',
  settings: 'M12 15a3 3 0 100-6 3 3 0 000 6m7.4-3a7.4 7.4 0 00-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 00-2-1.2L14.5 3h-5'
    + 'l-.4 2.6a7 7 0 00-2 1.2l-2.4-1-2 3.4 2 1.6a7.4 7.4 0 000 2.4l-2 1.6 2 3.4 2.4-1a7 7 0 002 1.2l.4 2.6h5l.4-2.6'
    + 'a7 7 0 002-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2',
  menu: 'M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z',
} as const;

type Destination = readonly [page: string, label: string, iconKey: keyof typeof icons];

const destinations: readonly Destination[] = [
  ['home', 'Ana sayfa', 'home'], ['squad', 'Kadro', 'squad'], ['lineup', 'İlk 11', 'lineup'],
  ['tactics', 'Taktik', 'tactics'], ['match-day', 'Maç günü', 'match'], ['fixtures', 'Fikstür', 'fixtures'],
  ['table', 'Lig tablosu', 'table'], ['cup', 'Kupa', 'cup'], ['clubs', 'Kulüpler', 'clubs'],
  ['transfer', 'Transfer', 'transfer'], ['training', 'Antrenman', 'training'], ['finance', 'Finans', 'finance'],
  ['management', 'Yönetim', 'management'], ['settings', 'Ayarlar', 'settings'],
];

/** Mobil menü grupları: "Daha" yerine ne olduğu belli başlıklar. */
const menuGroups: ReadonlyArray<readonly [title: string, pages: readonly string[]]> = [
  ['Kulüp', ['transfer', 'training', 'finance', 'management']],
  ['Rekabet', ['match-day', 'lineup', 'fixtures', 'table', 'cup', 'clubs']],
  ['Oyun', ['settings']],
];

function navButton([page, label, iconKey]: Destination, extra = ''): string {
  return `<button data-page="${page}" ${extra}aria-label="${label}">${icon(icons[iconKey])}`
    + `<span>${label}</span></button>`;
}

function desktopNavigation(): string {
  return `<nav class="desktop-nav" aria-label="Sayfalar">${destinations.map((item) =>
    navButton(item, item[0] === 'transfer' ? 'data-testid="nav-transfer-desktop" ' : '')).join('')}</nav>`;
}

function mobileMenu(): string {
  return '<nav class="extra-nav" aria-label="Diğer ekranlar" hidden>'
    + menuGroups.map(([title, pages]) => `<div class="menu-group"><p>${title}</p><div>${pages.map((page) => {
      const item = destinations.find((entry) => entry[0] === page)!;
      return navButton(item, page === 'transfer' ? 'data-testid="nav-transfer-extra" ' : '');
    }).join('')}</div></div>`).join('')
    + '</nav>';
}

const mobileTabs: readonly Destination[] = [
  ['home', 'Ana sayfa', 'home'], ['match-day', 'Maç günü', 'match'], ['tactics', 'Taktik', 'tactics'],
  ['squad', 'Kadro', 'squad'], ['transfer', 'Transfer', 'transfer'],
];

/** Alt çubukta kısa etiket; tam ad aria-label'da kalır. */
const shortLabels: Readonly<Record<string, string>> = { 'Ana sayfa': 'Ana', 'Maç günü': 'Maç' };

export function appShell(
  clubName: string,
  date: string,
  status: string,
  _legacyNavigation: string,
  content: string,
  matchDay = false,
): string {
  const next = matchDay
    ? `<button class="primary matchday-next" aria-label="Maç günü: önce maçı oyna" data-shell-next>Maç günü `
    : `<button class="primary" aria-label="İleri (1 gün)" data-shell-next>İleri (1 gün) `;
  return `<div class="app-shell"><header class="app-bar">`
    + `<button aria-label="Geri" data-shell-back>${icon('M15 18l-6-6 6-6')}</button>`
    + `<button aria-label="Ana sayfa" data-shell-home>${icon('M3 10.5L12 3l9 7.5M5 9v12h14V9M9 21v-7h6v7')}</button>`
    + `<div class="club-heading"><strong>${clubName}</strong><small>${date} · ${status}</small></div>`
    + next
    + `${icon('M9 18l6-6-6-6')}</button></header>`
    + `<aside class="side-nav">${desktopNavigation()}</aside>`
    + `<main class="screen-content">${content}</main>`
    + '<nav class="mobile-nav" aria-label="Ana gezinme">'
    + mobileTabs.map(([page, label, iconKey]) => `<button data-page="${page}" aria-label="${label}">`
      + `${icon(icons[iconKey])}<span>${shortLabels[label] ?? label}</span></button>`).join('')
    + '<button data-page="more" aria-expanded="false" aria-label="Menü" '
    + 'title="Antrenman, Finans, Yönetim, Fikstür, Lig, Ayarlar">'
    + `${icon(icons.menu)}<span>Menü</span></button></nav>`
    + mobileMenu() + '</div>';
}
