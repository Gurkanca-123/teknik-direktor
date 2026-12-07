import { describe, expect, it } from 'vitest';
import { makeCareer } from '../world/match-world';
import { standingsScreen } from '../../src/ui/screens/standings';
import { playUserMatch } from '../../src/store/commands/match-day';
import { leagueTable } from '../../src/store/projections/match-day';

describe('lig tablosu', () => {
  it('iki lig sekmesi ve oynanmış tablo alanlarını üretir', () => {
    const data = makeCareer();
    const clubId = data.world.clubs[0]!.id;
    data.career = { ...data.career!, userClubId: clubId };
    const fixture = Object.entries(data.fixtures).flatMap(([leagueId, rounds]) =>
      (rounds as Array<Array<{ id: string; homeClubId: string; awayClubId: string }>>)[0]!
        .map((item) => ({ ...item, id: `${leagueId}:${item.id}` })))
      .find((item) => item.homeClubId === clubId || item.awayClubId === clubId)!;
    const played = playUserMatch(data, fixture.id);
    expect(played.ok).toBe(true);
    if (!played.ok) return;
    const leagueId = played.data.world.clubs.find((club) => club.id === clubId)!.leagueId;
    const html = standingsScreen(played.data, leagueId, '');
    expect(html).toContain('data-league=');
    expect(html).toContain('AG');
    expect(html).toContain('Form');
    expect(html).toContain('form-badge');
    expect(html).toContain('user-club');
    const result = played.data.career!.results[fixture.id] as {
      homeClubId: string;
      homeGoals: number;
      awayGoals: number;
    };
    const goalsFor = result.homeClubId === clubId ? result.homeGoals : result.awayGoals;
    const goalsAgainst = result.homeClubId === clubId ? result.awayGoals : result.homeGoals;
    const row = leagueTable(played.data, leagueId).find((item) => item.clubId === clubId)!;
    expect(row.goalsFor).toBe(goalsFor);
    expect(row.goalsAgainst).toBe(goalsAgainst);
    expect(row.points).toBe(goalsFor > goalsAgainst ? 3 : goalsFor === goalsAgainst ? 1 : 0);
    expect(html).not.toMatch(/hiddenTraits|\bCA\b|\bPA\b/i);
  });
});
