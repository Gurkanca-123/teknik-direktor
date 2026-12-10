import { spawn } from 'node:child_process';
import { pickClub, startCareer } from './lib/start.mjs';
import { chromium } from 'playwright';
import { advanceDay, openScreen } from './lib/nav.mjs';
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
      await page.screenshot({ path: `screenshots-out/giris-${viewport.width}x${viewport.height}.png` });
      await startCareer(page, 'stage4-ui');
      await page.getByRole('heading', { name: 'Kulübünü seç' }).waitFor();
      await page.screenshot({
        path: `screenshots-out/kulup-secimi-${viewport.width}x${viewport.height}.png`, fullPage: true,
      });
      await pickClub(page);
      await page.screenshot({
        path: `screenshots-out/ana-sayfa-${viewport.width}x${viewport.height}.png`, fullPage: true,
      });
      await openScreen(page, 'Antrenman');
      await page.locator('#training-focus').selectOption('attack');
      await page.locator('#training-intensity').selectOption('high');
      await page.getByRole('button', { name: 'Ayarları kaydet' }).click();
      await page.screenshot({
        path: `screenshots-out/antrenman-${viewport.width}x${viewport.height}.png`, fullPage: true,
      });
      await page.locator('[data-shell-home]').click();
      await openScreen(page, 'Transfer');
      await page.screenshot({
        path: `screenshots-out/transfer-pazar-${viewport.width}x${viewport.height}.png`, fullPage: true,
      });
      await page.locator('[data-squad-status]').scrollIntoViewIfNeeded();
      await page.screenshot({
        path: `screenshots-out/transfer-durum-${viewport.width}x${viewport.height}.png`,
      });
      await page.getByTestId('transfer-tab-offers').click();
      await page.screenshot({
        path: `screenshots-out/transfer-teklifler-${viewport.width}x${viewport.height}.png`, fullPage: true,
      });
      await page.locator('[data-shell-home]').click();
      await openScreen(page, 'Kadro');
      await page.locator('.squad-table [data-player]').first().click();
      await page.locator('[data-player-summary]').waitFor();
      await page.screenshot({
        path: `screenshots-out/oyuncu-detay-ozet-${viewport.width}x${viewport.height}.png`, fullPage: true,
      });
      await page.locator('[data-detailed-attributes] summary').click();
      await page.screenshot({
        path: `screenshots-out/oyuncu-detay-nitelikler-${viewport.width}x${viewport.height}.png`, fullPage: true,
      });
      await page.locator('[data-contract-open]').click();
      const contractSection = page.locator('section:has([data-contract-dialog])');
      await contractSection.scrollIntoViewIfNeeded();
      await contractSection.screenshot({
        path: `screenshots-out/sozlesme-${viewport.width}x${viewport.height}.png`,
      });
      await page.locator('[data-shell-back]').click();
      await openScreen(page, 'Kadro');
      await page.screenshot({
        path: `screenshots-out/kadro-${viewport.width}x${viewport.height}.png`, fullPage: true,
      });
      await openScreen(page, 'İlk 11');
      await page.getByRole('button', { name: 'Otomatik seç' }).click();
      await openScreen(page, 'Taktik');
      await page.screenshot({
        path: `screenshots-out/taktik-${viewport.width}x${viewport.height}.png`, fullPage: true,
      });
      await page.locator('[data-drop-slot] .board-card').first().click();
      await page.screenshot({
        path: `screenshots-out/taktik-secim-${viewport.width}x${viewport.height}.png`, fullPage: true,
      });
      await page.locator('[data-board-tab="instructions"]').click();
      await page.screenshot({
        path: `screenshots-out/taktik-talimatlar-${viewport.width}x${viewport.height}.png`, fullPage: true,
      });
      await page.locator('[data-board-tab="squad"]').click();
      await openScreen(page, 'Maç günü');
      await page.screenshot({
        path: `screenshots-out/mac-gunu-${viewport.width}x${viewport.height}.png`, fullPage: true,
      });
      await page.locator('#play-match').click();
      await page.getByText('Neden?', { exact: true }).waitFor();
      await page.getByText(/Hafta 6\/46/).waitFor();
      await page.screenshot({
        path: `screenshots-out/sonuc-neden-${viewport.width}x${viewport.height}.png`, fullPage: true,
      });
      await openScreen(page, 'Lig tablosu');
      await page.screenshot({
        path: `screenshots-out/tablo-${viewport.width}x${viewport.height}.png`, fullPage: true,
      });
      await page.locator('[data-shell-home]').click();
      await openScreen(page, 'Maç günü');
      for (let day = 0; day < 46 * 7 && !(await page.locator('[data-live-start]').count()); day += 1) {
        await page.locator('[data-shell-next]').click();
        if (await page.locator('.home-screen').count()) await openScreen(page, 'Maç günü');
      }
      const liveStart = page.locator('[data-live-start]').first();
      if (!(await liveStart.count())) { throw new Error('Canlı maç ekran görüntüsü için fikstür bulunamadı.'); }
      await liveStart.click();
      await page.getByTestId('live-pitch').waitFor();
      await page.waitForFunction(() => {
        const canvas = document.querySelector('[data-testid="live-pitch"]');
        const context = canvas instanceof HTMLCanvasElement ? canvas.getContext('2d') : null;
        return Boolean(context && context.getImageData(0, 0, canvas.width, canvas.height)
          .data.some((value) => value !== 0));
      });
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: `screenshots-out/canli-mac-${viewport.width}x${viewport.height}.png`, fullPage: true,
      });
      await page.getByRole('button', { name: '8×' }).click();
      await page.locator('[data-halftime]:not([hidden])').waitFor({ timeout: 30000 });
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: `screenshots-out/devre-arasi-${viewport.width}x${viewport.height}.png`, fullPage: true,
      });
      await page.getByRole('button', { name: 'Sonuca atla' }).click();
      await page.getByText('Neden?', { exact: true }).waitFor();
      await page.locator('[data-shell-home]').click();
      await openScreen(page, 'Maç günü');
      for (let week = 0; week < 3; week += 1) {
        await page.locator('#play-match').click();
      }
      await openScreen(page, 'Kupa');
      await page.getByRole('heading', { name: 'Ulusal kupa' }).waitFor();
      await page.screenshot({
        path: `screenshots-out/kupa-${viewport.width}x${viewport.height}.png`, fullPage: true,
      });
      await page.locator('[data-shell-home]').click();
      await page.locator('.management-card').scrollIntoViewIfNeeded();
      await page.locator('.management-card').screenshot({
        path: `screenshots-out/yonetim-${viewport.width}x${viewport.height}.png`,
      });
      await openScreen(page, 'Finans');
      await page.screenshot({
        path: `screenshots-out/finans-${viewport.width}x${viewport.height}.png`, fullPage: true,
      });
      await page.locator('[data-finance-period="season"]').click();
      await page.screenshot({
        path: `screenshots-out/finans-sezon-${viewport.width}x${viewport.height}.png`, fullPage: true,
      });
      await page.locator('[data-shell-home]').click();
      let capturedDevelopment = false;
      for (let week = 0; week < 30 && !capturedDevelopment; week += 1) {
        await openScreen(page, 'Kadro');
        const players = page.locator('.squad-table [data-player]');
        for (let index = 0; index < await players.count(); index += 1) {
          await players.nth(index).click();
          if (await page.locator('.attribute-change').count()) {
            await page.screenshot({
              path: `screenshots-out/oyuncu-karti-gelisim-${viewport.width}x${viewport.height}.png`,
              fullPage: true,
            });
            capturedDevelopment = true;
            break;
          }
          await page.locator('[data-shell-back]').click();
        }
        if (capturedDevelopment) break;
        for (let day = 0; day < 7; day += 1) {
          await advanceDay(page);
          if (await page.locator('.match-day').count()) await page.locator('[data-shell-home]').click();
        }
      }
      if (!capturedDevelopment) throw new Error('Gelişim oku içeren oyuncu kartı bulunamadı.');
      await page.close();
    }
  } finally { await browser.close(); }
} finally { server.kill('SIGTERM'); }
