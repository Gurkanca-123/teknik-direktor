import type { TacticPackage, TeamInstructionKey } from '../../sim/world/squad/tactics/types';
import type { LiveCommandRecord } from '../../engine/match/session';
import type { TacticsInput } from '../../engine/match/types';
import { activePreset, TACTIC_PRESETS } from './tactics-panel';

/** Maç içi hızlı taktik: tek dokunuş mentalite hazırları + en etkili 3 talimat (uygulanınca hemen geçerli). */
export const LIVE_TOP_INSTRUCTIONS: ReadonlyArray<readonly [TeamInstructionKey, string, readonly string[]]> = [
  ['attacking_commitment', 'Mentalite', ['Çok temkinli', 'Temkinli', 'Dengeli', 'Hücumcu', 'Çok hücumcu']],
  ['press_intensity', 'Pres', ['Geri çekil', 'Az', 'Normal', 'Yoğun', 'Çok yoğun']],
  ['defensive_line_height', 'Savunma çizgisi', ['Çok derin', 'Derin', 'Normal', 'Önde', 'Çok önde']],
];
const STEPS = [0, 25, 50, 75, 100];

export function quickTacticSheet(tactic: TacticPackage, substitution: string): string {
  const active = activePreset(tactic);
  const presets = Object.keys(TACTIC_PRESETS).map((name) => `<button type="button" class="chip" `
    + `data-live-preset="${name}" aria-pressed="${active === name}">${name}</button>`).join('');
  const segs = LIVE_TOP_INSTRUCTIONS.map(([key, title, labels]) => {
    const raw = tactic.instructions[key].raw;
    const current = STEPS.reduce((best, step) => Math.abs(step - raw) < Math.abs(best - raw) ? step : best, 50);
    return `<div class="seg-instruction"><span class="seg-title">${title}</span>`
      + `<div class="segmented" role="radiogroup" `
      + `aria-label="${title}">${STEPS.map((step, index) => `<button type="button" role="radio" `
        + `aria-checked="${step === current}" data-live-seg="${key}" data-value="${step}">${labels[index]}</button>`)
        .join('')}</div></div>`;
  }).join('');
  return `<section class="card live-sheet" data-live-sheet hidden aria-label="Hızlı taktik">`
    + `<header><h2>Hızlı taktik</h2>`
    + `<button type="button" data-live-sheet-close aria-label="Kapat">✕</button></header>`
    + `<p class="board-hint">Dokunduğun anda uygulanır ve maç akışına yazılır.</p>`
    + `<div class="preset-bar">${presets}</div>${segs}${substitution}</section>`;
}

function level(value: number | undefined, labels: readonly string[]): string {
  const v = value ?? 0.5;
  return labels[Math.max(0, Math.min(4, Math.round(v * 4)))]!;
}

/** Maç akışı için taktik komutu satırı. */
export function tacticFeedText(tactics: TacticsInput): string {
  const [, , mental] = LIVE_TOP_INSTRUCTIONS[0]!;
  const [, , press] = LIVE_TOP_INSTRUCTIONS[1]!;
  const [, , line] = LIVE_TOP_INSTRUCTIONS[2]!;
  return `Taktik değişti: mentalite ${level(tactics.attacking_commitment, mental).toLowerCase()}, `
    + `pres ${level(tactics.press_intensity, press).toLowerCase()}, `
    + `çizgi ${level(tactics.defensive_line_height, line).toLowerCase()}`;
}

export function tacticFeedItems(commands: readonly LiveCommandRecord[]): Array<{ minute: number; html: string }> {
  return commands.flatMap((command) => {
    const parameters = command.parameters as { type?: string; tactics?: TacticsInput };
    if (parameters?.type !== 'taktik' || !parameters.tactics) return [];
    const minute = Math.floor(command.minute);
    return [{ minute, html: `<li class="ev-tactic">${minute}' · ${tacticFeedText(parameters.tactics)}</li>` }];
  });
}

/** Olay ve taktik satırlarını dakikaya göre (yeniden eskiye) birleştirir. */
export function mergeFeed(events: Array<{ minute: number; html: string }>,
  commands: readonly LiveCommandRecord[], limit = 12): string {
  return [...events, ...tacticFeedItems(commands)]
    .map((item, index) => ({ ...item, index }))
    .sort((a, b) => b.minute - a.minute || b.index - a.index)
    .slice(0, limit).map((item) => item.html).join('');
}
