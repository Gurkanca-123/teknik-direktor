import { describe, expect, it } from 'vitest';
import { generateWorld } from '../../src/data/generators/world';
import { generateLeagueFixtures } from '../../src/sim/world/competitions/league';

describe('kapsamlı fikstür kimlikleri', () => {
  it('iki ligdeki 264 maçın kimliklerini benzersiz üretir', () => {
    const world = generateWorld(4401);
    const ids = world.leagues.flatMap((league) => generateLeagueFixtures(
      league.clubIds, `fixture-id:${league.id}`, league.id, 1,
    ).flat().map((fixture) => fixture.id));
    expect(ids).toHaveLength(264);
    expect(new Set(ids).size).toBe(264);
  });

  it('sezon geçişinde yeni kimlikler önceki sezondan ayrıdır', () => {
    const world = generateWorld(4402);
    for (const league of world.leagues) {
      const firstSeason = generateLeagueFixtures(league.clubIds, 'same-seed', league.id, 1);
      const secondSeason = generateLeagueFixtures(league.clubIds, 'same-seed', league.id, 2);
      const firstIds = new Set(firstSeason.flat().map((fixture) => fixture.id));
      expect(secondSeason.flat().every((fixture) => !firstIds.has(fixture.id))).toBe(true);
    }
  });
});
