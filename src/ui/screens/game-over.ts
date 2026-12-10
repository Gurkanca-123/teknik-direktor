import type { PersistedWorld } from '../../store/persistence';
import { DISMISSAL_WEEKS, LOW_TRUST_THRESHOLD } from '../../sim/world/economy';
import { objectiveForClub } from '../../sim/world/management/objectives';
import { objectiveText } from './management-view';

const money = (amount: number): string => `${amount.toLocaleString('tr-TR')} kr`;

function offerCards(data: PersistedWorld): string {
  const offers = data.career?.management?.jobOffers ?? [];
  return offers.map((offer) => {
    const target = data.world.clubs.find((item) => item.id === offer.clubId);
    const league = target && data.world.leagues.find((item) => item.id === target.leagueId);
    if (!target || !league) return '';
    const objective = objectiveForClub(target, league, data.career?.season ?? 1, data.world.clubs, data.players);
    return `<article class="card job-offer"><h2>${target.name}</h2>`
      + `<p>${league.name} · İtibar ${target.reputation}</p><p>Hedef: ${objectiveText(objective)}</p>`
      + `<button class="primary" data-accept-job="${offer.id}">Yeni işi kabul et</button></article>`;
  }).join('');
}

export function gameOverScreen(data: PersistedWorld): string {
  const management = data.career?.management;
  const club = data.world.clubs.find((item) => item.id === data.career?.userClubId);
  const league = club ? data.world.leagues.find((item) => item.id === club.leagueId) : undefined;
  const midSeason = (management?.lowTrustWeeks ?? 0) >= DISMISSAL_WEEKS && (data.career?.currentWeek ?? 0) > 0;
  const season = (data.career?.season ?? 1) - (midSeason ? 0 : 1);
  const reason = midSeason
    ? `Yönetim güveni ${management?.lowTrustWeeks} hafta boyunca ${LOW_TRUST_THRESHOLD} eşiğinin altında kaldı.`
    : 'Sezon hedefi karşılanmadığı ve güven düştüğü için yönetim görevine son verdi.';
  return `<section class="game-over-screen" data-game-over><p class="eyebrow">KARİYER ÖZETİ</p>`
    + `<h1>Görev sona erdi</h1><article class="card"><h2>Sezon ${Math.max(1, season)} özeti</h2>`
    + `<p>${club?.name ?? 'Kulüp'} · ${league?.name ?? 'Lig'} · Güven ${Math.round(management?.trust ?? 0)}/100</p>`
    + `<p>${reason}</p><p>Oynanan lig haftası: ${data.career?.currentWeek ?? 0} · Kasa: `
    + `${money(club?.balance ?? 0)}</p></article><h2>Yeni iş teklifleri</h2><div class="job-grid">`
    + `${offerCards(data) || '<p>Şu anda yeni iş teklifi yok.</p>'}</div>`
    + '<button data-new-career class="secondary">Yeni kariyer başlat</button></section>';
}
