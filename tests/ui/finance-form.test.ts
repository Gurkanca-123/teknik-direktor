import { describe, expect, it } from 'vitest';
import { makeCareer } from '../world/match-world';
import { cashProjection, financeChart, weeklyFlows } from '../../src/ui/screens/finance-chart';
import { financeScreen } from '../../src/ui/screens/finance';
import { formStrip, recentForm, teamChemistry } from '../../src/ui/screens/home-form';
import { homeScreen } from '../../src/ui/screens/home';
import { autoSelect } from '../../src/store/commands/squad';
import type { LedgerEntry } from '../../src/sim/world/economy';

const entry = (week: number, category: LedgerEntry['category'], amount: number): LedgerEntry =>
  ({ id: `${week}-${category}-${amount}`, clubId: 'c1', season: 1, week, category, amount, description: 'x' });

describe('finans grafiği ve kasa projeksiyonu', () => {
  const ledger = [entry(1, 'ticket', 1000), entry(1, 'wages', -600), entry(2, 'broadcast', 800),
    entry(2, 'wages', -600), entry(2, 'transfer', -5000), entry(3, 'sponsor', 400), entry(3, 'wages', -600)];

  it('haftalık akışı gelir/maaş/diğer ayırır, tek seferlik transferi dışlar', () => {
    expect(weeklyFlows(ledger, 'c1', 1)).toEqual([
      { week: 1, income: 1000, wages: 600, other: 0 },
      { week: 2, income: 800, wages: 600, other: 0 },
      { week: 3, income: 400, wages: 600, other: 0 },
    ]);
    expect(weeklyFlows(ledger, 'c2', 1)).toEqual([]);
  });

  it('sezon sonu kasası = kasa + kalan hafta × ortalama net', () => {
    const flows = weeklyFlows(ledger, 'c1', 1);
    const projection = cashProjection(flows, 10_000, 3);
    expect(projection.netPerWeek).toBe(Math.round((2200 - 1800) / 3));
    expect(projection.weeksLeft).toBe(43);
    expect(projection.projected).toBe(10_000 + projection.netPerWeek * 43);
    const html = financeChart(flows, projection, 10_000);
    expect(html).toContain('data-cash-projection');
    expect(html.match(/class="bar-income"/g)).toHaveLength(3);
    expect(financeChart([], projection, 0)).toContain('data-weeks="0"');
  });

  it('finans ekranı grafiği ve projeksiyonu gösterir', () => {
    const data = makeCareer();
    data.career = { ...data.career!, userClubId: data.world.clubs[0]!.id };
    const html = financeScreen(data, 'week');
    expect(html).toContain('data-finance-chart');
  });
});

describe('ana sayfa son 5 maç formu ve takım kimyası', () => {
  function withResults() {
    const data = makeCareer();
    const clubId = data.world.clubs[0]!.id;
    const other = data.world.clubs[1]!.id;
    const scores: Array<[number, number]> = [[2, 0], [1, 1], [0, 3], [1, 0], [2, 2], [4, 1], [0, 1]];
    const archive: unknown[] = []; const results: Record<string, unknown> = {};
    scores.forEach(([own, rival], index) => {
      const fixtureId = `f${index}`;
      archive.push({ fixtureId, homeClubId: clubId, awayClubId: other, season: 1, week: index + 1 });
      results[fixtureId] = { fixtureId, homeClubId: clubId, awayClubId: other, homeGoals: own, awayGoals: rival };
    });
    data.career = { ...data.career!, userClubId: clubId, archive, results };
    return { data, clubId };
  }

  it('son beş sonucu eskiden yeniye G/B/M olarak verir', () => {
    const { data, clubId } = withResults();
    expect(recentForm(data, clubId)).toEqual(['M', 'G', 'B', 'G', 'M']);
    const roster = data.players.filter((player) => player.clubId === clubId);
    expect(formStrip(data, clubId, roster)).toContain('data-form-count="5"');
  });

  it('kimya ilk 11 moral, uyum ve kondisyondan hesaplanır; ilk 11 yoksa gizlenir', () => {
    const { data, clubId } = withResults();
    const roster = data.players.filter((player) => player.clubId === clubId);
    delete data.squadSelections;
    expect(teamChemistry(data, clubId, roster)).toBeNull();
    expect(homeScreen(data)).toContain('İlk 11 kurulmadı');
    const state = autoSelect({ clubId, formation: '4-4-2', lineup: {}, substitutes: [] }, roster).state;
    data.squadSelections = { [clubId]: state };
    const chemistry = teamChemistry(data, clubId, roster)!;
    const starters = Object.values(state.lineup).map((id) => roster.find((player) => player.id === id)!);
    expect(starters).toHaveLength(11);
    expect(chemistry.morale).toBe(Math.round(starters.reduce((sum, p) => sum + p.morale, 0) / 11));
    expect(chemistry.score).toBeGreaterThan(0);
    expect(homeScreen(data)).toContain(`data-chemistry="${chemistry.score}"`);
    const tired = roster.map((player) => ({ ...player, morale: 0, condition: 0 }));
    data.players = data.players.map((player) => tired.find((item) => item.id === player.id) ?? player);
    expect(teamChemistry(data, clubId, tired)!.score).toBeLessThan(chemistry.score);
  });
});
