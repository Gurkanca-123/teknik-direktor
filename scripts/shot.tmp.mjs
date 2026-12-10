import { spawn } from 'node:child_process';
import { chromium } from 'playwright';
import { startCareer, pickClub } from './lib/start.mjs';
import { openScreen } from './lib/nav.mjs';
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', '4178', '--strictPort']);
try {
for (let i = 0; i < 40; i += 1) { try { if ((await fetch('http://127.0.0.1:4178')).ok) break; } catch {} await new Promise((r) => setTimeout(r, 250)); }
const browser = await chromium.launch({ executablePath: '/home/box/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome', headless: true, args: ['--no-zygote', '--disable-setuid-sandbox'] });
const page = await browser.newPage({ viewport: { width: 360, height: 800 } });
await page.goto('http://127.0.0.1:4178');
const btn = page.locator('#start');
const box = await btn.boundingBox();
await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
await page.screenshot({ path: '/workspace/td-round3/idle-title-360.png', clip: { x: 0, y: 250, width: 360, height: 200 } });
await page.mouse.down();
await page.waitForTimeout(150);
console.log(await btn.evaluate((el) => { const s = getComputedStyle(el); return [s.transform, s.filter].join(' | '); }));
await page.screenshot({ path: '/workspace/td-round3/press-title-360.png', clip: { x: 0, y: 250, width: 360, height: 200 } });
await page.mouse.up();
await startCareer(page, 'stage4-ui');
await pickClub(page);
await openScreen(page, 'Kadro');
await page.locator('.squad-table [data-player]').first().click();
const section = page.locator('section:has([data-contract-open])');
await section.scrollIntoViewIfNeeded();
await page.screenshot({ path: '/workspace/td-round3/player-actions-360.png' });
await browser.close();
} catch (e) { console.log(String(e).slice(0, 600)); }
server.kill();
