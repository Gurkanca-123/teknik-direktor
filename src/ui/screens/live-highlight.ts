import type { MatchEvent } from '../../engine/match/types';
import { readPreferences } from '../preferences';

export type HighlightKind = 'goal' | 'shot' | 'corner' | 'penalty';

export interface Highlight {
  kind: HighlightKind;
  team: 0 | 1;
  minute: number;
  label: string;
  /** Şut konumu (m): kale çizgisine uzaklık ve merkezden sapma; yoksa ceza sahası içi varsayılır. */
  x: number;
  y: number;
  started: number;
}

/** Vurgunun gerçek zamanlı süresi (ms); hızdan bağımsız, böylece 8×'te de görünür. */
export const HIGHLIGHT_MS: Record<HighlightKind, number> = { goal: 2200, shot: 1300, corner: 1200, penalty: 1300 };

const shotLabels: Record<string, string> = {
  saved: 'ŞUT · KURTARIŞ', blocked: 'ŞUT · BLOK', off_target: 'ŞUT · AUT', post: 'ŞUT · DİREK',
};

/** Önemli olayı (şut, korner, gol, penaltı) saha vurgusuna çevirir; diğer olaylar için undefined. */
export function highlightFor(event: MatchEvent, started: number): Highlight | undefined {
  const base = { team: event.team, minute: event.minute, x: event.x ?? 11, y: event.y ?? 0, started };
  if (event.type === 'goal') return { ...base, kind: 'goal', label: 'GOL!' };
  if (event.type === 'shot' && event.outcome !== 'goal') {
    return { ...base, kind: 'shot', label: shotLabels[event.outcome ?? ''] ?? 'ŞUT' };
  }
  if (event.type === 'corner') return { ...base, kind: 'corner', label: 'KORNER' };
  if (event.type === 'penalty_awarded') return { ...base, kind: 'penalty', label: 'PENALTI', x: 11, y: 0 };
  return undefined;
}

/** Yalnız yeni eklenen olaylardan vurgular üretir (önceki olay sayısından sonrası). */
export function newHighlights(events: readonly MatchEvent[], seenCount: number, now: number): Highlight[] {
  return events.slice(seenCount).map((event) => highlightFor(event, now))
    .filter((item): item is Highlight => Boolean(item));
}

function ease(t: number): number { return 1 - (1 - t) ** 3; }

/** Kanvas üzerine kısa vurgu: top hareketi + etiket; golde takım renginde flaş. Ev sahibi yukarı hücum eder. */
export function drawHighlight(context: CanvasRenderingContext2D, width: number, height: number,
  highlight: Highlight, now: number, color: string): void {
  const progress = Math.max(0, Math.min(1, (now - highlight.started) / HIGHLIGHT_MS[highlight.kind]));
  if (progress >= 1) return;
  const toX = (metersFromCentre: number) => 12 + (34 + metersFromCentre) / 68 * (width - 24);
  const toY = (metersFromTargetGoal: number) => highlight.team === 0
    ? 12 + metersFromTargetGoal / 105 * (height - 24)
    : height - 12 - metersFromTargetGoal / 105 * (height - 24);
  const goal = { x: width / 2, y: highlight.team === 0 ? 12 : height - 12 };
  const side = highlight.team === 0 ? 1 : -1;
  const start = highlight.kind === 'corner'
    ? { x: highlight.y >= 0 ? width - 14 : 14, y: goal.y }
    : { x: toX(side * highlight.y), y: toY(highlight.x) };
  const target = highlight.kind === 'corner'
    ? { x: width / 2 + (highlight.y >= 0 ? 18 : -18), y: toY(9) }
    : { x: goal.x + (highlight.kind === 'shot' && highlight.label.includes('AUT') ? 46 : 0), y: goal.y };
  const travel = ease(Math.min(1, progress / 0.55));
  const ball = { x: start.x + (target.x - start.x) * travel, y: start.y + (target.y - start.y) * travel };
  context.save();
  if (highlight.kind === 'goal') {
    context.fillStyle = color;
    context.globalAlpha = 0.45 * (1 - progress) * (0.6 + 0.4 * Math.sin(progress * Math.PI * 6) ** 2);
    context.fillRect(0, 0, width, height);
    context.globalAlpha = 1;
  }
  context.strokeStyle = highlight.kind === 'goal' ? '#facc15' : 'rgba(255,255,255,.85)';
  context.setLineDash([7, 6]);
  context.lineWidth = 3;
  context.beginPath(); context.moveTo(start.x, start.y); context.lineTo(ball.x, ball.y); context.stroke();
  context.setLineDash([]);
  if (highlight.kind === 'corner') {
    context.fillStyle = '#facc15';
    context.fillRect(start.x - 2, start.y - (side > 0 ? -2 : 18), 4, 16);
  }
  context.beginPath(); context.arc(ball.x, ball.y, 8, 0, Math.PI * 2);
  context.fillStyle = '#fff'; context.fill(); context.strokeStyle = '#111827'; context.lineWidth = 2; context.stroke();
  const ring = 10 + progress * 40;
  context.globalAlpha = 1 - progress;
  context.strokeStyle = highlight.kind === 'goal' ? '#facc15' : '#5eead4';
  context.beginPath(); context.arc(target.x, target.y, ring, 0, Math.PI * 2); context.stroke();
  context.globalAlpha = Math.min(1, (1 - progress) * 2);
  const big = highlight.kind === 'goal';
  context.font = `900 ${big ? 54 : 26}px system-ui`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.lineWidth = big ? 6 : 4;
  context.strokeStyle = 'rgba(7, 20, 11, .9)';
  const labelY = big ? height / 2 : highlight.team === 0 ? height * .3 : height * .7;
  context.strokeText(highlight.label, width / 2, labelY);
  context.fillStyle = big ? '#facc15' : '#f8fafc';
  context.fillText(highlight.label, width / 2, labelY);
  context.restore();
}

/** Gol geri bildirimi: skor alanında renk flaşı, destekleniyorsa titreşim, istenirse kısa ses. */
export function celebrateGoal(root: HTMLElement): void {
  const score = root.querySelector<HTMLElement>('.live-score');
  if (score) {
    score.classList.remove('goal-flash');
    void score.offsetWidth;
    score.classList.add('goal-flash');
  }
  const prefs = readPreferences();
  if (prefs.vibrate && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    navigator.vibrate([120, 60, 180]);
  }
  if (prefs.sound) playGoalTone();
}

function playGoalTone(): void {
  const AudioContextClass = (window as unknown as { AudioContext?: typeof AudioContext }).AudioContext;
  if (!AudioContextClass) return;
  try {
    const audio = new AudioContextClass();
    const gain = audio.createGain();
    gain.gain.setValueAtTime(0.0001, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.18, audio.currentTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.6);
    gain.connect(audio.destination);
    for (const [index, frequency] of [523, 659, 784].entries()) {
      const oscillator = audio.createOscillator();
      oscillator.type = 'triangle';
      oscillator.frequency.value = frequency;
      oscillator.connect(gain);
      oscillator.start(audio.currentTime + index * 0.12);
      oscillator.stop(audio.currentTime + 0.6);
    }
    window.setTimeout(() => { void audio.close(); }, 900);
  } catch { /* ses desteklenmiyor */ }
}
