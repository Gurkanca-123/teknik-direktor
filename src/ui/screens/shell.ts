function icon(path: string): string {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" focusable="false">`
    + `<path d="${path}" /></svg>`;
}

export function appShell(
  clubName: string,
  date: string,
  status: string,
  legacyNavigation: string,
  content: string,
): string {
  return `<div class="app-shell"><header class="app-bar">`
    + `<button aria-label="Geri" data-shell-back>${icon('M15 18l-6-6 6-6')}</button>`
    + `<button aria-label="Ana sayfa" data-shell-home>${icon('M3 10.5L12 3l9 7.5M5 9v12h14V9M9 21v-7h6v7')}</button>`
    + `<div class="club-heading"><strong>${clubName}</strong><small>${date} · ${status}</small></div>`
    + `<button class="primary" data-shell-next>İleri (1 gün) ${icon('M9 18l6-6-6-6')}</button></header>`
    + `<aside class="side-nav">${legacyNavigation}</aside>`
    + `<main class="screen-content">${content}</main>`
    + '<nav class="mobile-nav" aria-label="Ana gezinme">'
    + `<button data-page="home">${icon('M3 10.5L12 3l9 7.5M5 9v12h14V9')}Ana sayfa</button>`
    + `<button data-page="squad">${icon('M16 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2m6-10a4 4 0 100-8 4 4 0 000 8m6 2a4 4 0 014 4v2m-2-10a4 4 0 100-8')}Kadro</button>`
    + `<button data-page="tactics">${icon('M4 6h16M4 12h16M4 18h16M8 4v4m8 2v4m-5 2v4')}Taktik</button>`
    + `<button data-page="fixtures">${icon('M4 4h16v17H4zM8 2v4m8-4v4M4 9h16')}Fikstür</button>`
    + `<button data-page="table">${icon('M3 20h18M5 16V9m7 7V4m7 12v-5')}Lig tablosu</button>`
    + '<button data-page="more">Daha</button></nav>'
    + '<nav class="extra-nav" aria-label="Diğer ekranlar" hidden>'
    + '<button data-page="lineup">İlk 11</button><button data-page="match-day">Maç günü</button>'
    + `<button data-page="cup">${icon('M7 4h10v5a5 5 0 01-10 0V4m0 2H4v2a4 4 0 004 4m9-6h3v2a4 4 0 01-4 4m-4 1v4m-4 3h8m-6-3h4')}Kupa</button>`
    + '<button data-page="clubs">Kulüpler</button></nav></div>';
}
