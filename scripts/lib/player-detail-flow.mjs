import { openScreen } from './nav.mjs';

// Oyuncu detayı E2E: taktik tahtasında karta dokun → detay düğmesi → not çubukları, gelişim grafiği, ipuçları.
export async function exercisePlayerDetail(page, viewport) {
  await openScreen(page, 'Taktik');
  await page.locator('[data-board-tab="squad"]').click();
  await page.locator('[data-drop-slot] .board-card').first().click();
  const detail = page.locator('[data-board-detail]');
  await detail.waitFor();
  await detail.click();
  await page.locator('.player-card h1').waitFor();
  const points = Number(await page.locator('[data-dev-chart]').getAttribute('data-dev-points'));
  if (points < 2) throw new Error(`Gelişim grafiği için yeterli nokta yok: ${points}`);
  if (!(await page.locator('[data-dev-chart] svg polyline').count())) throw new Error('Gelişim grafiği çizilmedi.');
  const ratings = Number(await page.locator('[data-rating-bars]').getAttribute('data-rating-count'));
  if (ratings < 1 || ratings > 5) throw new Error(`Son maç notu sayısı hatalı: ${ratings}`);
  if (!(await page.locator('[data-trait-hints] li').count())) throw new Error('Karakter ipuçları yok.');
  if (/\b(professionalism|hiddenTraits)\b/.test(await page.locator('.player-card').innerText())) {
    throw new Error('Gizli alan adı ekranda.');
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: `screenshots-out/oyuncu-detay-${viewport.width}x${viewport.height}.png` });
  await page.locator('.player-insights').evaluate((element) => element.scrollIntoView({ block: 'start' }));
  await page.screenshot({ path: `screenshots-out/oyuncu-detay-grafik-${viewport.width}x${viewport.height}.png` });
  await page.locator('[data-shell-back]').click();
  await page.locator('[data-testid="tactic-pitch"]').waitFor();
}
