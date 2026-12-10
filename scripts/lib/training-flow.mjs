import { openScreen } from './nav.mjs';

export async function exerciseTraining(page) {
  await openScreen(page, 'Antrenman');
  await page.locator('#training-focus').selectOption('attack');
  await page.locator('#training-intensity').selectOption('high');
  await page.getByRole('button', { name: 'Ayarları kaydet' }).click();
  await page.locator('[data-individual-focus]').first().selectOption('physical');
  for (let day = 0; day < 14; day += 1) {
    await page.getByRole('button', { name: 'İleri (1 gün)' }).click();
  }
  await openScreen(page, 'Antrenman');
  await page.locator('.training-player').first().waitFor();
  if (!await page.locator('.development-hint').count()
    || !await page.locator('.training-condition').count()) {
    throw new Error('Antrenman gelişim ipucu veya kondisyonu görünmüyor.');
  }
  await page.locator('[data-shell-home]').click();
}

export async function dismissHomeNews(page) {
  await page.locator('[data-shell-home]').click();
  const button = page.locator('[data-news-dismiss]').first();
  if (!await button.count()) throw new Error('Kapatılacak kariyer haberi bulunamadı.');
  const text = await button.locator('..').innerText();
  await button.click();
  return text;
}
