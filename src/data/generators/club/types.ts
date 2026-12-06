export interface Club {
  id: string;
  countryId: string;
  leagueId: string;
  name: string;
  shortName: string;
  city: string;
  reputation: number;
  balance: number;
  transferBudget: number;
  wageBudgetWeekly: number;
  fanBase: number;
  fanLoyalty: number;
  stadiumCapacity: number;
  crestSeed: number;
}

export interface League {
  id: string;
  countryId: string;
  name: string;
  tier: number;
  teamCount: number;
  pointsWin: 3;
  rounds: 2;
  clubIds: string[];
  reputation: number;
}

export interface Country {
  id: string;
  name: 'Veyruna';
  cultureId: string;
  footballCultureId: string;
  population: number;
  wealthIndex: number;
  currencyId: string;
}

export interface World {
  seed: string | number;
  country: Country;
  leagues: [League, League, ...League[]];
  clubs: Club[];
}
