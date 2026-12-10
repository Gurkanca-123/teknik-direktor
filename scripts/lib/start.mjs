// Açılış ekranından yeni kariyer başlatır (tohum "Gelişmiş" altında).
export async function startCareer(page, seed) {
  await page.locator('.title-screen').waitFor();
  await page.locator('.title-advanced summary').click();
  await page.getByLabel('Kariyer tohumu').fill(seed);
  await page.locator('#start').click();
}
