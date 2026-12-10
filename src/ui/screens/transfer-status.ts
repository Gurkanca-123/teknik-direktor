import type { PersistedWorld } from '../../store/persistence';
import type { Player } from '../../data/generators/player';
import { WORLD_CONFIG } from '../../shared/constants';
import { isLocalPlayer } from '../../shared/nationality';
import { isWindowOpen } from '../../sim/world/transfer/window';

const money = (value: number): string => `${value.toLocaleString('tr-TR')} kr`;

export interface SquadStatus {
  size: number; reserved: number; counted: number; min: number; max: number;
  foreigners: number; foreignLimit: number;
  windowOpen: boolean; week: number;
  budget: number; balance: number; payroll: number; wageBudget: number;
}

export function squadStatus(data: PersistedWorld): SquadStatus {
  const clubId = data.career?.userClubId;
  const club = data.world.clubs.find((item) => item.id === clubId);
  const roster = data.players.filter((player) => player.clubId === clubId);
  const reserved = data.players.filter((player) => player.loan?.fromClubId === clubId).length;
  const week = data.career?.calendarWeek ?? data.career?.currentWeek ?? 0;
  return {
    size: roster.length, reserved, counted: roster.length + reserved,
    min: WORLD_CONFIG.squadMin, max: WORLD_CONFIG.squadMax,
    foreigners: roster.filter((player) => !isLocalPlayer(player)).length,
    foreignLimit: WORLD_CONFIG.foreignMatchLimit,
    windowOpen: isWindowOpen(week), week,
    budget: club?.transferBudget ?? 0, balance: club?.balance ?? 0,
    payroll: roster.reduce((sum, player) => sum + (player.contract?.wageWeekly ?? 0), 0),
    wageBudget: club?.wageBudgetWeekly ?? 0,
  };
}

function chip(label: string, tone: 'ok' | 'warn' | 'bad'): string {
  return `<span class="status-chip ${tone}">${label}</span>`;
}

/** Transfer ekranında her sekmede görünen kadro durumu satırı. */
export function squadStatusLine(status: SquadStatus): string {
  const buyRoom = status.max - status.counted;
  const sellRoom = status.size - status.min;
  const squad = buyRoom <= 0
    ? chip(`Kadro ${status.counted}/${status.max} dolu: önce oyuncu sat/kirala`, 'bad')
    : chip(`Kadro ${status.counted}/${status.max} · ${buyRoom} yer boş`, 'ok');
  const sell = sellRoom <= 0
    ? chip(`Alt sınır ${status.min}: satış/kiralama yok`, 'bad')
    : chip(`Satılabilir: ${sellRoom} oyuncu (alt sınır ${status.min})`, 'ok');
  const foreign = chip(`Yabancı ${status.foreigners} · maç kadrosu sınırı ${status.foreignLimit}`,
    status.foreigners > status.foreignLimit ? 'warn' : 'ok');
  const window = chip(status.windowOpen ? 'Pencere açık' : 'Pencere kapalı', status.windowOpen ? 'ok' : 'bad');
  const budget = chip(`Bütçe ${money(status.budget)}`, status.budget > 0 ? 'ok' : 'warn');
  const wage = chip(`Maaş ${money(status.payroll)}/${money(status.wageBudget)}`,
    status.payroll > status.wageBudget ? 'bad' : 'ok');
  return `<section class="squad-status" data-squad-status aria-label="Kadro durumu">`
    + `${squad}${sell}${foreign}${window}${budget}${wage}</section>`;
}

/** Alım için kesin engeller (pencere, kadro dolu) ve uyarılar (bütçe, maaş; daha düşük bedel denenebilir). */
export function buyBlockers(status: SquadStatus, player?: Player):
  { blocking: string[]; warnings: string[] } {
  const reasons: string[] = [];
  const warnings: string[] = [];
  if (!status.windowOpen) {
    reasons.push('Transfer dönemi kapalı: alım yalnız yaz (1–9. hafta) ve kış (17–20. hafta) '
      + 'döneminde yapılabilir.');
  }
  if (status.counted >= status.max) {
    reasons.push(`Kadron ${status.counted}/${status.max} dolu: önce bir oyuncu sat veya kirala.`);
  }
  if (player && status.budget < player.marketValue) {
    warnings.push(`Bütçen ${money(status.budget)}, oyuncunun piyasa değeri ${money(player.marketValue)}: `
      + 'daha düşük bedelli oyuncu seç veya kiralık dene.');
  }
  if (status.payroll >= status.wageBudget) {
    warnings.push(`Maaş bütçen dolu (${money(status.payroll)}/${money(status.wageBudget)}): `
      + 'maaşlı oyuncu sat veya daha düşük maaşlı oyuncu seç.');
  }
  return { blocking: reasons, warnings };
}

/** Satış/kiralama ilanı için engeller. */
export function sellBlockers(status: SquadStatus): string[] {
  const reasons: string[] = [];
  if (!status.windowOpen) {
    reasons.push('Transfer dönemi kapalı: listeye ekleme yalnız transfer döneminde yapılabilir.');
  }
  if (status.size <= status.min) {
    reasons.push(`Kadron ${status.size}/${status.min} alt sınırda: satış ve kiralamada kadroda en az `
      + `${status.min} oyuncu kalmalı; önce oyuncu al.`);
  }
  return reasons;
}

export function blockerList(reasons: readonly string[], tone: 'block' | 'warn' = 'block'): string {
  if (!reasons.length) return '';
  return `<ul class="transfer-blockers ${tone}" data-transfer-blockers>`
    + reasons.map((reason) => `<li>${reason}</li>`).join('') + '</ul>';
}
