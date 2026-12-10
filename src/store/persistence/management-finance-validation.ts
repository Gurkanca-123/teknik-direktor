import type { LedgerCategory } from '../../sim/world/economy/types';

function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function integer(value: unknown, min = 0, max = Number.MAX_SAFE_INTEGER): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= min && value <= max;
}

function signedInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value);
}

const categories = new Set<LedgerCategory>(['ticket', 'broadcast', 'sponsor', 'league-prize',
  'cup-prize', 'wages', 'transfer', 'loan']);

export function validateManagementFinance(career: Record<string, unknown>,
  clubIds: Set<string>, playerIds: Set<string>): void {
  if (career.finances !== undefined) {
    const finance = career.finances;
    if (!record(finance) || !Array.isArray(finance.ledger) || !Array.isArray(finance.seasons)) {
      throw new Error('Finans defteri geçersiz.');
    }
    const entryIds = new Set<string>();
    for (const item of finance.ledger) {
      if (!record(item) || typeof item.id !== 'string' || !item.id || entryIds.has(item.id)
        || !clubIds.has(String(item.clubId)) || !integer(item.season, 1) || !integer(item.week, 1, 46)
        || !categories.has(item.category as LedgerCategory) || !signedInteger(item.amount)
        || typeof item.description !== 'string') throw new Error('Finans defter kalemi geçersiz.');
      entryIds.add(item.id);
    }
    const seasonIds = new Set<string>();
    for (const item of finance.seasons) {
      if (!record(item) || !clubIds.has(String(item.clubId)) || !integer(item.season, 1)
        || !integer(item.openingBalance, -Number.MAX_SAFE_INTEGER)
        || !integer(item.income) || !integer(item.expenses) || !record(item.totals)) {
        throw new Error('Sezon finans özeti geçersiz.');
      }
      const seasonId = `${String(item.clubId)}:${String(item.season)}`;
      if (seasonIds.has(seasonId)) throw new Error('Sezon finans özeti yineleniyor.');
      seasonIds.add(seasonId);
      for (const [category, amount] of Object.entries(item.totals)) {
        if (!categories.has(category as LedgerCategory) || !signedInteger(amount)) {
          throw new Error('Sezon finans toplamı geçersiz.');
        }
      }
    }
    if (finance.lastTick !== null && (!record(finance.lastTick)
      || !integer(finance.lastTick.season, 1) || !integer(finance.lastTick.week, 0, 46))) {
      throw new Error('Finans haftası geçersiz.');
    }
  }
  validateManagement(career.management, clubIds);
  validateContractOffers(career.contractOffers, clubIds, playerIds);
  if (career.managementCommandIds !== undefined && (!Array.isArray(career.managementCommandIds)
    || career.managementCommandIds.some((id) => typeof id !== 'string')
    || new Set(career.managementCommandIds).size !== career.managementCommandIds.length)) {
    throw new Error('Yönetim komut kimlikleri geçersiz.');
  }
}

function validateManagement(value: unknown, clubIds: Set<string>): void {
  if (value === undefined) return;
  const objective = record(value) ? value.objective : undefined;
  if (!record(value) || !['in-charge', 'dismissed', 'unemployed'].includes(String(value.status))
    || !integer(value.trust, 0, 100) || !integer(value.lowTrustWeeks, 0, 46)
    || !record(objective) || !integer(objective.season, 1)
    || !['title', 'top-half', 'mid-table', 'avoid-relegation'].includes(String(objective.league))
    || !['win', 'reach-final', 'reach-quarter-final'].includes(String(objective.cup))
    || !['profit', 'stable'].includes(String(objective.finance)) || !Array.isArray(value.jobOffers)
    || value.jobOffers.length > 3 || !Array.isArray(value.commandIds)
    || value.commandIds.some((id) => typeof id !== 'string')
    || new Set(value.commandIds).size !== value.commandIds.length) {
    throw new Error('Yönetim durumu geçersiz.');
  }
  for (const offer of value.jobOffers) {
    if (!record(offer) || typeof offer.id !== 'string' || !clubIds.has(String(offer.clubId))
      || !integer(offer.reputation, 0, 100) || !integer(offer.createdSeason, 1)) {
      throw new Error('İş teklifi geçersiz.');
    }
  }
}

function validateContractOffers(value: unknown, clubIds: Set<string>, playerIds: Set<string>): void {
  if (value === undefined) return;
  if (!Array.isArray(value)) throw new Error('Sözleşme teklifleri geçersiz.');
  const ids = new Set<string>();
  for (const offer of value) {
    if (!record(offer) || typeof offer.id !== 'string' || ids.has(offer.id)
      || !playerIds.has(String(offer.playerId)) || !clubIds.has(String(offer.clubId))
      || !integer(offer.wageWeekly) || !integer(offer.years, 1, 5) || !integer(offer.round, 0, 2)
      || !['pending', 'countered', 'accepted', 'rejected'].includes(String(offer.status))
      || !integer(offer.createdSeason, 1) || !integer(offer.createdWeek, 0, 46)) {
      throw new Error('Sözleşme teklifi geçersiz.');
    }
    ids.add(offer.id);
  }
}
