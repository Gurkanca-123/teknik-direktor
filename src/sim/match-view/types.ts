import type { MatchInput, MatchOutput, MatchEvent, TeamSide } from '../../engine/match/types';

export interface TracePlayer {
  id: string;
  side: TeamSide;
  number: number;
  x: number;
  y: number;
}

export interface MatchFrame {
  ball: { x: number; y: number };
  players: TracePlayer[];
  minute: number;
  score: { home: number; away: number };
  owner: TeamSide;
  lastEvent: MatchEvent | null;
}

export interface MatchTrace {
  readonly input: MatchInput;
  readonly output: MatchOutput;
  readonly events: readonly MatchEvent[];
}
