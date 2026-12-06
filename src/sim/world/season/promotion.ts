export interface LeagueLists { topTier: string[]; secondTier: string[]; }
export function transitionSeason(topTier: readonly string[], secondTier: readonly string[], topTable: readonly string[], secondTable: readonly string[]): LeagueLists {
  if (topTier.length !== 12 || secondTier.length !== 12 || topTable.length !== 12 || secondTable.length !== 12) throw new RangeError('Season transition requires two complete 12-club leagues and tables.');
  const all = [...topTier, ...secondTier];
  if (new Set(all).size !== 24 || new Set(topTable).size !== 12 || new Set(secondTable).size !== 12 || topTable.some((id) => !topTier.includes(id)) || secondTable.some((id) => !secondTier.includes(id)) || topTier.some((id) => !topTable.includes(id)) || secondTier.some((id) => !secondTable.includes(id))) throw new RangeError('Tables must contain each league member exactly once.');
  const promoted = secondTable.slice(0, 2);
  const relegated = topTable.slice(-2);
  const nextTop = [...topTier.filter((id) => !relegated.includes(id)), ...promoted];
  const nextSecond = [...secondTier.filter((id) => !promoted.includes(id)), ...relegated];
  if (nextTop.length !== 12 || nextSecond.length !== 12 || new Set([...nextTop, ...nextSecond]).size !== 24) throw new RangeError('Season transition produced invalid league membership.');
  return { topTier: nextTop, secondTier: nextSecond };
}
