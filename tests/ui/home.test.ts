import { describe, expect, it } from 'vitest';
import { makeCareer } from '../world/match-world';
import { homeScreen } from '../../src/ui/screens/home';
import { clubCrest } from '../../src/ui/screens/crest';
import { playUserMatch } from '../../src/store/commands/match-day';

describe('kartlı ana sayfa', () => {
  it('sıradaki maç, armalar, bilgi kartları; reklam/mağaza yok; kapatılan haber görünmez', () => {
    const data = makeCareer();
    const club = data.world.clubs[0]!;
    data.career = { ...data.career!, userClubId: club.id, calendarWeek: 1, news: [
      { id: 'n1', text: 'Kapatılan özel haber', season: 1, week: 1, read: false, dismissed: true },
      { id: 'n2', text: 'Açık haber', season: 1, week: 1, read: false, dismissed: false },
    ] };
    const html = homeScreen(data);
    expect(html).toContain('SIRADAKİ MAÇ');
    expect(html.match(/class="club-crest"/g)?.length).toBe(2);
    for (const title of ['Gelen kutusu', 'Lig özeti', 'Son transferler', 'Tesisler ve kulüp', 'Öne çıkan oyuncu',
      'Sakat ve cezalı', 'Finans özeti', 'Haber şeridi']) expect(html).toContain(title);
    expect(html).toContain('data-page="tactics"');
    expect(html).toContain('data-page="lineup"');
    expect(html).not.toMatch(/mağaza|reklam/i);
    expect(html).not.toContain('Kapatılan özel haber');
    expect(html).toContain('count-badge');
    expect(html).not.toMatch(/hiddenTraits|currentAbility|potentialAbility/);
  });

  it('maç günü şeridi yalnız maç günü çıkar; oynanınca sıradaki maç bir sonraki haftaya geçer', () => {
    const data = makeCareer();
    const club = data.world.clubs[0]!;
    data.career = { ...data.career!, userClubId: club.id, calendarWeek: 6, dayOfWeek: 3 };
    const before = homeScreen(data);
    expect(before).not.toContain('data-matchday-banner');
    expect(before).toContain('2 gün sonra');
    data.career = { ...data.career!, dayOfWeek: 5 };
    const matchDay = homeScreen(data);
    expect(matchDay).toContain('data-matchday-banner');
    expect(matchDay).toContain('Maçı izle');
    expect(matchDay).toContain('Maçı oyna (hızlı)');
    expect(matchDay).toContain('BUGÜN MAÇ VAR');
    const played = playUserMatch(data);
    expect(played.ok).toBe(true);
    if (!played.ok) return;
    const after = homeScreen(played.data);
    expect(after).not.toContain('data-matchday-banner');
    expect(after).not.toContain('Maç henüz oynanmadı');
    expect(after).toContain('2. hafta');
    expect(after).toContain('7 gün sonra');
  });

  it('arma deterministik ve kulüp adını kaçışlı içerir', () => {
    const club = { id: 'c<1>', crestSeed: 12345, shortName: 'A&B', name: 'A&B "Spor"' };
    expect(clubCrest(club)).toBe(clubCrest(club));
    expect(clubCrest(club)).toContain('A&amp;B &quot;Spor&quot; arması');
    expect(clubCrest(club)).not.toContain('<1>');
  });
});
