import { describe, expect, it } from 'vitest';
import { advanceLive, applyLiveCommand, finishLiveMatch, startLiveMatch } from '../../src/store/commands/match-day';
import { decodeWorld, encodeWorld, type PersistedWorld } from '../../src/store/persistence';
import { exportSave, importSave } from '../../src/store/export';
import { makeCareer } from '../world/match-world';
import { generateCalendar } from '../../src/sim/world/calendar';
import { cupRoundForWeek } from '../../src/sim/world/competitions/cup';
import { createDefaultTacticPackage } from '../../src/sim/world/squad/tactics';
import { playUserMatch } from '../../src/store/commands/match-day';

function fixtureCareer() {
  const data = makeCareer();
  const userClubId = data.world.clubs[0]!.id;
  const event = generateCalendar().find((item) => item.type === 'league')!;
  const round = Number(event.label.replace('Lig haftası ', ''));
  const fixture = Object.values(data.fixtures).flatMap((weeks) =>
    (weeks as Array<Array<{ id: string; homeClubId: string; awayClubId: string }>>)[round - 1] ?? [])
    .find((item) => item.homeClubId === userClubId || item.awayClubId === userClubId)!;
  return { data: { ...data, career: { ...data.career!, userClubId } }, fixture };
}

describe('canlı maç store komutları', () => {
  it('oturum round-trip olur, tamamlanınca haftanın sonuçları bir kez uygulanır', () => {
    const { data, fixture } = fixtureCareer();
    const started = startLiveMatch(data, fixture.id);
    expect(started.ok).toBe(true);
    if (!started.ok) return;
    const persisted = decodeWorld(encodeWorld(started.data));
    expect(persisted.career?.liveMatch).toEqual(started.data.career?.liveMatch);
    expect(importSave(exportSave(started.data)).career?.liveMatch)
      .toEqual(started.data.career?.liveMatch);
    const finished = finishLiveMatch(persisted);
    expect(finished.ok).toBe(true);
    if (!finished.ok) return;
    expect(finished.data.career?.results[fixture.id]).toBeDefined();
    const event = generateCalendar().find((item) => item.type === 'league')!;
    const round = Number(event.label.replace('Lig haftası ', ''));
    const weekFixtures = Object.values(data.fixtures).flatMap((weeks) =>
      (weeks as Array<Array<{ id: string }>>)[round - 1] ?? []);
    expect(weekFixtures.every((item) => finished.data.career?.results[item.id])).toBe(true);
    const cupRound = cupRoundForWeek(event.week);
    if (cupRound !== undefined) {
      expect(finished.data.career?.cupResults?.some((item) => item.round === cupRound)).toBe(true);
    }
    expect(finished.data.career?.archive.filter((entry) =>
      (entry as { fixtureId?: string }).fixtureId === fixture.id)).toHaveLength(1);
    const again = playUserMatch(finished.data, fixture.id);
    expect(again).toMatchObject({ ok: false, code: 'MAC_OYNANMIS' });
  });

  it('devre arasında taktik ve oyuncu değişikliği kabul eder, çıktıyı bir kez uygular', () => {
    const { data, fixture } = fixtureCareer();
    const started = startLiveMatch(data, fixture.id);
    expect(started.ok).toBe(true);
    if (!started.ok) return;
    const halftime = advanceLive(started.data, 'halftime');
    expect(halftime.ok).toBe(true);
    if (!halftime.ok) return;
    const live = halftime.data.career!.liveMatch!;
    const userId = live.userSide === 0 ? live.input.homeTeam.teamId : live.input.awayTeam.teamId;
    const tactic = { ...createDefaultTacticPackage(userId), attackPlan: 'wing_play' as const };
    const changedTactic = applyLiveCommand(halftime.data, { type: 'taktik', package: tactic });
    expect(changedTactic.ok).toBe(true);
    if (!changedTactic.ok) return;
    const selected = changedTactic.data.squadSelections![userId]!;
    const outPlayerId = Object.values(selected.lineup)[1]!;
    const inPlayerId = selected.substitutes[0]!;
    const changed = applyLiveCommand(changedTactic.data, {
      type: 'oyuncu-degisikligi', outPlayerId, inPlayerId,
    });
    expect(changed.ok).toBe(true);
    if (!changed.ok) return;
    const restored = decodeWorld(encodeWorld(changed.data));
    const finished = finishLiveMatch(restored);
    const uninterrupted = finishLiveMatch(changed.data);
    expect(finished.ok).toBe(true);
    expect(uninterrupted.ok).toBe(true);
    if (!finished.ok) return;
    if (!uninterrupted.ok) return;
    expect(finished.data.career?.results[fixture.id]).toBeDefined();
    expect(finished.data.career?.results[fixture.id]).toEqual(
      uninterrupted.data.career?.results[fixture.id]);
    expect(finished.data.career?.archive.filter((entry) =>
      (entry as { fixtureId?: string }).fixtureId === fixture.id)).toHaveLength(1);
  });

  it('bozuk kayıt alanını reddeder; hatalı komut dünya girdisini değiştirmez', () => {
    const { data, fixture } = fixtureCareer();
    const started = startLiveMatch(data, fixture.id);
    expect(started.ok).toBe(true);
    if (!started.ok) return;
    const malformed = JSON.parse(encodeWorld(started.data)) as Record<string, any>;
    malformed.career.liveMatch.playedMinute = 91;
    expect(() => decodeWorld(JSON.stringify(malformed))).toThrow('Kariyer sezon durumu geçersiz.');
    const before = encodeWorld(started.data);
    const failed = applyLiveCommand(started.data, {
      type: 'oyuncu-degisikligi', outPlayerId: 'yok', inPlayerId: 'yok2',
    });
    expect(failed.ok).toBe(false);
    expect(encodeWorld(started.data)).toBe(before);
  });

  it('hafta sonuçlarından biri hata verirse canlı bitiriş kaynak dünyayı değiştirmez', () => {
    const { data, fixture } = fixtureCareer();
    const started = startLiveMatch(data, fixture.id);
    expect(started.ok).toBe(true);
    if (!started.ok) return;
    const invalidClubId = data.world.clubs.find((club) => club.id !== fixture.homeClubId
      && club.id !== fixture.awayClubId)!.id;
    const broken = { ...started.data, tacticalPackages: {
      ...started.data.tacticalPackages,
      [invalidClubId]: { ...started.data.tacticalPackages![invalidClubId]!, formation: 'bozuk' },
    } } as unknown as PersistedWorld;
    const before = encodeWorld(broken);
    expect(finishLiveMatch(broken).ok).toBe(false);
    expect(encodeWorld(broken)).toBe(before);
  });
});
