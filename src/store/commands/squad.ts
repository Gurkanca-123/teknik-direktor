import type { Player } from '../../data/generators/player';
import { formations } from '../../sim/world/squad/formations';
import { assignPlayer, assignSubstitute, chooseBestLineup, removePlayer } from '../../sim/world/squad/selection';
import { validateSelection } from '../../sim/world/squad/eligibility';
import type { Availability, FormationId, SquadSelection } from '../../sim/world/squad/types';
import { WORLD_CONFIG } from '../../shared/constants';

export type SquadCommandError = { code: string; message: string };
export type CommandResult = { state: SquadSelection; error: null } | { state: SquadSelection; error: SquadCommandError };
const messages: Record<string, string> = { ILK_ON_BIR_TAM_OLMALI:'İlk 11 için 11 oyuncu seçin.', YEDEK_SINIRI_ASILDI:'Yedek kulübesinde en fazla 7 oyuncu olabilir.', OYUNCU_IKI_KEZ_SECILDI:'Bir oyuncu yalnızca bir yerde seçilebilir.', OYUNCU_BULUNAMADI:'Oyuncu kadroda bulunamadı.', OYUNCU_UYGUN_DEGIL:'Sakat veya cezalı oyuncu seçilemez.', POZISYON_UYGUN_DEGIL:'Oyuncu bu mevkiye uygun değil.', YABANCI_SINIRI_ASILDI:'Maç kadrosunda en fazla 6 yabancı olabilir.', SLOT_GECERSIZ:'Diziliş yuvası geçersiz.' };
function validate(state: SquadSelection, players: readonly Player[], availability?: Availability): CommandResult {
  const result = validateSelection(state, players, WORLD_CONFIG, availability, false);
  const code = result.errors[0];
  return code ? { state, error: { code, message: messages[code] ?? 'Kadro seçimi geçersiz.' } } : { state, error: null };
}
export function selectFormation(state: SquadSelection, formation: FormationId): CommandResult {
  if (!formations[formation]) return { state, error: { code:'DIZILIS_GECERSIZ', message:'Diziliş bulunamadı.' } };
  return { state: { ...state, formation, lineup:{} }, error:null };
}
export function setLineupPlayer(state: SquadSelection, slot: string, playerId: string, players: readonly Player[], availability?: Availability): CommandResult {
  const next = assignPlayer(state, slot, playerId);
  if (!formations[state.formation].slots.some((item) => item.id === slot)) return { state, error:{ code:'SLOT_GECERSIZ', message:messages.SLOT_GECERSIZ! } };
  const result = validate(next, players, availability);
  return result.error ? { state, error: result.error } : result;
}
export function clearLineupSlot(state: SquadSelection, slot: string): CommandResult { return { state:removePlayer(state, slot), error:null }; }
export function setSubstitute(state: SquadSelection, playerId: string, players: readonly Player[], availability?: Availability): CommandResult { const result = validate(assignSubstitute(state, playerId), players, availability); return result.error ? { state, error: result.error } : result; }
export function autoSelect(state: SquadSelection, players: readonly Player[], availability?: Availability): CommandResult { const result = validate(chooseBestLineup(players, state.formation, availability), players, availability); return result.error ? { state, error: result.error } : result; }
