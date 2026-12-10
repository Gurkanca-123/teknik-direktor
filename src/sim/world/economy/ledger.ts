import type { MatchDayWorld } from '../match-day/types';
import type { CareerFinances, LedgerCategory, LedgerEntry } from './types';

export const LEDGER_RETENTION_LIMIT = 8_000;

export function emptyFinances(): CareerFinances {
  return { lastTick: null, ledger: [], seasons: [] };
}

export function postLedger(data: MatchDayWorld, entry: LedgerEntry): MatchDayWorld {
  const career = data.career!;
  const finance = career.finances ?? emptyFinances();
  if (finance.ledger.some((item) => item.id === entry.id)) return data;
  const clubs = data.world.clubs.map((club) => club.id === entry.clubId
    ? { ...club, balance: club.balance + entry.amount,
      transferBudget: Math.min(club.transferBudget, Math.max(0, club.balance + entry.amount)) }
    : club);
  const seasonIndex = finance.seasons.findIndex((item) => item.clubId === entry.clubId
    && item.season === entry.season);
  const previous = seasonIndex < 0 ? {
    clubId: entry.clubId, season: entry.season,
    openingBalance: (data.world.clubs.find((club) => club.id === entry.clubId)?.balance ?? 0)
      - entry.amount,
    income: 0, expenses: 0, totals: {},
  } : finance.seasons[seasonIndex]!;
  const total = (previous.totals[entry.category] ?? 0) + entry.amount;
  const season = { ...previous, income: previous.income + Math.max(0, entry.amount),
    expenses: previous.expenses + Math.max(0, -entry.amount),
    totals: { ...previous.totals, [entry.category]: total } };
  const seasons = seasonIndex < 0 ? [...finance.seasons, season]
    : finance.seasons.map((item, index) => index === seasonIndex ? season : item);
  const ledger = [...finance.ledger, entry].slice(-LEDGER_RETENTION_LIMIT);
  return { ...data, world: { ...data.world, clubs }, career: { ...career,
    finances: { ...finance, ledger, seasons } } };
}

/** Koltuk başı bilet geliri; maaş/yayın ölçeğiyle dengeli (M4 sezon testi). */
export const TICKET_PRICE_BASE = 1.2;
export const TICKET_PRICE_PER_REPUTATION = 0.016;

export function postMatchTicket(data: MatchDayWorld, fixtureId: string, clubId: string,
  season: number, week: number, opponentReputation: number): MatchDayWorld {
  const club = data.world.clubs.find((item) => item.id === clubId);
  if (!club) return data;
  const attendanceRate = Math.max(0.12, Math.min(0.82,
    0.12 + club.reputation / 180 + club.fanLoyalty / 400
      + opponentReputation / 1_200));
  const attendance = Math.min(club.stadiumCapacity, Math.round(club.stadiumCapacity * attendanceRate));
  const gate = Math.round(attendance * (TICKET_PRICE_BASE + club.reputation * TICKET_PRICE_PER_REPUTATION));
  return postLedger(data, { id: `ticket:${fixtureId}:${clubId}`, clubId, season, week,
    category: 'ticket', amount: gate, description: 'İç saha maç bileti' });
}

export function postOneOff(data: MatchDayWorld, id: string, clubId: string, season: number,
  week: number, category: LedgerCategory, amount: number, description: string): MatchDayWorld {
  return postLedger(data, { id, clubId, season, week, category, amount, description });
}
