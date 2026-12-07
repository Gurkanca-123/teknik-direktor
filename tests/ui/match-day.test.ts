import { describe, expect, it } from 'vitest';
import { makeCareer } from '../world/match-world';
import { matchDayScreen } from '../../src/ui/screens/match-day';
import { advanceWeek, playUserMatch } from '../../src/store/commands/match-day';
import { leagueTable } from '../../src/store/projections/match-day';
import { decodeWorld, encodeWorld, worldHash } from '../../src/store/persistence';

describe('maç günü ekranı', () => {
  it('maçı oynatır ve sonuç puanı tabloya taşır', () => {
    const data = makeCareer();
    const clubId = data.world.clubs[0]!.id;
    data.career = { ...data.career!, userClubId: clubId };
    const fixture = Object.entries(data.fixtures).flatMap(([leagueId, rounds]) => {
      const weeks = rounds as Array<Array<{ id: string; homeClubId: string; awayClubId: string }>>;
      return weeks[0]!.map((item) => ({ ...item, id: `${leagueId}:${item.id}` }));
    })
      .find((item) => item.homeClubId === clubId || item.awayClubId === clubId)!;
    const result = playUserMatch(data, fixture.id);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const html = matchDayScreen(result.data, clubId, '<nav></nav>');
    expect(html).toContain('Neden?');
    const leagueId = result.data.world.clubs.find((club) => club.id === clubId)!.leagueId;
    const row = leagueTable(result.data, leagueId).find((item) => item.clubId === clubId)!;
    expect(row.played).toBe(1);
    const score = result.data.career!.results[fixture.id] as {
      homeClubId: string;
      homeGoals: number;
      awayGoals: number;
    };
    const userGoals = score.homeClubId === clubId ? score.homeGoals : score.awayGoals;
    const opponentGoals = score.homeClubId === clubId ? score.awayGoals : score.homeGoals;
    expect(row.points).toBe(userGoals > opponentGoals ? 3 : userGoals === opponentGoals ? 1 : 0);
    expect(html).toContain(`${score.homeGoals}–${score.awayGoals}`);
    const archived = result.data.career?.archive.find((entry) =>
      (entry as { fixtureId?: string }).fixtureId === fixture.id) as
      { explanation?: { keyPlayers: Array<{ playerId: string }> } } | undefined;
    for (const player of archived?.explanation?.keyPlayers ?? []) {
      expect(html).not.toContain(player.playerId);
    }
    expect(html).not.toMatch(/hiddenTraits|\bCA\b|\bPA\b/i);
    expect(playUserMatch(result.data, fixture.id)).toMatchObject({ ok: false, code: 'MAC_OYNANMIS' });
  });

  it('haftayı tek işlemde 12 maça ve sonraki haftaya taşır', () => {
    const data = makeCareer();
    const result = advanceWeek(data);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.career?.currentWeek).toBe(1);
    expect(Object.keys(result.data.career?.results ?? {})).toHaveLength(12);
    for (const league of result.data.world.leagues) {
      const table = leagueTable(result.data, league.id);
      expect(table.reduce((total, row) => total + row.played, 0)).toBe(12);
    }
  });

  it('kullanıcı kulübü ve sezon durumu kayıt dönüşünde korunur', () => {
    const data = makeCareer();
    const clubId = data.world.clubs[0]!.id;
    data.career = { ...data.career!, userClubId: clubId };
    const firstWeek = data.fixtures[data.world.leagues[0]!.id] as Array<Array<{
      id: string;
      homeClubId: string;
      awayClubId: string;
    }>>;
    const fixture = firstWeek[0]!.find((match) => match.homeClubId === clubId || match.awayClubId === clubId)!;
    const played = playUserMatch(data, `${data.world.leagues[0]!.id}:${fixture.id}`);
    expect(played.ok).toBe(true);
    if (!played.ok) return;
    const restored = decodeWorld(encodeWorld(played.data));
    expect(restored.career?.userClubId).toBe(clubId);
    expect(restored.career?.results).toEqual(played.data.career?.results);
    expect(worldHash(restored)).toBe(worldHash(played.data));
  });

  it('kullanıcı ilk 11 olmadan maçı başlatamaz', () => {
    const data = makeCareer();
    const clubId = data.world.clubs[0]!.id;
    data.career = { ...data.career!, userClubId: clubId };
    const fixture = Object.entries(data.fixtures).flatMap(([leagueId, rounds]) => {
      const weeks = rounds as Array<Array<{ id: string; homeClubId: string; awayClubId: string }>>;
      return weeks[0]!.map((item) => ({ ...item, id: `${leagueId}:${item.id}` }));
    }).find((item) => item.homeClubId === clubId || item.awayClubId === clubId)!;
    delete data.squadSelections?.[clubId];
    expect(playUserMatch(data, fixture.id)).toMatchObject({
      ok: false,
      code: 'ILK_ON_BIR_TAM_OLMALI',
      message: 'İlk 11 için 11 oyuncu seçin.',
    });
  });
});
