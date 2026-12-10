import { attributeKeys, hiddenTraitKeys, type AttributeKey, type Player, type Position }
  from '../../../data/generators/player';
import { Random } from '../../../shared/random';
import { ageFromBirthDay } from '../../../data/generators/player';
import type { TrainingFocus, TrainingSettings } from './types';
import type { SquadSelection } from '../squad';

export interface TrainingWorld {
  players: Player[];
  world: { seed: string | number };
  squadSelections?: Record<string, SquadSelection>;
  career?: { season: number; currentWeek: number; userClubId?: string;
    training?: TrainingSettings; lastTrainingTick?: { season: number; week: number } | null };
}

const keeper = new Set<AttributeKey>(attributeKeys.filter((key) => key.startsWith('goalkeeper_')
  || ['reflexes', 'one_on_ones', 'handling', 'command_of_area'].includes(key)));
const physical = new Set<AttributeKey>(['acceleration', 'pace', 'agility', 'balance', 'strength',
  'stamina', 'jumping', 'natural_fitness', 'injury_resistance']);
const mental = new Set<AttributeKey>(['decision_making', 'vision', 'composure', 'anticipation',
  'positioning', 'concentration', 'work_rate', 'bravery', 'teamwork', 'leadership',
  'determination', 'creativity', 'aggression', 'off_the_ball']);
const groups: Record<TrainingFocus, ReadonlySet<AttributeKey>> = {
  attack: new Set(['shooting', 'finishing', 'long_shots', 'dribbling', 'dribbling_technique',
    'off_the_ball', 'crossing', 'first_touch', 'technique', 'vision']),
  defense: new Set(['marking', 'tackling', 'duelling', 'aerial_ability', 'positioning',
    'anticipation', 'concentration', 'strength', 'bravery']),
  physical,
  tactical: mental,
  'set-piece': new Set(['set_piece_taking', 'penalties', 'crossing', 'aerial_ability', 'composure']),
  balanced: new Set(attributeKeys),
};

function ageForSeason(player: Player, season: number): number {
  return ageFromBirthDay(player.birthDay) + season - 1;
}

function attributeWeight(key: AttributeKey, position: Position, focus: TrainingFocus,
  individual?: string): number {
  let weight = key.startsWith('goalkeeper_') || keeper.has(key)
    ? position === 'GK' ? 2.2 : 0.12
    : position === 'GK' ? 0.25 : 1;
  if (groups[focus].has(key)) weight *= 1.55;
  if (individual === 'technical' && !physical.has(key) && !mental.has(key) && !keeper.has(key)) weight *= 1.8;
  if (individual === 'mental' && mental.has(key)) weight *= 1.8;
  if (individual === 'physical' && physical.has(key)) weight *= 1.8;
  if (individual === 'goalkeeping' && keeper.has(key)) weight *= 1.8;
  if (individual && ['GK', 'DC', 'DL', 'DR', 'DM', 'MC', 'ML', 'MR', 'AMC', 'ST'].includes(individual)) {
    const rating = playerPositionRating(position, individual as Position);
    if (rating > 0) weight *= 1 + rating / 100;
  }
  return weight;
}

function playerPositionRating(position: Position, target: Position): number {
  return position === target ? 1 : 0;
}

function primaryPosition(player: Player): Position {
  return (Object.entries(player.positions) as [Position, number][])
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0] ?? 'MC';
}

function ageFactor(age: number): number {
  if (age <= 21) return 1.25;
  if (age <= 25) return 0.9;
  if (age <= 29) return 0.48;
  if (age <= 31) return -0.22;
  return -0.72;
}

function traitFactor(player: Player): number {
  const pro = player.hiddenTraits[hiddenTraitKeys.indexOf('professionalism')] ?? 10;
  const learn = player.hiddenTraits[hiddenTraitKeys.indexOf('openness_to_learning')] ?? 10;
  return 0.72 + (pro + learn - 2) / 60;
}

function applyAttributeChange(player: Player, index: number, amount: number,
  season: number, week: number): Player {
  const attributes = player.attributes.slice();
  const before = attributes[index]!;
  attributes[index] = Math.max(1, Math.min(20, before + amount));
  const change = attributes[index]! - before;
  if (!change) return player;
  const currentOrdinal = season * 46 + week;
  const recentHistory = (player.developmentHistory ?? []).filter((entry) =>
    currentOrdinal - (entry.season * 46 + entry.week) < 4);
  const developmentHistory = [...recentHistory, {
    season, week, attribute: attributeKeys[index]!, change,
  }];
  const ca = Math.max(1, Math.min(player.pa, player.ca + (change > 0 ? 1 : 0)));
  return { ...player, attributes, ca, developmentHistory };
}

