import type { PersistedWorld } from '../../store/persistence';
import type { Club } from '../../data/generators/club';
import type { Player } from '../../data/generators/player';
import { leagueTable } from '../../store/projections/match-day';
import { visibleOverall } from '../../sim/world/squad/visibleRating';
import { clubCrest } from './crest';
import { formTrend, positionShort } from './tactics-board';
import { matchNotes } from './contract-view';

type Fixture = { id: string; round: number; homeClubId: string; awayClubId: string };
const money = (amount: number): string => `${amount.toLocaleString('tr-TR')} kr`;
const kickoffs = ['14:00', '16:30', '19:00', '20:45'];

function hash(text: string): number {
  let value = 0;
  for (const char of text) value = (value * 31 + char.charCodeAt(0)) >>> 0;
  return value;
}

export function nextMatchCard(data: PersistedWorld, club: Club, fixture: Fixture | undefined,
  calendarWeek: number | undefined): string {
  if (!fixture) {
    return `<article class="card home-hero"><h2>Sıradaki maç</h2><p>Fikstür bekleniyor.</p>`
      + '<div class="hero-actions"><button data-page="fixtures">Fikstür</button></div></article>';
  }
  const home = data.world.clubs.find((item) => item.id === fixture.homeClubId) ?? club;
  const away = data.world.clubs.find((item) => item.id === fixture.awayClubId) ?? club;
  const league = data.world.leagues.find((item) => item.id === club.leagueId);
  const side = (team: Club) => `<div class="hero-team${team.id === club.id ? ' own' : ''}">${clubCrest(team, 72)}`
    + `<strong>${team.name}</strong><small>Güç ${team.reputation}</small></div>`;
  return `<article class="card home-hero" data-next-match><p class="eyebrow">SIRADAKİ MAÇ</p>`
    + `<div class="hero-teams">${side(home)}<span class="hero-vs">–</span>${side(away)}</div>`
    + `<ul class="hero-meta"><li>${league?.name ?? 'Lig'} · ${fixture.round}. hafta</li>`
    + `<li>Sezon ${data.career?.season ?? 1} · Takvim haftası ${calendarWeek ?? '—'} · Cumartesi</li>`
    + `<li>Başlama ${kickoffs[hash(fixture.id) % kickoffs.length]}</li><li>${home.city} Stadyumu · `
    + `${home.stadiumCapacity.toLocaleString('tr-TR')} kişilik</li></ul>`
    + '<div class="hero-actions"><button data-page="lineup">Takım</button>'
    + '<button data-page="tactics">Taktikler</button>'
    + '<button class="primary" data-page="match-day">Maç günü</button></div></article>';
}

export function inboxCard(newsMarkup: string, unread: number): string {
  return `<article class="card home-inbox"><h2>Gelen kutusu${unread
    ? ` <span class="count-badge" aria-label="${unread} okunmamış">${unread}</span>` : ''}</h2>`
    + `<div class="inbox-list">${newsMarkup || '<p>Yeni ileti yok.</p>'}</div></article>`;
}

export function leagueSummaryCard(data: PersistedWorld, club: Club): string {
  const table = leagueTable(data, club.leagueId);
  const own = Math.max(0, table.findIndex((row) => row.clubId === club.id));
  const start = Math.max(0, Math.min(own - 2, table.length - 5));
  const rows = table.slice(start, start + 5).map((row, index) => {
    const team = data.world.clubs.find((item) => item.id === row.clubId);
    return `<tr class="${row.clubId === club.id ? 'user-club' : ''}"><td>${start + index + 1}</td>`
      + `<td>${team?.shortName ?? team?.name ?? ''}</td><td>${row.played}</td><td>${row.points}</td></tr>`;
  }).join('');
  return `<article class="card home-league"><h2>Lig özeti</h2><table class="mini-table"><thead><tr>`
    + `<th>#</th><th>Takım</th><th>O</th><th>P</th></tr></thead><tbody>${rows}</tbody></table>`
    + '<button data-page="table">Lig tablosu</button></article>';
}

export function transfersCard(data: PersistedWorld, incoming: number, windowText: string): string {
  const history = [...(data.career?.transferHistory ?? [])].slice(-3).reverse();
  const rows = history.map((entry) => {
    const player = data.players.find((item) => item.id === entry.playerId);
    const to = data.world.clubs.find((item) => item.id === entry.toClubId);
    return `<li><span>${player ? `${player.givenName.charAt(0)}. ${player.familyName}` : 'Oyuncu'}</span>`
      + `<span>→ ${to?.shortName ?? to?.name ?? 'Serbest'}</span><b>${entry.kind === 'loan' ? 'Kiralık'
        : money(entry.fee)}</b></li>`;
  }).join('');
  return `<article class="card home-transfers"><h2>Son transferler</h2>`
    + `<ul class="compact-list">${rows || '<li>Henüz transfer yok.</li>'}</ul>`
    + `<p>${incoming} bekleyen teklif · ${windowText}</p><button data-page="transfer">Transfer</button></article>`;
}

