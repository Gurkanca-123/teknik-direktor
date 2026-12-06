import { describe, expect, it } from 'vitest';
import { generateWorld } from '../../src/data/generators/world';
import { generateWorldPlayers } from '../../src/data/generators/player';
import { playerCardScreen, squadScreen } from '../../src/ui/screens/squad';

describe('oyuncu arayüz projeksiyonları', () => {
  const world = generateWorld('ui-card');
  const generated = generateWorldPlayers('ui-card', world.country.id, world.clubs);
  const player = generated.clubPlayers[0]!;
  it('kartta gizli özellik ve CA/PA sayısal değerlerini göstermez', () => {
    const html = playerCardScreen(player);
    expect(html).not.toContain('pressure_resilience');
    expect(html).not.toContain('potentialRange');
    expect(html).not.toContain('hiddenTraits');
    expect(html).not.toContain(`>${player.ca}<`);
    expect(html).not.toContain(`>${player.pa}<`);
  });
  it('kurgusal uyruk kodlarını renk rozeti ve erişilebilir ülke adıyla gösterir', () => {
    const html = squadScreen({ world, players:generated.clubPlayers, fixtures:{} }, player.clubId!, '');
    expect(html).toContain(`>${player.nationality}<`);
    expect(html).toContain('aria-label="Veyruna"');
    expect(html).not.toContain('🇻');
  });
});
