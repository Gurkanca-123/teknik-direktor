import type { TacticsInput, TeamSide } from './types';

export type FastCommand =
  | { type: 'oyuncu-degisikligi'; side: TeamSide; outPlayer: number; inPlayer: number }
  | { type: 'taktik'; side: TeamSide; tactics: TacticsInput };

export type CommandResult = { ok: true } | { ok: false; code: FastCommandError };
export type FastCommandError = 'DEGISIKLIK_HAKKI_YOK' | 'PENCERE_HAKKI_YOK' | 'OYUNCU_SAHADA_DEGIL'
  | 'YEDEK_GECERSIZ' | 'OYUNCU_CIKTI' | 'KIRMIZI_KART' | 'MAC_BITTI' | 'KOMUT_GECERSIZ';

export interface SubstitutionValidationState {
  side: TeamSide;
  outPlayer: number;
  inPlayer: number;
  activePlayers: readonly number[];
  substitutePlayers: readonly number[];
  redPlayers: readonly number[];
  injuredPlayers: readonly number[];
  previouslyPlayedPlayers: readonly number[];
  exitedPlayers: readonly number[];
  substitutesLeft: number;
  windowId: string;
  halftime: boolean;
  usedWindows: readonly string[];
}

/** Pure command shape and match-state validation. */
export function validateFastCommand(
  value: unknown,
  state?: SubstitutionValidationState,
): FastCommand | FastCommandError {
  if (!value || typeof value !== 'object') return 'KOMUT_GECERSIZ';
  const command = value as Partial<FastCommand>;
  if (command.side !== 0 && command.side !== 1) return 'KOMUT_GECERSIZ';
  if (command.type === 'taktik' && command.tactics && typeof command.tactics === 'object') {
    return command as FastCommand;
  }
  if (command.type !== 'oyuncu-degisikligi' || !Number.isInteger(command.outPlayer)
    || !Number.isInteger(command.inPlayer)) {
    return 'KOMUT_GECERSIZ';
  }
  if (!state) return command as FastCommand;
  if (state.side !== command.side) return 'KOMUT_GECERSIZ';
  const outPlayer = command.outPlayer!;
  const inPlayer = command.inPlayer!;
  if (state.redPlayers.includes(outPlayer) || state.redPlayers.includes(inPlayer)) return 'KIRMIZI_KART';
  if (state.substitutesLeft <= 0) return 'DEGISIKLIK_HAKKI_YOK';
  if (outPlayer >= 0 && state.exitedPlayers.includes(outPlayer)) return 'OYUNCU_CIKTI';
  if (outPlayer < 0 || !state.activePlayers.includes(outPlayer)) return 'OYUNCU_SAHADA_DEGIL';
  if (inPlayer < 11 || !state.substitutePlayers.includes(inPlayer) || inPlayer === outPlayer
    || state.previouslyPlayedPlayers.includes(inPlayer)
    || state.injuredPlayers.includes(inPlayer) || state.activePlayers.includes(inPlayer)) return 'YEDEK_GECERSIZ';
  if (!state.halftime && !state.usedWindows.includes(state.windowId) && state.usedWindows.length >= 3) {
    return 'PENCERE_HAKKI_YOK';
  }
  return command as FastCommand;
}
