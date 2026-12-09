export async function openScreen(page, name) {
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
