function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function number(value: unknown, min = 0, max = Number.MAX_SAFE_INTEGER): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
}

function integer(value: unknown, min = 0, max = Number.MAX_SAFE_INTEGER): value is number {
  return number(value, min, max) && Number.isInteger(value);
}

/** Checks transfer records and their references before a save is accepted. */
export function validateTransferState(
  career: Record<string, unknown>, clubIds: Set<string>, playerIds: Set<string>,
): boolean {
  const statuses = ['pending', 'countered', 'accepted', 'rejected', 'completed'];
  const kinds = ['permanent', 'loan'];
  const offers = career.transferOffers;
  const history = career.transferHistory;
  const negotiations = career.negotiations;
  if (career.lastTransferTickWeek !== undefined && !integer(career.lastTransferTickWeek, -1, 46)) return false;
  if (offers !== undefined && (!Array.isArray(offers) || offers.length > 10_000
    || offers.some((entry) => !isRecord(entry) || typeof entry.id !== 'string'
      || !playerIds.has(String(entry.playerId)) || !clubIds.has(String(entry.fromClubId))
      || !clubIds.has(String(entry.toClubId)) || !kinds.includes(String(entry.kind))
      || !integer(entry.fee, 0, 9_000_000_000_000_000) || !number(entry.wageWeekly)
      || !integer(entry.windowWeek, 1, 46) || !integer(entry.createdWeek, 1, 46)
      || !integer(entry.round, 0, 2) || !statuses.includes(String(entry.status))))) return false;
  if (Array.isArray(offers) && (new Set(offers.map((entry) => isRecord(entry) ? entry.id : undefined)).size
    !== offers.length || offers.some((entry) => isRecord(entry) && entry.fromClubId === entry.toClubId))) return false;
  if (history !== undefined && (!Array.isArray(history) || history.length > 100_000
    || history.some((entry) => !isRecord(entry) || typeof entry.id !== 'string'
      || !playerIds.has(String(entry.playerId)) || !clubIds.has(String(entry.fromClubId))
      || !clubIds.has(String(entry.toClubId)) || !kinds.includes(String(entry.kind))
      || !integer(entry.fee, 0, 9_000_000_000_000_000) || !integer(entry.season, 1)
      || !integer(entry.week, 1, 46)))) return false;
  if (Array.isArray(history) && new Set(history.map((entry) => isRecord(entry) ? entry.id : undefined)).size
    !== history.length) return false;
  if (negotiations !== undefined && (!Array.isArray(negotiations) || negotiations.length > 10_000
    || negotiations.some((entry) => !isRecord(entry) || typeof entry.id !== 'string'
      || typeof entry.offerId !== 'string' || !playerIds.has(String(entry.playerId))
      || !clubIds.has(String(entry.fromClubId)) || !clubIds.has(String(entry.toClubId))
      || !kinds.includes(String(entry.kind)) || !integer(entry.lastFee, 0)
      || !number(entry.lastWageWeekly) || entry.counterFee !== null && !integer(entry.counterFee, 0)
      || entry.counterWageWeekly !== null && !number(entry.counterWageWeekly)
      || !integer(entry.rounds, 0, 2) || !statuses.includes(String(entry.status))))) return false;
  if (Array.isArray(negotiations) && new Set(negotiations.map((entry) =>
    isRecord(entry) ? entry.id : undefined)).size !== negotiations.length) return false;
  const listings = career.transferListings;
  if (listings !== undefined && (!Array.isArray(listings) || listings.length > 10_000
    || listings.some((entry) => !isRecord(entry) || typeof entry.id !== 'string'
      || !playerIds.has(String(entry.playerId)) || !kinds.includes(String(entry.kind))
      || !['listed', 'cancelled', 'completed'].includes(String(entry.status))
      || entry.askingPrice !== undefined && (!Number.isSafeInteger(entry.askingPrice)
        || Number(entry.askingPrice) < 0)))) return false;
  if (Array.isArray(listings) && new Set(listings.map((entry) =>
    isRecord(entry) ? entry.id : undefined)).size !== listings.length) return false;
  const commandIds = career.transferCommandIds;
  if (commandIds !== undefined && (!Array.isArray(commandIds) || commandIds.length > 100_000
    || commandIds.some((id) => typeof id !== 'string' || !id)
    || new Set(commandIds).size !== commandIds.length)) return false;
  return true;
}
