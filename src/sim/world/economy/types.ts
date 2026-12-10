export type LedgerCategory = 'ticket' | 'broadcast' | 'sponsor' | 'league-prize'
  | 'cup-prize' | 'wages' | 'transfer' | 'loan';

export interface LedgerEntry {
  id: string;
  clubId: string;
  season: number;
  week: number;
  category: LedgerCategory;
  amount: number;
  description: string;
}

export interface ClubSeasonFinance {
  clubId: string;
  season: number;
  openingBalance: number;
  income: number;
  expenses: number;
  totals: Partial<Record<LedgerCategory, number>>;
}

export interface CareerFinances {
  lastTick: { season: number; week: number } | null;
  ledger: LedgerEntry[];
  seasons: ClubSeasonFinance[];
}
