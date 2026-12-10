import type { PersistedWorld } from '../../store/persistence';
import { matchDayStatus } from '../../sim/world/match-day/schedule';
import { incomingTransferOffers } from '../../store/projections/transfer-market';
import { transferWindowText } from './transfer-market';
import { careerNewsMarkup } from './news-view';
import { managementPanel } from './management-view';
import { homeKpis, quickActions } from './home-kpis';
import { formStrip } from './home-form';
import { availabilityCard, facilitiesCard, financeSummaryCard, inboxCard, leagueSummaryCard, newsTicker,
  matchDayBanner, nextMatchCard, spotlightCard, transfersCard, type NextMatchInfo } from './home-cards';

const days = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

export function homeScreen(data: PersistedWorld): string {
  const clubId = data.career?.userClubId ?? '';
  const club = data.world.clubs.find((item) => item.id === clubId);
  const calendarWeek = data.career?.calendarWeek ?? 0;
  if (!club) return '<section class="home-screen"><h1>Ana sayfa</h1><p>Kulüp seçilmedi.</p></section>';
  const info = nextMatchInfo(data, club);
  const roster = data.players.filter((player) => player.clubId === clubId);
  const unread = (data.career?.news ?? []).filter((item) => !item.dismissed && !item.read).length;
  const live = data.career?.liveMatch ? '<article class="card home-live"><h2>Canlı maç</h2>'
    + '<p>Maç kaldığı yerden devam ediyor.</p>'
    + '<button data-page="live-match">Canlı maça dön</button></article>' : '';
  return `<section class="home-screen"><header class="home-head"><h1>${club.name}</h1>`
    + `<p>Sezon ${data.career?.season ?? 1} · Hafta ${Math.max(1, calendarWeek)} · `
    + `${days[data.career?.dayOfWeek ?? 0]}</p></header>`
    + matchDayBanner(data, club, info)
    + `<div class="home-grid home-cards home-hero-row">${live}${nextMatchCard(data, club, info)}</div>`
    + quickActions(data, roster)
    + homeKpis(data, club, info, roster)
    + formStrip(data, clubId, roster)
    + newsTicker(data)
    + `<div class="home-grid home-cards home-primary">${managementPanel(data)}`
    + '</div><div class="home-grid home-cards home-secondary">'
    + inboxCard(careerNewsMarkup(data), unread)
    + leagueSummaryCard(data, club)
    + availabilityCard(roster)
    + spotlightCard(roster)
    + transfersCard(data, incomingTransferOffers(data).length, transferWindowText(calendarWeek))
    + financeSummaryCard(data, club)
    + facilitiesCard(data, club, roster)
    + '</div></section>';
}

/** Sıradaki oynanmamış maçı takvimden değil, oynanan haftadan (currentWeek) türetir. */
export function nextMatchInfo(data: PersistedWorld, club: { id: string; leagueId: string }): NextMatchInfo {
  const status = matchDayStatus(data);
  const league = data.world.leagues.find((item) => item.id === club.leagueId);
  if (!status) {
    return { fixture: undefined, week: undefined, daysUntil: 0, matchDay: false, competition: '', canWatch: false };
  }
  const cup = status.cupFixtureId
    ? data.career?.cupFixtures?.find((item) => item.id === status.cupFixtureId) : undefined;
  const fixture = status.leagueFixture ?? (cup ? { ...cup, round: cup.round } : undefined);
  const competition = status.leagueFixture
    ? `${league?.name ?? 'Lig'} · ${status.leagueRound}. hafta`
    : cup ? `Kupa · ${cup.round}. tur` : '';
  return { fixture, week: status.week, daysUntil: status.daysUntil,
    matchDay: status.due && status.userPlays, competition,
    canWatch: Boolean(status.leagueFixture) && !data.career?.liveMatch };
}
