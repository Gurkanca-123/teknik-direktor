import type { PersistedWorld } from '../../store/persistence';
import { generateCalendar } from '../../sim/world/calendar';
import { incomingTransferOffers } from '../../store/projections/transfer-market';
import { transferWindowText } from './transfer-market';
import { careerNewsMarkup } from './news-view';
import { managementPanel } from './management-view';
import { availabilityCard, facilitiesCard, financeSummaryCard, inboxCard, leagueSummaryCard, newsTicker,
  nextMatchCard, spotlightCard, transfersCard } from './home-cards';

const days = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
type Fixture = { id: string; round: number; homeClubId: string; awayClubId: string };

export function homeScreen(data: PersistedWorld): string {
  const clubId = data.career?.userClubId ?? '';
  const club = data.world.clubs.find((item) => item.id === clubId);
  const calendarWeek = data.career?.calendarWeek ?? 0;
  if (!club) return '<section class="home-screen"><h1>Ana sayfa</h1><p>Kulüp seçilmedi.</p></section>';
  const upcoming = generateCalendar().find((event) => event.week > calendarWeek && event.type === 'league');
  const nextRound = upcoming ? Number(upcoming.label.replace('Lig haftası ', '')) : Number.MAX_SAFE_INTEGER;
  const fixture = Object.values(data.fixtures).flatMap((rounds) => rounds as Fixture[][]).flat()
    .find((item) => item.round === nextRound && (item.homeClubId === clubId || item.awayClubId === clubId));
  const roster = data.players.filter((player) => player.clubId === clubId);
  const unread = (data.career?.news ?? []).filter((item) => !item.dismissed && !item.read).length;
  const live = data.career?.liveMatch ? '<article class="card home-live"><h2>Canlı maç</h2>'
    + '<p>Maç kaldığı yerden devam ediyor.</p>'
    + '<button data-page="live-match">Canlı maça dön</button></article>' : '';
  return `<section class="home-screen"><header><div><p class="eyebrow">KULÜP MERKEZİ</p>`
    + `<h1>${club.name}</h1><p>Sezon ${data.career?.season ?? 1} · `
    + `Hafta ${Math.max(1, calendarWeek)} · ${days[data.career?.dayOfWeek ?? 0]}</p></div></header>`
    + newsTicker(data)
    + `<div class="home-grid home-cards">${live}`
    + nextMatchCard(data, club, fixture, upcoming?.week)
    + spotlightCard(roster)
    + inboxCard(careerNewsMarkup(data), unread)
    + managementPanel(data)
    + leagueSummaryCard(data, club)
    + transfersCard(data, incomingTransferOffers(data).length, transferWindowText(calendarWeek))
    + availabilityCard(roster)
    + financeSummaryCard(data, club)
    + facilitiesCard(data, club, roster)
    + '</div></section>';
}
