// Geliştirici yardımcı: önizleme sunucusunda Taktik ve Ana sayfa görüntüsü alır (coordinator kullanımı).
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';
import { openScreen } from './lib/nav.mjs';

const out = process.argv[2] ?? '/tmp';
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host',
  '127.0.0.1', '--port', '4179', '--strictPort'], { stdio: 'ignore' });
try {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try { if ((await fetch('http://127.0.0.1:4179')).ok) break; } catch { /* bekle */ }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  const browser = await chromium.launch({
    executablePath: '/home/box/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
    headless: true, args: ['--no-zygote', '--disable-setuid-sandbox'],
  });
  try {
    for (const viewport of [{ width: 360, height: 800 }, { width: 1366, height: 768 }]) {
      const page = await browser.newPage({ viewport });
      page.on('pageerror', (error) => console.error('PAGEERROR', error.message));
      await page.goto('http://127.0.0.1:4179');
      await page.getByLabel('Kariyer tohumu').fill('stage4-ui');
      await page.getByRole('button', { name: 'Yeni kariyer başlat' }).click();
      await page.getByLabel('Yöneteceğin kulüp').selectOption({ index: 0 });
      await page.getByRole('button', { name: 'Kulübü seç ve devam et' }).click();
      await page.locator('.home-screen').waitFor();
      await page.screenshot({ path: `${out}/home-${viewport.width}.png`, fullPage: true });
      await openScreen(page, 'Taktik');
      await page.locator('[data-testid="tactic-pitch"]').waitFor();
      await page.locator('[data-drop-slot] .board-card').first().click();
      await page.screenshot({ path: `${out}/tactic-${viewport.width}.png`, fullPage: true });
      await page.close();
    }
  } finally { await browser.close(); }
} finally { server.kill('SIGTERM'); }
