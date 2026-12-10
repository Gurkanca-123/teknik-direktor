// Açılış ekranından yeni kariyer başlatır (tohum "Gelişmiş" altında).
export async function startCareer(page, seed) {
  await page.locator('.title-screen').waitFor();
  await page.locator('.title-advanced summary').click();
  await page.getByLabel('Kariyer tohumu').fill(seed);
  await page.locator('#start').click();
}

// Kulüp kartına dokunur, "Bu kulüple başla" ile onaylar. `eligible`: kadro büyüklüğü filtresi (isteğe bağlı).
export async function pickClub(page, eligible = () => true) {
  await page.getByRole('heading', { name: 'Kulübünü seç' }).waitFor();
  const cards = page.locator('[data-club-pick]');
  const sizes = await cards.evaluateAll((items) => items.map((item) => Number(item.dataset.rosterSize)));
  const index = Math.max(0, sizes.findIndex(eligible));
  await cards.nth(index).click();
  await page.getByRole('button', { name: 'Bu kulüple başla' }).click();
}
