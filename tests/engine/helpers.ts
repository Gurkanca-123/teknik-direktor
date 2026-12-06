import { simulateMatch } from '../../src/engine/match';
import {
  ENGINE_ATTRIBUTE_KEYS, type EngineAttributeKey, type EnginePlayer, type EnginePosition, type MatchInput, type MatchOutput, type TacticsInput, type TeamInput,
} from '../../src/engine/match/types';

export const FORMATION_442: readonly EnginePosition[] = ['GK', 'DL', 'DC', 'DC', 'DR', 'ML', 'MC', 'MC', 'MR', 'ST', 'ST'];

/** Şut ağacı nitelikleri (G'ye girmez): eşit güç testlerinde sabit tutulur. */
export const TREE_ATTRIBUTES: readonly EngineAttributeKey[] = ['shooting', 'finishing', 'long_shots', 'reflexes', 'goalkeeper_positioning', 'goalkeeper_agility', 'one_on_ones', 'penalties'];

export function makePlayer(id: string, value: number, overrides: Partial<Record<EngineAttributeKey, number>> = {}, extra: Partial<EnginePlayer> = {}): EnginePlayer {
  const attributes = {} as Record<EngineAttributeKey, number>;
  for (const key of ENGINE_ATTRIBUTE_KEYS) attributes[key] = value;
  for (const [key, v] of Object.entries(overrides)) attributes[key as EngineAttributeKey] = v as number;
  return { playerId: id, attributes, ...extra };
}

/**
 * Referans takım: tüm nitelikler `value` (varsayılan 10.5 → N = 0.5, K2 merkez), şut ağacı nitelikleri `treeValue`.
 * `bench`: yedek sayısı (değişiklik/kondisyon testleri için).
 */
export function makeTeam(id: string, value = 10.5, opts: { treeValue?: number; tactics?: TacticsInput; bench?: number; overrides?: (index: number) => Partial<Record<EngineAttributeKey, number>> } = {}): TeamInput {
  const tree = opts.treeValue ?? 10.5;
  const lineup = FORMATION_442.map((position, index) => {
    const overrides: Partial<Record<EngineAttributeKey, number>> = {};
    for (const key of TREE_ATTRIBUTES) overrides[key] = tree;
    Object.assign(overrides, opts.overrides?.(index) ?? {});
    return { position, player: makePlayer(`${id}-p${index}`, value, overrides, { positions: { [position]: 95 } }) };
  });
  const substitutes: EnginePlayer[] = [];
  for (let i = 0; i < (opts.bench ?? 0); i += 1) {
    const position = FORMATION_442[(i % 10) + 1]!;
    const overrides: Partial<Record<EngineAttributeKey, number>> = {};
    for (const key of TREE_ATTRIBUTES) overrides[key] = tree;
    substitutes.push(makePlayer(`${id}-s${i}`, value, overrides, { positions: i === 9 ? { GK: 95 } : { [position]: 95 } }));
  }
  return { teamId: id, lineup, substitutes, ...(opts.tactics ? { tactics: opts.tactics } : {}) };
}

/** G'ye giren niteliklerin hepsi value+delta; ağaç nitelikleri sabit (saf ΔG = 5·delta). */
export function makeTeamWithDeltaG(id: string, deltaG: number, opts: { tactics?: TacticsInput; bench?: number } = {}): TeamInput {
  return makeTeam(id, 10.5 + deltaG / 5, { treeValue: 10.5, ...opts });
}

export interface Aggregate {
  n: number; goals: number; homeGoals: number; awayGoals: number; shots: number; sot: number; xg: number; blocked: number;
  corners: number; fouls: number; yellows: number; reds: number; offsides: number; penalties: number; penaltyGoals: number;
  homeWin: number; draw: number; awayWin: number; chains: number;
}

export function emptyAggregate(): Aggregate {
  return { n: 0, goals: 0, homeGoals: 0, awayGoals: 0, shots: 0, sot: 0, xg: 0, blocked: 0, corners: 0, fouls: 0, yellows: 0, reds: 0, offsides: 0, penalties: 0, penaltyGoals: 0, homeWin: 0, draw: 0, awayWin: 0, chains: 0 };
}

export function addResult(agg: Aggregate, out: MatchOutput): void {
  const [h, a] = out.teamStats;
  agg.n += 1;
  agg.homeGoals += h.goals; agg.awayGoals += a.goals; agg.goals += h.goals + a.goals;
  agg.shots += h.shots + a.shots; agg.sot += h.shotsOnTarget + a.shotsOnTarget; agg.xg += h.xg + a.xg; agg.blocked += h.blocked + a.blocked;
  agg.corners += h.corners + a.corners; agg.fouls += h.fouls + a.fouls; agg.yellows += h.yellows + a.yellows; agg.reds += h.reds + a.reds;
  agg.offsides += h.offsides + a.offsides; agg.penalties += h.penalties + a.penalties; agg.penaltyGoals += h.penaltyGoals + a.penaltyGoals;
  agg.chains += h.chains + a.chains;
  if (h.goals > a.goals) agg.homeWin += 1; else if (h.goals === a.goals) agg.draw += 1; else agg.awayWin += 1;
}

export function runMany(n: number, build: (i: number) => MatchInput): Aggregate {
  const agg = emptyAggregate();
  for (let i = 0; i < n; i += 1) addResult(agg, simulateMatch(build(i)));
  return agg;
}

export const neutral = { homeAdvantage: 0 } as const;
export const fmt = (value: number, digits = 3): string => value.toFixed(digits);
