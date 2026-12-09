import type { PersistedWorld } from '../../store/persistence';
import { leagueTable } from '../../store/projections/match-day';
import { LEAGUE_WEEK_COUNT } from '../../store/commands/match-day';
import { playedLeagueWeeks } from '../../store/projections/match-day';

interface SavedResult { homeClubId: string; homeGoals: number; awayGoals: number }

export function standingsScreen(data: PersistedWorld, leagueId: string, storage: string): string {
  const { world } = data;
  const league = world.leagues.find((item) => item.id === leagueId);
  const rows = leagueTable(data, leagueId);
  const tabs = world.leagues.map((item) => {
    const active = item.id === leagueId ? 'aria-current="page"' : '';
    return `<button data-league="${item.id}" ${active}>${item.name}</button>`;
  }).join('');
  const body = rows.map((row, index) => {
    const club = world.clubs.find((item) => item.id === row.clubId);
    const form = recentForm(data, row.clubId);
    const highlighted = row.clubId === data.career?.userClubId ? ' class="user-club"' : '';
    return `<tr${highlighted}><td data-label="Sıra">${index + 1}</td>
      <td data-label="Kulüp"><button class="text-button" data-club="${row.clubId}">
      ${club?.name ?? row.clubId}</button></td>
      <td data-label="Oynanan">${row.played}</td><td data-label="Galibiyet">${row.wins}</td>
      <td data-label="Beraberlik">${row.draws}</td><td data-label="Mağlubiyet">${row.losses}</td>
      <td data-label="Attığı gol">${row.goalsFor}</td><td data-label="Yediği gol">${row.goalsAgainst}</td>
      <td data-label="Averaj">${row.goalDifference}</td><td data-label="Puan">${row.points}</td>
      <td data-label="Son 5 maç"><span class="form-badges">${form}</span></td></tr>`;
  }).join('');
  const nav = '<nav><button data-page="table">Lig tablosu</button><button data-page="clubs">Kulüpler</button>'
    + '<button data-page="fixtures">Fikstür</button><button data-page="squad">Kadro</button>'
    + '<button data-page="lineup">İlk 11</button><button data-page="tactics">Taktik</button>'
    + '<button data-page="match-day">Maç günü</button></nav>';
  return `<header><h1>Lig tablosu</h1>${nav}</header>
    <p>Sezon ${data.career?.season ?? 1} · Lig haftası ${playedLeagueWeeks(data, leagueId)}/${LEAGUE_WEEK_COUNT}</p>
    ${data.career?.seasonMessage ? `<p class="season-message">${data.career.seasonMessage}</p>` : ''}
    <div class="tabs">${tabs}</div><h2>${league?.name ?? 'Birlik Ligi'}</h2>
    <div class="table-wrap standings-wrap"><table class="standings-table"><thead><tr>
    <th>Sıra</th><th>Kulüp</th><th>O</th><th>G</th><th>B</th>
    <th>M</th><th>AG</th><th>YG</th><th>AV</th><th>P</th><th>Form</th></tr></thead>
    <tbody>${body}</tbody></table></div>${storage}`;
}

function recentForm(data: PersistedWorld, clubId: string): string {
  const results = Object.values(data.career?.results ?? {}).filter((item): item is SavedResult =>
    typeof item === 'object' && item !== null
      && ((item as SavedResult).homeClubId === clubId
        || (item as { awayClubId?: string }).awayClubId === clubId)).slice(-5);
  return results.map((result) => {
    const home = result.homeClubId === clubId;
    const scored = home ? result.homeGoals : result.awayGoals;
    const conceded = home ? result.awayGoals : result.homeGoals;
    const form = scored === conceded ? 'B' : scored > conceded ? 'G' : 'M';
    const label = form === 'G' ? 'Galibiyet' : form === 'B' ? 'Beraberlik' : 'Mağlubiyet';
    return `<span class="form-badge form-${form}" aria-label="${label}">${form}</span>`;
  }).join('');
}
