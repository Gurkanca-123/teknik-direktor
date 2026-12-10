import type { Player, Position } from '../../../data/generators/player';
import { WORLD_CONFIG } from '../../../shared/constants';
import type { Availability, FitClass, SquadRules, SquadSelection, SquadValidation } from './types';
import { formations } from './formations';
import { isLocalPlayer } from '../../../shared/nationality';
export { isLocalPlayer } from '../../../shared/nationality';

// Pozisyon uyumu eşikleri sabittir: doğal ≥80, iyi ≥60, zayıf ≥40, uygunsuz <40.
export const fitClass = (rating: number): FitClass => rating >= 80 ? 'doğal' : rating >= 60 ? 'iyi' : rating >= 40 ? 'zayıf' : 'uygunsuz';
export function positionFit(player: Player, position: Position): { rating: number; class: FitClass } {
  const rating = player.positions[position] ?? 0;
  return { rating, class: fitClass(rating) };
}
export function isInjured(player: Player): boolean { return player.injuryStatus === 'injured' || (player.injuryStatus === 'rehab' && player.injuryDaysRemaining > 0); }
export function isUnavailable(player: Player, availability: Availability = {}): boolean {
  return isInjured(player) || (player.suspendedMatches ?? 0) > 0 || availability.suspendedPlayerIds?.includes(player.id) === true;
}
export function validateSquad(players: readonly Player[], rules: SquadRules = WORLD_CONFIG): SquadValidation {
  const errors: string[] = [];
  if (players.length < rules.squadMin || players.length > rules.squadMax) errors.push('KADRO_BOYUTU_GECERSIZ');
  if (new Set(players.map((p) => p.id)).size !== players.length) errors.push('OYUNCU_YINELENIYOR');
  return { valid: errors.length === 0, errors };
}
export function validateSelection(selection: SquadSelection, players: readonly Player[], rules: SquadRules = WORLD_CONFIG, availability: Availability = {}, requireFullLineup = true): SquadValidation {
  const errors: string[] = [];
  const ids = [...Object.values(selection.lineup).filter((id): id is string => typeof id === 'string'), ...selection.substitutes];
  const lookup = new Map(players.map((player) => [player.id, player]));
  if (requireFullLineup && (Object.keys(selection.lineup).length !== 11 || Object.values(selection.lineup).some((id) => !id))) errors.push('ILK_ON_BIR_TAM_OLMALI');
  if (selection.substitutes.length > 7) errors.push('YEDEK_SINIRI_ASILDI');
  if (new Set(ids).size !== ids.length) errors.push('OYUNCU_IKI_KEZ_SECILDI');
  const formation = formations[selection.formation];
  if (!formation) errors.push('DIZILIS_GECERSIZ');
  const slotPositions = new Map((formation?.slots ?? []).map((slot) => [slot.id, slot.position]));
  for (const [slot, id] of Object.entries(selection.lineup)) {
    if (typeof id !== 'string') { errors.push('OYUNCU_BULUNAMADI'); continue; }
    const player = lookup.get(id);
    if (!slotPositions.has(slot)) errors.push('SLOT_GECERSIZ');
    if (!player) { errors.push('OYUNCU_BULUNAMADI'); continue; }
    if (isUnavailable(player, availability)) errors.push('OYUNCU_UYGUN_DEGIL');
    const position = slotPositions.get(slot);
    const selectedElsewhere = new Set([...Object.entries(selection.lineup)
      .filter(([otherSlot]) => otherSlot !== slot).map(([, selectedId]) => selectedId),
    ...selection.substitutes]);
    const emergency = position && !players.some((candidate) => candidate.id !== player.id
      && !selectedElsewhere.has(candidate.id) && !isUnavailable(candidate, availability)
      && positionFit(candidate, position).rating > 0);
    if (position && positionFit(player, position).rating === 0 && !emergency) {
      errors.push('POZISYON_UYGUN_DEGIL');
    }
  }
  for (const id of selection.substitutes) {
    const player = lookup.get(id);
    if (!player) errors.push('OYUNCU_BULUNAMADI');
    else if (isUnavailable(player, availability)) errors.push('OYUNCU_UYGUN_DEGIL');
  }
  const selected = ids.map((id) => lookup.get(id)).filter((p): p is Player => !!p);
  const foreignCount = selected.filter((p) => !isLocalPlayer(p, rules.homeNationality ?? 'VEY')).length;
  if (foreignCount > rules.foreignMatchLimit) errors.push('YABANCI_SINIRI_ASILDI');
  return { valid: errors.length === 0, errors: [...new Set(errors)] };
}
export function isReadyForMatch(selection: SquadSelection, players: readonly Player[], rules: SquadRules = WORLD_CONFIG, availability: Availability = {}): SquadValidation {
  return validateSelection(selection, players, rules, availability, true);
}
