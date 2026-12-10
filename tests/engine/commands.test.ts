import { describe, expect, it } from 'vitest';
import { createFastSession } from '../../src/engine/match';
import { validateFastCommand, type SubstitutionValidationState } from '../../src/engine/match/commands';
import { makeTeam } from './helpers';

const state = (overrides: Partial<SubstitutionValidationState> = {}): SubstitutionValidationState => ({
  side: 0,
  outPlayer: 1,
  inPlayer: 11,
  activePlayers: [0, 1, 2],
  substitutePlayers: [11, 12],
  redPlayers: [],
  injuredPlayers: [],
  previouslyPlayedPlayers: [],
  exitedPlayers: [],
  substitutesLeft: 5,
  windowId: 'zincir-10',
  halftime: false,
  usedWindows: [],
  ...overrides,
});
const sub = (outPlayer = 1, inPlayer = 11) => ({ type: 'oyuncu-degisikligi', side: 0, outPlayer, inPlayer });

describe('maç içi komut doğrulaması', () => {
  it('geçerli değişiklik ve taktik komutlarını kabul eder', () => {
    expect(validateFastCommand(sub(), state())).toMatchObject({ type: 'oyuncu-degisikligi' });
    expect(validateFastCommand({ type: 'taktik', side: 1, tactics: { press_intensity: 0.9 } }))
      .toMatchObject({ type: 'taktik' });
  });

  it('her değişiklik hata kodunu kendi koşulunda üretir', () => {
    expect(validateFastCommand(sub(), state({ substitutesLeft: 0 }))).toBe('DEGISIKLIK_HAKKI_YOK');
    expect(validateFastCommand(sub(), state({ usedWindows: ['a', 'b', 'c'] }))).toBe('PENCERE_HAKKI_YOK');
    expect(validateFastCommand(sub(9), state())).toBe('OYUNCU_SAHADA_DEGIL');
    expect(validateFastCommand(sub(1, 10), state())).toBe('YEDEK_GECERSIZ');
    expect(validateFastCommand(sub(1, 11), state({ previouslyPlayedPlayers: [11] }))).toBe('YEDEK_GECERSIZ');
    expect(validateFastCommand(sub(1, 11), state({ injuredPlayers: [11] }))).toBe('YEDEK_GECERSIZ');
    expect(validateFastCommand(sub(1), state({ exitedPlayers: [1] }))).toBe('OYUNCU_CIKTI');
    expect(validateFastCommand(sub(1), state({ redPlayers: [1] }))).toBe('KIRMIZI_KART');
    expect(validateFastCommand({ type: 'nasil', side: 0 }, state())).toBe('KOMUT_GECERSIZ');
    expect(validateFastCommand(sub(), state({ usedWindows: ['a', 'b', 'c'], halftime: true })))
      .toMatchObject({ type: 'oyuncu-degisikligi' });
  });

  it('devre arası sayılmayan pencereleri sayar ve aynı pencereyi tekrar kullanmaya izin verir', () => {
    expect(validateFastCommand(sub(), state({ usedWindows: ['a', 'b', 'zincir-10'] })))
      .toMatchObject({ type: 'oyuncu-degisikligi' });
    expect(validateFastCommand(sub(), state({ usedWindows: ['a', 'b', 'c'] }))).toBe('PENCERE_HAKKI_YOK');
  });

  it('maç bittikten sonra komutu reddeder', () => {
    const session = createFastSession({
      matchId: 'finished', seed: 3, homeTeam: makeTeam('h'), awayTeam: makeTeam('a'),
    });
    session.advanceTo('end');
    expect(session.applyCommand({ type: 'taktik', side: 0, tactics: {} })).toEqual({ ok: false, code: 'MAC_BITTI' });
  });

  it('kaleci değişikliğinde gelen yedeği kaleci yuvasına yerleştirir', () => {
    const home = makeTeam('keeper-home', 10.5, { bench: 1 });
    const substitute = home.substitutes![0]!;
    const input = {
      matchId: 'keeper-sub', seed: 11,
      homeTeam: { ...home, substitutes: [{ ...substitute, positions: { GK: 95 } }] },
      awayTeam: makeTeam('keeper-away'),
    };
    const session = createFastSession(input, { manualSubsFor: 0 });
    session.applyCommand({ type: 'oyuncu-degisikligi', side: 0, outPlayer: 0, inPlayer: 11 });
    const replacedKeeper = session.outputSoFar().events.some((event) => event.type === 'substitution'
      && event.player === 0 && event.secondaryPlayer === 11);
    expect(replacedKeeper).toBe(true);
  });
});
