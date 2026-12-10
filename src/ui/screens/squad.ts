import type { PersistedWorld } from '../../store/persistence';
import { projectPlayerCard } from '../../store/projections/playerCard';
import { positionFit } from '../../sim/world/squad/eligibility';
import type { AttributeKey, Player, Position } from '../../data/generators/player';
import { ageFromBirthDay } from '../../data/generators/player/age';
import { attributeKeys } from '../../data/generators/player';
import { attributeLabels } from './attribute-labels';
import { visibleOverall } from '../../sim/world/squad/visibleRating';
import { isLocalPlayer } from '../../sim/world/squad/eligibility';
import { sortSquad, type SquadSortKey, type SortDirection } from './squad-sort';
import { developmentSummary, directionMarkup } from './training-view';

const positionNames: Record<Position, string> = {
  GK: 'Kaleci', DC: 'Stoper', DL: 'Sol bek', DR: 'Sağ bek', DM: 'Ön libero',
  MC: 'Merkez orta saha', ML: 'Sol kanat', MR: 'Sağ kanat', AMC: 'Ofansif orta saha', ST: 'Forvet',
};
const attributeGroups = ['Teknik', 'Zihinsel', 'Fiziksel', 'Kaleci'];

function groupFor(key: string): string {
  const index = attributeKeys.indexOf(key as typeof attributeKeys[number]);
  if (index < 17) return 'Teknik';
  if (index < 31) return 'Zihinsel';
  if (index < 40) return 'Fiziksel';
  return 'Kaleci';
}

function nationBadges(player: Player): string {
  const codes = [player.nationality, player.secondNationality].filter(
    (code): code is string => Boolean(code),
  );
  const nations = projectPlayerCard(player, 0).nationality;
  return codes.map((code) => {
    const nation = nations.find((item) => item.code === code)!;
    return `<span class="nation-badge" role="img" title="${nation.name}" aria-label="${nation.name}" `
      + `style="--nation-a:${nation.colors[0]};--nation-b:${nation.colors[1]}">${code}</span>`;
  }).join(' ');
}

function meter(label: string, value: number): string {
  return `<span class="meter" aria-label="${label} ${value}%"><span>${label}</span>`
    + `<b><i style="width:${value}%"></i></b><strong>${value}</strong></span>`;
}

function playerRow(player: Player, season: number, week: number): string {
  const bestPosition = (Object.entries(player.positions) as [Position, number][])
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0] ?? 'MC';
  const group = bestPosition === 'GK' ? 'gk'
    : bestPosition === 'ST' ? 'fwd'
      : ['MC', 'ML', 'MR', 'DM', 'AMC'].includes(bestPosition) ? 'mid' : 'def';
  const form = player.formHistory.reduce((sum, value) => sum + value, 0);
  const formPercent = Math.round(form / (player.formHistory.length || 1) + 100) / 2;
  return `<tr data-name="${player.givenName} ${player.familyName}" `
    + `data-overall="${visibleOverall(player)}" data-condition="${player.condition}" `
    + `data-form="${formPercent}"><td><span class="position-badge position-${group}">`
    + `${bestPosition}</span></td><td><button class="text-button" data-player="${player.id}">`
    + `${player.givenName} ${player.familyName}</button> ${nationBadges(player)}`
    + `${player.injuryStatus === 'none' ? '' : `<span class="injury-badge">Sakat · `
      + `${player.injuryDaysRemaining} gün</span>`}`
    + `<small class="player-market-meta">${player.marketValue.toLocaleString('tr-TR')} kr · `
    + `${player.contract ? `Sözleşme ${player.contract.until.season}. sezon ${player.contract.until.week}. hafta`
      : 'Sözleşmesiz'}</small></td>`
    + `<td data-age="${ageFromBirthDay(player.birthDay)}">${ageFromBirthDay(player.birthDay)}</td>`
    + `<td><span class="overall-badge">${visibleOverall(player)}</span></td>`
    + `<td title="Son maç notları: ${Array.from(player.formHistory).slice(-5).join(', ') || 'yok'}">`
    + `${meter('Form', formPercent)}</td><td>${meter('Kondisyon', player.condition)}</td>`
    + `<td><span class="development-hint">${developmentSummary(player, season, week).hint}</span></td></tr>`;
}

