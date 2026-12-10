/** Maç günü şeridini doğrular: takvim maç oynanmadan ilerlemez, iki seçenek görünür. */
export async function assertMatchDayStops(page, screenshotPath) {
  const banner = page.locator('[data-matchday-banner]');
  await banner.waitFor();
  if (!await banner.getByRole('button', { name: 'Maçı izle' }).isVisible()
    || !await banner.getByRole('button', { name: 'Maçı oyna (hızlı)' }).isVisible()) {
    throw new Error('Maç günü şeridinde "Maçı izle" / "Maçı oyna (hızlı)" görünmüyor.');
  }
  const date = async () => page.locator('.app-bar small').textContent();
  const before = await date();
  if (!before.includes('Cmt')) throw new Error(`Maç günü cumartesi değil: ${before}`);
  const next = page.locator('[data-shell-next]');
  if (!(await next.textContent()).includes('Maç günü')) throw new Error('Üst çubuk maç gününü göstermiyor.');
  await next.click();
  await banner.waitFor();
  if ((await date()) !== before) throw new Error('Takvim maç oynanmadan ilerledi.');
  if (screenshotPath) await page.screenshot({ path: screenshotPath, fullPage: false });
}
