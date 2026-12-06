import { describe, expect, it } from 'vitest';
import { simulateMatch } from '../../src/engine/match';
import { makeTeam } from './helpers';

describe('Performans (hedef < 2 ms/maç, MAC_MOTORU §11.1)', { timeout: 60_000 }, () => {
  it('1000 maç ortalaması (ısınma sonrası); CI esnekliği için eşik 5 ms', () => {
    const home = makeTeam('H', 11, { bench: 9 });
    const away = makeTeam('A', 10, { bench: 9 });
    for (let i = 0; i < 200; i += 1) simulateMatch({ matchId: 'w', seed: `warm:${i}`, homeTeam: home, awayTeam: away });
    const times: number[] = [];
    const start = performance.now();
    for (let i = 0; i < 1000; i += 1) {
      const t0 = performance.now();
      simulateMatch({ matchId: 'p', seed: `perf:${i}`, homeTeam: home, awayTeam: away });
      times.push(performance.now() - t0);
    }
    const mean = (performance.now() - start) / 1000;
    times.sort((a, b) => a - b);
    const row = { 'ortalama ms': mean.toFixed(3), 'p50 ms': times[500]!.toFixed(3), 'p95 ms': times[950]!.toFixed(3), hedef: '< 2 ms (p95 < 5 ms)' };
    console.table([row]);
    expect(mean).toBeLessThan(5);
  });
});
