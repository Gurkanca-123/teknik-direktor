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
    await page.getByRole('button', { name: 'Yeni kariyer başlat' }).click();
    clicks += 1;
    if (clicks > 3) throw new Error('Seed girişinden lig tablosuna geçiş üç tıklamayı aştı.');
    await page.getByRole('heading', { name: 'Birlik Ligi' }).waitFor();
    const dimensions = await page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth }));
    if (dimensions.scrollWidth > dimensions.innerWidth) throw new Error(`Yatay taşma ${viewport.width}px görünümünde: ${dimensions.scrollWidth}px.`);
    await page.close();
  }
} finally { await browser.close(); }
