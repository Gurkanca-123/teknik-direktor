import { spawn } from 'node:child_process';
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

function run(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, options);
    child.on('error', reject);
    child.on('exit', (code) => code === 0
      ? resolve()
      : reject(new Error(`${command} exited with code ${code}`)));
  });
}

await run('npm', ['run', 'build']);
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview',
  '--host', '127.0.0.1', '--port', '4174', '--strictPort'], { stdio: 'inherit' });
try {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      if ((await fetch('http://127.0.0.1:4174')).ok) break;
    } catch { /* preview server is starting */ }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  await mkdir('screenshots-out', { recursive: true });
  const browser = await chromium.launch({
    executablePath: '/home/box/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
    headless: true,
    args: ['--no-zygote', '--disable-setuid-sandbox'],
  });
  try {
    for (const viewport of [{ width: 360, height: 800 }, { width: 1366, height: 768 }]) {
      const page = await browser.newPage({ viewport });
      await page.goto('http://127.0.0.1:4174');
      await page.getByLabel('Kariyer tohumu').fill('stage3-ui');
      await page.getByRole('button', { name: 'Yeni kariyer başlat' }).click();
      await page.getByRole('button', { name: 'Kulübü seç ve devam et' }).click();
      if (viewport.width < 1000) await page.getByRole('button', { name: 'Daha' }).click();
      await page.getByRole('button', { name: 'Kulüpler' }).click();
      await page.locator('.club-row').first().click();
      await page.getByRole('button', { name: 'Kadroya git' }).click();
      await page.screenshot({
        path: `screenshots-out/kadro-${viewport.width}x${viewport.height}.png`, fullPage: true,
      });
      await page.locator('[data-player]').first().click();
      await page.screenshot({
        path: `screenshots-out/oyuncu-karti-${viewport.width}x${viewport.height}.png`,
        fullPage: true,
      });
      await page.getByRole('button', { name: 'İlk 11' }).click();
      await page.getByRole('button', { name: 'Otomatik seç' }).click();
      await page.screenshot({
        path: `screenshots-out/ilk11-${viewport.width}x${viewport.height}.png`,
        fullPage: true,
      });
      await page.close();
    }
  } finally {
    await browser.close();
  }
} finally {
  server.kill('SIGTERM');
}
