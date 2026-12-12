import { spawn } from 'node:child_process';
import { pickClub, startCareer } from './lib/start.mjs';
import { chromium } from 'playwright';
import { advanceDay, openScreen } from './lib/nav.mjs';
import { assertMatchDayStops } from './lib/matchday-flow.mjs';
import { exerciseQuickActions } from './lib/quick-actions-flow.mjs';
import { mkdirSync } from 'node:fs';
import { assertNoHorizontalOverflow, assertStandings, tableSnapshot } from './lib/e2e-table.mjs';
import { exerciseTacticBoard } from './lib/tactic-board-flow.mjs';
import { exercisePlayerDetail } from './lib/player-detail-flow.mjs';
import { dismissHomeNews, exerciseTraining } from './lib/training-flow.mjs';

const previewUrl = 'http://127.0.0.1:4175';
const viewports = [{ width: 360, height: 800 }, { width: 1366, height: 768 }];

function run(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, options);
    child.on('error', reject);
    child.on('exit', (code) => code === 0
      ? resolve()
      : reject(new Error(`${command} ${args.join(' ')} başarısız oldu (kod ${code}).`)));
  });
}

async function waitForPreview() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      if ((await fetch(previewUrl)).ok) return;
    } catch { /* Vite preview henüz hazır değil. */ }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error('Vite preview 4175 portunda 15 saniye içinde başlamadı.');
}

