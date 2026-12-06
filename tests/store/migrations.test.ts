import { describe, expect, it } from 'vitest';
import { generateWorld } from '../../src/data/generators/world';
import { generateWorldPlayers } from '../../src/data/generators/player';
import { generateLeagueFixtures } from '../../src/sim/world/competitions';
import { migrateRecord } from '../../src/store/migrations';
import { decodeWorld, stableJson, checksum, type PersistedWorld } from '../../src/store/persistence';

describe('şema v1 → v2 göçü', () => {
  it('eski kültürden birincil uyruğu türetir ve yeni kaydı açar', async () => {
    const world = generateWorld(55);
    const generated = generateWorldPlayers(55, world.country.id, world.clubs);
    const legacy = { world, players: [...generated.clubPlayers, ...generated.freeAgents].map(({ nationality: _nation, ...player }) => player), fixtures: Object.fromEntries(world.leagues.map((league) => [league.id, generateLeagueFixtures(league.clubIds, 55)])) } as unknown as PersistedWorld;
    const json = stableJson(legacy);
    const migrated = await migrateRecord({ slot: 1, schemaVersion: 1, json, hash: checksum(json), updatedAt: 0 });
    expect(migrated.schemaVersion).toBe(3);
    const restored = decodeWorld(migrated.json);
    expect(restored.players[0]!.nationality).toBe('VEY');
  });

  it('v2 kaydını girdiyi değiştirmeden v3 varsayılanlarıyla yükseltir', async () => {
    const world = generateWorld(57);
    const generated = generateWorldPlayers(57, world.country.id, world.clubs);
    const legacy: PersistedWorld = {
      world,
      players: [...generated.clubPlayers, ...generated.freeAgents],
      fixtures: Object.fromEntries(world.leagues.map((league) => [league.id, generateLeagueFixtures(league.clubIds, 57)])),
    };
    const source = stableJson(legacy);
    const before = JSON.parse(source);
    const migrated = await migrateRecord({ slot: 1, schemaVersion: 2, json: source, hash: checksum(source), updatedAt: 0 });
    expect(JSON.parse(source)).toEqual(before);
    expect(migrated.schemaVersion).toBe(3);
    const decoded = decodeWorld(migrated.json);
    expect(Object.keys(decoded.tacticalPackages ?? {})).toHaveLength(world.clubs.length);
    expect(decoded.career).toEqual({ season: 1, currentWeek: 0, results: {}, archive: [] });
    expect(decoded.fixtureStatus).toBeDefined();
  });

  it('bozuk uyruk kodunu yeni şema reddeder', () => {
    const world = generateWorld(56);
    const players = generateWorldPlayers(56, world.country.id, world.clubs);
    const malformed = { ...players.clubPlayers[0]!, nationality: 'XXX' };
    const payload = { world, players: [malformed], fixtures: Object.fromEntries(world.leagues.map((league) => [league.id, generateLeagueFixtures(league.clubIds, 56)])) };
    expect(() => decodeWorld(JSON.stringify(payload))).toThrow(/Dünya verisi|Ülke şeması|Oyuncu şeması/);
  });
});
