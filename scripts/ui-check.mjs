import { spawn } from 'node:child_process';
import { chromium } from 'playwright';
import { openScreen } from './lib/nav.mjs';
import { readdir } from 'node:fs/promises';

function run(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, options);
    child.on('error', reject);
    child.on('exit', (code) => code === 0
      ? resolve()
      : reject(new Error(`${command} exited with code ${code}`)));
  });
}

async function assertNoHorizontalOverflow(page, screen, width) {
  const overflow = await page.evaluate(() => ({
    page: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    tables: [...document.querySelectorAll('.table-wrap')]
      .some((container) => container.scrollWidth > container.clientWidth),
  }));
  if (overflow.page || overflow.tables) {
    throw new Error(`${screen} ekranı yatay taşıyor (${width}px görünüm).`);
  }
}

await run('npm', ['run', 'build']);
const assets = await readdir('dist/assets');
const script = assets.find((file) => /^index-.*\.js$/.test(file));
const style = assets.find((file) => /^index-.*\.css$/.test(file));
if (!script || !style) throw new Error('Production UI assets were not built.');
const browser = await chromium.launch({
  executablePath: '/home/box/.cache/ms-playwright/chromium_headless_shell-1255/'
    + 'chrome-headless-shell-linux64/chrome-headless-shell',
  headless: true,
  args: ['--no-zygote', '--disable-setuid-sandbox'],
});
try {
  for (const viewport of [{ width: 360, height: 800 }, { width: 1366, height: 768 }]) {
    const page = await browser.newPage({ viewport });
    const consoleErrors = [];
    page.on('console', (message) => {
      if (message.type() === 'error') consoleErrors.push(message.text());
    });
    await page.setContent('<!doctype html><html lang="tr"><head>'
      + '<meta name="viewport" content="width=device-width, initial-scale=1">'
      + '</head><body><main id="app"></main></body></html>');
    await page.addStyleTag({ path: `dist/assets/${style}` });
    await page.addScriptTag({ path: `dist/assets/${script}` });
    await page.locator('.title-screen').waitFor();
    await page.locator('.title-advanced summary').click();
    await page.getByLabel('Kariyer tohumu').fill('ui-acceptance');
    let clicks = 0;
    const click = async (locator) => {
      await locator.click();
      clicks += 1;
    };
    await click(page.locator('#start'));
    await page.getByRole('heading', { name: 'Kulübünü seç' }).waitFor();
    await assertNoHorizontalOverflow(page, 'Kulüp seçimi', viewport.width);
    await click(page.locator('[data-club-pick]').first());
    await click(page.getByRole('button', { name: 'Bu kulüple başla' }));
    await page.locator('.home-screen').waitFor();
    await page.locator('[data-next-match] .club-crest').first().waitFor();
    await assertNoHorizontalOverflow(page, 'Ana sayfa kartları', viewport.width);
    if (await page.locator('.home-kpis .kpi-tile').count() !== 4) throw new Error('Ana sayfada 4 önemli karo yok.');
    for (const [screen, heading] of [['Yönetim', 'Yönetim'], ['Ayarlar', 'Ayarlar']]) {
      await openScreen(page, screen);
      await page.getByRole('heading', { name: heading, exact: true }).waitFor();
      await assertNoHorizontalOverflow(page, screen, viewport.width);
    }
    if (viewport.width < 1000) {
      await page.getByRole('button', { name: 'Menü', exact: true }).click();
      const menuText = await page.locator('.extra-nav').innerText();
      for (const label of ['Transfer', 'Antrenman', 'Yönetim', 'Ayarlar']) {
        if (!menuText.includes(label)) throw new Error(`Menüde "${label}" etiketi yok.`);
      }
      await page.screenshot({ path: `screenshots-out/menu-${viewport.width}x${viewport.height}.png` });
      await page.getByRole('button', { name: 'Menü', exact: true }).click();
    }
    await page.locator('[data-shell-home]').click();
    await openScreen(page, 'Lig tablosu');
    await page.getByRole('heading', { name: 'Lig tablosu' }).waitFor();
    await page.locator('[data-shell-home]').waitFor();
    await page.getByRole('button', { name: 'Geri' }).waitFor();
    await page.getByRole('button', { name: 'İleri (1 gün)' }).waitFor();
    if (clicks > 3) {
      throw new Error(`Seed girişinden lig tablosuna ${clicks} gerçek tıklama gerekti (en çok 3).`);
    }
    await assertNoHorizontalOverflow(page, 'Lig tablosu', viewport.width);
    await openScreen(page, 'Kulüpler');
    await page.locator('.club-row').first().click();
    await page.getByRole('button', { name: 'Kadroya git' }).click();
    await page.locator('[data-player]').first().click();
    await page.locator('.player-card h1').waitFor();
    await assertNoHorizontalOverflow(page, 'Oyuncu kartı', viewport.width);
    await openScreen(page, 'İlk 11');
    await page.getByRole('heading', { name: 'İlk 11', exact: true }).waitFor();
    await page.getByRole('button', { name: 'Otomatik seç' }).click();
    if (await page.locator('[data-drop-slot] .board-card:not(.board-empty)').count() !== 11) {
      throw new Error('İlk 11 saha kartları açılmadı.');
    }
    await assertNoHorizontalOverflow(page, 'İlk 11', viewport.width);
    await openScreen(page, 'Taktik');
    await page.getByRole('heading', { name: 'Taktik' }).waitFor();
    await assertNoHorizontalOverflow(page, 'Taktik', viewport.width);
    for (const tab of ['formation', 'instructions', 'roles', 'squad']) {
      await page.locator(`[data-board-tab="${tab}"]`).click();
      await assertNoHorizontalOverflow(page, `Taktik ${tab}`, viewport.width);
    }
    await openScreen(page, 'Maç günü');
    await page.getByRole('heading', { name: 'Maç günü' }).waitFor();
    await assertNoHorizontalOverflow(page, 'Maç günü', viewport.width);
    await openScreen(page, 'Antrenman');
    await page.getByRole('heading', { name: 'Antrenman' }).waitFor();
    await assertNoHorizontalOverflow(page, 'Antrenman', viewport.width);
    await openScreen(page, 'Finans');
    await page.getByRole('heading', { name: 'Finans' }).waitFor();
    await assertNoHorizontalOverflow(page, 'Finans', viewport.width);
    await page.locator('[data-finance-period="season"]').click();
    await assertNoHorizontalOverflow(page, 'Finans sezonluk', viewport.width);
    await page.locator('[data-shell-home]').click();
    await page.locator('.management-card').waitFor();
    await assertNoHorizontalOverflow(page, 'Yönetim paneli', viewport.width);
    for (let day = 0; day < 50 && !(await page.locator('[data-live-start]').count()); day += 1) {
      await page.locator('[data-shell-next]').click();
      if (await page.locator('.home-screen').count()) await openScreen(page, 'Maç günü');
    }
    const liveStart = page.locator('[data-live-start]').first();
    if (!(await liveStart.count())) throw new Error('Canlı maç için kullanıcı fikstürü bulunamadı.');
    await liveStart.click();
    const pitch = page.getByTestId('live-pitch');
    await pitch.waitFor();
    await page.getByTestId('live-score').waitFor();
    await page.getByTestId('live-minute').waitFor();
    await page.waitForFunction(() => {
      const canvas = document.querySelector('[data-testid="live-pitch"]');
      if (!(canvas instanceof HTMLCanvasElement)) return false;
      const context = canvas.getContext('2d');
      if (!context) return false;
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
      return pixels.some((value) => value !== 0);
    });
    await assertNoHorizontalOverflow(page, 'Canlı maç', viewport.width);
    await page.getByRole('button', { name: 'Sonuca atla' }).click();
    await page.getByText('Neden?', { exact: true }).waitFor();
    await assertNoHorizontalOverflow(page, 'Canlı maç sonucu', viewport.width);
    await openScreen(page, 'Maç günü');
    await page.locator('#play-match').click();
    await page.getByText('Neden?', { exact: true }).waitFor();
    await page.getByText(/Hafta \d+\/46/).waitFor();
    await assertNoHorizontalOverflow(page, 'Sonuç', viewport.width);
    await openScreen(page, 'Lig tablosu');
    await assertNoHorizontalOverflow(page, 'Lig tablosu', viewport.width);
    await openScreen(page, 'Fikstür');
    await assertNoHorizontalOverflow(page, 'Fikstür', viewport.width);
    await openScreen(page, 'Transfer');
    await page.getByTestId('transfer-screen').waitFor();
    await assertNoHorizontalOverflow(page, 'Transfer', viewport.width);
    if (consoleErrors.length) throw new Error(`UI konsol hatası: ${consoleErrors.join('; ')}`);
    await page.close();
  }
} finally { await browser.close(); }
