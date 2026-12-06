import { spawn } from 'node:child_process';
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

function run(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, options);
    child.on('error', reject);
    child.on('exit', (code) => code === 0 ? resolve() : reject(new Error(`${command} exited with code ${code}`)));
  });
}

await run('npm', ['run', 'build']);
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', '4173', '--strictPort'], { stdio: 'inherit' });
try {
  let ready = false;
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try { if ((await fetch('http://127.0.0.1:4173')).ok) { ready = true; break; } } catch { /* server is starting */ }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  if (!ready) throw new Error('Vite preview server did not start.');
  await mkdir('screenshots-out', { recursive: true });
  const browser = await chromium.launch({ executablePath: '/home/box/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome', headless: true, args: ['--no-zygote', '--disable-setuid-sandbox'] });
  try {
    for (const viewport of [{ width: 360, height: 800 }, { width: 1366, height: 768 }]) {
      const page = await browser.newPage({ viewport });
      await page.goto('http://127.0.0.1:4173');
      await page.getByLabel('Kariyer tohumu').fill('2026');
      await page.getByRole('button', { name: 'Yeni kariyer başlat' }).click();
      await page.getByRole('button', { name: 'Kulüpler' }).click();
      await page.locator('.club-row').first().click();
      await page.screenshot({ path: `screenshots-out/kadro-${viewport.width}x${viewport.height}.png`, fullPage: true });
      await page.close();
    }
  } finally { await browser.close(); }
} finally { server.kill('SIGTERM'); }
