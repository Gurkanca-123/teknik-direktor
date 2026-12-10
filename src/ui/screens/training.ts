import type { PersistedWorld } from '../../store/persistence';
import { DEFAULT_TRAINING } from '../../sim/world/training';
import { ageFromBirthDay } from '../../data/generators/player/age';
import { developmentSummary } from './training-view';

export const focusLabels: Record<string, string> = {
  attack: 'Hücum', defense: 'Savunma', physical: 'Fiziksel', tactical: 'Taktik',
  'set-piece': 'Duran toplar', balanced: 'Dengeli',
};
const individualLabels: Record<string, string> = {
  technical: 'Teknik', mental: 'Zihinsel', physical: 'Fiziksel', goalkeeping: 'Kalecilik',
  GK: 'Kaleci', DC: 'Stoper', DL: 'Sol bek', DR: 'Sağ bek', DM: 'Ön libero', MC: 'Merkez orta saha',
  ML: 'Sol kanat', MR: 'Sağ kanat', AMC: 'Ofansif orta saha', ST: 'Forvet',
};

function conditionMeter(value: number): string {
  return `<span class="training-condition" role="img" aria-label="Kondisyon ${value}%">`
    + `<i style="width:${value}%"></i></span><small>${value}%</small>`;
}

function playerRow(player: PersistedWorld['players'][number], season: number, week: number,
  focus: string | undefined): string {
  const position = Object.entries(player.positions).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'MC';
  const summary = developmentSummary(player, season, week);
  const injury = player.injuryStatus === 'none' ? ''
    : `<span class="injury-badge" title="${player.injuryDaysRemaining} gün kaldı">Sakat · `
      + `${player.injuryDaysRemaining} gün</span>`;
  const options = Object.entries(individualLabels).map(([value, label]) =>
    `<option value="${value}" ${focus === value ? 'selected' : ''}>${label}</option>`).join('');
  return `<li class="training-player" data-player-id="${player.id}">`
    + `<span class="position-badge">${position}</span><span class="training-name">`
    + `<b>${player.givenName} ${player.familyName}</b><small>${ageFromBirthDay(player.birthDay) + season - 1} yaş`
    + ` · <span class="development-hint">${summary.hint}</span>`
    + ` · <span title="Son 4 hafta nitelik artışı/düşüşü">↑${summary.up} / ↓${summary.down}</span>`
    + `</small>${injury}</span>`
    + `<span class="training-condition-wrap">${conditionMeter(player.condition)}</span>`
    + `<label class="sr-only" for="focus-${player.id}">Bireysel odak: ${player.givenName} `
    + `${player.familyName}</label><select id="focus-${player.id}" data-individual-focus="${player.id}">`
    + `<option value="">Takım odağı</option>${options}</select></li>`;
}

export function trainingScreen(data: PersistedWorld, nav = ''): string {
  const clubId = data.career?.userClubId ?? '';
  const settings = data.career?.training ?? { ...DEFAULT_TRAINING, individual: {} };
  const players = data.players.filter((player) => player.clubId === clubId)
    .sort((a, b) => a.givenName.localeCompare(b.givenName));
  const season = data.career?.season ?? 1;
  const week = data.career?.calendarWeek ?? data.career?.currentWeek ?? 0;
  const focuses = Object.entries(focusLabels).map(([value, label]) =>
    `<option value="${value}" ${settings.focus === value ? 'selected' : ''}>${label}</option>`).join('');
  const intensities = [['low', 'Düşük'], ['normal', 'Normal'], ['high', 'Yüksek']].map(([value, label]) =>
    `<option value="${value}" ${settings.intensity === value ? 'selected' : ''}>${label}</option>`).join('');
  return `<section class="training-screen"><header><div><p class="eyebrow">KULÜP MERKEZİ</p>`
    + `<h1>Antrenman</h1><p>Takım programını ve oyuncu odaklarını belirle.</p></div>${nav}</header>`
    + `<div class="training-settings card">`
    + `<label>Takım odağı <select id="training-focus">${focuses}</select></label>`
    + `<label>Yoğunluk <select id="training-intensity">${intensities}</select></label>`
    + `<p>Yüksek yoğunluk daha hızlı gelişim sağlar; yorgunluğu ve sakatlık riskini artırır.</p>`
    + `<button class="primary" data-save-training>Ayarları kaydet</button>`
    + `<span role="status" data-training-status></span>`
    + `</div><p class="training-note">Antrenman gelişimi 1–38. haftalarda işler.</p>`
    + `<ul class="training-list">${players.map((player) => playerRow(player, season, week,
      settings.individual[player.id])).join('')}</ul></section>`;
}
