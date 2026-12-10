function icon(path: string): string {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" focusable="false">`
    + `<path d="${path}" /></svg>`;
}

const destinations = [
  ['home', 'Ana sayfa'], ['squad', 'Kadro'], ['lineup', 'İlk 11'],
  ['tactics', 'Taktik'], ['match-day', 'Maç günü'], ['fixtures', 'Fikstür'],
  ['table', 'Lig tablosu'], ['cup', 'Kupa'], ['clubs', 'Kulüpler'], ['transfer', 'Transfer'],
  ['training', 'Antrenman'], ['finance', 'Finans'],
] as const;

function desktopNavigation(): string {
  return `<nav class="desktop-nav" aria-label="Sayfalar">${destinations.map(([page, label]) =>
    `<button data-page="${page}" ${page === 'transfer' ? 'data-testid="nav-transfer-desktop"' : ''} `
    + `aria-label="${label}">${label}</button>`).join('')}</nav>`;
}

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
    + `<button data-page="home" aria-label="Ana sayfa">${icon('M3 10.5L12 3l9 7.5M5 9v12h14V9')}<span>Ana sayfa</span></button>`
    + `<button data-page="squad" aria-label="Kadro">${icon('M16 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2m6-10a4 4 0 100-8 4 4 0 000 8m6 2a4 4 0 014 4v2m-2-10a4 4 0 100-8')}<span>Kadro</span></button>`
    + `<button data-page="tactics" aria-label="Taktik">${icon('M4 6h16M4 12h16M4 18h16M8 4v4m8 2v4m-5 2v4')}<span>Taktik</span></button>`
    + `<button data-page="fixtures" aria-label="Fikstür">${icon('M4 4h16v17H4zM8 2v4m8-4v4M4 9h16')}<span>Fikstür</span></button>`
    + `<button data-page="table" aria-label="Lig tablosu">${icon('M3 20h18M5 16V9m7 7V4m7 12v-5')}<span>Lig</span></button>`
    + '<button data-page="more" aria-expanded="false">Daha</button></nav>'
    + '<nav class="extra-nav" aria-label="Diğer ekranlar" hidden>'
    + '<button data-page="lineup" aria-label="İlk 11">İlk 11</button>'
    + '<button data-page="match-day" aria-label="Maç günü">Maç günü</button>'
    + '<button data-page="cup" aria-label="Kupa">Kupa</button>'
    + '<button data-page="clubs" aria-label="Kulüpler">Kulüpler</button>'
    + '<button data-page="transfer" data-testid="nav-transfer-extra" aria-label="Transfer">Transfer</button>'
    + '<button data-page="training" aria-label="Antrenman">Antrenman</button>'
    + '<button data-page="finance" aria-label="Finans">Finans</button>'
    + '</nav></div>';
}
