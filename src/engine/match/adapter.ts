/**
 * Veri modeli (Player) → motor girdisi (EnginePlayer / TeamInput) uyum katmanı.
 * Motorun geri kalanı veri modülünü import etmez; köprü yalnız burasıdır. Player değiştirilmez.
 */
import { attributeKeys, hiddenTraitKeys, type Player, type Position } from '../../data/generators/player/types';
import { clamp } from './math';
import {
  calculateTacticalFit, instructionsToTacticsInput, ROLE_CATALOG, type TacticPackage,
} from '../../sim/world/squad/tactics';
import { formations } from '../../sim/world/squad/formations';
import {
  ENGINE_ATTRIBUTE_KEYS, ENGINE_HIDDEN_KEYS, type EngineAttributeKey, type EngineHiddenKey, type EnginePlayer, type EnginePosition,
  type SlotDuty, type TacticsInput, type TeamInput, type TeamStateInput,
} from './types';

const attributeIndex = new Map<string, number>(attributeKeys.map((key, index) => [key, index]));
const hiddenIndex = new Map<string, number>(hiddenTraitKeys.map((key, index) => [key, index]));

/** VERI_MODELI §9.5 / SOZLUK C.1: form = clamp(round(1 + 19·(m + 100)/200), 1, 20); m = formHistory ortalaması (−100…100). */
export function formFromHistory(history: ArrayLike<number>): number {
  if (!history || history.length === 0) return 10.5;
  let sum = 0;
  for (let i = 0; i < history.length; i += 1) sum += history[i]!;
  const m = sum / history.length;
  return clamp(Math.round(1 + (19 * (m + 100)) / 200), 1, 20);
}

export function playerToEngine(player: Player): EnginePlayer {
  const attributes = {} as Record<EngineAttributeKey, number>;
  for (const key of ENGINE_ATTRIBUTE_KEYS) {
    const index = attributeIndex.get(key);
    attributes[key] = index === undefined ? 10 : clamp(player.attributes[index] ?? 10, 1, 20);
  }
  const hiddenTraits: Partial<Record<EngineHiddenKey, number>> = {};
  for (const key of ENGINE_HIDDEN_KEYS) {
    const index = hiddenIndex.get(key);
    if (index !== undefined && player.hiddenTraits[index] !== undefined) hiddenTraits[key] = clamp(player.hiddenTraits[index]!, 1, 20);
  }
  const positions: Partial<Record<EnginePosition, number>> = {};
  for (const [position, rating] of Object.entries(player.positions) as [Position, number | undefined][]) {
    if (rating !== undefined) positions[position] = clamp(rating, 0, 100);
  }
  return {
    playerId: player.id,
    attributes,
    hiddenTraits,
    form: formFromHistory(player.formHistory),
    condition: clamp(player.condition, 0, 100),
    morale: clamp(player.morale, 0, 100),
    positions,
  };
}

export interface TeamSelection {
  teamId: string;
  /** İlk 11: oyuncu ve oynayacağı mevki. */
  lineup: readonly { player: Player; position: Position }[];
  substitutes?: readonly Player[];
  tactics?: TacticsInput;
  tacticPackage?: TacticPackage;
  teamState?: TeamStateInput;
}

/** Yuvanın görevi: paketteki açık görev, yoksa rolün görevi (kaleci görevleri hat kütlesine girmez). */
export function slotDuty(pkg: TacticPackage, index: number): SlotDuty | undefined {
  const slot = formations[pkg.formation].slots[index];
  if (!slot || slot.position === 'GK') return undefined;
  const explicit = pkg.duties?.[slot.id];
  if (explicit) return explicit;
  const role = pkg.roles[slot.id];
  const duty = role ? ROLE_CATALOG[role]?.duty : undefined;
  return duty === 'defend' || duty === 'support' || duty === 'attack' ? duty : undefined;
}

export function buildTeamInput(selection: TeamSelection): TeamInput {
  const tacticalFit = selection.tacticPackage
    ? calculateTacticalFit(selection.lineup, selection.tacticPackage)
    : undefined;
  const tactics = selection.tacticPackage
    ? instructionsToTacticsInput(selection.tacticPackage)
    : selection.tactics;
  return {
    teamId: selection.teamId,
    lineup: selection.lineup.map((slot, index) => {
      const duty = selection.tacticPackage ? slotDuty(selection.tacticPackage, index) : undefined;
      return { player: playerToEngine(slot.player), position: slot.position, ...(duty ? { duty } : {}) };
    }),
    substitutes: (selection.substitutes ?? []).map(playerToEngine),
    ...(tactics ? { tactics } : {}),
    ...(selection.teamState || tacticalFit !== undefined ? {
      teamState: { ...selection.teamState, ...(tacticalFit === undefined ? {} : { tacticalFit }) },
    } : {}),
  };
}

const FORMATION_442: readonly Position[] = ['GK', 'DL', 'DC', 'DC', 'DR', 'ML', 'MC', 'MC', 'MR', 'ST', 'ST'];

/**
 * Basit otomatik ilk 11 (YZ yedek planı yokken): her yuva için en yüksek rol aşinalığı + ortalama nitelik.
 * Varsayılan diziliş 4-4-2. Kalan oyuncular (en fazla 9) yedek olur.
 */
export function autoSelectTeam(teamId: string, squad: readonly Player[], formation: readonly Position[] = FORMATION_442): TeamSelection {
  const used = new Set<string>();
  const lineup: { player: Player; position: Position }[] = [];
  for (const position of formation) {
    let best: Player | undefined; let bestScore = -Infinity;
    for (const player of squad) {
      if (used.has(player.id)) continue;
      const fit = player.positions[position] ?? 0;
      const score = fit * 2 + player.ca * 0.5 + (position === 'GK' ? 0 : (player.positions.GK ? -200 : 0));
      if (score > bestScore) { bestScore = score; best = player; }
    }
    if (!best) throw new RangeError(`Squad ${teamId} has fewer than ${formation.length} players.`);
    used.add(best.id);
    lineup.push({ player: best, position });
  }
  const substitutes = squad.filter((player) => !used.has(player.id)).sort((a, b) => b.ca - a.ca).slice(0, 9);
  return { teamId, lineup, substitutes };
}
