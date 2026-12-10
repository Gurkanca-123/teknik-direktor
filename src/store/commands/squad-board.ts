import type { Player } from '../../data/generators/player';
import { formations } from '../../sim/world/squad/formations';
import { validateSelection } from '../../sim/world/squad/eligibility';
import type { SquadSelection } from '../../sim/world/squad/types';
import { WORLD_CONFIG } from '../../shared/constants';
import type { CommandResult } from './squad';

const messages: Record<string, string> = {
  YEDEK_SINIRI_ASILDI: 'Yedek kulübesinde en fazla 7 oyuncu olabilir.',
  OYUNCU_IKI_KEZ_SECILDI: 'Bir oyuncu yalnızca bir yerde seçilebilir.',
  OYUNCU_BULUNAMADI: 'Oyuncu kadroda bulunamadı.',
  OYUNCU_UYGUN_DEGIL: 'Sakat veya cezalı oyuncu seçilemez.',
  POZISYON_UYGUN_DEGIL: 'Oyuncu bu mevkiye uygun değil.',
  YABANCI_SINIRI_ASILDI: 'Maç kadrosunda en fazla 6 yabancı olabilir.',
  SLOT_GECERSIZ: 'Diziliş yuvası geçersiz.',
};

function checked(previous: SquadSelection, next: SquadSelection, players: readonly Player[]): CommandResult {
  const code = validateSelection(next, players, WORLD_CONFIG, {}, false).errors[0];
  return code ? { state: previous, error: { code, message: messages[code] ?? 'Kadro seçimi geçersiz.' } }
    : { state: next, error: null };
}

function slotOf(state: SquadSelection, playerId: string): string | undefined {
  return Object.entries(state.lineup).find(([, id]) => id === playerId)?.[0];
}

function slotExists(state: SquadSelection, slot: string): boolean {
  return formations[state.formation].slots.some((item) => item.id === slot);
}

/** İki saha yuvasındaki oyuncuları yer değiştirir (boş yuvaya taşıma dahil). */
export function swapLineupSlots(state: SquadSelection, from: string, to: string,
  players: readonly Player[]): CommandResult {
  if (!slotExists(state, from) || !slotExists(state, to)) {
    return { state, error: { code: 'SLOT_GECERSIZ', message: messages.SLOT_GECERSIZ! } };
  }
  if (from === to) return { state, error: null };
  const lineup = { ...state.lineup };
  const first = lineup[from];
  const second = lineup[to];
  if (second) lineup[from] = second; else delete lineup[from];
  if (first) lineup[to] = first; else delete lineup[to];
  return checked(state, { ...state, lineup }, players);
}

/**
 * Oyuncuyu yuvaya yerleştirir. Oyuncu başka yuvadaysa yer değiştirilir; yedekten geliyorsa
 * yuvadaki oyuncu onun yedek sırasına geçer; kadrodan geliyorsa yuvadaki oyuncu kadroya döner.
 */
export function placePlayerInSlot(state: SquadSelection, slot: string, playerId: string,
  players: readonly Player[]): CommandResult {
  if (!slotExists(state, slot)) return { state, error: { code: 'SLOT_GECERSIZ', message: messages.SLOT_GECERSIZ! } };
  const current = slotOf(state, playerId);
  if (current) return swapLineupSlots(state, current, slot, players);
  const displaced = state.lineup[slot];
  const subIndex = state.substitutes.indexOf(playerId);
  const substitutes = subIndex >= 0 && displaced
    ? state.substitutes.map((id) => id === playerId ? displaced : id)
    : state.substitutes.filter((id) => id !== playerId);
  return checked(state, { ...state, lineup: { ...state.lineup, [slot]: playerId }, substitutes }, players);
}

/** Oyuncuyu yedek kulübesine alır (ilk 11'deyse yuvası boşalır). */
export function benchPlayer(state: SquadSelection, playerId: string, players: readonly Player[]): CommandResult {
  if (state.substitutes.includes(playerId)) return { state, error: null };
  const lineup = Object.fromEntries(Object.entries(state.lineup).filter(([, id]) => id !== playerId));
  return checked(state, { ...state, lineup, substitutes: [...state.substitutes, playerId] }, players);
}

/** Oyuncuyu maç kadrosundan çıkarır (ilk 11 ya da yedek). */
export function releaseFromMatchSquad(state: SquadSelection, playerId: string): CommandResult {
  const lineup = Object.fromEntries(Object.entries(state.lineup).filter(([, id]) => id !== playerId));
  return { state: { ...state, lineup, substitutes: state.substitutes.filter((id) => id !== playerId) }, error: null };
}

/** Yedekteki bir oyuncunun yerine kadrodan bir oyuncu alır. */
export function exchangeSubstitute(state: SquadSelection, benchId: string, reserveId: string,
  players: readonly Player[]): CommandResult {
  if (!state.substitutes.includes(benchId) || slotOf(state, reserveId) || state.substitutes.includes(reserveId)) {
    return { state, error: { code: 'OYUNCU_BULUNAMADI', message: messages.OYUNCU_BULUNAMADI! } };
  }
  return checked(state, { ...state, substitutes: state.substitutes.map((id) => id === benchId ? reserveId : id) },
    players);
}