export function squadScreen(data: PersistedWorld, clubId: string, nav: string,
  sort: { key: SquadSortKey; direction: SortDirection } | null = null): string {
  const club = data.world.clubs.find((item) => item.id === clubId);
  const players = data.players.filter((player) => player.clubId === clubId);
  const locals = players.filter((player) => isLocalPlayer(player)).length;
  const sortable = players.map((player) => ({
    id: player.id, name: `${player.givenName} ${player.familyName}`,
    age: ageFromBirthDay(player.birthDay), position: Object.keys(player.positions).sort()[0] ?? '',
    overall: visibleOverall(player), condition: player.condition,
    form: Math.round(player.formHistory.reduce((sum, value) => sum + value, 0)
      / (player.formHistory.length || 1) + 100) / 2, player,
  }));
  const sortRows = sort ? sortSquad(sortable, sort.key, sort.direction) : sortable;
  const season = data.career?.season ?? 1;
  const week = data.career?.calendarWeek ?? data.career?.currentWeek ?? 0;
  const rows = sortRows.map(({ player }) => playerRow(player, season, week)).join('');
  const heading = (key: SquadSortKey, title: string): string => {
    const active = sort?.key === key;
    const arrow = active ? (sort.direction === 'ascending' ? ' ▲' : ' ▼') : '';
    return `<th aria-sort="${active ? sort.direction : 'none'}">`
      + `<button data-squad-sort="${key}" aria-label="${title}">${title}${arrow}</button></th>`;
  };
  return `<header><div><h1>${club?.name ?? 'Kulüp'}</h1>`
    + `<p>Kadro · ${players.length} oyuncu</p></div>${nav}</header>`
    + `<p class="nation-summary">Yerli ${locals} · Yabancı ${players.length - locals}</p>`
    + `<div class="table-wrap"><table class="squad-table"><thead><tr>`
    + `${heading('position', 'Mevki')}${heading('name', 'İsim')}${heading('age', 'Yaş')}`
    + `${heading('overall', 'Gen.')}${heading('form', 'Form')}${heading('condition', 'Kond.')}`
    + `<th>Gelişim</th>`
    + `</tr></thead><tbody>${rows}</tbody></table></div>`;
}

function attributeSection(group: string, attributes: Record<AttributeKey, number>, player: Player,
  season: number, week: number): string {
  const entries = attributeKeys.filter((key) => groupFor(key) === group).map((key) =>
    `<div><dt>${attributeLabels[key]}</dt><dd>${attributes[key]} `
      + `${directionMarkup(player, key, season, week)}</dd></div>`).join('');
  return `<section class="attribute-group"><h3>${group}</h3><dl>${entries}</dl></section>`;
}

export function playerCardScreen(player: Player, nav = '', season = 1, week = 0): string {
  const card = projectPlayerCard(player, ageFromBirthDay(player.birthDay), [
    'Antrenmanda dikkatli ve istikrarlı bir izlenim bırakıyor.',
  ]);
  const groups = attributeGroups.map((group) => attributeSection(group, card.attributes, player,
    season, week)).join('');
  const positions = Object.entries(card.positions).map(([position, rating]) => {
    const fit = positionFit(player, position as Position);
    return `<span>${positionNames[position as Position]} <b class="fit fit-${fit.class}">`
      + `${rating}% · ${fit.class}</b></span>`;
  }).join('');
  const footNames = { left: 'Sol', right: 'Sağ', both: 'İki' };
  const contract = card.contract
    ? `Haftalık maaş: ${card.contract.wageWeekly.toLocaleString('tr-TR')} `
      + `· Bitiş: ${card.contract.until.season}. sezon, ${card.contract.until.week}. hafta`
    : 'Sözleşmesi yok';
  const injury = card.injuryStatus === 'none' ? 'Sakatlık yok'
    : `Sakatlık · ${card.injuryDaysRemaining} gün kaldı`;
  return `<article class="player-card"><header><div><p class="eyebrow">OYUNCU KARTI</p>`
    + `<h1>${card.name}</h1></div><div>${nationBadges(player)}</div>${nav}</header>`
    + `<p>${card.age} yaş · ${card.heightCm} cm · ${card.weightKg ?? '—'} kg · `
    + `${footNames[card.preferredFoot]} ayak</p><section><h2>Mevkiler ve uyum</h2>`
    + `<div class="position-list">${positions}</div></section>`
    + `<div class="attribute-grid">${groups}</div><section><h2>Sözleşme</h2>`
    + `<p>Piyasa değeri: ${player.marketValue.toLocaleString('tr-TR')} kr</p>`
    + `<p>${contract}</p></section><section><h2>Durum</h2>`
    + `${meter('Form', card.form * 5)} ${meter('Kondisyon', card.condition)} `
    + `${meter('Keskinlik', card.sharpness)}<p>${injury}</p>`
    + `<p>Son maç notları: ${card.formHistory.slice(-5).join(', ') || 'Henüz maç oynanmadı.'}</p></section>`
    + `<section><h2>Teknik direktör notu</h2><p>${card.hints.join(' ')}</p></section></article>`;
}
