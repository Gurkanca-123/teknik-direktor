import type { PersistedWorld } from '../../store/persistence';
import { projectPlayerCard } from '../../store/projections/playerCard';
import { positionFit } from '../../sim/world/squad/eligibility';
import type { AttributeKey, Player, Position } from '../../data/generators/player';
import { ageFromBirthDay } from '../../data/generators/player/age';
import { attributeKeys } from '../../data/generators/player';
import { attributeLabels } from './attribute-labels';
import { visibleOverall } from '../../sim/world/squad/visibleRating';
import { isLocalPlayer } from '../../sim/world/squad/eligibility';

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

function playerRow(player: Player): string {
  const positions = Object.keys(player.positions)
    .map((position) => positionNames[position as Position] ?? position).join(', ');
  const form = player.formHistory.reduce((sum, value) => sum + value, 0);
  const formPercent = Math.round(form / (player.formHistory.length || 1) + 100) / 2;
  return `<tr><td><button class="text-button" data-player="${player.id}">`
    + `${player.givenName} ${player.familyName}</button><div>${nationBadges(player)}</div></td>`
    + `<td data-age="${ageFromBirthDay(player.birthDay)}">${ageFromBirthDay(player.birthDay)}</td>`
    + `<td>${positions}</td>`
    + `<td>${visibleOverall(player)}</td><td>${meter('Form', formPercent)}</td>`
    + `<td>${meter('Kondisyon', player.condition)}</td></tr>`;
}

export function squadScreen(data: PersistedWorld, clubId: string, nav: string): string {
  const club = data.world.clubs.find((item) => item.id === clubId);
  const players = data.players.filter((player) => player.clubId === clubId);
  const locals = players.filter((player) => isLocalPlayer(player)).length;
  const rows = players.map(playerRow).join('');
  return `<header><div><h1>${club?.name ?? 'Kulüp'}</h1>`
    + `<p>Kadro · ${players.length} oyuncu</p></div>${nav}</header>`
    + `<p class="nation-summary">Yerli ${locals} · Yabancı ${players.length - locals}</p>`
    + `<div class="table-wrap"><table class="squad-table"><thead><tr>`
    + '<th>Oyuncu</th><th>Yaş</th><th>Mevki</th><th>Genel</th><th>Form</th>'
    + `<th>Kondisyon</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

function attributeSection(group: string, attributes: Record<AttributeKey, number>): string {
  const entries = attributeKeys.filter((key) => groupFor(key) === group).map((key) =>
    `<div><dt>${attributeLabels[key]}</dt><dd>${attributes[key]}</dd></div>`).join('');
  return `<section class="attribute-group"><h3>${group}</h3><dl>${entries}</dl></section>`;
}

export function playerCardScreen(player: Player, nav = ''): string {
  const card = projectPlayerCard(player, ageFromBirthDay(player.birthDay), [
    'Antrenmanda dikkatli ve istikrarlı bir izlenim bırakıyor.',
  ]);
  const groups = attributeGroups.map((group) => attributeSection(group, card.attributes)).join('');
  const positions = Object.entries(card.positions).map(([position, rating]) => {
    const fit = positionFit(player, position as Position);
    return `<span>${positionNames[position as Position]} <b class="fit fit-${fit.class}">`
      + `${rating}% · ${fit.class}</b></span>`;
  }).join('');
  const footNames = { left: 'Sol', right: 'Sağ', both: 'İki' };
  const contract = card.contract
    ? `Haftalık maaş: ${card.contract.wageWeekly.toLocaleString('tr-TR')} `
      + `· Bitiş sezonu: ${card.contract.expiresSeason}`
    : 'Sözleşmesi yok';
  const injury = card.injuryStatus === 'none' ? 'Sakatlık yok' : 'Sakatlık durumu mevcut';
  return `<article class="player-card"><header><div><p class="eyebrow">OYUNCU KARTI</p>`
    + `<h1>${card.name}</h1></div><div>${nationBadges(player)}</div>${nav}</header>`
    + `<p>${card.age} yaş · ${card.heightCm} cm · ${card.weightKg ?? '—'} kg · `
    + `${footNames[card.preferredFoot]} ayak</p><section><h2>Mevkiler ve uyum</h2>`
    + `<div class="position-list">${positions}</div></section>`
    + `<div class="attribute-grid">${groups}</div><section><h2>Sözleşme</h2>`
    + `<p>${contract}</p></section><section><h2>Durum</h2>`
    + `${meter('Form', card.form * 5)} ${meter('Kondisyon', card.condition)} `
    + `${meter('Keskinlik', card.sharpness)}<p>${injury}</p></section>`
    + `<section><h2>Teknik direktör notu</h2><p>${card.hints.join(' ')}</p></section></article>`;
}
