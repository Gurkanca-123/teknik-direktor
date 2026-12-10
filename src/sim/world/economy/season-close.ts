import type { MatchDayWorld, StoredResult } from '../match-day/types';
import { calculateStandings } from '../season/standings';
import { postOneOff } from './ledger';

export function closeSeasonAccounts(data: MatchDayWorld): MatchDayWorld {
  const career = data.career!;
  const season = career.season;
  let next = data;
  for (const league of data.world.leagues) {
    const results = Object.entries(career.results).filter(([id, value]) => id.includes(`:${season}:`)
      && league.clubIds.includes((value as StoredResult).homeClubId))
      .map(([, item]) => item as StoredResult);
    const table = calculateStandings(league.clubIds, results);
    table.forEach((row, index) => {
      const award = Math.max(150_000, (league.tier === 1 ? 1_400_000 : 800_000)
        - index * (league.tier === 1 ? 90_000 : 55_000));
      next = postOneOff(next, `league-prize:${season}:${league.id}:${row.clubId}`,
        row.clubId, season, 46, 'league-prize', award, `Lig ödülü · ${index + 1}. sıra`);
    });
  }
  const cupChampion = career.cupChampion?.season === season ? career.cupChampion.clubId
    : career.cupResults?.find((result) => result.round === 5)?.winnerClubId;
  if (cupChampion) {
    next = postOneOff(next, `cup-prize:${season}:winner:${cupChampion}`, cupChampion,
      season, 46, 'cup-prize', 2_000_000, 'Kupa şampiyonluğu ödülü');
    const final = career.cupResults?.find((item) => item.round === 5);
    const runnerUp = final && (final.homeClubId === cupChampion ? final.awayClubId : final.homeClubId);
    if (runnerUp) next = postOneOff(next, `cup-prize:${season}:runner:${runnerUp}`, runnerUp,
      season, 46, 'cup-prize', 750_000, 'Kupa finali ödülü');
  }
  return next;
}
