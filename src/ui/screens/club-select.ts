import './club-select.css';
import type { PersistedWorld } from '../../store/persistence';
import type { Club } from '../../data/generators/club';
import { clubCrest } from './crest';
import { compactMoney } from './home-kpis';
import { visibleOverall } from '../../sim/world/squad/visibleRating';

export interface ClubCardInfo { club: Club; strength: number; tier: number; leagueName: string; rosterSize: number }

/** Kulüp gücü: en iyi 11 oyuncunun görünür genel puan ortalaması (1–20, bir ondalık). */
export function clubCardInfo(data: PersistedWorld, club: Club): ClubCardInfo {
  const roster = data.players.filter((player) => player.clubId === club.id);
  const top = roster.map(visibleOverall).sort((a, b) => b - a).slice(0, 11);
  const strength = top.length ? Math.round(top.reduce((sum, value) => sum + value, 0) / top.length * 10) / 10 : 0;
  const league = data.world.leagues.find((item) => item.id === club.leagueId);
  return { club, strength, tier: league?.tier ?? 1, leagueName: league?.name ?? '', rosterSize: roster.length };
}

const num = (value: number): string => value.toLocaleString('tr-TR', { minimumFractionDigits: 1 });

function stats(info: ClubCardInfo): string {
  return `<span class="cc-stat"><small>Güç</small><b>${num(info.strength)}</b></span>`
    + `<span class="cc-stat"><small>Bütçe</small><b>${compactMoney(info.club.transferBudget)}</b></span>`
    + `<span class="cc-stat"><small>Lig</small><b>${info.tier}. kademe</b></span>`;
}

export function clubCardMarkup(info: ClubCardInfo): string {
  return `<button type="button" class="club-card tier-${info.tier}" data-club-pick="${info.club.id}" `
    + `data-roster-size="${info.rosterSize}" aria-pressed="false">`
    + `${clubCrest(info.club, 44)}<span class="cc-name">${info.club.name}</span>`
    + `<span class="cc-stats">${stats(info)}</span></button>`;
}

/** Seçilen kulüp için kısa onay şeridi. */
export function clubConfirmMarkup(info: ClubCardInfo): string {
  return `<div class="confirm-body">${clubCrest(info.club, 48)}<div><strong>${info.club.name}</strong>`
    + `<span class="cc-stats">${stats(info)}</span></div>`
    + `<button id="confirm-club" class="primary" type="button">Bu kulüple başla</button></div>`;
}

export function clubSelectScreen(data: PersistedWorld): string {
  const infos = data.world.clubs.map((club) => clubCardInfo(data, club))
    .sort((a, b) => a.tier - b.tier || b.club.reputation - a.club.reputation || a.club.id.localeCompare(b.club.id));
  const tiers = [...new Set(infos.map((info) => info.tier))];
  const sections = tiers.map((tier) => `<h2>${tier}. kademe${infos.find((info) => info.tier === tier)?.leagueName
    ? ` · ${infos.find((info) => info.tier === tier)!.leagueName}` : ''}</h2><div class="club-cards">`
    + `${infos.filter((info) => info.tier === tier).map(clubCardMarkup).join('')}</div>`).join('');
  return `<section class="club-select"><header><h1>Kulübünü seç</h1>`
    + `<p>Bir karta dokun, sonra başla.</p></header>${sections}`
    + `<div class="club-confirm" data-club-confirm hidden></div></section>`;
}
