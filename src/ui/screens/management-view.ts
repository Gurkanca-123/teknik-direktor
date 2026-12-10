import type { PersistedWorld } from '../../store/persistence';
import { leagueTable } from '../../store/projections/match-day';
import type { ClubObjective, ObjectiveKind } from '../../sim/world/management';
import { DISMISSAL_WEEKS, LOW_TRUST_THRESHOLD } from '../../sim/world/economy';

const objectiveNames: Record<ObjectiveKind, string> = {
  title: 'Ligde şampiyonluk', 'top-half': 'Ligde ilk yarı',
  'mid-table': 'Ligde orta sıra', 'avoid-relegation': 'Ligde kalmak',
};
const cupNames: Record<ClubObjective['cup'], string> = {
  win: 'kupayı kazanmak', 'reach-final': 'finale çıkmak', 'reach-quarter-final': 'çeyrek final',
};

export function objectiveText(objective: ClubObjective): string {
  return `${objectiveNames[objective.league]} · Kupa: ${cupNames[objective.cup]} · Finans: `
    + `${objective.finance === 'stable' ? 'kasayı eksiye düşürmemek' : 'kâr'}`;
}

export function trustRisk(trust: number, lowWeeks: number): { level: string; weeks: string; color: string } {
  const level = trust < LOW_TRUST_THRESHOLD || lowWeeks >= 2 ? 'Yüksek'
    : trust < LOW_TRUST_THRESHOLD + 20 ? 'Orta' : 'Düşük';
  const weeks = lowWeeks > 0
    ? `${lowWeeks}/${DISMISSAL_WEEKS} hafta güven eşiğinin altında`
    : `Güven ${LOW_TRUST_THRESHOLD} altında ${DISMISSAL_WEEKS} hafta kalırsa görev sona erer`;
  return { level, weeks, color: level === 'Yüksek' ? '#f87171' : level === 'Orta' ? '#fbbf24' : '#4ade80' };
}

function lastResultText(data: PersistedWorld, clubId: string | undefined): string {
  const results = Object.values(data.career?.results ?? {}) as Array<{ homeClubId: string;
    awayClubId: string; homeGoals: number; awayGoals: number }>;
  const last = [...results].reverse().find((item) => item.homeClubId === clubId || item.awayClubId === clubId);
  if (!last) return '';
  const own = last.homeClubId === clubId ? last.homeGoals : last.awayGoals;
  const other = last.homeClubId === clubId ? last.awayGoals : last.homeGoals;
  return `Son maç ${own}–${other} ${own > other ? 'G' : own < other ? 'M' : 'B'}`;
}

/** Kısa hedef: "Şampiyonluk · Kupa: çeyrek final". */
export function shortObjective(objective: ClubObjective): string {
  return `${objectiveNames[objective.league].replace('Ligde ', '').replace(/^./, (c) => c.toUpperCase())}`
    + ` · Kupa: ${cupNames[objective.cup]}`;
}

export function managementSnapshot(data: PersistedWorld) {
  const career = data.career;
  const management = career?.management;
  if (!management) return undefined;
  const trust = Math.max(0, Math.min(100, Math.round(management.trust)));
  const risk = trustRisk(trust, management.lowTrustWeeks);
  const club = data.world.clubs.find((item) => item.id === career?.userClubId);
  const rank = club ? leagueTable(data, club.leagueId).findIndex((row) => row.clubId === club.id) + 1 : 0;
  return { management, trust, risk, club, rank, last: lastResultText(data, club?.id) };
}

function trustMeter(trust: number, color: string, title: string): string {
  return `<div class="trust-track" role="meter" aria-label="Yönetim güveni" aria-valuemin="0" `
    + `aria-valuemax="100" aria-valuenow="${trust}" title="${title}"><i style="width:${trust}%;background:${color}">`
    + '</i></div>';
}

export function managementPanel(data: PersistedWorld): string {
  const snapshot = managementSnapshot(data);
  if (!snapshot) {
    return '<article class="card management-card"><h2>Yönetim</h2>'
      + '<p>Yönetim değerlendirmesi hazırlanıyor.</p></article>';
  }
  const { management, trust, risk, club, rank, last } = snapshot;
  const facts = [rank ? `${rank}. sıra` : '', last,
    management.lowTrustWeeks > 0 ? risk.weeks : '',
    club && club.balance < 0 ? 'Kasa eksi' : ''].filter(Boolean).join(' · ');
  return `<article class="card management-card" data-management-panel><h2>Yönetim beklentisi</h2>`
    + `<p class="objective-short">Hedef: ${shortObjective(management.objective)}</p>`
    + `<div class="trust-heading"><strong>Güven</strong><b style="color:${risk.color}">${trust}/100</b></div>`
    + trustMeter(trust, risk.color, risk.weeks)
    + `<p class="trust-risk" style="color:${risk.color}">Kovulma riski: ${risk.level}</p>`
    + (facts ? `<small>${facts}</small>` : '')
    + '<button data-page="management">Yönetim</button></article>';
}
