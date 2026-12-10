import { describe, expect, it } from 'vitest';
import { generateWorld } from '../../src/data/generators/world';
import { generateWorldPlayers } from '../../src/data/generators/player';
import { developmentSummary, directionMarkup } from '../../src/ui/screens/training-view';
import { trainingScreen } from '../../src/ui/screens/training';
import { careerNewsMarkup } from '../../src/ui/screens/news-view';
import { playerCardScreen } from '../../src/ui/screens/squad';
import type { PersistedWorld } from '../../src/store/persistence';

function makeWorld(): PersistedWorld {
  const world = generateWorld(27);
  const generated = generateWorldPlayers(27, world.country.id, world.clubs);
  const players = [...generated.clubPlayers, ...generated.freeAgents];
  return { world, players, fixtures: {}, career: { season: 1, currentWeek: 4, calendarWeek: 4,
    userClubId: world.clubs[0]!.id, results: {}, archive: [], news: [
      { id: 'open', text: 'Yeni haber', season: 1, week: 2, read: false, dismissed: false },
      { id: 'read', text: 'Okunmuş haber', season: 1, week: 1, read: true, dismissed: false },
      { id: 'closed', text: 'Kapatılmış haber', season: 1, week: 1, read: false, dismissed: true },
    ] } };
}

describe('antrenman arayüzü saf yardımcıları', () => {
  it('son dört haftadaki artış ve düşüşleri sayar, ipucunu görünür gelişimden türetir', () => {
    const data = makeWorld();
    const player = data.players[0]!;
    player.birthDay = 20 * 365;
    player.developmentHistory = [
      { season: 1, week: 1, attribute: 'pace', change: 1 },
      { season: 1, week: 2, attribute: 'pace', change: 1 },
      { season: 1, week: 3, attribute: 'pace', change: -1 },
      { season: 1, week: 1, attribute: 'shooting', change: 1 },
    ];
    expect(developmentSummary(player, 1, 4)).toEqual({ up: 3, down: 1, hint: 'hızlı gelişiyor' });
    expect(directionMarkup(player, 'pace', 1, 4)).toContain('aria-label="son 4 haftada yükseldi"');
    expect(directionMarkup(player, 'pace', 1, 4)).toContain('↑');
    expect(directionMarkup(player, 'shooting', 1, 4)).toContain('↑');
  });

  it('antrenman ekranı Türkçe görünür alanları verir ve gizli alanları sızdırmaz', () => {
    const data = makeWorld();
    const html = trainingScreen(data);
    expect(html).toContain('Yüksek yoğunluk daha hızlı gelişim sağlar');
    expect(html).toContain('Antrenman gelişimi 1–38. haftalarda işler.');
    expect(html).toContain('data-individual-focus=');
    expect(html).toContain('Kondisyon');
    expect(html).not.toMatch(/hiddenTraits|potentialRange|\bca\b|\bpa\b/i);
  });

  it('oyuncu kartında son 4 hafta niteliği erişilebilir yön oku taşır', () => {
    const data = makeWorld();
    const player = data.players.find((item) => item.clubId === data.career?.userClubId)!;
    player.developmentHistory = [
      { season: 1, week: 2, attribute: 'pace', change: 1 },
      { season: 1, week: 3, attribute: 'shooting', change: -1 },
    ];
    const html = playerCardScreen(player, '', 1, 4);
    expect(html).toContain('aria-label="son 4 haftada yükseldi"');
    expect(html).toContain('aria-label="son 4 haftada düştü"');
    expect(html).not.toMatch(/hiddenTraits|potentialRange|\bca\b|\bpa\b/i);
  });

  it('haber görünümü okunmamış vurgusunu korur ve kapatılan haberi filtreler', () => {
    const html = careerNewsMarkup(makeWorld());
    expect(html).toContain('class="career-news unread"');
    expect(html).toContain('data-news-dismiss="open"');
    expect(html).toContain('Okunmuş haber');
    expect(html).not.toContain('Kapatılmış haber');
  });
});
