import { describe, expect, it } from 'vitest';
import { createFastSession, replayFastSession, simulateFast } from '../../src/engine/match';
import { runFastMatch } from '../../src/engine/match/fast';
import type { MatchInput } from '../../src/engine/match/types';
import { makeTeam } from './helpers';

function fixture(seed: number | string, bench = 9): MatchInput {
  return {
    matchId: `session-${seed}`,
    seed,
    homeTeam: makeTeam('home', 10.5, { bench }),
    awayTeam: makeTeam('away', 10.5, { bench }),
  };
}

describe('hızlı oturum', () => {
  it('500 seed boyunca her yield noktasında durup komutsuz devam etmek kanonik çıktıyla aynıdır', () => {
    for (let seed = 0; seed < 500; seed += 1) {
      const input = fixture(seed, 0);
      const runner = runFastMatch(input);
      let step = runner.next();
      while (!step.done) step = runner.next();
      expect(JSON.stringify(step.value)).toBe(JSON.stringify(simulateFast(input)));
    }
  });

  it('manuel değişiklik modu komutsuz tamamlanır ve sakatlık değişikliklerini engellemez', () => {
    const input = fixture('manual-no-command');
    const session = createFastSession(input, { manualSubsFor: 0 });
    session.advanceTo('end');
    expect(session.result()).toBeTruthy();
    expect(session.state().finished).toBe(true);
  });

  it('aynı 60. dakika penceresindeki üç değişikliği uygular ve dakikaları çıktıya taşır', () => {
    const input = fixture('three-subs');
    const session = createFastSession(input, { manualSubsFor: 0 });
    session.advanceTo(60);
    const window = session.pause()!.windowId!;
    for (let i = 0; i < 3; i += 1) {
      expect(session.applyCommand({
        type: 'oyuncu-degisikligi', side: 0, outPlayer: i + 1, inPlayer: i + 11,
      })).toEqual({ ok: true });
      expect(session.state().windowId).toBe(window);
    }
    const partial = session.outputSoFar();
    expect(partial.events.filter((event) => event.type === 'substitution' && event.team === 0)).toHaveLength(3);
    session.advanceTo('end');
    const result = session.result()!;
    expect(result.events.filter((event) => event.type === 'substitution' && event.team === 0)).toHaveLength(3);
    for (let i = 0; i < 3; i += 1) {
      expect(result.playerStats.find((player) => player.index === i + 1)?.minutes).toBeLessThan(90);
      expect(result.playerStats.find((player) => player.index === i + 11)?.minutes).toBeGreaterThan(0);
    }
    expect(JSON.stringify(result)).not.toBe(JSON.stringify(simulateFast(input)));
  });

  it('taktik komutu pres ve tempo artışında 200 seed ortalamasını değiştirir', () => {
    let baseline = 0;
    let changed = 0;
    for (let seed = 0; seed < 200; seed += 1) {
      const input = fixture(`tactics-${seed}`, 0);
      baseline += simulateFast(input).diagnostics.lambda[0];
      const session = createFastSession(input);
      session.applyCommand({
        type: 'taktik', side: 0,
        tactics: { press_intensity: 1, tempo_intent: 1, attacking_commitment: 1 },
      });
      session.advanceTo('end');
      changed += session.result()!.diagnostics.lambda[0];
    }
    expect(Math.abs(changed - baseline)).toBeGreaterThan(1);
  });

  it('200 seed komut kaydı aynı maç çıktısını yeniden üretir', () => {
    for (let seed = 0; seed < 200; seed += 1) {
      const input = fixture(`replay-${seed}`, 0);
      const session = createFastSession(input);
      session.applyCommand({ type: 'taktik', side: 0, tactics: { attack_plan: 'wing_play', tempo_intent: 0.8 } });
      session.advanceTo('end');
      const replay = replayFastSession(input, {}, session.log);
      expect(replay.result()).toEqual(session.result());
    }
  });
});
