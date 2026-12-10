import { describe, expect, it } from 'vitest';
import { birthDayFromAge } from '../../src/data/generators/player';
import { tickTraining, tickTrainingThrough } from '../../src/sim/world/training';
import { addAcademyPlayers } from '../../src/sim/world/training';
import { makeCareer } from './match-world';
import { advanceCareerDay } from '../../src/store/commands/day-advance';
import { playUserMatch } from '../../src/store/commands/match-day';

function controlledWorld(age: number, intensity: 'low' | 'normal' | 'high' = 'normal') {
  const data = makeCareer();
  const clubId = data.career!.userClubId ?? data.world.clubs[0]!.id;
  data.career = { ...data.career!, userClubId: clubId,
    training: { focus: 'balanced', intensity, individual: {} } };
  data.players = data.players.map((player) => player.clubId === clubId ? {
    ...player, birthDay: birthDayFromAge(age), ca: 40, pa: 100,
    attributes: Uint8Array.from(player.attributes, () => 12),
    hiddenTraits: Uint8Array.from(player.hiddenTraits, () => 18), condition: 80, fitness: 80,
    injuryStatus: 'none' as const, injuryDaysRemaining: 0, developmentHistory: [],
  } : player);
  return data;
}

function visibleTotal(data: ReturnType<typeof makeCareer>, clubId: string): number {
  return data.players.filter((player) => player.clubId === clubId)
    .reduce((sum, player) => sum + player.attributes.reduce((total, value) => total + value, 0), 0);
}

