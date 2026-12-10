/** Ana sayfa hızlı aksiyonları: her biri doğru ekrana ve denetime gider. */
export async function exerciseQuickActions(page) {
  const strip = page.locator('.quick-actions');
  await strip.waitFor();
  await strip.getByRole('button', { name: /Antrenman odağı/ }).click();
  await page.getByRole('heading', { name: 'Antrenman' }).waitFor();
  if (!await page.locator('#training-focus').evaluate((element) => element === document.activeElement)) {
    throw new Error('Antrenman odağı hızlı aksiyonu odak seçimine götürmedi.');
  }
  await page.locator('[data-shell-home]').click();
  await strip.getByRole('button', { name: /Sözleşme uzat/ }).click();
  await page.locator('.player-card h1').waitFor();
  await page.locator('[data-contract-dialog]:not([hidden])').waitFor();
  await page.locator('[data-shell-home]').click();
  await strip.getByRole('button', { name: /Transfer teklifi/ }).click();
  await page.getByTestId('transfer-tab-market').waitFor();
  if (await page.getByTestId('transfer-tab-market').getAttribute('aria-pressed') !== 'true') {
    throw new Error('Transfer teklifi hızlı aksiyonu pazar sekmesini açmadı.');
  }
  await page.locator('[data-shell-home]').click();
}
