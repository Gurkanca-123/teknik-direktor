import { buildTeamInput } from '../../../engine/match/adapter';
import { WORLD_CONFIG } from '../../../shared/constants';
import { chooseBestLineup, isReadyForMatch } from '../squad';
import { createDefaultTacticPackage } from '../squad/tactics';
import { formations } from '../squad/formations';
import type { Player } from '../../../data/generators/player';
import type { MatchDayWorld } from './types';

export function buildMatchTeam(data: MatchDayWorld, clubId: string, requireSelection: boolean) {
  const clubPlayers = data.players.filter((player) => player.clubId === clubId);
  const selection = data.squadSelections?.[clubId]
    ?? (requireSelection ? undefined : chooseBestLineup(clubPlayers, '4-4-2'));
  if (!selection) throw new Error('ILK_ON_BIR_TAM_OLMALI');
  const tactic = data.tacticalPackages?.[clubId]
    ?? createDefaultTacticPackage(clubId, selection.formation);
  if (selection.formation !== tactic.formation) throw new Error('DIZILIS_UYUSMAZ');
  const validation = isReadyForMatch(selection, clubPlayers, WORLD_CONFIG);
  if (!validation.valid) throw new Error(validation.errors[0] ?? 'KADRO_GECERSIZ');
  const lineup = formations[tactic.formation].slots.map((slot) => {
    const id = selection.lineup[slot.id];
    const player = clubPlayers.find((item) => item.id === id);
    if (!player) throw new Error('ILK_ON_BIR_TAM_OLMALI');
    return { player, position: slot.position };
  });
  const substitutes = selection.substitutes.flatMap((id) => {
    const player = clubPlayers.find((item) => item.id === id);
    return player ? [player] : [];
  });
  return {
    team: buildTeamInput({ teamId: clubId, lineup, substitutes, tacticPackage: tactic }),
    lineup,
    tactic,
  };
}

export type MatchTeam = ReturnType<typeof buildMatchTeam>;
export type MatchLineupPlayer = { player: Player; position: string };
