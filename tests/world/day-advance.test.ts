import { describe, expect, it } from 'vitest';
import { advanceCareerDay } from '../../src/store/commands/day-advance';
import { encodeWorld, decodeWorld } from '../../src/store/persistence';
import { makeCareer } from './match-world';

describe('kariyer günü ilerlemesi', () => {
  it('yedi kez ilerleyince haftanın aynı gününe döner ve günü kayıtta korur', () => {
    const data = makeCareer();
    data.career = { ...data.career!, userClubId: data.world.clubs[0]!.id };
    let current = data;
    for (let day = 0; day < 7; day += 1) {
      const result = advanceCareerDay(current);
      expect(result.ok).toBe(true);
      if (result.ok) current = result.data;
    }
    expect(current.career?.dayOfWeek).toBe(0);
    expect(current.career?.calendarWeek).toBe(1);
    expect(decodeWorld(encodeWorld(current)).career?.dayOfWeek).toBe(0);
  });

  it('maç gününde ilgili maç ekranına yönlendirir; maçsız gün yalnızca tarihi ilerletir', () => {
    const data = makeCareer();
    const userClubId = data.world.clubs[0]!.id;
    const weekSixFixture = (data.fixtures[data.world.leagues[0]!.id] as Array<Array<{ round: number }>>)
      .flat().find((fixture) => fixture.round === 6);
    expect(weekSixFixture).toBeDefined();
    data.career = { ...data.career!, userClubId, currentWeek: 5, dayOfWeek: 4 };
    const matchDay = advanceCareerDay(data);
    expect(matchDay).toMatchObject({ ok: true, routeToMatchDay: true });
    data.career = { ...data.career!, dayOfWeek: 1 };
    const noMatchDay = advanceCareerDay(data);
    expect(noMatchDay).toMatchObject({ ok: true, routeToMatchDay: false });
  });
});