function trainPlayer(player: Player, season: number, week: number, data: TrainingWorld): Player {
  const currentOrdinal = season * 46 + week;
  const recentHistory = (player.developmentHistory ?? []).filter((entry) =>
    currentOrdinal - (entry.season * 46 + entry.week) < 4);
  let next: Player = { ...player, developmentHistory: recentHistory };
  let remainingInjury = Math.max(0, player.injuryDaysRemaining - 7);
  let injuryStatus = player.injuryStatus;
  if (remainingInjury === 0) injuryStatus = 'none';
  else if (injuryStatus === 'injured') injuryStatus = 'rehab';
  // Antrenman ayarları yalnız kullanıcı kulübüne uygulanır; AI kulüpleri dengeli/normal çalışır.
  const settings = player.clubId === data.career?.userClubId ? data.career?.training : undefined;
  const intensity = settings?.intensity ?? 'normal';
  // Haftalık doğal toparlanma (maçlar arası ~5 gün) eksi antrenman yükü; doğal kondisyon hızlandırır.
  const naturalFitness = player.attributes[attributeKeys.indexOf('natural_fitness')] ?? 10;
  const recovery = (intensity === 'high' ? 14 : intensity === 'low' ? 30 : 24) + (naturalFitness - 10) * 0.8;
  const conditionLoss = -Math.round(injuryStatus === 'none' ? recovery : recovery / 3);
  // Yüksek yoğunlukta antrenman yorgunluğu kondisyonu tam doldurmaz.
  const maxCondition = intensity === 'high' ? Math.max(90, Math.min(100, next.condition)) : 100;
  next = { ...next, injuryDaysRemaining: remainingInjury, injuryStatus,
    condition: Math.max(0, Math.min(maxCondition, next.condition - conditionLoss)),
    fitness: Math.max(0, Math.min(maxCondition, next.fitness - conditionLoss)) };
  if (week < 1 || week > 38 || next.clubId === null || injuryStatus !== 'none') return next;
  const age = ageForSeason(player, season);
  const random = new Random(`${data.world.seed}:training:${season}:${week}:${player.id}`);
  const score = ageFactor(age) * traitFactor(player)
    * (0.55 + Math.max(0, Math.min(1, (player.pa - player.ca) / 35)) * 0.65)
    * (intensity === 'high' ? 1.2 : intensity === 'low' ? 0.72 : 1)
    * (0.86 + random.next() * 0.28);
  const position = primaryPosition(player);
  const keys = attributeKeys.map((key, index) => ({ key, index,
    weight: attributeWeight(key, position, settings?.focus ?? 'balanced', settings?.individual[player.id]) }));
  if (score > 0 && random.next() < score * 0.22 && player.ca < player.pa) {
    const chosen = random.weighted(keys.map((item) => ({ value: item, weight: item.weight })));
    next = applyAttributeChange(next, chosen.index, 1, season, week);
  } else if (score < 0 && random.next() < -score * 0.12) {
    const chosen = random.weighted(keys.map((item) => ({ value: item, weight: item.weight })));
    next = applyAttributeChange(next, chosen.index, -1, season, week);
  }
  const injuryIndex = hiddenTraitKeys.indexOf('injury_proneness');
  const proneness = (player.hiddenTraits[injuryIndex] ?? 10) / 20;
  const matchLoad = Object.values(data.squadSelections ?? {}).some((selection) =>
    Object.values(selection.lineup).includes(player.id) || selection.substitutes.includes(player.id)) ? 1.5 : 1;
  const chance = (intensity === 'high' ? 0.006 : intensity === 'low' ? 0.001 : 0.003)
    * (0.7 + proneness) * (next.condition < 55 ? 1.4 : 1) * matchLoad;
  if (random.next() < chance) {
    const days = random.int(1, intensity === 'high' ? 5 : 4) * 7;
    next = { ...next, injuryStatus: 'injured', injuryDaysRemaining: days };
  }
  return next;
}

/** Applies one idempotent weekly training and recovery tick to an isolated world snapshot. */
export function tickTraining<T extends TrainingWorld>(data: T, season: number, week: number): T {
  if (!Number.isInteger(season) || season < 1 || !Number.isInteger(week) || week < 1 || week > 46) return data;
  const last = data.career?.lastTrainingTick;
  if (last && (last.season > season || last.season === season && last.week >= week)) return data;
  const players = data.players.map((player) => trainPlayer(player, season, week, data));
  return { ...data, players, career: { ...data.career!, lastTrainingTick: { season, week } } };
}

export function tickTrainingThrough<T extends TrainingWorld>(data: T, season: number,
  fromWeek: number, throughWeek: number): T {
  let next = data;
  for (let week = Math.max(1, fromWeek); week <= Math.min(46, throughWeek); week += 1) {
    next = tickTraining(next, season, week);
  }
  return next;
}
