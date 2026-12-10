import { runFastMatch, type FastPausePoint } from './fast';
import type { FastCommand } from './commands';
import type { MatchEvent, MatchInput, MatchOutput, TeamSide } from './types';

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
  applyCommand(command: FastCommand): { ok: true } | { ok: false; code: string };
  readonly log: readonly LiveCommandRecord[];
  outputSoFar(): { events: MatchEvent[]; score: { home: number; away: number } };
  result(): MatchOutput | null;
  state(): { minute: number; windowId: string | null; finished: boolean };
  advanceToMinute(minute: number): MatchOutput | null;
  advanceToWindow(windowId: string): FastPausePoint | null;
}

export function createFastSession(input: MatchInput, options: { manualSubsFor?: TeamSide } = {}): FastSession {
  const runner = runFastMatch(input, options);
  let step = runner.next();
  let current: FastPausePoint | null = step.done ? null : step.value;
  let output: MatchOutput | null = step.done ? step.value : null;
  const log: LiveCommandRecord[] = [];
  let sequence = 0;
  let finished = output !== null;
  const advance = (target: number | 'halftime' | 'end'): FastPausePoint | null => {
    const limit = target === 'halftime' ? 45 : target === 'end' ? 90 : target;
    if (!Number.isFinite(limit) || limit < (current?.minute ?? 0) || limit > 90) return current;
    while (!finished && (target === 'end' || (current?.minute ?? 0) < limit)) {
      step = runner.next();
      if (step.done) { output = step.value; current = null; finished = true; }
      else current = step.value;
    }
    return current;
  };
  const advanceWindow = (windowId: string): FastPausePoint | null => {
    if (current?.windowId === windowId) return current;
    if (windowId === 'devre-arasi') return advance('halftime');
    const targetChain = Number(windowId.replace('zincir-', ''));
    if (!Number.isInteger(targetChain) || !windowId.startsWith('zincir-')) return null;
    while (!finished && current?.windowId !== windowId) {
      const currentChain = Number(current?.windowId?.replace('zincir-', ''));
      if (current && Number.isInteger(currentChain) && currentChain > targetChain) return null;
      step = runner.next();
      if (step.done) { output = step.value; current = null; finished = true; }
      else current = step.value;
    }
    return current;
  };
  return {
    pause: () => current,
    advanceTo: advance,
    applyCommand: (command) => {
      if (finished || !current) return { ok: false, code: 'MAC_BITTI' };
      step = runner.next(command);
      if (step.done) { output = step.value; current = null; finished = true; return { ok: false, code: 'MAC_BITTI' }; }
      current = step.value;
      const result = current.commandResult ?? { ok: true as const };
      if (result.ok) {
        const parameters = command.type === 'taktik' ? { ...command, tactics: { ...command.tactics } } : { ...command };
        log.push({
          minute: current.minute,
          windowId: current.windowId ?? 'zincir-0',
          type: command.type,
          parameters,
          sequence: sequence++,
        });
      }
      return result;
    },
    get log() { return log; },
    outputSoFar: () => ({
      events: output?.events ?? (current?.events ?? []).slice(
        0,
        current?.eventCount ?? current?.events?.length ?? 0,
      ) as MatchEvent[],
      score: current?.score ?? { home: output?.score.homeGoals ?? 0, away: output?.score.awayGoals ?? 0 },
    }),
    result: () => finished ? output : null,
    state: () => ({ minute: current?.minute ?? 90, windowId: current?.windowId ?? null, finished }),
    advanceToMinute: (minute) => { advance(minute); return finished ? output : null; },
    advanceToWindow: advanceWindow,
  };
}

export function replayFastSession(
  input: MatchInput,
  options: { manualSubsFor?: TeamSide },
  log: readonly LiveCommandRecord[],
): FastSession {
  const session = createFastSession(input, options);
  for (const record of log) {
    session.advanceToWindow(record.windowId);
    session.applyCommand(record.parameters as FastCommand);
  }
  session.advanceTo('end');
  return session;
}
