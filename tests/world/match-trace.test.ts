import { describe, expect, it } from 'vitest';
import { simulateFast } from '../../src/engine/match';
import { buildMatchTrace, frameAt, interpolate, TRACE_STEPS } from '../../src/sim/match-view';
import { makeTeam } from '../engine/helpers';
import type { MatchEvent, MatchInput } from '../../src/engine/match/types';

function input(seed: number): MatchInput {
  return { matchId: `trace-${seed}`, seed, homeTeam: makeTeam('home', 10.5, { bench: 5 }),
    awayTeam: makeTeam('away', 10.5, { bench: 5 }) };
}

describe('deterministik canlı maç izi', () => {
  it('aynı girdi aynı kareleri verir; skor olaydan sonra artar ve final skoruyla eşleşir', () => {
    const match = input(42);
    const output = simulateFast(match);
    const a = buildMatchTrace(match, output);
    const b = buildMatchTrace(match, output);
    for (const step of [0, 600, 13_800, 27_000, 53_999, 54_000]) {
      expect(frameAt(a, step)).toEqual(frameAt(b, step));
    }
    const goals = output.events.filter((event) => event.type === 'goal');
    for (const goal of goals) {
      const after = frameAt(a, goal.minute * 600);
      expect(after.score[goal.team === 0 ? 'home' : 'away']).toBeGreaterThan(0);
    }
    expect(frameAt(a, TRACE_STEPS).score).toEqual({ home: output.score.homeGoals, away: output.score.awayGoals });
  });

  it('100 seed için koordinatlar saha içinde ve takım başına en çok 11 oyuncu kalır', () => {
    for (let seed = 0; seed < 100; seed += 1) {
      const match = input(seed);
      const trace = buildMatchTrace(match, simulateFast(match));
      for (const step of [0, 12_345, 27_000, 44_444, TRACE_STEPS]) {
        const frame = frameAt(trace, step);
        expect(frame.players.length).toBeLessThanOrEqual(22);
        expect(frame.ball.x).toBeGreaterThanOrEqual(0);
        expect(frame.ball.x).toBeLessThanOrEqual(105);
        expect(frame.ball.y).toBeGreaterThanOrEqual(0);
        expect(frame.ball.y).toBeLessThanOrEqual(68);
        for (const player of frame.players) {
          expect(player.x).toBeGreaterThanOrEqual(0);
          expect(player.x).toBeLessThanOrEqual(105);
          expect(player.y).toBeGreaterThanOrEqual(0);
          expect(player.y).toBeLessThanOrEqual(68);
        }
        expect(frame.players.filter((player) => player.side === 0).length).toBeLessThanOrEqual(11);
        expect(frame.players.filter((player) => player.side === 1).length).toBeLessThanOrEqual(11);
      }
    }
  });

  it('değişiklikten sonra giren çıkar, kırmızı kart gören oyuncu sahadan kalkar', () => {
    const match = input(8);
    const output = simulateFast(match);
    const events: MatchEvent[] = [
      { minute: 50, seq: 0, type: 'substitution', team: 0, player: 2, secondaryPlayer: 11 },
      { minute: 60, seq: 1, type: 'red', team: 1, player: 3 },
    ];
    const trace = buildMatchTrace(match, { ...output, events });
    const frame = frameAt(trace, 40_000);
    expect(frame.players.some((player) => player.id === match.homeTeam.lineup[2]!.player.playerId)).toBe(false);
    expect(frame.players.some((player) => player.id === match.homeTeam.substitutes![0]!.playerId)).toBe(true);
    expect(frame.players.filter((player) => player.side === 1)).toHaveLength(10);
  });

  it('interpolasyon geçerli kareler arasında konumu yumuşak taşır', () => {
    const match = input(2);
    const trace = buildMatchTrace(match, simulateFast(match));
    const a = frameAt(trace, 0);
    const b = frameAt(trace, 600);
    expect(interpolate(a, b, 0.5).ball.x).toBeCloseTo((a.ball.x + b.ball.x) / 2);
  });

  it('iz üretimi motor sonucunu etkilemez ve 100 seed bütçesinde kalır', () => {
    const matches = Array.from({ length: 100 }, (_, seed) => input(seed + 500));
    const outputs = matches.map((match) => simulateFast(match));
    const started = performance.now();
    let retainedEvents = 0;
    for (let seed = 0; seed < matches.length; seed += 1) {
      const match = matches[seed]!;
      const output = outputs[seed]!;
      const trace = buildMatchTrace(match, output);
      frameAt(trace, 12_345);
      retainedEvents += new TextEncoder().encode(JSON.stringify(trace.events)).length;
    }
    const elapsed = performance.now() - started;
    expect(simulateFast(matches[0]!)).toEqual(outputs[0]);
    expect(elapsed).toBeLessThan(250);
    expect(retainedEvents / matches.length).toBeLessThan(128 * 1024);
    console.info(`İz bütçesi: 100 seed ${elapsed.toFixed(2)} ms; ort. olay belleği `
      + `${Math.ceil(retainedEvents / matches.length)} bayt/iz.`);
  });
});
