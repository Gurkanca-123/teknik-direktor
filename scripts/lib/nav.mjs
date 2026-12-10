export async function openScreen(page, name) {
  if (name === 'Transfer') {
    const desktopTransfer = page.getByTestId('nav-transfer-desktop');
    if (await desktopTransfer.isVisible()) {
      await desktopTransfer.click();
      return;
    }
    const more = page.getByRole('button', { name: 'Daha', exact: true });
    if (await more.isVisible()) await more.click();
    const extraTransfer = page.getByTestId('nav-transfer-extra');
    await extraTransfer.waitFor({ state: 'visible' });
    await extraTransfer.click();
    return;
  }
  const desktop = page.locator('.desktop-nav').getByRole('button', { name, exact: true });
  if (await desktop.count() === 1 && await desktop.isVisible()) {
    await desktop.click();
    return;
  }
  const mobile = page.locator('.mobile-nav').getByRole('button', { name, exact: true });
  if (await mobile.count() === 1 && await mobile.isVisible()) {
    await mobile.click();
    return;
  }
  const extra = page.locator('.extra-nav').getByRole('button', { name, exact: true });
  if (await extra.count() === 1 && await extra.isVisible()) {
    await extra.click();
    return;
  }
  const more = page.getByRole('button', { name: 'Daha', exact: true });
  if (await more.count() !== 1 || !await more.isVisible()) {
    throw new Error(`"${name}" ekranı için görünür gezinme düğmesi bulunamadı.`);
  }
  await more.click();
  const extraScreen = page.locator('.extra-nav').getByRole('button', { name, exact: true });
  await extraScreen.waitFor({ state: 'visible' });
  await extraScreen.click();
}

/** Bir gün ilerletir; maç günüyse ana sayfadaki şeritten maçı hızlı oynatır (takvim maçsız geçmez). */
export async function advanceDay(page) {
  const next = page.locator('[data-shell-next]');
  if ((await next.getAttribute('class'))?.includes('matchday-next')) {
    await next.click();
    await page.locator('[data-matchday-banner] [data-quick-play]').click();
    await page.locator('.match-day').waitFor();
    return 'played';
  }
  await next.click();
  return 'advanced';
}
