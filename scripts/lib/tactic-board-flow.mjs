// Taktik tahtası E2E: dokun-seç ile yer değiştirme, yedekten ilk 11'e alma, masaüstünde sürükle-bırak.
async function boardMessage(page) {
  return (await page.locator('.board-message').innerText()).trim();
}

export async function exerciseTacticBoard(page, viewport) {
  await page.locator('[data-testid="tactic-pitch"]').waitFor();
  await page.locator('[data-board-tab="squad"]').click();
  if (await page.locator('[data-drop-slot]').count() !== 11) throw new Error('Sahada 11 yuva yok.');
  for (const text of ['Takım puanı', 'Diziliş']) {
    if (!(await page.locator('.board-footer').innerText()).includes(text)) {
      throw new Error(`Taktik alt göstergesi eksik: ${text}`);
    }
  }
  const centres = page.locator('[data-drop-slot^="DC-"] .board-card');
  const firstBefore = await centres.nth(0).getAttribute('data-board-player');
  const secondBefore = await centres.nth(1).getAttribute('data-board-player');
  await centres.nth(0).click();
  if (!(await page.locator('.board-card.picked').count())) throw new Error('Seçilen kart vurgulanmadı.');
  if (!(await page.locator('.board-card.suggested').count())) throw new Error('Mevkiye uygun öneri vurgusu yok.');
  await page.locator('[data-drop-slot^="DC-"] .board-card').nth(1).click();
  if (await boardMessage(page) !== 'Kadro güncellendi.') {
    throw new Error(`Yer değiştirme başarısız: ${await boardMessage(page)}`);
  }
  const firstAfter = await page.locator('[data-drop-slot^="DC-"] .board-card').nth(0).getAttribute('data-board-player');
  if (firstAfter !== secondBefore || firstBefore === secondBefore) throw new Error('Stoperler yer değiştirmedi.');
  const benchCard = page.locator('[data-drop-zone="bench"] .board-card').first();
  const benchId = await benchCard.getAttribute('data-board-player');
  await benchCard.click();
  await page.locator('[data-drop-slot^="DC-"] .board-card').nth(0).click();
  const message = await boardMessage(page);
  if (message === 'Kadro güncellendi.') {
    const placed = await page.locator('[data-drop-slot^="DC-"] .board-card').nth(0).getAttribute('data-board-player');
    if (placed !== benchId) throw new Error('Yedek oyuncu ilk 11 yuvasına geçmedi.');
  } else if (!message) throw new Error('Yedekten alma sonucu bildirilmedi.');
  if (viewport.width >= 1000) {
    const source = page.locator('[data-drop-slot^="DC-"] .board-card').nth(1);
    const sourceId = await source.getAttribute('data-board-player');
    await source.dragTo(page.locator('[data-drop-slot^="DC-"]').nth(0));
    const dropped = await page.locator('[data-drop-slot^="DC-"] .board-card').nth(0).getAttribute('data-board-player');
    if (dropped !== sourceId) throw new Error('Sürükle-bırak ile yer değiştirme olmadı.');
  }
  const recommended = page.locator('[data-recommend-player]');
  if (!(await recommended.count())) throw new Error('Önerilen yedekler bölümü yok.');
  if (!/%\d+/.test(await recommended.first().innerText())) throw new Error('Önerilen yedekte uyum yüzdesi yok.');
  await recommended.first().click();
  if (!(await page.locator('.rec-row.picked').count())) throw new Error('Önerilen yedek seçilemedi.');
  await recommended.first().click();
  const pitch = page.locator('[data-testid="tactic-pitch"]');
  const original = await pitch.getAttribute('data-formation');
  const other = original === '4-3-3' ? '4-4-2' : '4-3-3';
  await page.locator('[data-board-tab="formation"]').click();
  await page.locator(`.formation-tile[data-formation-pick="${other}"]`).click();
  if (await pitch.getAttribute('data-formation') !== other) throw new Error('Saha yeni dizilişe geçmedi.');
  const recalc = page.locator('[data-recalc]');
  await recalc.waitFor({ state: 'visible' });
  await page.waitForFunction(() => document.querySelector('[data-recalc]')?.textContent?.includes('takım puanı'));
  if (!(await recalc.innerText()).includes(`→ ${other}`)) throw new Error('Diziliş geri bildirimi eksik.');
  await page.screenshot({ path: `screenshots-out/taktik-dizilis-${viewport.width}x${viewport.height}.png` });
  await page.locator(`.formation-tile[data-formation-pick="${original}"]`).click();
  await page.locator('[data-board-tab="squad"]').click();
  await page.locator('[data-board-tab="instructions"]').click();
  const press = page.locator('[data-instruction="press_intensity"]');
  const originalPress = await press.inputValue();
  await press.evaluate((input) => { input.value = '100'; input.dispatchEvent(new Event('input', { bubbles: true })); });
  const preview = await page.locator('[data-effect-preview="press_intensity"]').innerText();
  if (!/Yorgunluk \+%\d/.test(preview)) throw new Error(`Pres etki önizlemesi yok: ${preview}`);
  await page.locator('[data-effect-preview="press_intensity"]').scrollIntoViewIfNeeded();
  await page.screenshot({ path: `screenshots-out/taktik-etki-${viewport.width}x${viewport.height}.png` });
  await press.evaluate((input, value) => {
    input.value = value; input.dispatchEvent(new Event('input', { bubbles: true }));
  }, originalPress);
  await page.locator('[data-board-tab="squad"]').click();
}
