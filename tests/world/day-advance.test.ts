import { describe, expect, it } from 'vitest';
import { advanceCareerDay } from '../../src/store/commands/day-advance';
import { playUserMatch } from '../../src/store/commands/match-day';
import { matchDayStatus } from '../../src/sim/world/match-day/schedule';
import { encodeWorld, decodeWorld, type PersistedWorld } from '../../src/store/persistence';
import { makeCareer } from './match-world';

function career(overrides: Partial<NonNullable<PersistedWorld['career']>> = {}): PersistedWorld {
  const data = makeCareer();
  data.career = { ...data.career!, userClubId: data.world.clubs[0]!.id, calendarWeek: 1, dayOfWeek: 0,
    ...overrides };
  return data;
}

function advance(data: PersistedWorld) {
  const result = advanceCareerDay(data);
  if (!result.ok) throw new Error(result.code);
  return result;
}

describe('kariyer günü ilerlemesi', () => {
  it('yedi kez ilerleyince haftanın aynı gününe döner ve günü kayıtta korur', () => {
    let current = career();
    for (let day = 0; day < 7; day += 1) current = advance(current).data;
    expect(current.career?.dayOfWeek).toBe(0);
    expect(current.career?.calendarWeek).toBe(2);
    expect(decodeWorld(encodeWorld(current)).career?.dayOfWeek).toBe(0);
  });

  it('ilk lig maçı 6. haftanın cumartesisinde; maç günü oynanmadan geçilemez', () => {
    let current = career();
    let routed = 0;
    for (let step = 0; step < 40; step += 1) {
      const result = advanceCareerDay(current);
      if (!result.ok) break;
      current = result.data;
      if (result.routeToMatchDay) routed += 1;
    }
    expect(routed).toBe(1);
    expect(current.career).toMatchObject({ calendarWeek: 6, dayOfWeek: 5, currentWeek: 0 });
    const status = matchDayStatus(current);
    expect(status).toMatchObject({ week: 6, due: true, userPlays: true, daysUntil: 0 });
    const blocked = advanceCareerDay(current);
    expect(blocked).toMatchObject({ ok: false, code: 'MAC_GUNU', routeToMatchDay: true });
    expect(current.career?.dayOfWeek).toBe(5);
  });

  it('maç oynanınca takvim pazara geçer ve bir sonraki cumartesi yine maç günüdür', () => {
    let current = career({ calendarWeek: 6, dayOfWeek: 5 });
    const played = playUserMatch(current);
    expect(played.ok).toBe(true);
    if (!played.ok) return;
    current = played.data;
    expect(current.career).toMatchObject({ currentWeek: 6, calendarWeek: 6, dayOfWeek: 5 });
    expect(matchDayStatus(current)).toMatchObject({ week: 7, due: false, daysUntil: 7 });
    const days: boolean[] = [];
    for (let step = 0; step < 7; step += 1) {
      const result = advance(current);
      current = result.data;
      days.push(result.routeToMatchDay);
    }
    expect(days).toEqual([false, false, false, false, false, false, true]);
    expect(current.career).toMatchObject({ calendarWeek: 7, dayOfWeek: 5, currentWeek: 6 });
  });

  it('erken oynanan maç takvimi o haftanın cumartesisine taşır', () => {
    const played = playUserMatch(career({ calendarWeek: 5, dayOfWeek: 2 }));
    expect(played.ok && played.data.career).toMatchObject({ currentWeek: 6, calendarWeek: 6, dayOfWeek: 5 });
  });

  it('maç günü geçmiş eski kayıt ilerletilemez; önce bekleyen maç oynanır', () => {
    const stale = career({ currentWeek: 5, calendarWeek: 8, dayOfWeek: 0 });
    expect(matchDayStatus(stale)).toMatchObject({ week: 6, due: true, userPlays: true });
    expect(advanceCareerDay(stale)).toMatchObject({ ok: false, code: 'MAC_GUNU' });
  });

  it('kullanıcının oynamadığı maç haftası gün geçerken otomatik oynanır', () => {
    const data = career({ currentWeek: 31, calendarWeek: 32, dayOfWeek: 5 });
    const [a, b] = data.world.clubs.slice(1, 3);
    data.career = { ...data.career!, cupFixtures: [{ id: 'cup_final_test', round: 5,
      homeClubId: a!.id, awayClubId: b!.id }] };
    expect(matchDayStatus(data)).toMatchObject({ week: 32, due: true, userPlays: false });
    const result = advance(data);
    expect(result.routeToMatchDay).toBe(false);
    // Final son maç haftasıydı: oynanır, sezon kapanır ve yeni sezonun takvimi başlar.
    expect(result.data.career?.season).toBe(2);
    expect(result.data.career?.cupChampions?.some((item) => item.season === 1
      && [a!.id, b!.id].includes(item.clubId))).toBe(true);
  });
});