async function runFlow(viewport) {
  const browser = await chromium.launch({
    executablePath: '/home/box/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
    headless: true,
    args: ['--no-zygote', '--disable-setuid-sandbox'],
  });
  try {
    const page = await browser.newPage({ viewport });
    const consoleErrors = [];
    page.on('console', (message) => {
      if (message.type() === 'error') consoleErrors.push(message.text());
    });
    page.on('pageerror', (error) => consoleErrors.push(error.message));
    page.on('dialog', (dialog) => dialog.accept());
    await page.goto(previewUrl, { waitUntil: 'networkidle' });
    await startCareer(page, 'e2e-flow');
    await pickClub(page, (size) => size > 20 && size < 24);
    await page.locator('.home-screen').waitFor();
    if (!await page.locator('[data-home-pulse] [data-chemistry]').count()) throw new Error('Takım kimyası çubuğu yok.');
    await exerciseQuickActions(page);
    await exerciseTraining(page);
    await openScreen(page, 'Finans');
    await page.getByRole('heading', { name: 'Finans' }).waitFor();
    await page.locator('[data-finance-period="week"]').click();
    await page.locator('[data-finance-period="season"]').click();
    if (!(await page.locator('.finance-grid').innerText()).includes('Bilet ve stadyum')
      || !(await page.locator('.finance-grid').innerText()).includes('Maaşlar')) {
      throw new Error('Finans ekranında bilet veya maaş kalemi görünmüyor.');
    }
    await page.locator('[data-shell-home]').click();
    for (let day = 0; day < 7; day += 1) await page.locator('[data-shell-next]').click();
    await openScreen(page, 'Finans');
    if (!(await page.locator('.finance-screen').innerText()).includes('Kasa')) {
      throw new Error('Hafta ilerledikten sonra kasa özeti görünmüyor.');
    }
    if (!await page.locator('[data-finance-chart]').count()) throw new Error('Finans grafiği yok.');
    if (!(await page.locator('[data-cash-projection]').count()
      || await page.locator('[data-finance-chart][data-weeks="0"]').count())) {
      throw new Error('Sezon sonu kasa tahmini yok.');
    }
    await page.locator('[data-shell-home]').click();
    await openScreen(page, 'Transfer');
    const budgetText = await page.locator('.transfer-summary').innerText();
    const budget = Number(budgetText.match(/Transfer bütçesi:\s*([\d.]+)/)?.[1]?.replaceAll('.', '') ?? 0);
    const candidates = await page.locator('.transfer-player-row').evaluateAll((rows) => rows.map((row) => ({
      id: row.getAttribute('data-testid').replace('transfer-player-', ''),
      value: Number(row.getAttribute('data-market-value')),
    })));
    const candidate = candidates.find((item) => Math.ceil(item.value * 1.5) <= budget);
    if (!candidate) throw new Error('Bütçeye uygun transfer pazarı oyuncusu bulunamadı.');
    const offerFee = Math.ceil(candidate.value * 1.5);
    await page.getByTestId(`transfer-player-${candidate.id}`).click();
    await page.locator('[data-transfer-offer] input[name="fee"]').fill(String(offerFee));
    await page.getByTestId('make-transfer-offer').click();
    await page.locator('.transfer-screen').waitFor();
    await page.getByTestId('transfer-tab-squad').click();
    const boughtPlayer = page.locator(`[data-player-id="${candidate.id}"]`);
    await boughtPlayer.waitFor();
    const purchaseBudget = Number((await page.locator('.transfer-summary').innerText())
      .match(/Transfer bütçesi:\s*([\d.]+)/)?.[1]?.replaceAll('.', '') ?? 0);
    if (purchaseBudget !== budget - offerFee) throw new Error('Transfer bedeli bütçeden düşmedi.');
    if (!(await page.locator('.sell-pitch [data-sell-pick]').count())) throw new Error('Satış alanında saha kartları yok.');
    if (await page.locator('[data-loan-target], [data-loan-fee], [data-loan-out]').count()) {
      throw new Error('Kart başına kulüp seçimi / fiyat kutusu kaldırılmalıydı.');
    }
    await page.locator('.sell-pitch [data-sell-pick]').first().click();
    const sellId = await page.locator('[data-sell-bar] [data-list-player]').first().getAttribute('data-list-player');
    await page.locator('[data-sell-bar] [data-list-kind="loan"]').click();
    const listingRow = page.locator('[data-listing-row]').first();
    await listingRow.waitFor();
    await listingRow.locator('[data-listing-price]').fill('4321');
    await listingRow.locator('[data-listing-save]').click();
    await page.locator('[data-listing-price]').first().waitFor();
    if (await page.locator('[data-listing-price]').first().inputValue() !== '4321') {
      throw new Error('İstenen bedel liste ekranında kaydedilmedi.');
    }
    await page.screenshot({ path: `screenshots-out/transfer-sat-${viewport.width}x${viewport.height}.png`,
      fullPage: true });
    await page.locator(`[data-transfer-cancel]`).first().click();
    await page.locator('[data-listing-row]').waitFor({ state: 'detached' });
    if (!sellId) throw new Error('Satış oyuncusu bulunamadı.');
    await assertNoHorizontalOverflow(page, viewport.width);
    await page.locator('[data-shell-home]').click();
    await openScreen(page, 'Kadro');
    const renewalPlayer = page.locator('.squad-table [data-player]').first();
    await renewalPlayer.click();
    await page.locator('.player-card').waitFor();
    await page.locator('[data-contract-open]').click();
    await page.locator('[data-contract-form] input[name="wage"]').fill('100');
    await page.locator('[data-contract-form] button').click();
    await page.locator('[data-contract-result]').waitFor();
    if (!(await page.locator('[data-contract-dialog]').innerText()).includes('Oyuncu')) {
      throw new Error('Sözleşme teklifi sonrası sonuç görünmüyor.');
    }
    if (await page.locator('[data-contract-respond="accept"]').count()) {
      await page.locator('[data-contract-respond="accept"]').click();
      const dialogText = await page.locator('[data-contract-dialog]').innerText();
      if (!dialogText.includes('imzalandı') && !dialogText.includes('maaş bütçesini')) {
        throw new Error(`Karşı teklif kabulü sonuçlanmadı: ${dialogText.slice(0, 160)}`);
      }
    }
    await assertNoHorizontalOverflow(page, viewport.width);
    await page.locator('[data-shell-back]').click();
    await openScreen(page, 'Kadro');
    const firstAgeOrder = await page.locator('.squad-table tbody tr').evaluateAll((rows) =>
      rows.map((row) => row.querySelector('[data-age]').dataset.age));
    await page.getByRole('button', { name: 'Yaş' }).click();
    const ascendingAges = await page.locator('.squad-table tbody tr').evaluateAll((rows) =>
      rows.map((row) => Number(row.querySelector('[data-age]').dataset.age)));
    if (ascendingAges.some((age, index) => index > 0 && age < ascendingAges[index - 1])) {
      throw new Error('Yaş sütunu artan sıralanmadı.');
    }
    await page.getByRole('button', { name: /Yaş/ }).click();
    const ageHeader = await page.locator('th').filter({ has: page.getByRole('button', { name: /Yaş/ }) })
      .getAttribute('aria-sort');
    if (ageHeader !== 'descending') throw new Error('Yaş sıralaması tersine dönmedi.');
    await page.locator('[data-shell-home]').click();
    const weekOf = async () => Number((await page.locator('.app-bar small').textContent())
      .match(/Hafta (\d+)/)?.[1] ?? 0);
    const weekBeforeDays = await weekOf();
    for (let day = 0; day < 7; day += 1) {
      await page.locator('[data-shell-next]').click();
    }
    if ((await weekOf()) !== weekBeforeDays + 1) {
      throw new Error('Yedi günlük ilerleme takvim haftasını artırmadı.');
    }
    for (let day = 7; day < 60 && !(await page.locator('[data-matchday-banner]').count()); day += 1) {
      await page.locator('[data-shell-next]').click();
    }
    mkdirSync('screenshots-out', { recursive: true });
    await assertMatchDayStops(page, `screenshots-out/mac-gunu-${viewport.width}x${viewport.height}.png`);
    if (!firstAgeOrder.length) throw new Error('Kadro sırası boş.');

    await openScreen(page, 'İlk 11');
    await page.getByRole('button', { name: 'Otomatik seç' }).click();
    if (await page.locator('[data-drop-slot] .board-card:not(.board-empty)').count() !== 11
      || await page.locator('[data-drop-zone="bench"] .board-card').count() < 1) {
      throw new Error('Otomatik seçim sonrası 11 oyuncu kartı ve yedekler görünmüyor.');
    }
    if (await page.locator('select option:text("Oyuncu seç")').count()) throw new Error('Oyuncu seç kutusu kaldı.');

    await openScreen(page, 'Taktik');
    await exerciseTacticBoard(page, viewport);
    await page.locator('[data-board-tab="instructions"]').click();
    const attack = page.locator('#attack-plan');
    await attack.selectOption('long_ball');
    const instruction = page.locator('[data-instruction]').first();
    const instructionValue = Number(await instruction.inputValue());
    await instruction.evaluate((input, value) => {
      input.value = String(value);
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }, instructionValue === 60 ? 40 : 60);
    await page.locator('[data-board-tab="roles"]').click();
    const role = page.locator('[data-role]').first();
    const roleValues = await role.locator('option').evaluateAll((options) => options.map((option) => option.value));
    const originalRole = await role.inputValue();
    const changedRole = roleValues.find((value) => value !== originalRole);
    if (!changedRole) throw new Error('Taktik ekranında değiştirilecek oyuncu rolü yok.');
    await role.selectOption(changedRole);
    await page.getByRole('button', { name: 'Taktiği kaydet' }).click();
    await openScreen(page, 'Maç günü');
    await openScreen(page, 'Taktik');
    const expectedInstruction = instructionValue === 60 ? 40 : 60;
    if (await page.locator('#attack-plan').inputValue() !== 'long_ball'
      || Number(await page.locator('[data-instruction]').first().inputValue()) !== expectedInstruction
      || await page.locator('[data-role]').first().inputValue() !== changedRole) {
      throw new Error('Kaydedilen taktik planı, talimatı veya rolü ekran dönüşünde korunmadı.');
    }
    await openScreen(page, 'Maç günü');

    const beforeLiveRows = await tableSnapshot(page);
    await page.getByRole('button', { name: 'Maçı izle' }).click();
    await page.getByTestId('live-match').waitFor();
    await page.getByTestId('live-pitch').waitFor();
    await page.getByRole('button', { name: '8×' }).click();
    if (await page.locator('.live-score').evaluate((element) => getComputedStyle(element).position) !== 'sticky') {
      throw new Error('Skor ve dakika alanı sabit (sticky) değil.');
    }
    await page.locator('[data-testid="live-pitch"][data-highlight]').waitFor({ timeout: 30000 });
    await page.screenshot({ path: `screenshots-out/mac-vurgu-${viewport.width}x${viewport.height}.png` });
    await page.locator('[data-halftime]:not([hidden])').waitFor({ timeout: 30000 });
    const halftimeBox = await page.locator('[data-halftime]').boundingBox();
    if (!halftimeBox || halftimeBox.y > viewport.height || halftimeBox.y + halftimeBox.height < 0) {
      throw new Error('Devre arası paneli ekranda görünmüyor.');
    }
    await page.screenshot({ path: `screenshots-out/devre-arasi-panel-${viewport.width}x${viewport.height}.png` });
    await page.locator('[data-testid="live-tactics"] summary').click();
    await page.locator('[data-live-attack]').selectOption('wing_play');
    await page.getByRole('button', { name: 'Taktiği uygula' }).click();
    await page.locator('[data-live-sheet-toggle]').click();
    await page.locator('[data-live-sheet]:not([hidden])').waitFor();
    await page.locator('[data-live-preset="Hücum"]').click();
    await page.locator('[data-live-seg="press_intensity"][data-value="100"]').click();
    await page.locator('[data-testid="live-events"] li.ev-tactic').first().waitFor();
    if (await page.locator('[data-live-seg="attacking_commitment"][data-value="75"]').getAttribute('aria-checked')
      !== 'true') throw new Error('Hızlı taktik: hazır mentalite sonraki talimatta korunmadı.');
    await page.screenshot({ path: `screenshots-out/mac-ici-taktik-${viewport.width}x${viewport.height}.png` });
    await page.locator('[data-testid="live-substitution"] summary').click();
    await page.getByRole('button', { name: 'Değişikliği uygula' }).click();
    await page.locator('[data-live-sheet-close]').click();
    await page.getByRole('button', { name: 'İkinci yarıya başla' }).click();
    await page.getByRole('button', { name: 'Sonuca atla' }).click();
    await page.getByText('Neden?', { exact: true }).waitFor();
    await openScreen(page, 'Lig tablosu');
    const afterLiveRows = await tableSnapshot(page);
    assertStandings(afterLiveRows, 'Canlı maç sonrası tablo');
    if (JSON.stringify(afterLiveRows) === JSON.stringify(beforeLiveRows)) {
      throw new Error('Canlı maçtan sonra lig tablosu değişmedi.');
    }
    await openScreen(page, 'Maç günü');

    const weekLine = () => page.locator('.match-day > p').filter({ hasText: /Hafta \d+\/\d+/ }).first();
    let lastWeek = 0;
    let previousPlayed = 0;
    let previousPlayedByClub = new Map();
    for (let turn = 0; turn < 3; turn += 1) {
      const beforeWeek = await weekLine().textContent();
      const beforeMatch = beforeWeek.match(/Hafta (\d+)\/(\d+)/);
      const targetWeek = Number(beforeMatch?.[1]);
      const weekTotal = Number(beforeMatch?.[2]);
      await page.locator('#play-match').click();
      await page.getByText(/Hafta \d+\/\d+/).waitFor();
      const afterWeek = await weekLine().textContent();
      const afterMatch = afterWeek.match(/Hafta (\d+)\/(\d+)/);
      const weekNumber = Number(afterMatch?.[1]);
      if (Number(afterMatch?.[2]) !== weekTotal) {
        throw new Error(`Hafta toplamı ilerleme sırasında değişti (${beforeWeek} → ${afterWeek}).`);
      }
      if (!weekNumber || weekNumber <= lastWeek || weekNumber < targetWeek) {
        throw new Error(`Maç haftası ${turn + 1}. tıklamada ilerlemedi (${beforeWeek} → ${afterWeek}).`);
      }
      lastWeek = weekNumber;
      const matchDayText = await page.locator('.match-day').innerText();
      if (turn === 0) {
        await page.getByText(/Sonuç \d+–\d+/).waitFor();
        await page.getByText('Neden?', { exact: true }).waitFor();
      } else if (!matchDayText.includes('Sonuç') && !matchDayText.includes('Kupa sonucu')) {
        throw new Error(`Tıklama ${turn + 1} sonrasında maç sonucu/Neden görünmüyor.`);
      }
      await openScreen(page, 'Lig tablosu');
      const rows = await tableSnapshot(page);
      assertStandings(rows, `Lig tablosu ${turn + 1}`);
      const played = rows.reduce((sum, row) => sum + row.played, 0) / 2;
      if (!Number.isInteger(played) || played < previousPlayed) {
        throw new Error(`Lig maç toplamı geçersiz: ${played} (önceki ${previousPlayed}).`);
      }
      if (played > previousPlayed && previousPlayedByClub.size) {
        const incompleteRound = rows.some((row) => row.played !== previousPlayedByClub.get(row.clubId) + 1);
        if (incompleteRound) throw new Error('Lig haftasında her kulübün O değeri bir artmadı.');
      }
      if (played === previousPlayed && turn !== 0) {
        if (!matchDayText.includes('Kupa')) {
          throw new Error('Lig maç sayısı artmadı ve bu hafta kupa haftası olarak görünmüyor.');
        }
      } else if (turn === 0 && played === 0) {
        throw new Error('İlk tıklamadan sonra lig tablosunda oynanan maç görünmüyor.');
      }
      if (played === previousPlayed && previousPlayedByClub.size
        && rows.some((row) => row.played !== previousPlayedByClub.get(row.clubId))) {
        throw new Error('Kupa haftasında lig tablosundaki O değerleri değişti.');
      }
      previousPlayedByClub = new Map(rows.map((row) => [row.clubId, row.played]));
      previousPlayed = played;
      await assertNoHorizontalOverflow(page, viewport.width);
      await openScreen(page, 'Maç günü');
    }

    await openScreen(page, 'Transfer');
    const windowClosed = async () => (await page.locator('.transfer-summary').innerText()).includes('kapalı');
    for (let day = 0; day < 21 && !(await windowClosed()); day += 1) {
      await advanceDay(page);
      await openScreen(page, 'Transfer');
    }
    const closedWeekText = await page.locator('.transfer-summary').innerText();
    if (!closedWeekText.includes('kapalı')) {
      throw new Error(`İlerleyen takvimde transfer penceresi kapanmadı: ${closedWeekText}`);
    }
    await page.getByTestId('transfer-tab-market').click();
    const closedMarketPlayer = page.locator('.transfer-player-row').first();
    await closedMarketPlayer.click();
    if (!await page.getByTestId('make-transfer-offer').isDisabled()) {
      throw new Error('Pencere kapalıyken Teklif yap düğmesi aktif.');
    }
    await page.getByTestId('transfer-tab-squad').click();
    if (await page.locator('[data-list-player]').first().isEnabled()) {
      throw new Error('Pencere kapalıyken kadro transfer aksiyonu aktif.');
    }
    await exercisePlayerDetail(page, viewport);
    await openScreen(page, 'Lig tablosu');
    const finalRows = await tableSnapshot(page);
    assertStandings(finalRows, 'Kaydetme öncesi tablo');
    const tableBeforeSave = JSON.stringify(finalRows);
    const dismissedText = await dismissHomeNews(page);
    await openScreen(page, 'Lig tablosu');
    await page.locator('[data-save="1"]').click();
    await openScreen(page, 'Kulüpler');
    await openScreen(page, 'Lig tablosu');
    await page.locator('[data-load="1"]').click();
    await page.getByRole('heading', { name: 'Lig tablosu' }).waitFor();
    const loadedRows = await tableSnapshot(page);
    assertStandings(loadedRows, 'Yükleme sonrası tablo');
    if (JSON.stringify(loadedRows) !== tableBeforeSave) {
      throw new Error('Yuva 1 kaydı yüklenince lig tablosu değişti.');
    }
    if (dismissedText) {
      await page.locator('[data-shell-home]').click();
      if ((await page.locator('.home-screen').innerText()).includes(dismissedText)) {
        throw new Error('Kapatılan haber kayıt yüklemesinden sonra yeniden göründü.');
      }
    }
    await assertNoHorizontalOverflow(page, viewport.width);
    if (consoleErrors.length) throw new Error(`Tarayıcı konsol hatası: ${consoleErrors.join('; ')}`);
    await page.close();
  } finally {
    await browser.close();
  }
}

let server;
try {
  await run('npm', ['run', 'build'], { stdio: 'inherit' });
  server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host',
    '127.0.0.1', '--port', '4175', '--strictPort'], { stdio: 'inherit' });
  await waitForPreview();
  for (const viewport of viewports) await runFlow(viewport);
  console.log('E2E akışı 360×800 ve 1366×768 görünümlerinde başarılı.');
} catch (error) {
  console.error(`E2E akışı başarısız: ${error.message}`);
  console.error(error.stack?.split('\n').find((line) => line.includes('e2e-flow.mjs')) ?? '');
  process.exitCode = 1;
} finally {
  server?.kill('SIGTERM');
}
