import { describe, expect, it } from 'vitest';
import { generateWorld } from '../../src/data/generators/world';
import { generateWorldPlayers } from '../../src/data/generators/player';
import { generateLeagueFixtures } from '../../src/sim/world/competitions';
import { migrateExportPayload, migrateRecord } from '../../src/store/migrations';
import { decodeWorld, stableJson, checksum, type PersistedWorld } from '../../src/store/persistence';

describe('şema v1–v10 → v11 göçü', () => {
  it('eski kültürden birincil uyruğu türetir ve yeni kaydı açar', async () => {
    const world = generateWorld(55);
    const generated = generateWorldPlayers(55, world.country.id, world.clubs);
    const legacy = {
      world,
      players: [...generated.clubPlayers, ...generated.freeAgents]
        .map(({ nationality: _nation, ...player }) => player),
      fixtures: Object.fromEntries(world.leagues.map((league) => [league.id,
        generateLeagueFixtures(league.clubIds, 55, league.id, 1)])),
    } as unknown as PersistedWorld;
    const json = stableJson(legacy);
    const migrated = await migrateRecord({ slot: 1, schemaVersion: 1, json, hash: checksum(json), updatedAt: 0 });
    expect(migrated.schemaVersion).toBe(11);
    const restored = decodeWorld(migrated.json);
    expect(restored.players[0]!.nationality).toBe('VEY');
  });

  it('v2 kaydını girdiyi değiştirmeden v5 kupa varsayılanlarıyla yükseltir', async () => {
    const world = generateWorld(57);
    const generated = generateWorldPlayers(57, world.country.id, world.clubs);
    const legacy: PersistedWorld = {
      world,
      players: [...generated.clubPlayers, ...generated.freeAgents],
      fixtures: Object.fromEntries(world.leagues.map((league) => [league.id,
        generateLeagueFixtures(league.clubIds, 57, league.id, 1)])),
    };
    const source = stableJson(legacy);
    const before = JSON.parse(source);
    const migrated = await migrateRecord({ slot: 1, schemaVersion: 2, json: source,
      hash: checksum(source), updatedAt: 0 });
    expect(JSON.parse(source)).toEqual(before);
    expect(migrated.schemaVersion).toBe(11);
    const decoded = decodeWorld(migrated.json);
    expect(Object.keys(decoded.tacticalPackages ?? {})).toHaveLength(world.clubs.length);
    expect(decoded.career).toMatchObject({ season: 1, currentWeek: 0, results: {}, archive: [],
      cupResults: [], cupFixtures: expect.any(Array), cupByes: expect.any(Array) });
    expect(decoded.fixtureStatus).toBeDefined();
  });

  it('v3 fixture kimliklerini, sonuçları ve oynanma durumunu tek biçime taşır', async () => {
    const world = generateWorld(58);
    const generated = generateWorldPlayers(58, world.country.id, world.clubs);
    const fixtures = Object.fromEntries(world.leagues.map((league) => [league.id,
      generateLeagueFixtures(league.clubIds, 58, league.id, 1).map((week) => week.map((fixture) => ({
        ...fixture, id: `legacy-${fixture.round}-${fixture.homeClubId}`,
      })))]));
    const first = fixtures[world.leagues[0]!.id]![0]![0]!;
    const oldId = first.id;
    const legacy: Record<string, unknown> = {
      world, players: [...generated.clubPlayers, ...generated.freeAgents], fixtures,
      career: { season: 1, currentWeek: 1, results: { [`${world.leagues[0]!.id}:${oldId}`]: {
        fixtureId: `${world.leagues[0]!.id}:${oldId}`, homeClubId: first.homeClubId,
        awayClubId: first.awayClubId, homeGoals: 1, awayGoals: 0,
      } }, archive: [{ fixtureId: `${world.leagues[0]!.id}:${oldId}`, season: 2, week: 1 }] },
      fixtureStatus: { [world.leagues[0]!.id]: { [oldId]: 'played' } },
    };
    const source = stableJson(legacy);
    const migrated = await migrateRecord({ slot: 1, schemaVersion: 3, json: source,
      hash: checksum(source), updatedAt: 0 });
    expect(migrated.schemaVersion).toBe(11);
    const restored = decodeWorld(migrated.json);
    const migratedFixture = (restored.fixtures[world.leagues[0]!.id] as Array<Array<{ id: string }>>)[0]![0]!;
    expect(migratedFixture.id).toBe(`${world.leagues[0]!.id}:1:1:${first.homeClubId}-${first.awayClubId}`);
    expect(restored.career?.results[migratedFixture.id]).toMatchObject({ fixtureId: migratedFixture.id });
    expect(restored.fixtureStatus?.[migratedFixture.id]).toBe('played');
    expect(restored.career?.cupFixtures).toHaveLength(8);
    expect(restored.career?.cupResults).toEqual([]);
    expect(restored.career?.archive[0]).toMatchObject({
      fixtureId: `${world.leagues[0]!.id}:2:1:legacy-${world.leagues[0]!.id}:${oldId}`,
    });
  });

  it('v4→v5 mevcut kayıt arşivini korur ve v4te bulunmayan kupa durumunu kurar', async () => {
    const world = generateWorld(59);
    const generated = generateWorldPlayers(59, world.country.id, world.clubs);
    const legacy = {
      world, players: [...generated.clubPlayers, ...generated.freeAgents],
      fixtures: Object.fromEntries(world.leagues.map((league) => [league.id,
        generateLeagueFixtures(league.clubIds, 59, league.id, 1)])),
      career: { season: 1, currentWeek: 4, results: {}, archive: [
        { fixtureId: 'legacy-summary', season: 1, week: 2, seed: 7 },
      ] },
    };
    const source = stableJson(legacy);
    const migrated = await migrateRecord({ slot: 1, schemaVersion: 4, json: source,
      hash: checksum(source), updatedAt: 0 });
    const restored = decodeWorld(migrated.json);
    expect(restored.career?.archive).toEqual(legacy.career.archive);
    expect(restored.career?.cupFixtures?.length).toBeGreaterThan(0);
    expect(restored.career?.cupResults).toEqual([]);
  });

  it('bozuk uyruk kodunu yeni şema reddeder', () => {
    const world = generateWorld(56);
    const players = generateWorldPlayers(56, world.country.id, world.clubs);
    const malformed = { ...players.clubPlayers[0]!, nationality: 'XXX' };
    const payload = { world, players: [malformed], fixtures: Object.fromEntries(
      world.leagues.map((league) => [league.id, generateLeagueFixtures(league.clubIds, 56,
        league.id, 1)])) };
    expect(() => decodeWorld(JSON.stringify(payload))).toThrow(/Dünya verisi|Ülke şeması|Oyuncu şeması/);
  });

  it("v6 kaydını v11'a yükseltir, canlı maç ve transfer varsayılanlarını ekler", async () => {
    const world = generateWorld(60);
    const generated = generateWorldPlayers(60, world.country.id, world.clubs);
    const payload = {
      world, players: [...generated.clubPlayers, ...generated.freeAgents],
      fixtures: Object.fromEntries(world.leagues.map((league) => [league.id,
        generateLeagueFixtures(league.clubIds, 60, league.id, 1)])),
      career: { season: 1, currentWeek: 0, dayOfWeek: 0, calendarWeek: 0, results: {}, archive: [] },
    };
    const json = stableJson(payload);
    const before = JSON.parse(json);
    const migrated = await migrateRecord({ slot: 1, schemaVersion: 6, json,
      hash: checksum(json), updatedAt: 0 });
    expect(JSON.parse(json)).toEqual(before);
    expect(migrated.schemaVersion).toBe(11);
    expect(decodeWorld(migrated.json).career?.liveMatch).toBeNull();
    const imported = migrateExportPayload(payload, 6);
    expect((imported.payload as { career: Record<string, unknown> }).career.liveMatch).toBeNull();
  });

  it('dışa aktarma zinciri v1–v10 kayıtlarını girdiyi değiştirmeden v11 alanlarıyla açar', () => {
    const world = generateWorld(61);
    const generated = generateWorldPlayers(61, world.country.id, world.clubs);
    const players = [...generated.clubPlayers, ...generated.freeAgents].map((player) => {
      const { marketValue: _marketValue, loan: _loan, ...legacy } = player;
      return { ...legacy, contract: player.contract ? {
        wageWeekly: player.contract.wageWeekly, expiresSeason: player.contract.until.season,
      } : null };
    });
    const fixtures = Object.fromEntries(world.leagues.map((league) => [league.id,
      generateLeagueFixtures(league.clubIds, 61, league.id, 1)]));
    for (let version = 1; version <= 7; version += 1) {
      const payload: Record<string, unknown> = { world, players, fixtures };
      if (version >= 3) payload.career = { season: 1, currentWeek: 0, results: {}, archive: [] };
      const before = stableJson(payload);
      const migrated = migrateExportPayload(payload, version);
      expect(stableJson(payload)).toBe(before);
      expect(migrated.schemaVersion).toBe(11);
      const decoded = decodeWorld(JSON.stringify(migrated.payload));
      expect(decoded.players.every((player) => Number.isInteger(player.marketValue)
        && player.loan === null)).toBe(true);
      expect(decoded.career).toMatchObject({ transferOffers: [], transferHistory: [],
        negotiations: [], lastTransferTickWeek: -1, transferListings: [], transferCommandIds: [] });
      expect(decoded.players.find((player) => player.contract)?.contract?.until.week).toBe(46);
    }
  });

  it('v8 kaydına komut kimliği ve ilan alanlarını ekler', async () => {
    const world = generateWorld(62);
    const generated = generateWorldPlayers(62, world.country.id, world.clubs);
    const payload = {
      world, players: [...generated.clubPlayers, ...generated.freeAgents],
      fixtures: Object.fromEntries(world.leagues.map((league) => [league.id,
        generateLeagueFixtures(league.clubIds, 62, league.id, 1)])),
      career: { season: 1, currentWeek: 0, results: {}, archive: [], transferOffers: [],
        transferHistory: [], negotiations: [], lastTransferTickWeek: -1 },
    };
    const json = stableJson(payload);
    const migrated = await migrateRecord({ slot: 1, schemaVersion: 8, json,
      hash: checksum(json), updatedAt: 0 });
    expect(migrated.schemaVersion).toBe(11);
    expect(decodeWorld(migrated.json).career).toMatchObject({
      transferListings: [], transferCommandIds: [],
    });
  });

  it('v9 kaydını v11 antrenman, haber ve oyuncu geçmişi varsayılanlarıyla yükseltir', async () => {
    const world = generateWorld(63);
    const generated = generateWorldPlayers(63, world.country.id, world.clubs);
    const players = [...generated.clubPlayers, ...generated.freeAgents].map((player) => {
      const { developmentHistory: _history, ...legacy } = player;
      return legacy;
    });
    const payload = {
      world, players,
      fixtures: Object.fromEntries(world.leagues.map((league) => [league.id,
        generateLeagueFixtures(league.clubIds, 63, league.id, 1)])),
      career: { season: 1, currentWeek: 0, results: {}, archive: [], transferOffers: [],
        transferHistory: [], negotiations: [], lastTransferTickWeek: -1,
        transferListings: [], transferCommandIds: [] },
    };
    const json = stableJson(payload);
    const before = JSON.parse(json);
    const migrated = await migrateRecord({ slot: 1, schemaVersion: 9, json,
      hash: checksum(json), updatedAt: 0 });
    expect(JSON.parse(json)).toEqual(before);
    expect(migrated.schemaVersion).toBe(11);
    const restored = decodeWorld(migrated.json);
    expect(restored.career).toMatchObject({
      training: { focus: 'balanced', intensity: 'normal', individual: {} },
      lastTrainingTick: null, news: [],
    });
    expect(restored.players.every((player) => player.developmentHistory?.length === 0)).toBe(true);
  });

  it('v1–v10 dışa aktarma göçlerinin tamamını v11 doğrulamasından geçirir', () => {
    const world = generateWorld(64);
    const generated = generateWorldPlayers(64, world.country.id, world.clubs);
    const players = [...generated.clubPlayers, ...generated.freeAgents];
    const payload: PersistedWorld = {
      world, players,
      fixtures: Object.fromEntries(world.leagues.map((league) => [league.id,
        generateLeagueFixtures(league.clubIds, 64, league.id, 1)])),
      career: { season: 1, currentWeek: 0, results: {}, archive: [] },
    };
    for (let version = 1; version <= 10; version += 1) {
      const before = stableJson(payload);
      const migrated = migrateExportPayload(payload, version);
      expect(stableJson(payload)).toBe(before);
      expect(migrated.schemaVersion).toBe(11);
      let restored: PersistedWorld;
      try { restored = decodeWorld(stableJson(migrated.payload)); }
      catch (error) { throw new Error(`Dışa aktarma sürümü ${version}: ${String(error)}`); }
      expect(restored.career?.training?.focus).toBe('balanced');
      expect(restored.career?.news).toEqual([]);
      expect(restored.players.every((player) => Array.isArray(player.developmentHistory))).toBe(true);
    }
  });

  it('v11 antrenman enumlarını, haber kimliklerini ve geçmiş aralığını doğrular', () => {
    const world = generateWorld(65);
    const generated = generateWorldPlayers(65, world.country.id, world.clubs);
    const base = {
      world,
      players: [...generated.clubPlayers, ...generated.freeAgents],
      fixtures: Object.fromEntries(world.leagues.map((league) => [league.id,
        generateLeagueFixtures(league.clubIds, 65, league.id, 1)])),
      career: { season: 1, currentWeek: 0, results: {}, archive: [],
        training: { focus: 'balanced', intensity: 'normal', individual: {} },
        lastTrainingTick: null, news: [] },
    };
    expect(() => decodeWorld(stableJson({ ...base, career: { ...base.career,
      training: { ...base.career.training, focus: 'secret' } } }))).toThrow();
    expect(() => decodeWorld(stableJson({ ...base, career: { ...base.career, news: [
      { id: 'dup', text: 'Haber.', season: 1, week: 2, read: false, dismissed: false },
      { id: 'dup', text: 'Haber.', season: 1, week: 3, read: false, dismissed: false },
    ] } }))).toThrow(/Kariyer haberleri geçersiz/);
  });

  it('v10→v11 kasayı ve mevcut maaşları korur, eksik sözleşmeyi görünür değerden kurar', async () => {
    const world = generateWorld(66);
    const generated = generateWorldPlayers(66, world.country.id, world.clubs);
    const players = [...generated.clubPlayers, ...generated.freeAgents];
    const targetClub = world.clubs[0]!;
    const existing = players.find((player) => player.clubId === targetClub.id)!;
    const missing = players.find((player) => player.clubId === targetClub.id
      && player.id !== existing.id)!;
    const beforeBalance = targetClub.balance;
    const payload = {
      world, players: players.map((player) => player.id === missing.id
        ? { ...player, contract: null, contractId: null } : player),
      fixtures: Object.fromEntries(world.leagues.map((league) => [league.id,
        generateLeagueFixtures(league.clubIds, 66, league.id, 1)])),
      career: { season: 1, currentWeek: 4, userClubId: targetClub.id, results: {}, archive: [] },
    };
    const json = stableJson(payload);
    const before = JSON.parse(json);
    const migrated = await migrateRecord({ slot: 1, schemaVersion: 10, json,
      hash: checksum(json), updatedAt: 0 });
    expect(JSON.parse(json)).toEqual(before);
    expect(migrated.schemaVersion).toBe(11);
    const restored = decodeWorld(migrated.json);
    expect(restored.world.clubs[0]!.balance).toBe(beforeBalance);
    expect(restored.players.find((player) => player.id === existing.id)?.contract?.wageWeekly)
      .toBe(existing.contract?.wageWeekly);
    expect(restored.players.find((player) => player.id === missing.id)?.contract).toMatchObject({
      until: { season: 2, week: 46 }, wageWeekly: expect.any(Number),
    });
    expect(restored.career?.finances?.ledger).toEqual([]);
    expect(restored.career?.finances?.lastTick).toMatchObject({ season: 1, week: 4 });
    expect(restored.career?.management).toMatchObject({ status: 'in-charge', trust: 70 });
  });
});