export function facilitiesCard(data: PersistedWorld, club: Club, roster: readonly Player[]): string {
  const league = data.world.leagues.find((item) => item.id === club.leagueId);
  return `<article class="card home-facilities"><h2>Tesisler ve kulüp</h2><dl class="facts">`
    + `<div><dt>Stadyum</dt><dd>${club.city} Stadyumu · ${club.stadiumCapacity.toLocaleString('tr-TR')}</dd></div>`
    + `<div><dt>İtibar</dt><dd>${club.reputation}/100</dd></div>`
    + `<div><dt>Taraftar</dt><dd>${club.fanBase.toLocaleString('tr-TR')} · sadakat ${club.fanLoyalty}</dd></div>`
    + `<div><dt>Lig</dt><dd>${league?.name ?? '—'}</dd></div>`
    + `<div><dt>Kadro</dt><dd>${roster.length} oyuncu</dd></div>`
    + '</dl><button data-page="clubs">Kulüpler</button></article>';
}

export function spotlightCard(roster: readonly Player[]): string {
  const ranked = [...roster].sort((a, b) => {
    const score = (player: Player) => visibleOverall(player) * 3
      + Array.from(player.formHistory).slice(-5).reduce((sum, value) => sum + value, 0) / 20;
    return score(b) - score(a) || a.id.localeCompare(b.id);
  });
  const star = ranked[0];
  if (!star) return '';
  const position = (Object.entries(star.positions) as [keyof typeof positionShort, number][])
    .sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'MC';
  const form = formTrend(star);
  return `<article class="card home-spotlight"><h2>Öne çıkan oyuncu</h2><button class="spotlight-body" `
    + `data-player="${star.id}"><strong>${star.givenName} ${star.familyName}</strong>`
    + `<span>${positionShort[position]} · Güç ${visibleOverall(star)} · `
    + `<i class="form-${form.tone}">${form.icon}</i> ${form.label}</span>`
    + `<small>Son notlar: ${matchNotes(star, 3).join(' · ') || 'henüz yok'}</small></button></article>`;
}

export function availabilityCard(roster: readonly Player[]): string {
  const out = roster.filter((player) => player.injuryStatus !== 'none' || (player.suspendedMatches ?? 0) > 0);
  const rows = out.map((player) => `<li><button data-player="${player.id}">${player.givenName.charAt(0)}. `
    + `${player.familyName}</button><span>${player.injuryStatus !== 'none'
      ? `Sakat · ${player.injuryDaysRemaining} gün`
      : `Cezalı · ${player.suspendedMatches} maç`}</span></li>`).join('');
  const condition = roster.length
    ? Math.round(roster.reduce((sum, player) => sum + player.condition, 0) / roster.length) : 0;
  return `<article class="card home-availability"><h2>Sakat ve cezalı</h2>`
    + `<ul class="compact-list">${rows || '<li>Herkes oynayabilir.</li>'}</ul>`
    + `<p>Ortalama kondisyon ${condition}%</p></article>`;
}

export function financeSummaryCard(data: PersistedWorld, club: Club): string {
  const ledger = (data.career?.finances?.ledger ?? []).filter((entry) => entry.clubId === club.id
    && entry.season === (data.career?.season ?? 1));
  const lastWeek = ledger.reduce((max, entry) => Math.max(max, entry.week), 0);
  const net = ledger.filter((entry) => entry.week === lastWeek).reduce((sum, entry) => sum + entry.amount, 0);
  return `<article class="card home-finance"><h2>Finans özeti</h2><dl class="facts">`
    + `<div><dt>Kasa</dt><dd>${money(club.balance)}</dd></div>`
    + `<div><dt>Son hafta net</dt><dd class="${net < 0 ? 'negative' : 'positive'}">${net < 0 ? '−' : '+'}`
    + `${money(Math.abs(net))}</dd></div><div><dt>Transfer bütçesi</dt><dd>${money(club.transferBudget)}</dd></div>`
    + '</dl><button data-page="finance">Finans</button></article>';
}

export function newsTicker(data: PersistedWorld): string {
  const items = (data.career?.news ?? []).filter((item) => !item.dismissed).slice(-6).reverse();
  if (!items.length) return '';
  return `<div class="news-ticker" role="marquee" aria-label="Haber şeridi">${items.map((item) =>
    `<span>${item.text}</span>`).join('')}</div>`;
}
