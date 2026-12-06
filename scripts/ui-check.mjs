import { spawn } from 'node:child_process';
import { chromium } from 'playwright';
import { readdir } from 'node:fs/promises';

function run(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, options);
    child.on('error', reject);
    child.on('exit', (code) => code === 0 ? resolve() : reject(new Error(`${command} exited with code ${code}`)));
  });
}

await run('npm', ['run', 'build']);
const assets = await readdir('dist/assets');
const script = assets.find((file) => /^index-.*\.js$/.test(file));
const style = assets.find((file) => /^index-.*\.css$/.test(file));
if (!script || !style) throw new Error('Production UI assets were not built.');
const browser = await chromium.launch({ executablePath: '/home/box/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell', headless: true, args: ['--no-zygote', '--disable-setuid-sandbox'] });
try {
  for (const viewport of [{ width: 360, height: 800 }, { width: 1366, height: 768 }]) {
    const page = await browser.newPage({ viewport });
    await page.setContent('<!doctype html><html lang="tr"><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><main id="app"></main></body></html>');
    await page.addStyleTag({ path: `dist/assets/${style}` });
    await page.addScriptTag({ path: `dist/assets/${script}` });
    await page.getByLabel('Kariyer tohumu').fill('ui-acceptance');
    let clicks = 0;
    const click = async (locator) => { await locator.click(); clicks += 1; };
    await click(page.getByRole('button', { name: 'Yeni kariyer başlat' }));
    await page.getByRole('heading', { name: 'Birlik Ligi' }).waitFor();
    if (clicks > 3) throw new Error(`Seed girişinden lig tablosuna ${clicks} gerçek tıklama gerekti (en çok 3).`);
    const dimensions = await page.evaluate(() => {
      const pageOverflow = document.documentElement.scrollWidth > document.documentElement.clientWidth;
      const wrappers = [...document.querySelectorAll('.table-wrap')].map((element) => {
        const style = getComputedStyle(element);
        return { fits: element.scrollWidth <= element.clientWidth, scrollable: style.overflowX === 'auto' || style.overflowX === 'scroll' };
      });
      const tables = [...document.querySelectorAll('table')].map((table) => {
        const wrapper = table.closest('.table-wrap');
        return { fitsContainer: !wrapper || table.scrollWidth <= wrapper.clientWidth,
          scrollableWrapper: !!wrapper && ['auto', 'scroll'].includes(getComputedStyle(wrapper).overflowX) };
      });
      return { pageOverflow, wrappers, tables };
    });
    if (dimensions.pageOverflow) throw new Error(`Sayfa yatay taşıyor (${viewport.width}px görünüm).`);
    if (dimensions.wrappers.some((wrapper) => !wrapper.fits && !wrapper.scrollable)) throw new Error('Tablo kapsayıcısı taşmayı kaydırarak yönetmiyor.');
    if (dimensions.tables.some((table) => !table.fitsContainer && !table.scrollableWrapper)) throw new Error('Tablo kapsayıcıdan taşıyor ve kapsayıcı yatay kaydırılabilir değil.');
    // .table-wrap uses overflow-x:auto: a wide table may scroll inside its wrapper, while the page itself must never overflow.
    await page.getByRole('button', { name: 'Kulüpler' }).click();
    await page.locator('.club-row').first().click();
    await page.getByRole('button', { name: 'Kadroya git' }).click();
    await page.locator('[data-player]').first().click();
    await page.locator('.player-card h1').waitFor();
    if (await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)) throw new Error(`Oyuncu kartı sayfayı yatay taşırıyor (${viewport.width}px).`);
    await page.getByRole('button', { name: 'İlk 11' }).click();
    await page.getByRole('heading', { name: 'İlk 11 ve yedekler' }).waitFor();
    await page.getByRole('button', { name: 'Otomatik seç' }).click();
    if (!await page.locator('.pitch-slot').count()) throw new Error('İlk 11 saha yuvaları açılmadı.');
    if (await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)) throw new Error(`İlk 11 sayfayı yatay taşırıyor (${viewport.width}px).`);
    await page.close();
  }
} finally { await browser.close(); }
