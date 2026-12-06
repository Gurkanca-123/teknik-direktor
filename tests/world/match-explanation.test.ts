import { describe, expect, it } from 'vitest';
import { explainMatch } from '../../src/sim/world/match-day/explanation';
import { summarizeMatch } from '../../src/sim/world/match-day/summary';
import { simulateFixture } from '../../src/sim/world/match-day/service';
import { makeTeam } from '../engine/helpers';

describe('maç açıklaması', () => {
  it('100 maçta sayısal nedenleri ve en çok üç katkı oyuncusunu skorla tutarlı verir', () => {
    const home = makeTeam('audit-home');
    const away = makeTeam('audit-away');
    for (let index = 0; index < 100; index += 1) {
      const output = simulateFixture({ id: `audit-${index}`, round: 1, homeClubId: 'a', awayClubId: 'b' },
        1, 'v0.1', home, away);
      const report = explainMatch(output, [40 + index % 41, 40 + (index * 3) % 41]);
      const summary = summarizeMatch(output);
      expect(report.tacticalFit.difference).toBe(report.tacticalFit.home - report.tacticalFit.away);
      expect(report.strength.eloDifference).toBeCloseTo(output.diagnostics.deltaElo, 1);
      expect(report.keyPlayers.length).toBeLessThanOrEqual(3);
      expect(summary.homeGoals).toBe(output.teamStats[0].goals);
      expect(summary.awayGoals).toBe(output.teamStats[1].goals);
      expect(summary.home.xg).toBe(output.teamStats[0].xg);
      expect(JSON.stringify({ report, summary })).not.toMatch(/hiddenTraits|\bca\b|\bpa\b|pressure_resilience/i);
    }
  });
});
