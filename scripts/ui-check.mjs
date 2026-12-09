import { spawn } from 'node:child_process';
import { chromium } from 'playwright';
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
    await page.getByLabel('Kariyer tohumu').fill('ui-acceptance');
    let clicks = 0;
    const click = async (locator) => {
      await locator.click();
      clicks += 1;
    };
    await click(page.getByRole('button', { name: 'Yeni kariyer başlat' }));
    await page.getByRole('heading', { name: 'Kulübünü seç' }).waitFor();
    await click(page.getByRole('button', { name: 'Kulübü seç ve devam et' }));
    await page.locator('.home-screen').waitFor();
    await page.getByRole('button', { name: 'Lig tablosu' }).click();
    await page.getByRole('heading', { name: 'Lig tablosu' }).waitFor();
    await page.locator('[data-shell-home]').waitFor();
    await page.getByRole('button', { name: 'Geri' }).waitFor();
    await page.getByRole('button', { name: 'İleri (1 gün)' }).waitFor();
    if (clicks > 3) {
      throw new Error(`Seed girişinden lig tablosuna ${clicks} gerçek tıklama gerekti (en çok 3).`);
    }
    await assertNoHorizontalOverflow(page, 'Lig tablosu', viewport.width);
    await page.getByRole('button', { name: 'Kulüpler' }).click();
    await page.locator('.club-row').first().click();
    await page.getByRole('button', { name: 'Kadroya git' }).click();
    await page.locator('[data-player]').first().click();
    await page.locator('.player-card h1').waitFor();
    await assertNoHorizontalOverflow(page, 'Oyuncu kartı', viewport.width);
    await page.getByRole('button', { name: 'İlk 11' }).click();
    await page.getByRole('heading', { name: 'İlk 11 ve yedekler' }).waitFor();
    await page.getByRole('button', { name: 'Otomatik seç' }).click();
    if (!await page.locator('.pitch-slot').count()) throw new Error('İlk 11 saha yuvaları açılmadı.');
    await assertNoHorizontalOverflow(page, 'İlk 11', viewport.width);
    await page.getByRole('button', { name: 'Taktik' }).click();
    await page.getByRole('heading', { name: 'Taktik' }).waitFor();
    await assertNoHorizontalOverflow(page, 'Taktik', viewport.width);
    await page.getByRole('button', { name: 'Maç günü' }).click();
    await page.getByRole('heading', { name: 'Maç günü' }).waitFor();
    await assertNoHorizontalOverflow(page, 'Maç günü', viewport.width);
    await page.locator('#play-match').click();
    await page.getByText('Neden?', { exact: true }).waitFor();
    await page.getByText(/Hafta 6\/46/).waitFor();
    await assertNoHorizontalOverflow(page, 'Sonuç', viewport.width);
    await page.getByRole('button', { name: 'Lig tablosu' }).click();
    await assertNoHorizontalOverflow(page, 'Lig tablosu', viewport.width);
    await page.getByRole('button', { name: 'Fikstür' }).click();
    await assertNoHorizontalOverflow(page, 'Fikstür', viewport.width);
    if (consoleErrors.length) throw new Error(`UI konsol hatası: ${consoleErrors.join('; ')}`);
    await page.close();
  }
} finally { await browser.close(); }
