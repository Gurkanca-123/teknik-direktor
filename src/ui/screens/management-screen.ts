import type { PersistedWorld } from '../../store/persistence';
import { managementSnapshot, objectiveText } from './management-view';
import { CONTRACT_WARNING_WEEKS, contractWeeksLeft } from './contract-view';
import { DISMISSAL_WEEKS, LOW_TRUST_THRESHOLD } from '../../sim/world/economy';

const money = (amount: number): string => `${amount.toLocaleString('tr-TR')} kr`;

/** Yönetim ekranı: hedefler, güven ayrıntısı ve biten sözleşmeler (ana sayfadaki kısa kartın uzunu). */
export function managementScreen(data: PersistedWorld): string {
  const snapshot = managementSnapshot(data);
  const career = data.career;
  if (!snapshot || !career) {
    return '<section class="management-screen"><h1>Yönetim</h1>'
      + '<p>Yönetim değerlendirmesi hazırlanıyor.</p></section>';
  }
  const { management, trust, risk, club, rank, last } = snapshot;
  const week = career.calendarWeek ?? career.currentWeek;
  const expiring = data.players.filter((player) => player.clubId === club?.id)
    .map((player) => ({ player, left: contractWeeksLeft(player, career.season, week) }))
    .filter((item): item is { player: typeof item.player; left: number } => item.left !== null
      && item.left <= CONTRACT_WARNING_WEEKS)
    .sort((a, b) => a.left - b.left);
  return `<section class="management-screen"><header><p class="eyebrow">YÖNETİM KURULU</p><h1>Yönetim</h1>`
    + `</header><div class="home-grid">`
    + `<article class="card"><h2>Sezon hedefi</h2><p>${objectiveText(management.objective)}</p>`
    + `<p>Lig sırası: ${rank || '—'}${last ? ` · ${last}` : ''}</p></article>`
    + `<article class="card"><h2>Güven ${trust}/100</h2>`
    + `<p class="trust-risk" style="color:${risk.color}">Kovulma riski: ${risk.level}</p>`
    + `<p>${risk.weeks}.</p><p>Güven ${LOW_TRUST_THRESHOLD} altında ${DISMISSAL_WEEKS} hafta üst üste kalırsa `
    + 'görev sona erer. Galibiyet, hedefe yakın sıra ve artıdaki kasa güveni artırır.</p></article>'
    + `<article class="card"><h2>Biten sözleşmeler</h2><ul class="compact-list">${expiring.map(({ player, left }) =>
      `<li><button data-player="${player.id}">${player.givenName.charAt(0)}. ${player.familyName}</button>`
      + `<span>${left <= 0 ? 'Bitti' : `${left} hafta`} · ${money(player.contract?.wageWeekly ?? 0)}</span></li>`)
      .join('') || '<li>Son 23 haftada biten sözleşme yok.</li>'}</ul>`
    + '<button data-page="squad">Kadroya git</button></article>'
    + `<article class="card"><h2>Bütçe</h2><p>Kasa ${money(club?.balance ?? 0)}</p>`
    + `<p>Transfer bütçesi ${money(club?.transferBudget ?? 0)}</p>`
    + '<button data-page="finance">Finans</button></article></div></section>';
}
