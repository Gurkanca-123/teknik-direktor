import { describe, expect, it } from 'vitest';
import { generatePlayer, generateWorldPlayers, hiddenTraitKeys } from '../../src/data/generators/player';
import { generateWorld } from '../../src/data/generators/world';
import { ageFromBirthDay } from '../../src/data/generators/player/age';
import { Random } from '../../src/shared/random';
import { WORLD_CONFIG, type WorldConfig } from '../../src/shared/constants';
import { generateLeagueFixtures, generateNationalCup } from '../../src/sim/world/competitions';
import { generateCalendar } from '../../src/sim/world/calendar';
import { calculateStandings, transitionSeason } from '../../src/sim/world/season';
import { advanceRestWeek, combinedMultiplier, fatigueFactor, formMultiplier, isReadyForMatch, visibleOverall } from '../../src/sim/world/squad';
import { autoSelect, setLineupPlayer } from '../../src/store/commands/squad';
import { projectPlayerInput } from '../../src/store/engine-bridge/playerInput';
import { decodeWorld, worldHash, type PersistedWorld } from '../../src/store/persistence';
import { exportSave, importSave } from '../../src/store/export';
import { checksum, stableJson } from '../../src/store/persistence/serialization';
import { migrateExportPayload } from '../../src/store/migrations';
import { squadScreen, playerCardScreen } from '../../src/ui/screens/squad';
import { tacticsScreen } from '../../src/ui/screens/tactics';
import { createDefaultTacticPackage } from '../../src/sim/world/squad/tactics';
import { clubsScreen } from '../../src/ui/screens/clubs';
import { fixturesScreen } from '../../src/ui/screens/fixtures';

const small: WorldConfig = { ...WORLD_CONFIG, leagueCount: 2, clubsPerLeague: 4, squadMin: 14, squadMax: 16, freeAgentCount: 10, cupEntrantCount: 8 };

