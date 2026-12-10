import { Random } from '../../shared/random/random';
import type { MatchInput, MatchOutput, TeamSide } from '../../engine/match/types';

export interface MatchFrame {
  ball: { x: number; y: number };
  players: Array<{ id: string; side: TeamSide; x: number; y: number; number: number }>;
  phase: 'hücum' | 'savunma';
  minute: number;
  score: { home: number; away: number };
}

const slots = [
  [5, 34], [23, 10], [20, 25], [20, 43], [23, 58], [42, 12],
  [40, 29], [40, 39], [42, 56], [67, 25], [69, 43],
] as const;

/** Derives one bounded-memory visual frame; it never reads or advances match RNG state. */
export function frameAt(input: MatchInput, output: MatchOutput, tSeconds: number): MatchFrame {
  const seconds = Math.max(0, Math.min(5400, Number.isFinite(tSeconds) ? tSeconds : 0));
  const minute = Math.floor(seconds / 60);
  let latest = output.events[0];
  for (const event of output.events) {
    if (event.minute > minute) break;
    latest = event;
  }
  const owner: TeamSide = latest?.team ?? 0;
  const random = new Random(`${input.seed}:visual:${Math.floor(seconds * 10)}`);
  const players: MatchFrame['players'] = [];
  for (const side of [0, 1] as const) {
    const team = side === 0 ? input.homeTeam : input.awayTeam;
    const sign = side === 0 ? 1 : -1;
    const used = new Set<string>();
    for (let i = 0; i < 11; i += 1) {
      const slot = slots[i]!;
      const x = side === 0 ? slot[0] : 105 - slot[0];
      const fatigue = output.playerStats.find((item) => item.playerId === team.lineup[i]!.player.playerId);
      if (fatigue && fatigue.minutes === 0) continue;
      const hasSub = output.events.some((event) => event.type === 'substitution'
        && event.team === side && event.player === i);
      if (hasSub) continue;
      const drift = owner === side ? 5 : -3;
      players.push({ id: team.lineup[i]!.player.playerId, side,
        x: Math.max(0, Math.min(105, x + sign * drift + random.next() * 1.4 - 0.7)),
        y: Math.max(0, Math.min(68, slot[1] + random.next() * 1.4 - 0.7)), number: i + 1 });
      used.add(team.lineup[i]!.player.playerId);
    }
    for (const sub of team.substitutes ?? []) {
      const stat = output.playerStats.find((item) => item.playerId === sub.playerId);
      if (!stat || stat.minutes <= 0 || used.has(sub.playerId)) continue;
      const index = stat.index - 11;
      const slot = slots[Math.min(10, Math.max(1, index + 1))]!;
      players.push({ id: sub.playerId, side,
        x: Math.max(0, Math.min(105, (side === 0 ? slot[0] : 105 - slot[0]) + random.next())),
        y: Math.max(0, Math.min(68, slot[1] + random.next())), number: 12 + index });
    }
  }
  const isShot = latest?.type === 'shot' || latest?.type === 'goal';
  const ballX = isShot ? (latest?.team === 0 ? 99 : 6) : owner === 0 ? 62 : 43;
  const ballY = isShot && latest?.y !== undefined ? 34 + latest.y : 34;
  return { ball: { x: Math.max(0, Math.min(105, ballX)), y: Math.max(0, Math.min(68, ballY)) },
    players, phase: owner === 0 ? 'hücum' : 'savunma', minute,
    score: { home: output.score.homeGoals, away: output.score.awayGoals } };
}
