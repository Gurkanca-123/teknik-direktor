import type { Player, AttributeKey, Position } from '../../../data/generators/player';
import { attributeKeys } from '../../../data/generators/player';

const groups: Record<Position, readonly AttributeKey[]> = {
  GK: ['reflexes','goalkeeper_positioning','one_on_ones','handling','goalkeeper_aerial_ability','distribution','command_of_area','goalkeeper_decision_making','goalkeeper_agility'],
  DC: ['marking','tackling','duelling','aerial_ability','positioning','concentration','strength','jumping','bravery','anticipation'],
  DL: ['marking','tackling','positioning','acceleration','pace','stamina','crossing','work_rate','agility','anticipation'],
  DR: ['marking','tackling','positioning','acceleration','pace','stamina','crossing','work_rate','agility','anticipation'],
  DM: ['marking','tackling','positioning','passing','long_passing','work_rate','stamina','decision_making','teamwork','anticipation'],
  MC: ['passing','first_touch','vision','decision_making','work_rate','stamina','technique','teamwork','composure','creativity'],
  ML: ['dribbling','crossing','acceleration','pace','first_touch','off_the_ball','technique','stamina','passing','agility'],
  MR: ['dribbling','crossing','acceleration','pace','first_touch','off_the_ball','technique','stamina','passing','agility'],
  AMC: ['first_touch','passing','vision','dribbling','technique','creativity','off_the_ball','finishing','composure','decision_making'],
  ST: ['finishing','shooting','off_the_ball','first_touch','composure','acceleration','pace','aerial_ability','anticipation','strength'],
};

/** Visible 1–20 role weighted rating. Hidden CA/PA data is deliberately not read. */
export function visibleOverall(player: Player): number {
  const main = (Object.entries(player.positions) as [Position, number][]).sort((a,b) => b[1]-a[1] || a[0].localeCompare(b[0]))[0]?.[0] ?? 'MC';
  const keys = groups[main];
  const total = keys.reduce((sum,key) => sum + player.attributes[attributeKeys.indexOf(key)]!, 0);
  return Math.round(total / keys.length);
}