describe('haftalık antrenman ve gelişim tick’i', () => {
  it('aynı hafta yinelenmez ve iki ilerleme yolu aynı işareti paylaşır', () => {
    const data = controlledWorld(18);
    const advanced = tickTraining(data, 1, 4);
    const onceMore = tickTraining(advanced, 1, 4);
    expect(onceMore).toBe(advanced);
    const through = tickTrainingThrough(data, 1, 1, 4);
    expect(through.career?.lastTrainingTick).toEqual({ season: 1, week: 4 });
    expect(tickTraining(through, 1, 4)).toBe(through);
  });

  it('advanceCareerDay ardından playWeek aynı haftalık gelişimi ikinci kez uygulamaz', () => {
    const source = makeCareer();
    source.career = { ...source.career!, userClubId: source.world.clubs[0]!.id };
    let advanced = source;
    for (let day = 0; day < 7; day += 1) {
      const result = advanceCareerDay(advanced);
      if (!result.ok) throw new Error(result.message);
      advanced = result.data;
    }
    const afterAdvanceAndPlay = playUserMatch(advanced);
    const afterPlayOnly = playUserMatch(source);
    expect(afterAdvanceAndPlay.ok).toBe(true);
    expect(afterPlayOnly.ok).toBe(true);
    if (afterAdvanceAndPlay.ok && afterPlayOnly.ok) {
      expect(afterAdvanceAndPlay.data.career?.lastTrainingTick)
        .toEqual(afterPlayOnly.data.career?.lastTrainingTick);
      const id = source.players.find((player) => player.clubId === source.career!.userClubId)!.id;
      expect(afterAdvanceAndPlay.data.players.find((player) => player.id === id)?.attributes)
        .toEqual(afterPlayOnly.data.players.find((player) => player.id === id)?.attributes);
    }
  });

  it('sezonluk genç gelişimi artar, 32+ grubu geriler ve PA sınırı korunur', () => {
    const young = controlledWorld(18);
    const old = controlledWorld(34);
    const youngClub = young.career!.userClubId!;
    const oldClub = old.career!.userClubId!;
    const youngBefore = visibleTotal(young, youngClub);
    const oldBefore = visibleTotal(old, oldClub);
    const youngAfter = tickTrainingThrough(young, 1, 1, 38);
    const oldAfter = tickTrainingThrough(old, 1, 1, 38);
    expect(visibleTotal(youngAfter, youngClub) - youngBefore).toBeGreaterThan(0);
    expect(visibleTotal(oldAfter, oldClub) - oldBefore).toBeLessThan(0);
    expect(youngAfter.players.every((player) => player.ca <= player.pa
      && player.attributes.every((value) => value >= 1 && value <= 20))).toBe(true);
  });

  it('39–46 arası nitelik değiştirmez ve sakatlık haftalık azalır, sıfırda temizlenir', () => {
    const data = controlledWorld(19);
    const clubId = data.career!.userClubId!;
    const playerId = data.players.find((player) => player.clubId === clubId)!.id;
    data.players = data.players.map((player) => player.id === playerId
      ? { ...player, injuryStatus: 'injured', injuryDaysRemaining: 14 } : player);
    const first = tickTraining(data, 1, 39);
    expect(first.players.find((player) => player.id === playerId)).toMatchObject({
      injuryStatus: 'rehab', injuryDaysRemaining: 7,
    });
    const second = tickTraining(first, 1, 40);
    expect(second.players.find((player) => player.id === playerId)).toMatchObject({
      injuryStatus: 'none', injuryDaysRemaining: 0,
    });
    const late = tickTrainingThrough(data, 1, 39, 46);
    expect(visibleTotal(late, clubId)).toBe(visibleTotal(data, clubId));
  });

  it('yüksek yoğunlukta gelişim daha yüksek ve kondisyon daha düşük olur', () => {
    const normal = controlledWorld(18, 'normal');
    const high = controlledWorld(18, 'high');
    const clubId = normal.career!.userClubId!;
    const normalBefore = visibleTotal(normal, clubId);
    const highBefore = visibleTotal(high, clubId);
    const normalAfter = tickTrainingThrough(normal, 1, 1, 38);
    const highAfter = tickTrainingThrough(high, 1, 1, 38);
    expect(visibleTotal(highAfter, clubId) - highBefore)
      .toBeGreaterThan(visibleTotal(normalAfter, clubId) - normalBefore);
    expect(highAfter.players.find((player) => player.clubId === clubId)!.condition)
      .toBeLessThan(normalAfter.players.find((player) => player.clubId === clubId)!.condition);
  });

  it('yüksek yoğunluk sakatlık riskini artırır, sezon sonu gençleri deterministik ekler', () => {
    const normal = makeCareer();
    // Antrenman ayarı yalnız kullanıcı kulübüne uygulanır: her kulüp sırayla kullanıcı kabul edilip
    // 38 haftadaki yeni sakatlık sayısı toplanır.
    const onsets = (intensity: 'normal' | 'high') => normal.world.clubs.slice(0, 12).reduce((total, club) => {
      let data = { ...makeCareer() };
      data.career = { ...data.career!, userClubId: club.id,
        training: { focus: 'balanced', intensity, individual: {} } };
      let count = 0;
      for (let week = 1; week <= 38; week += 1) {
        const before = new Map(data.players.map((player) => [player.id, player.injuryStatus]));
        data = tickTraining(data, 1, week);
        count += data.players.filter((player) => player.clubId === club.id && player.injuryStatus === 'injured'
          && before.get(player.id) === 'none').length;
      }
      return total + count;
    }, 0);
    expect(onsets('high')).toBeGreaterThan(onsets('normal'));
    const club = normal.world.clubs.find((item) => {
      const size = normal.players.filter((player) => player.clubId === item.id).length;
      return size < 23;
    });
    if (!club) throw new Error('Altyapı testi için boş kadro kontenjanı bulunamadı.');
    normal.career = { ...normal.career!, userClubId: club.id };
    const roster = normal.players.filter((player) => player.clubId === club.id);
    const additions = addAcademyPlayers(normal.players, [club], normal.world.seed, 2, club.id);
    const repeated = addAcademyPlayers(normal.players, [club], normal.world.seed, 2, club.id);
    expect(additions.players.map((player) => player.id)).toEqual(repeated.players.map((player) => player.id));
    const existingIds = new Set(normal.players.map((player) => player.id));
    const recruits = additions.players.filter((player) => player.clubId === club.id && !existingIds.has(player.id));
    expect(recruits.length).toBeGreaterThanOrEqual(1);
    expect(recruits.length).toBeLessThanOrEqual(Math.min(2, 24 - roster.length));
    expect(additions.players.filter((player) => player.clubId === club.id).length).toBeLessThanOrEqual(24);
    expect(recruits.every((player) => [16, 17].includes(Math.floor(40 - player.birthDay / 52)))).toBe(true);
    expect(additions.news[0]?.text).toContain('Altyapıdan');
  }, 30_000);

  it('tam oyuncu havuzunda tek haftalık tick 30 ms bütçesini karşılar', () => {
    const data = makeCareer();
    const start = performance.now();
    tickTraining(data, 1, 2);
    expect(performance.now() - start).toBeLessThanOrEqual(30);
  });
});
