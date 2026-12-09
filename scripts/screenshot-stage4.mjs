import { spawn } from 'node:child_process';
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

function run(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, options);
    child.on('error', reject);
    child.on('exit', (code) => code === 0 ? resolve() : reject(new Error(`${command}: ${code}`)));
  });
}

await run('npm', ['run', 'build']);
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host',
  '127.0.0.1', '--port', '4174', '--strictPort'], { stdio: 'inherit' });
try {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try { if ((await fetch('http://127.0.0.1:4174')).ok) break; } catch { /* server warming */ }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  await mkdir('screenshots-out', { recursive: true });
  const browser = await chromium.launch({
    executablePath: '/home/box/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
    headless: true, args: ['--no-zygote', '--disable-setuid-sandbox'],
  });
  try {
    for (const viewport of [{ width: 360, height: 800 }, { width: 1366, height: 768 }]) {
      const page = await browser.newPage({ viewport });
      await page.goto('http://127.0.0.1:4174');
      await page.getByLabel('Kariyer tohumu').fill('stage4-ui');
      await page.getByRole('button', { name: 'Yeni kariyer başlat' }).click();
      await page.getByLabel('Yöneteceğin kulüp').selectOption({ index: 0 });
      await page.getByRole('button', { name: 'Kulübü seç ve devam et' }).click();
      await page.screenshot({
        path: `screenshots-out/ana-sayfa-${viewport.width}x${viewport.height}.png`, fullPage: true,
      });
      await page.getByRole('button', { name: 'Kadro', exact: true }).click();
      await page.screenshot({
        path: `screenshots-out/kadro-${viewport.width}x${viewport.height}.png`, fullPage: true,
      });
      await page.getByRole('button', { name: 'İlk 11' }).click();
      await page.getByRole('button', { name: 'Otomatik seç' }).click();
      await page.getByRole('button', { name: 'Taktik' }).click();
      await page.screenshot({
        path: `screenshots-out/taktik-${viewport.width}x${viewport.height}.png`, fullPage: true,
      });
      await page.getByRole('button', { name: 'Maç günü' }).click();
      await page.screenshot({
        path: `screenshots-out/mac-gunu-${viewport.width}x${viewport.height}.png`, fullPage: true,
      });
      await page.locator('#play-match').click();
      await page.getByText('Neden?', { exact: true }).waitFor();
      await page.getByText(/Hafta 6\/46/).waitFor();
      await page.screenshot({
        path: `screenshots-out/sonuc-neden-${viewport.width}x${viewport.height}.png`, fullPage: true,
      });
      await page.getByRole('button', { name: 'Lig tablosu' }).click();
      await page.screenshot({
        path: `screenshots-out/tablo-${viewport.width}x${viewport.height}.png`, fullPage: true,
      });
      await page.getByRole('button', { name: 'Maç günü' }).click();
      for (let week = 0; week < 3; week += 1) {
        await page.locator('#play-match').click();
      }
      await page.getByRole('button', { name: 'Kupa', exact: true }).click();
      await page.getByRole('heading', { name: 'Ulusal kupa' }).waitFor();
      await page.screenshot({
        path: `screenshots-out/kupa-${viewport.width}x${viewport.height}.png`, fullPage: true,
      });
      await page.close();
    }
  } finally { await browser.close(); }
} finally { server.kill('SIGTERM'); }
