import type { PersistedWorld } from '../../store/persistence';
import type { Club } from '../../data/generators/club';
import type { Player } from '../../data/generators/player';
import type { NextMatchInfo } from './home-cards';
import { managementSnapshot } from './management-view';

const compactMoney = (amount: number): string => {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '−' : '';
  if (abs >= 1_000_000) {
    return `${sign}${(abs / 1_000_000).toLocaleString('tr-TR', { maximumFractionDigits: 1 })} mn kr`;
  }
  if (abs >= 1_000) return `${sign}${Math.round(abs / 1_000).toLocaleString('tr-TR')} bin kr`;
  return `${sign}${abs.toLocaleString('tr-TR')} kr`;
};

function lastWeekNet(data: PersistedWorld, clubId: string): number {
  const ledger = (data.career?.finances?.ledger ?? []).filter((entry) => entry.clubId === clubId
    && entry.season === (data.career?.season ?? 1));
  const lastWeek = ledger.reduce((max, entry) => Math.max(max, entry.week), 0);
  return ledger.filter((entry) => entry.week === lastWeek).reduce((sum, entry) => sum + entry.amount, 0);
}

function tile(page: string, label: string, value: string, detail: string, tone = ''): string {
  return `<button class="kpi-tile${tone ? ` tone-${tone}` : ''}" data-page="${page}">`
    + `<small>${label}</small><strong>${value}</strong><span>${detail}</span></button>`;
}

/** Ana sayfanın en önemli dört bilgisi: sıradaki maç, yönetim güveni, kasa, sakat/cezalı. */
export function homeKpis(data: PersistedWorld, club: Club, info: NextMatchInfo, roster: readonly Player[]): string {
  const opponentId = info.fixture
    ? (info.fixture.homeClubId === club.id ? info.fixture.awayClubId : info.fixture.homeClubId) : '';
  const opponent = data.world.clubs.find((item) => item.id === opponentId);
  const venue = info.fixture?.homeClubId === club.id ? 'İç saha' : 'Deplasman';
  const when = info.matchDay ? 'Bugün' : info.daysUntil === 1 ? 'Yarın' : `${info.daysUntil} gün`;
  const snapshot = managementSnapshot(data);
  const net = lastWeekNet(data, club.id);
  const out = roster.filter((player) => player.injuryStatus !== 'none' || (player.suspendedMatches ?? 0) > 0);
  const first = out[0];
  return '<section class="home-kpis" aria-label="Önemli bilgiler">'
    + tile('match-day', 'Sıradaki maç', info.fixture ? when : '—',
      opponent ? `${opponent.shortName ?? opponent.name} · ${venue}` : 'Fikstür bekleniyor',
      info.matchDay ? 'alert' : '')
    + tile('management', 'Yönetim güveni', snapshot ? `${snapshot.trust}` : '—',
      snapshot ? `Risk ${snapshot.risk.level.toLocaleLowerCase('tr-TR')}` : 'Hazırlanıyor',
      snapshot ? (snapshot.risk.level === 'Yüksek' ? 'bad' : snapshot.risk.level === 'Orta' ? 'warn' : 'good') : '')
    + tile('finance', 'Kasa', compactMoney(club.balance),
      `Son hafta ${net < 0 ? '' : '+'}${compactMoney(net)}`, club.balance < 0 ? 'bad' : '')
    + tile('squad', 'Sakat / cezalı', `${out.length}`,
      first ? `${first.givenName.charAt(0)}. ${first.familyName}${out.length > 1 ? ` +${out.length - 1}` : ''}`
        : 'Herkes hazır', out.length >= 3 ? 'warn' : out.length ? '' : 'good')
    + '</section>';
}
