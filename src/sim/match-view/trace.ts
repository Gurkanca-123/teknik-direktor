import { Random } from '../../shared/random/random';
import type { MatchEvent, MatchInput, MatchOutput, TeamSide } from '../../engine/match/types';
import type { MatchFrame, MatchTrace, TracePlayer } from './types';

export const TRACE_STEPS = 54_000;

const POSITION: Record<string, readonly [number, number]> = {
  GK: [5, 34], DC: [22, 34], DL: [21, 12], DR: [21, 56], DM: [34, 34],
  MC: [42, 34], ML: [42, 15], MR: [42, 53], AMC: [55, 34], ST: [68, 34],
};

export function buildMatchTrace(input: MatchInput, output: MatchOutput): MatchTrace {
  const events = [...output.events].sort((a, b) => a.minute - b.minute || a.seq - b.seq);
  return { input, output, events };
}

function clamp(value: number, max: number): number {
  return Math.max(0, Math.min(max, value));
}

function eventAt(trace: MatchTrace, minute: number): MatchEvent | null {
  let found: MatchEvent | null = null;
  for (const event of trace.events) {
    if (event.minute > minute) break;
    found = event;
  }
  return found;
}

function playersAt(trace: MatchTrace, minute: number, owner: TeamSide): TracePlayer[] {
  const { input, output } = trace;
  const players: TracePlayer[] = [];
  for (const side of [0, 1] as const) {
    const team = side === 0 ? input.homeTeam : input.awayTeam;
    const sign = side === 0 ? 1 : -1;
    const lineup = team.lineup.map((slot, index) => ({
      id: slot.player.playerId, position: slot.position, index, number: index + 1,
    }));
    for (const event of trace.events) {
      if (event.minute > minute) break;
      if (event.team !== side) continue;
      if (event.type === 'substitution') {
        const off = lineup.findIndex((player) => player.index === event.player);
        if (off >= 0) lineup.splice(off, 1);
        const incomingIndex = event.secondaryPlayer ?? -1;
        const incoming = team.substitutes?.[incomingIndex - 11];
        if (incoming) {
          const replaced = team.lineup[event.player];
          lineup.push({ id: incoming.playerId, position: replaced?.position ?? 'MC',
            index: incomingIndex, number: replaced ? event.player + 1 : 12 + incomingIndex - 11 });
        }
      } else if (event.type === 'red') {
        const sentOff = lineup.findIndex((player) => player.index === event.player);
        if (sentOff >= 0) lineup.splice(sentOff, 1);
      }
    }
    const placed = lineup.slice(0, 11);
    for (const player of placed) {
      const base = POSITION[player.position] ?? POSITION.MC!;
      const attackShift = owner === side ? 5 : -3;
      const visual = new Random(`${input.seed}:visual:${side}:${player.id}`);
      const variationX = visual.next() * 1.2 - 0.6;
      const variationY = visual.next() * 1.2 - 0.6;
      players.push({ id: player.id, side, number: player.number,
        x: clamp((side === 0 ? base[0] : 105 - base[0]) + sign * (attackShift + variationX), 105),
        y: clamp(base[1] + variationY, 68) });
    }
  }
  return players;
}

function ballAt(
  trace: MatchTrace,
  event: MatchEvent | null,
  owner: TeamSide,
  players: readonly TracePlayer[],
): { x: number; y: number } {
  if (event) {
    if (event.type === 'goal') return { x: event.team === 0 ? 105 : 0, y: 34 };
    if (event.type === 'shot' && event.x !== undefined) {
      const x = event.team === 0 ? 105 - event.x : event.x;
      return { x: clamp(x, 105), y: clamp(34 + (event.team === 0 ? event.y ?? 0 : -(event.y ?? 0)), 68) };
    }
    const team = event.team === 0 ? trace.input.homeTeam : trace.input.awayTeam;
    const eventPlayer = event.player < 11
      ? team.lineup[event.player]?.player.playerId
      : team.substitutes?.[event.player - 11]?.playerId;
    const player = players.find((candidate) => candidate.id === eventPlayer);
    if (player) return { x: player.x, y: player.y };
    const random = new Random(`${trace.input.seed}:visual:${event.minute}:${event.seq}`);
    const x = event.team === 0 ? 25 + random.next() * 65 : 15 + random.next() * 65;
    return { x: clamp(x, 105), y: clamp(8 + random.next() * 52, 68) };
  }
  return { x: owner === 0 ? 55 : 50, y: 34 };
}

export function frameAt(trace: MatchTrace, step: number): MatchFrame {
  const boundedStep = Math.max(0, Math.min(TRACE_STEPS, Math.floor(Number.isFinite(step) ? step : 0)));
  const minute = Math.min(90, Math.floor(boundedStep / 600));
  const event = eventAt(trace, minute);
  const score = { home: 0, away: 0 };
  for (const item of trace.events) {
    if (item.minute > minute) break;
    if (item.type === 'goal') score[item.team === 0 ? 'home' : 'away'] += 1;
  }
  const owner = event?.team ?? 0;
  const players = playersAt(trace, minute, owner);
  return { ball: ballAt(trace, event, owner, players), players, minute,
    score, owner, lastEvent: event };
}

export function interpolate(a: MatchFrame, b: MatchFrame, t: number): MatchFrame {
  const ratio = Math.max(0, Math.min(1, Number.isFinite(t) ? t : 0));
  const byId = new Map(a.players.map((player) => [player.id, player]));
  return { ...b, ball: { x: a.ball.x + (b.ball.x - a.ball.x) * ratio,
    y: a.ball.y + (b.ball.y - a.ball.y) * ratio },
  players: b.players.map((player) => {
    const previous = byId.get(player.id);
    if (!previous) return player;
    return { ...player, x: previous.x + (player.x - previous.x) * ratio,
      y: previous.y + (player.y - previous.y) * ratio };
  }) };
}
