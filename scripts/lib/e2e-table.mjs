export async function tableSnapshot(page) {
  return page.locator('.standings-table tbody tr').evaluateAll((rows) => rows.map((row) => {
    const cell = (label) => Number(row.querySelector(`[data-label="${label}"]`).textContent.trim());
    const club = row.querySelector('[data-label="Kulüp"]');
    return {
      club: club.textContent.trim(), clubId: club.querySelector('[data-club]').dataset.club,
      played: cell('Oynanan'), wins: cell('Galibiyet'), draws: cell('Beraberlik'),
      losses: cell('Mağlubiyet'), points: cell('Puan'), difference: cell('Averaj'),
      goalsFor: cell('Attığı gol'),
    };
  }));
}

export async function assertNoHorizontalOverflow(page, width) {
  const overflow = await page.evaluate(() => ({
    page: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    app: document.querySelector('#app').scrollWidth > document.querySelector('#app').clientWidth,
  }));
  if (overflow.page || overflow.app) throw new Error(`${width}px görünümde yatay taşma var.`);
}

export function assertStandings(rows, screen) {
  if (!rows.length) throw new Error(`${screen}: lig tablosunda kulüp satırı bulunamadı.`);
  rows.forEach((row) => {
    if (row.points !== 3 * row.wins + row.draws) {
      throw new Error(`${screen}: ${row.club} puanı ${row.points}; 3G+B=${3 * row.wins + row.draws}.`);
    }
    if (row.played !== row.wins + row.draws + row.losses) {
      throw new Error(`${screen}: ${row.club} oynanan maç toplamı tutarsız.`);
    }
  });
  for (let index = 1; index < rows.length; index += 1) {
    const previous = rows[index - 1];
    const current = rows[index];
    const ordered = previous.points > current.points
      || previous.points === current.points && previous.difference > current.difference
      || previous.points === current.points && previous.difference === current.difference
        && previous.goalsFor > current.goalsFor
      || previous.points === current.points && previous.difference === current.difference
        && previous.goalsFor === current.goalsFor
        && previous.clubId.localeCompare(current.clubId) <= 0;
    if (!ordered) throw new Error(`${screen}: kulüp satırları puan/averaj sırasına uymuyor.`);
  }
}