describe('Aşama 3 denetim regresyonları', () => {
  it('WORLD_CONFIG ile küçük dünya üretir, sezonu işler ve kaydedip içe aktarır', () => {
    const world = generateWorld('small-a3', small);
    const people = generateWorldPlayers('small-a3', world.country.id, world.clubs, small);
    expect(world.leagues).toHaveLength(2);
    expect(world.clubs).toHaveLength(8);
    expect(people.clubPlayers.every((p) => p.clubId && p.birthDay >= 0)).toBe(true);
    expect(people.clubPlayers.length).toBeGreaterThanOrEqual(112);
    expect(people.clubPlayers.length).toBeLessThanOrEqual(128);
    expect(people.freeAgents).toHaveLength(10);
    const fixtures = Object.fromEntries(world.leagues.map((l) => [l.id, generateLeagueFixtures(l.clubIds, 'small-a3', l.id, 1)]));
    expect(Object.values(fixtures)[0]).toHaveLength(6);
    const cup = generateNationalCup(world.clubs.map((c) => c.id), 44, () => ({ homeGoals: 1, awayGoals: 0 }), small.cupEntrantCount);
    expect(cup).toHaveLength(3);
    expect(new Set(generateCalendar(small).map((event) => event.week)).size).toBe(small.matchWeekCount);
    const top = world.leagues[0]!.clubIds; const second = world.leagues[1]!.clubIds;
    const results = generateLeagueFixtures(top, 4, 'audit-league', 1)
      .flatMap((week) => week.map((m) => ({ ...m, homeGoals: 1, awayGoals: 0 })));
    const table = calculateStandings(top, results).map((row) => row.clubId);
    expect(transitionSeason(top, second, table, second, 1, small).topTier).toHaveLength(4);
    const value: PersistedWorld = { world, players: [...people.clubPlayers, ...people.freeAgents], fixtures };
    const loaded = importSave(exportSave(value), small);
    expect(worldHash(loaded)).toBe(worldHash(value));
    expect(decodeWorld(stableJson(value), small).players).toHaveLength(value.players.length);
  });

  it('yaşı üretim birthDay üzerinden ölçer; kulüp yaş sınırları ve ortalaması geçerlidir', () => {
    const world = generateWorld(990);
    const { clubPlayers } = generateWorldPlayers(990, world.country.id, world.clubs);
    for (const club of world.clubs) {
      const ages = clubPlayers.filter((p) => p.clubId === club.id).map((p) => ageFromBirthDay(p.birthDay));
      const mean = ages.reduce((a,b) => a+b, 0) / ages.length;
      expect(mean).toBeGreaterThanOrEqual(25);
      expect(mean).toBeLessThanOrEqual(27);
      expect(ages.filter((age) => age < 19).length).toBeLessThanOrEqual(3);
      expect(ages.filter((age) => age >= 35).length).toBeLessThanOrEqual(2);
    }
  });

  it('K4 birleşik çarpanı 10.000 seedli girdide sınırlar içinde ve monoton kalır', () => {
    const random = new Random(61206);
    for (let sample = 0; sample < 10_000; sample += 1) {
      const factors = Array.from({ length: 5 }, () => 0.7 + random.next() * 0.6);
      const value = combinedMultiplier(factors);
      expect(value).toBeGreaterThan(0.9);
      expect(value).toBeLessThan(1.1);
      const raised = [...factors]; raised[0] = factors[0]! + 0.01;
      expect(combinedMultiplier(raised)).toBeGreaterThanOrEqual(value);
    }
    expect(formMultiplier(1)).toBeCloseTo(0.96);
    expect(formMultiplier(20)).toBeCloseTo(1.04);
    expect(fatigueFactor(0)).toBeCloseTo(0.7);
    expect(fatigueFactor(100)).toBeCloseTo(1);
    const tired = generatePlayer(701, 'country');
    expect(advanceRestWeek(tired)).toEqual(advanceRestWeek(tired));
  });

  it('PlayerInput alanlarının MIMARI §3.2.1 oyuncu eşlemesini eksiksiz üretir', () => {
    const input = projectPlayerInput(generatePlayer(700, 'country'));
    const fields = ['playerId','attributes','hiddenTraits','derived','form','condition','sharpness','morale','positions','preferredFoot','heightCm','weightKg','injuryState','minutesRecent','relationshipVector','disciplineState','roleAssignments'];
    expect(Object.keys(input).sort()).toEqual(fields.sort());
    expect(input.derived).toHaveProperty('speed');
    expect(input.derived).toHaveProperty('card_tendency');
    expect(input.derived).toHaveProperty('experience');
  });

  it('eksik taslak kabul edilir, maça hazır kontrolü eksik 11’i reddeder ve hata state’i değiştirmez', () => {
    const world = generateWorld(81);
    const club = world.clubs[0]!;
    const players = Array.from({ length: 24 }, (_, i) => generatePlayer(1000 + i, world.country.id, club, i));
    const draft = { clubId: club.id, formation: '4-4-2' as const, lineup: {}, substitutes: [] };
    const attempted = setLineupPlayer(draft, 'not-a-slot', players[0]!.id, players);
    expect(attempted.error).toBeTruthy();
    expect(attempted.state).toBe(draft);
    const partial = autoSelect(draft, players).state;
    delete partial.lineup[Object.keys(partial.lineup)[0]!];
    expect(isReadyForMatch(partial, players).errors).toContain('ILK_ON_BIR_TAM_OLMALI');
  });

  it('v1 dışa aktarma dosyasını göç ettirir ve bilinmeyen kültürü reddeder', () => {
    const world = generateWorld(42); const people = generateWorldPlayers(42, world.country.id, world.clubs);
    const v2: PersistedWorld = { world, players: [...people.clubPlayers, ...people.freeAgents], fixtures: Object.fromEntries(world.leagues.map((l) => [l.id, generateLeagueFixtures(l.clubIds, 42, l.id, 1)])) };
    const v1 = structuredClone(JSON.parse(stableJson(v2))) as Record<string, unknown>;
    const players = v1.players as Record<string, unknown>[];
    players.forEach((player) => { delete player.nationality; delete player.secondNationality; });
    const migrated = migrateExportPayload(v1, 1).payload;
    const envelope = { header: 'TEKNIK-DIREKTOR-SAVE', schemaVersion: 1, simVersion: 'v0.1', checksum: checksum(stableJson(v1)), worldHash: 'legacy-hash', payload: v1 };
    const restored = importSave(JSON.stringify(envelope));
    expect(restored.players[0]!.nationality).toBe('VEY');
    expect(decodeWorld(stableJson(migrated)).players.length).toBe(v2.players.length);
    players[0]!.cultureId = 'missing-culture';
    expect(() => migrateExportPayload(v1, 1)).toThrow(/Bilinmeyen oyuncu kültürü/);
    const brokenNation = structuredClone(JSON.parse(stableJson(v2))) as PersistedWorld;
    (brokenNation.players[0] as { secondNationality?: string }).secondNationality = 'XXX';
    expect(() => decodeWorld(JSON.stringify(brokenNation))).toThrow();
    const sameNation = structuredClone(JSON.parse(stableJson(v2))) as PersistedWorld;
    (sameNation.players[0] as { secondNationality?: string }).secondNationality = sameNation.players[0]!.nationality;
    expect(() => decodeWorld(JSON.stringify(sameNation))).toThrow();
    const wrongCulture = structuredClone(JSON.parse(stableJson(v2))) as PersistedWorld;
    (wrongCulture.players[0] as { cultureId: string }).cultureId = 'maruq';
    expect(() => decodeWorld(stableJson(wrongCulture))).toThrow();
    expect(checksum(stableJson(v1))).toBeTruthy();
  });

  it('kadro, kart, ilk 11, kulüp ve fikstür çıktılarında gizli alan ve CA/PA bulunmaz', () => {
    const world = generateWorld(312); const population = generateWorldPlayers(312, world.country.id, world.clubs);
    const player = population.clubPlayers[0]!; const club = world.clubs[0]!;
    const data: PersistedWorld = { world, players: population.clubPlayers, fixtures: Object.fromEntries(world.leagues.map((l) => [l.id, generateLeagueFixtures(l.clubIds, 0, l.id, 1)])) };
    const draft = { clubId: club.id, formation: '4-4-2' as const, lineup: {}, substitutes: [] };
    const outputs = [squadScreen(data, club.id, ''), playerCardScreen(player), tacticsScreen({ ...data, squadSelections: { [club.id]: draft } }, club.id, createDefaultTacticPackage(club.id), ''), clubsScreen(world, '', ''), fixturesScreen(data, '', '')];
    for (const html of outputs) {
      for (const key of ['hiddenTraits','potentialRange','potentialKnowledge',...hiddenTraitKeys]) expect(html).not.toContain(key);
    }
    const changedSecrets = { ...player, ca: 97, pa: 99, potentialRange: Uint8Array.from([85,99]), hiddenTraits: new Uint8Array(16).fill(20) };
    const changedData = { ...data, players: data.players.map((item) => item.id === player.id ? changedSecrets : item) };
    expect([squadScreen(changedData, club.id, ''), playerCardScreen(changedSecrets), tacticsScreen({ ...changedData, squadSelections: { [club.id]: draft } }, club.id, createDefaultTacticPackage(club.id), ''), clubsScreen(world, '', ''), fixturesScreen(changedData, '', '')]).toEqual(outputs);
    expect(visibleOverall(player)).toBeGreaterThanOrEqual(1);
    expect(visibleOverall(player)).toBeLessThanOrEqual(20);
  });

  it('ilk 11 seçim listesinde sakat ve cezalı oyuncular baştan devre dışı ve açıklamalıdır', () => {
    const world = generateWorld(313); const club = world.clubs[0]!;
    const healthy = generatePlayer(313, world.country.id, club, 0);
    const injured = { ...generatePlayer(314, world.country.id, club, 1), positions: { GK: 95 }, injuryStatus: 'injured' as const, injuryDaysRemaining: 4 };
    const banned = { ...generatePlayer(315, world.country.id, club, 2), positions: { GK: 95 }, suspendedMatches: 1 };
    const players = [healthy, injured, banned];
    const data: PersistedWorld = { world, players, fixtures: {} };
    const selection = { clubId: club.id, formation: '4-4-2' as const, lineup: {},
      substitutes: [healthy.id, injured.id, banned.id] };
    const html = tacticsScreen({ ...data, squadSelections: { [club.id]: selection } }, club.id,
      createDefaultTacticPackage(club.id), '');
    const card = (id: string) => html.match(new RegExp(`<button[^>]*data-board-player="${id}"[^>]*>`))?.[0] ?? '';
    expect(html.match(/class="board-card[^"]*unavailable[^"]*"/g)).toHaveLength(2);
    expect(card(injured.id)).toContain('oynayamaz');
    expect(card(banned.id)).toContain('oynayamaz');
    expect(card(healthy.id)).not.toContain('oynayamaz');
    expect(html).toContain('board-out');
    expect(html).not.toContain('advance-week');
    expect(html).not.toContain('Haftayı ilerlet');
  });
});
