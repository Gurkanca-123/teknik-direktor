import { describe, expect, it } from 'vitest';
import { cupRoundForWeek, decideCupTie } from '../../src/sim/world/competitions/cup';
import { playUserMatch } from '../../src/store/commands/match-day';
import { decodeWorld, encodeWorld } from '../../src/store/persistence';
import { makeCareer } from './match-world';
import { stableJson } from '../../src/store/persistence/serialization';
import { MATCH_ARCHIVE_LIMIT } from '../../src/shared/constants';

describe('ulusal kupa döngüsü', () => {
  it('takvim kupa turlarını belirler ve penaltılarda her zaman kazanan üretir', () => {
    expect([9, 13, 23, 27, 32].map(cupRoundForWeek)).toEqual([1, 2, 3, 4, 5]);
    const tie = { id: 'cup:1:1:a-b', round: 1, homeClubId: 'a', awayClubId: 'b' };
    for (let seed = 0; seed < 1000; seed += 1) {
      const winner = decideCupTie(tie, 1, 1, seed);
      expect(['a', 'b']).toContain(winner.winnerClubId);
      expect(winner.decider).toBe('penalties');
      expect(winner.homePenalties).toBeLessThanOrEqual(105);
      expect(winner.awayPenalties).toBeLessThanOrEqual(105);
    }
    expect(decideCupTie(tie, 0, 0, 91)).toEqual(decideCupTie(tie, 0, 0, 91));
  });

  it('kupa maçlarını turlarda bir kez oynatır ve kayıt sonrası sonuçları korur', () => {
    let data = makeCareer();
    const userClubId = data.world.clubs[0]!.id;
    data.career = { ...data.career!, userClubId };
    let seasonOneCupIds = new Set<string>();
    for (let step = 0; step < 30 && data.career?.season === 1; step += 1) {
      const startedAt = data.career?.currentWeek === 6 ? performance.now() : 0;
      const result = playUserMatch(data);
      if (startedAt) expect(performance.now() - startedAt).toBeLessThan(250);
      expect(result.ok, result.ok ? '' : result.message).toBe(true);
      if (!result.ok) throw new Error(result.message);
      data = result.data;
      seasonOneCupIds = new Set((data.career?.archive ?? []).flatMap((item) => {
        const id = (item as { fixtureId?: string; season?: number }).fixtureId;
        return id?.startsWith('cup:') && (item as { season?: number }).season === 1 ? [id] : [];
      }));
    }
    expect(seasonOneCupIds.size).toBe(23);
    expect(data.career?.cupChampion?.clubId).toBeTruthy();
    expect(data.career?.cupChampions?.some((item) => item.season === 1)).toBe(true);
    const restored = decodeWorld(encodeWorld(data));
    expect(restored.career?.archive).toEqual(data.career?.archive);
    expect(restored.career?.cupChampion).toEqual(data.career?.cupChampion);
    const malformed = { ...data, career: { ...data.career!, cupResults: [
      { ...data.career!.cupResults![0]!, winnerClubId: 'unknown-club' },
    ] } };
    expect(() => decodeWorld(JSON.stringify(malformed))).toThrow('Kariyer sezon durumu geçersiz.');
    const duplicateFixture = { ...data, career: { ...data.career!, cupFixtures: [
      ...data.career!.cupFixtures!, data.career!.cupFixtures![0]!,
    ] } };
    expect(() => decodeWorld(JSON.stringify(duplicateFixture))).toThrow(/kimlikleri benzersiz/);
    const invalidChampionHistory = { ...data, career: { ...data.career!, cupChampions: [
      { season: 2, clubId: data.world.clubs[0]!.id },
      { season: 1, clubId: data.world.clubs[1]!.id },
    ] } };
    expect(() => decodeWorld(JSON.stringify(invalidChampionHistory))).toThrow(/sezon sırasına/);
    const longArchive = JSON.parse(encodeWorld(data)) as typeof data;
    longArchive.career = { ...longArchive.career!, archive: Array.from(
      { length: MATCH_ARCHIVE_LIMIT + 12 }, (_, index) => ({ fixtureId: `old-${index}` })),
    };
    expect(decodeWorld(JSON.stringify(longArchive)).career?.archive).toHaveLength(MATCH_ARCHIVE_LIMIT);
    let replay = makeCareer();
    replay.career = { ...replay.career!, userClubId };
    for (let step = 0; step < 30 && replay.career?.season === 1; step += 1) {
      const result = playUserMatch(replay);
      if (!result.ok) throw new Error(result.message);
      replay = result.data;
    }
    expect(stableJson(replay.career?.archive)).toBe(stableJson(data.career?.archive));
  }, 60_000);
});
