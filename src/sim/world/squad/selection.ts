import type { Player } from '../../../data/generators/player';
import type { Availability, FormationId, SquadSelection } from './types';
import { formations } from './formations';
import { isUnavailable, positionFit } from './eligibility';
import { WORLD_CONFIG } from '../../../shared/constants';

export function assignPlayer(selection: SquadSelection, slot: string, playerId: string): SquadSelection {
  return { ...selection, lineup: { ...selection.lineup, [slot]: playerId }, substitutes: selection.substitutes.filter((id) => id !== playerId) };
}
export function removePlayer(selection: SquadSelection, slot: string): SquadSelection {
  const lineup = { ...selection.lineup }; delete lineup[slot]; return { ...selection, lineup };
}
export function assignSubstitute(selection: SquadSelection, playerId: string): SquadSelection {
  return { ...selection, lineup: Object.fromEntries(Object.entries(selection.lineup).filter(([, id]) => id !== playerId)), substitutes: selection.substitutes.includes(playerId) ? selection.substitutes : [...selection.substitutes, playerId] };
}
export function chooseBestLineup(players: readonly Player[], formation: FormationId, availability: Availability = {}, foreignLimit = WORLD_CONFIG.foreignMatchLimit): SquadSelection {
  const eligible = players.filter((player) => !isUnavailable(player, availability));
  const ordered = [...eligible].sort((a, b) => a.id.localeCompare(b.id));
  const lineup: Record<string, string> = {};
  const used = new Set<string>();
  let foreigners = 0;
  const homeCode = 'VEY';
  for (const slot of formations[formation].slots) {
    const candidates = ordered.filter((player) => !used.has(player.id) && (player.nationality === homeCode || player.secondNationality === homeCode || foreigners < foreignLimit) && positionFit(player, slot.position).rating > 0)
      .sort((a, b) => positionFit(b, slot.position).rating - positionFit(a, slot.position).rating || b.ca - a.ca || a.id.localeCompare(b.id));
    const pick = candidates[0];
    if (!pick) continue;
    lineup[slot.id] = pick.id; used.add(pick.id);
    if (pick.nationality !== homeCode && pick.secondNationality !== homeCode) foreigners += 1;
  }
  const substitutes: string[] = [];
  for (const player of ordered) {
    if (used.has(player.id) || substitutes.length >= 7) continue;
    const foreign = player.nationality !== homeCode && player.secondNationality !== homeCode;
    if (foreign && foreigners >= foreignLimit) continue;
    substitutes.push(player.id); used.add(player.id); if (foreign) foreigners += 1;
  }
  return { clubId: players[0]?.clubId ?? '', formation, lineup, substitutes };
}
