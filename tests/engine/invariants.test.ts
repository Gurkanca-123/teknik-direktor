import { describe, expect, it } from 'vitest';
import { simulateMatch } from '../../src/engine/match';
import type { MatchOutput } from '../../src/engine/match/types';
import { makeTeam } from './helpers';

describe('Özellik testleri (MAC_MOTORU §14.3)', { timeout: 60_000 }, () => {
  it('500 maçta olay/istatistik tutarlılığı', () => {
    let redSeen = 0; let subsSeen = 0;
    for (let i = 0; i < 500; i += 1) {
      const out: MatchOutput = simulateMatch({
        matchId: `inv-${i}`, seed: `inv:${i}`,
        homeTeam: makeTeam('H', 9 + (i % 5), { bench: 9, tactics: { challenge_intensity: 1 } }),
        awayTeam: makeTeam('A', 11, { bench: i % 3 === 0 ? 0 : 9 }),
        environment: { referee: { strictness: 1 } },
      });
      const goals = [0, 0]; const shots = [0, 0]; const sot = [0, 0]; let xg = [0, 0];
      const removed = [new Set<number>(), new Set<number>()];
      const onBench = [new Set<number>(), new Set<number>()];
      for (let k = 11; k < 20; k += 1) { onBench[0]!.add(k); onBench[1]!.add(k); }
      let lastMinute = 0;
      for (const e of out.events) {
        expect(e.minute).toBeGreaterThanOrEqual(lastMinute);
        lastMinute = e.minute;
        expect(e.minute).toBeGreaterThanOrEqual(1);
        expect(e.minute).toBeLessThanOrEqual(90);
        if (e.player >= 0 && e.type !== 'substitution') {
          expect(removed[e.team]!.has(e.player)).toBe(false); // ihraç/çıkan oyuncu olay üretmez
          expect(onBench[e.team]!.has(e.player)).toBe(false); // oyuna girmemiş yedek olay üretmez
        }
        if (e.type === 'goal') goals[e.team]! += 1;
        if (e.type === 'shot') {
          shots[e.team]! += 1; xg[e.team]! += e.xg!;
          if (e.outcome === 'goal' || e.outcome === 'saved') sot[e.team]! += 1;
          expect(e.xg).toBeGreaterThan(0); expect(e.xg).toBeLessThan(1);
        }
        if (e.type === 'red') { removed[e.team]!.add(e.player); redSeen += 1; }
        if (e.type === 'substitution') { removed[e.team]!.add(e.player); onBench[e.team]!.delete(e.secondaryPlayer!); subsSeen += 1; }
      }
      xg = xg.map((v) => Math.round(v * 1000) / 1000);
      expect(goals).toEqual([out.score.homeGoals, out.score.awayGoals]);
      for (const side of [0, 1] as const) {
        const ts = out.teamStats[side];
        expect(ts.goals).toBe(goals[side]);
        expect(ts.shots).toBe(shots[side]);
        expect(ts.shotsOnTarget).toBe(sot[side]);
        expect(ts.shotsOnTarget).toBeLessThanOrEqual(ts.shots);
        expect(ts.goals).toBeLessThanOrEqual(ts.shotsOnTarget);
        expect(ts.blocked + ts.offTarget + ts.posts + ts.shotsOnTarget).toBe(ts.shots);
        expect(Math.abs(ts.xg - xg[side]!)).toBeLessThan(0.01);
        const players = out.playerStats.filter((p) => p.team === side);
        expect(players.reduce((s, p) => s + p.goals, 0)).toBe(ts.goals);
        expect(players.reduce((s, p) => s + p.shots, 0)).toBe(ts.shots);
        expect(players.filter((p) => !p.started).length).toBeLessThanOrEqual(5);
        for (const p of players) { expect(p.rating).toBeGreaterThanOrEqual(1); expect(p.rating).toBeLessThanOrEqual(10); expect(p.yellows).toBeLessThanOrEqual(2); }
      }
      expect(out.teamStats[0].possession + out.teamStats[1].possession).toBeCloseTo(1, 10);
      for (const f of out.fatigue) {
        expect(f.conditionEnd).toBeGreaterThanOrEqual(0);
        expect(f.conditionEnd).toBeLessThanOrEqual(f.conditionStart);
      }
    }
    expect(redSeen).toBeGreaterThan(0);
    expect(subsSeen).toBeGreaterThan(0);
  });

  it('geçersiz kadro reddedilir', () => {
    const team = makeTeam('H');
    expect(() => simulateMatch({ matchId: 'x', seed: 1, homeTeam: { ...team, lineup: team.lineup.slice(0, 10) }, awayTeam: makeTeam('A') })).toThrow(RangeError);
    const noGk = { ...team, lineup: team.lineup.map((slot) => ({ ...slot, position: 'MC' as const })) };
    expect(() => simulateMatch({ matchId: 'x', seed: 1, homeTeam: noGk, awayTeam: makeTeam('A') })).toThrow(RangeError);
  });
});
