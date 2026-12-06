export interface LeagueLists { topTier: string[]; secondTier: string[]; }
import { WORLD_CONFIG, type WorldConfig } from '../../../shared/constants';

export function transitionSeason(topTier: readonly string[], secondTier: readonly string[], topTable: readonly string[], secondTable: readonly string[], promotionSlots = Math.max(1, Math.floor(topTier.length / 6)), config: WorldConfig = WORLD_CONFIG): LeagueLists {
  if (topTier.length !== config.clubsPerLeague) throw new RangeError('League size does not match world configuration.');
  if (topTier.length < 2 || topTier.length !== secondTier.length || topTier.length !== topTable.length || secondTier.length !== secondTable.length || !Number.isInteger(promotionSlots) || promotionSlots < 1 || promotionSlots >= topTier.length / 2) throw new RangeError('Season transition requires matching league and table sizes.');
  const all = [...topTier, ...secondTier];
  if (new Set(all).size !== all.length || new Set(topTable).size !== topTable.length || new Set(secondTable).size !== secondTable.length || topTable.some((id) => !topTier.includes(id)) || secondTable.some((id) => !secondTier.includes(id)) || topTier.some((id) => !topTable.includes(id)) || secondTier.some((id) => !secondTable.includes(id))) throw new RangeError('Tables must contain each league member exactly once.');
  const promoted = secondTable.slice(0, promotionSlots);
  const relegated = topTable.slice(-promotionSlots);
  const nextTop = [...topTier.filter((id) => !relegated.includes(id)), ...promoted];
  const nextSecond = [...secondTier.filter((id) => !promoted.includes(id)), ...relegated];
  if (nextTop.length !== topTier.length || nextSecond.length !== secondTier.length || new Set([...nextTop, ...nextSecond]).size !== all.length) throw new RangeError('Season transition produced invalid league membership.');
  return { topTier: nextTop, secondTier: nextSecond };
}
