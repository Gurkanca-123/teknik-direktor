import type { PersistedWorld } from '../../store/persistence';
import { leagueTable } from '../../store/projections/match-day';
import { generateCalendar } from '../../sim/world/calendar';
import { incomingTransferOffers } from '../../store/projections/transfer-market';
import { transferWindowText } from './transfer-market';

const days = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

export function homeScreen(data: PersistedWorld): string {
  const clubId = data.career?.userClubId ?? '';
  const club = data.world.clubs.find((item) => item.id === clubId);
  const calendarWeek = data.career?.calendarWeek ?? 0;
  const upcoming = generateCalendar().find((event) => event.week > calendarWeek && event.type === 'league');
  const nextRound = upcoming ? Number(upcoming.label.replace('Lig haftası ', '')) : Number.MAX_SAFE_INTEGER;
  const fixture = Object.values(data.fixtures).flatMap((rounds) => rounds as Array<
    Array<{ id: string; round: number; homeClubId: string; awayClubId: string }>>)
    .flat().find((item) => item.round === nextRound
      && (item.homeClubId === clubId || item.awayClubId === clubId));
  const rival = fixture && data.world.clubs.find((item) =>
    item.id === (fixture.homeClubId === clubId ? fixture.awayClubId : fixture.homeClubId));
  const leagueId = club?.leagueId ?? data.world.leagues[0]?.id ?? '';
  const table = leagueTable(data, leagueId);
  const own = table.findIndex((row) => row.clubId === clubId);
  const neighbors = table.slice(Math.max(0, own - 1), own + 2);
  const recent = data.career?.archive.slice(-1)[0] as { fixtureId?: string; summary?: { homeGoals?: number;
    awayGoals?: number; homeClubId?: string; awayClubId?: string } } | undefined;
  const userRow = table.find((row) => row.clubId === clubId);
  const roster = data.players.filter((player) => player.clubId === clubId);
  const lineup = data.squadSelections?.[clubId];
  const ready = lineup ? Object.keys(lineup.lineup).length === 11 : false;
  const unavailable = roster.filter((player) => player.injuryStatus !== 'none'
    || (player.suspendedMatches ?? 0) > 0).length;
  const averageCondition = roster.length
    ? Math.round(roster.reduce((sum, player) => sum + player.condition, 0) / roster.length) : 0;
  const day = data.career?.dayOfWeek ?? 0;
  const newsItems = (data.career?.archive ?? []).slice(-5).reverse().map((item) => {
    const entry = item as { summary?: { homeGoals?: number; awayGoals?: number } };
    return entry.summary ? `<p>Maç tamamlandı: ${entry.summary.homeGoals}–${entry.summary.awayGoals}</p>` : '';
  }).filter(Boolean);
  if (data.career?.seasonMessage) newsItems.unshift(`<p>${data.career.seasonMessage}</p>`);
  const news = newsItems.length ? newsItems.join('') : '<p>Henüz haber yok.</p>';
  const incomingCount = incomingTransferOffers(data).length;
  return `<section class="home-screen"><header><div><p class="eyebrow">KULÜP MERKEZİ</p>`
    + `<h1>${club?.name ?? 'Ana sayfa'}</h1><p>Sezon ${data.career?.season ?? 1} · `
    + `Hafta ${Math.max(1, calendarWeek)} · ${days[day]}</p></div></header><div class="home-grid">`
    + (data.career?.liveMatch ? '<article class="card"><h2>Canlı maç</h2>'
      + '<p>Maçın kaldığı yerden devam ediyor.</p><button data-page="live-match">Canlı maça dön</button></article>' : '')
    + `<article class="card"><h2>Sonraki maç</h2><p>${rival?.name ?? 'Fikstür bekleniyor'}</p>`
    + `<p>${fixture?.homeClubId === clubId ? 'Ev sahibi' : 'Deplasman'} · Hafta ${upcoming?.week ?? '—'}</p>`
    + '<button data-page="match-day">Maç gününe git</button></article>'
    + `<article class="card"><h2>Son sonuç</h2><p>${recent?.summary
      ? `${recent.summary.homeGoals}–${recent.summary.awayGoals}` : 'Henüz maç oynanmadı'}</p>`
    + `<a data-page="match-day" href="#">Neden?</a></article>`
    + `<article class="card"><h2>Lig sırası</h2>${neighbors.map((row, index) =>
      `<p>${Math.max(1, own) + index}. ${data.world.clubs.find((item) => item.id === row.clubId)?.name}`
      + ` · ${row.points} puan · ${row.goalDifference > 0 ? '+' : ''}${row.goalDifference} AV</p>`).join('')}`
    + `<p>Sıra ${own + 1} · ${userRow?.points ?? 0} puan</p></article>`
    + `<article class="card"><h2>Haber ve olay</h2>${news}</article>`
    + `<article class="card"><h2>Kadro durumu</h2><p>İlk 11 ${ready ? 'hazır' : 'tamamlanmalı'} · `
    + `${unavailable} eksik · Ort. kondisyon ${averageCondition}%</p>`
    + '<button data-page="lineup">İlk 11</button></article>'
    + '<article class="card"><h2>Taktik özeti</h2><p>Takım planını gözden geçir.</p>'
    + '<button data-page="tactics">Taktiğe git</button></article>'
    + `<article class="card"><h2>Transfer</h2><p>${incomingCount} bekleyen teklif</p>`
    + `<p>${transferWindowText(calendarWeek)}</p><button data-page="transfer">Transfer pazarına git</button>`
    + '</article></div></section>';
}
