import { runFastMatch, type FastPausePoint } from './fast';
import type { MatchInput, MatchOutput } from './types';

type Command = { type: string; [key: string]: unknown };
export interface LiveCommandRecord {
  minute: number;
  windowId: string;
  type: string;
  parameters: unknown;
  sequence: number;
}
export interface FastSession {
  pause(): FastPausePoint | null;
  advanceTo(target: number | 'halftime' | 'end'): FastPausePoint | null;
  applyCommand(command: Command): { ok: true; code?: undefined } | { ok: false; code: string };
  readonly log: readonly LiveCommandRecord[];
  outputSoFar(): { events: MatchOutput['events']; score: { home: number; away: number } };
  result(): MatchOutput | null;
  state(): { minute: number; windowId: string | null; finished: boolean };
  advanceToMinute(minute: number): MatchOutput | null;
  advanceToWindow(windowId: string): MatchOutput | null;
}

/** Drives the canonical generator. The completed result remains the fast engine output. */
export function createFastSession(input: MatchInput): FastSession {
  const runner = runFastMatch(input);
  let step = runner.next();
  let current = step.done ? null : step.value;
  let output: MatchOutput | null = step.done ? step.value : null;
  let minute = current?.minute ?? 0;
  let windowId: string | null = null;
  let finished = output !== null;
  const log: LiveCommandRecord[] = [];
  const snapshot = (): FastPausePoint => current ?? ({ minute, score: { home: 0, away: 0 }, halfTime: minute >= 45,
    windowId, onPitch: [[], []], substitutionsLeft: [0, 0], cards: [[], []], injured: [[], []] });
  const next = (): void => {
    step = runner.next();
    if (step.done) { output = step.value; current = null; finished = true; minute = 90; windowId = null; }
    else { current = step.value; minute = current.minute; windowId = current.windowId; }
  };
  const advance = (target: number | 'halftime' | 'end'): FastPausePoint | null => {
    const targetMinute = target === 'halftime' ? 45 : target === 'end' ? 90 : target;
    if (!Number.isFinite(targetMinute) || targetMinute < minute || targetMinute > 90) return null;
    if (target === 'end') { while (!finished) next(); return snapshot(); }
    while (!finished && (minute < targetMinute || targetMinute === 90)) next();
    return snapshot();
  };
  return {
    pause: () => { if (!finished && !current) next(); return snapshot(); },
    advanceTo: advance,
    applyCommand: () => ({ ok: false, code: 'KOMUT_PENCERESI_GECERSIZ' }),
    get log() { return log; },
    outputSoFar: () => ({ events: output?.events.filter((event) => event.minute <= minute) ?? [],
      score: current?.score ?? { home: 0, away: 0 } }),
    result: () => finished ? output : null,
    state: () => ({ minute, windowId, finished }),
    advanceToMinute: (value) => { advance(value); return finished ? output : null; },
    advanceToWindow: (id) => { if (id !== 'devre-45' && id !== 'devre-arasi') return null; advance('halftime'); return null; },
  };
}
