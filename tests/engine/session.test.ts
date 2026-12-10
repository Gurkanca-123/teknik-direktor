import { describe, expect, it } from 'vitest';
import { createFastSession, simulateFast } from '../../src/engine/match';
import { makeTeam } from './helpers';

describe('hızlı oturum', () => {
  it('segmentli görüntüleme aynı kanonik sonucu döndürür', () => {
    const input = { matchId: 'session', seed: 104, homeTeam: makeTeam('home'), awayTeam: makeTeam('away') };
    const expected = simulateFast(input);
    const session = createFastSession(input);
    session.advanceToMinute(45);
    expect(session.applyCommand({ type: 'taktik' }).code).toBe('KOMUT_PENCERESI_GECERSIZ');
    session.advanceToMinute(90);
    expect(session.result()).toEqual(expected);
  });
});
