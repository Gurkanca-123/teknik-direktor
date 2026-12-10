import { describe, expect, it } from 'vitest';
import { simulateFixture, fixtureSeed } from '../../src/sim/world/match-day/service';
import { summarizeMatch } from '../../src/sim/world/match-day/summary';
import { makeTeam } from '../engine/helpers';
import { makeCareer } from './match-world';
import { playUserMatch } from '../../src/store/commands/match-day';
import { generateLeagueFixtures } from '../../src/sim/world/competitions/league';
import { playWeek } from '../../src/sim/world/match-day/week-loop';

describe('maç günü çekirdeği', () => {
  it('fikstür tohumu bağımsız çağrı sırasıyla sabittir ve 1000 tekrar aynı çıktıyı verir', () => {
    const fixture = { id: 'league-1-1', round: 1, homeClubId: 'c1', awayClubId: 'c2' };
    const seed = fixtureSeed(fixture.id, 1, 'v0.1');
    const first = simulateFixture(fixture, 1, 'v0.1', makeTeam('c1'), makeTeam('c2'));
    for (let index = 0; index < 1000; index += 1) {
      expect(fixtureSeed(fixture.id, 1, 'v0.1')).toBe(seed);
      expect(simulateFixture(fixture, 1, 'v0.1', makeTeam('c1'), makeTeam('c2'))).toEqual(first);
    }
  });

  it('özette skor, istatistik ve raporun sayısal alanları eşleşir; gizli alan sızmaz', () => {
    const output = simulateFixture({ id: 'f', round: 1, homeClubId: 'a', awayClubId: 'b' }, 1,
      'v0.1', makeTeam('a'), makeTeam('b'));
    const summary = summarizeMatch(output);
    expect(summary.homeGoals).toBe(output.score.homeGoals);
    expect(summary.home.xg).toBe(output.teamStats[0].xg);
    expect(JSON.stringify(summary)).not.toMatch(/hiddenTraits|\bca\b|\bpa\b|pressure_resilience/i);
  });

  it('eksik ilk 11’i 10 ayrı denemede reddeder', () => {
    const data = makeCareer();
    const league = data.world.leagues[0];
    const fixture = (data.fixtures[league.id] as ReturnType<typeof generateLeagueFixtures>)[0]![0]!;
    data.career = { ...data.career!, userClubId: fixture.homeClubId };
    const lineup = data.squadSelections![fixture.homeClubId]!.lineup;
    const slot = Object.keys(lineup)[0]!;
    for (let attempt = 0; attempt < 10; attempt += 1) {
      const invalid = { ...data, squadSelections: { ...data.squadSelections,
        [fixture.homeClubId]: { ...data.squadSelections![fixture.homeClubId]!, lineup: { ...lineup, [slot]: undefined } } } };
      const result = playUserMatch(invalid);
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.code).toBe('ILK_ON_BIR_TAM_OLMALI');
    }
  });

  it('kullanıcı kadrosunda sakat oyuncunun yalnız yerini değiştirir ve haber üretir', () => {
    const data = makeCareer();
    const rounds = data.fixtures[data.world.leagues[0]!.id] as ReturnType<typeof generateLeagueFixtures>;
    const fixture = rounds[0]![0]!;
    const clubId = fixture.homeClubId;
    data.career = { ...data.career!, userClubId: clubId };
    const original = data.squadSelections![clubId]!;
    const slot = Object.keys(original.lineup)[0]!;
    const injuredId = original.lineup[slot]!;
    const injured = data.players.find((player) => player.id === injuredId)!;
    injured.injuryStatus = 'injured';
    injured.injuryDaysRemaining = 90;
    const result = playWeek(data);
    expect(result.ok, result.ok ? '' : result.message).toBe(true);
    if (!result.ok) return;
    const updated = result.data.squadSelections![clubId]!;
    expect(updated.lineup[slot]).not.toBe(injuredId);
    for (const [slotId, playerId] of Object.entries(original.lineup)) {
      if (slotId !== slot) expect(updated.lineup[slotId]).toBe(playerId);
    }
    const selected = new Set(Object.values(updated.lineup));
    expect(Object.values(updated.lineup)).toHaveLength(11);
    expect(selected.size).toBe(11);
    expect(result.data.career?.news?.some((item) => item.text.includes('sakatlandı; ilk 11\'de'))).toBe(true);
    expect(result.data.career?.news?.some((item) => item.text.startsWith('Maç tamamlandı:'))).toBe(true);
  });

  it('12 maçlık hafta süresini warm-up sonrasında ölçer', () => {
    const teams = Array.from({ length: 12 }, (_, index) => makeTeam(`perf-${index}`));
    const runWeek = (run: number) => {
      const start = performance.now();
      for (let index = 0; index < 12; index += 1) {
        simulateFixture({ id: `perf-${run}-${index}`, round: 1, homeClubId: `h${index}`, awayClubId: `a${index}` },
          1, 'v0.1', teams[index]!, teams[(index + 1) % 12]!);
      }
      return performance.now() - start;
    };
    runWeek(-2);
    runWeek(-1);
    const samples = Array.from({ length: 60 }, (_, run) => runWeek(run)).sort((a, b) => a - b);
    const p95 = samples[Math.ceil(samples.length * 0.95) - 1]!;
    const average = samples.reduce((sum, value) => sum + value, 0) / samples.length;
    console.info(`A4-08 12 maçlık hafta box ortalama/p95: ${average.toFixed(2)}/${p95.toFixed(2)} ms (60 örnek)`);
    expect(p95).toBeLessThan(250);
  });
});
