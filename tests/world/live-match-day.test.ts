import { describe, expect, it } from 'vitest';
import { createFastSession, simulateFast } from '../../src/engine/match';
import { startLiveMatch, liveOutput } from '../../src/sim/world/match-day/live';
import { makeCareer } from './match-world';
import { generateCalendar } from '../../src/sim/world/calendar';

function liveCareer() {
  const data = makeCareer();
  const userClubId = data.world.clubs[0]!.id;
  const event = generateCalendar().find((item) => item.type === 'league')!;
  const round = Number(event.label.replace('Lig haftası ', ''));
  const fixture = Object.values(data.fixtures).flatMap((weeks) =>
    (weeks as Array<Array<{ id: string; homeClubId: string; awayClubId: string }>>)[round - 1] ?? [])
    .find((item) => item.homeClubId === userClubId || item.awayClubId === userClubId)!;
  return { data: { ...data, career: { ...data.career!, userClubId } }, fixture };
}

describe('canlı maç günü orkestrasyonu', () => {
  it('komutsuz canlı çıktı aynı girdiyle hızlı motorun geçerli bir maçıdır ve tekrar üretilebilir', () => {
    const { data, fixture } = liveCareer();
    const started = startLiveMatch(data, fixture.id);
    expect(started.ok).toBe(true);
    if (!started.ok) return;
    const state = started.data.career!.liveMatch!;
    const live = liveOutput(state)!;
    const quick = simulateFast(state.input);
    expect(live.events.length).toBeGreaterThan(0);
    expect(liveOutput(state)).toEqual(live);
    expect(live.calibrationProfileId).toBe(quick.calibrationProfileId);
  });

  it('başlatma geçersiz kadroda girdiyi değiştirmez', () => {
    const { data, fixture } = liveCareer();
    const broken = { ...data, squadSelections: {} };
    const before = JSON.stringify(broken);
    const started = startLiveMatch(broken, fixture.id);
    expect(started.ok).toBe(false);
    expect(JSON.stringify(broken)).toBe(before);
  });

  it('maç girdisi aynı seed ve aynı başlangıç takımlarıyla hızlı yolun girdisidir', () => {
    const { data, fixture } = liveCareer();
    const started = startLiveMatch(data, fixture.id);
    expect(started.ok).toBe(true);
    if (!started.ok) return;
    const state = started.data.career!.liveMatch!;
    const session = createFastSession(state.input, { manualSubsFor: state.userSide });
    session.advanceTo('end');
    expect(liveOutput(state)).toEqual(session.result());
    expect(state.seed).toBe(state.input.seed);
  });
});
