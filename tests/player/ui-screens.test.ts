import { describe, expect, it } from 'vitest';
import { generateWorld } from '../../src/data/generators/world';
import { generateWorldPlayers } from '../../src/data/generators/player';
import { playerCardScreen, squadScreen } from '../../src/ui/screens/squad';
import { attributeLabels } from '../../src/ui/screens/attribute-labels';
import { attributeKeys } from '../../src/data/generators/player';
import { ageFromBirthDay } from '../../src/data/generators/player/age';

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
  it('49 görünür niteliğin tamamında Türkçe etiket kullanır', () => {
    expect(Object.keys(attributeLabels).sort()).toEqual([...attributeKeys].sort());
    for (const key of attributeKeys) expect(attributeLabels[key]).not.toBe(key);
    const html = playerCardScreen(player);
    expect(html).toContain('<dt>Pas</dt>');
    expect(html).not.toContain('<dt>passing</dt>');
  });
  it('oyuncu kartı ve kadro listesi doğru yaşı gösterir', () => {
    const age = ageFromBirthDay(player.birthDay);
    expect(playerCardScreen(player)).toContain(`${age} yaş`);
    const html = squadScreen({ world, players: generated.clubPlayers, fixtures: {} }, player.clubId!, '');
    expect(html).toContain(`data-age="${age}">${age}</td>`);
  });
  it('kurgusal uyruk kodlarını renk rozeti ve erişilebilir ülke adıyla gösterir', () => {
    const html = squadScreen({ world, players:generated.clubPlayers, fixtures:{} }, player.clubId!, '');
    expect(html).toContain(`>${player.nationality}<`);
    expect(html).toContain('aria-label="Veyruna"');
    expect(html).not.toContain('🇻');
  });
});
