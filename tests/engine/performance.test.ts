import { describe, expect, it } from 'vitest';
import { simulateMatch } from '../../src/engine/match';
import { makeTeam } from './helpers';

/**
 * MAC_MOTORU §11.1 bütçesi: ortalama < 2 ms/maç VE p95 < 5 ms/maç — iki eşik AYRI AYRI doğrulanır.
 * 9 yedekli kadrolar (değişiklik/sakatlık yolu dahil), 200 maç ısınma, 2000 ölçüm.
 */
describe('Performans (ortalama < 2 ms, p95 < 5 ms)', { timeout: 60_000 }, () => {
  it('2000 maç: ortalama ve p95 ayrı eşikler', () => {
    const home = makeTeam('H', 11, { bench: 9, tactics: { press_intensity: 0.7, attack_plan: 'wing_play' } });
    const away = makeTeam('A', 10, { bench: 9, tactics: { defence_plan: 'deep_block' } });
    for (let i = 0; i < 200; i += 1) simulateMatch({ matchId: 'w', seed: `warm:${i}`, homeTeam: home, awayTeam: away });
    const n = 2000;
    const times = new Float64Array(n);
    for (let i = 0; i < n; i += 1) {
      const t0 = performance.now();
      simulateMatch({ matchId: 'p', seed: `perf:${i}`, homeTeam: home, awayTeam: away });
      times[i] = performance.now() - t0;
    }
    const mean = times.reduce((a, b) => a + b, 0) / n;
    const sorted = Array.from(times).sort((a, b) => a - b);
    const p50 = sorted[Math.floor(0.50 * n)]!;
    const p95 = sorted[Math.floor(0.95 * n)]!;
    const p99 = sorted[Math.floor(0.99 * n)]!;
    console.table([{ 'ortalama ms': mean.toFixed(3), 'p50 ms': p50.toFixed(3), 'p95 ms': p95.toFixed(3), 'p99 ms': p99.toFixed(3), hedef: 'ort < 2, p95 < 5' }]);
    expect(mean, 'ortalama ms/maç').toBeLessThan(2);
    expect(p95, 'p95 ms/maç').toBeLessThan(5);
  });
});
