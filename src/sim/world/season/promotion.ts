export interface LeagueLists { topTier: string[]; secondTier: string[]; }
export function transitionSeason(topTier: readonly string[], secondTier: readonly string[], topTable: readonly string[], secondTable: readonly string[]): LeagueLists {
  if (topTier.length !== 12 || secondTier.length !== 12 || topTable.length !== 12 || secondTable.length !== 12) throw new RangeError('Season transition requires two complete 12-club leagues and tables.');
  const promoted = secondTable.slice(0, 2);
  const relegated = topTable.slice(-2);
  const nextTop = [...topTier.filter((id) => !relegated.includes(id)), ...promoted];
  const nextSecond = [...secondTier.filter((id) => !promoted.includes(id)), ...relegated];
  return { topTier: nextTop, secondTier: nextSecond };
}
