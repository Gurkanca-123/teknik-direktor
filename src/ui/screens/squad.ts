import type { PersistedWorld } from '../../store/persistence';
import { projectPlayerCard } from '../../store/projections/playerCard';
import { positionFit } from '../../sim/world/squad/eligibility';
import type { Player, Position } from '../../data/generators/player';
import { attributeKeys } from '../../data/generators/player';

const positionNames: Record<Position, string> = { GK:'Kaleci',DC:'Stoper',DL:'Sol bek',DR:'Sağ bek',DM:'Ön libero',MC:'Merkez orta saha',ML:'Sol kanat',MR:'Sağ kanat',AMC:'Ofansif orta saha',ST:'Forvet' };
const groupFor = (key: string): string => attributeKeys.indexOf(key as typeof attributeKeys[number]) < 17 ? 'Teknik' : attributeKeys.indexOf(key as typeof attributeKeys[number]) < 31 ? 'Zihinsel' : attributeKeys.indexOf(key as typeof attributeKeys[number]) < 40 ? 'Fiziksel' : 'Kaleci';
const nationBadges = (player: Player): string => [player.nationality, player.secondNationality].filter((code): code is string => !!code).map((code) => {
  const nation = projectPlayerCard(player, 0).nationality.find((item) => item.code === code)!;
  return `<span class="nation-badge" title="${nation.name}" aria-label="${nation.name}" style="--nation-a:${nation.colors[0]};--nation-b:${nation.colors[1]}">${code}</span>`;
}).join(' ');
const ageOf = (player: Player): number => Math.max(15, Math.min(40, Math.floor(35 - player.birthDay / 52)));
const meter = (label: string, value: number): string => `<span class="meter" aria-label="${label} ${value}%"><span>${label}</span><b><i style="width:${value}%"></i></b><strong>${value}</strong></span>`;

export function squadScreen(data: PersistedWorld, clubId: string, nav: string): string {
  const club = data.world.clubs.find((item) => item.id === clubId);
  const players = data.players.filter((player) => player.clubId === clubId);
  const locals = players.filter((player) => player.nationality === 'VEY' || player.secondNationality === 'VEY').length;
  return `<header><div><h1>${club?.name ?? 'Kulüp'}</h1><p>Kadro · ${players.length} oyuncu</p></div>${nav}</header><p class="nation-summary">Yerli ${locals} · Yabancı ${players.length - locals}</p><div class="table-wrap"><table class="squad-table"><thead><tr><th>Oyuncu</th><th>Yaş</th><th>Mevki</th><th>Genel</th><th>Form</th><th>Kondisyon</th></tr></thead><tbody>${players.map((player) => `<tr><td><button class="text-button" data-player="${player.id}">${player.givenName} ${player.familyName}</button><div>${nationBadges(player)}</div></td><td>${ageOf(player)}</td><td>${Object.keys(player.positions).map((p) => positionNames[p as Position] ?? p).join(', ')}</td><td>${Math.round(player.ca)}</td><td>${meter('Form',Math.round(player.formHistory.reduce((a,b)=>a+b,0)/(player.formHistory.length||1)+100)/2)}</td><td>${meter('Kondisyon',player.condition)}</td></tr>`).join('')}</tbody></table></div>`;
}

export function playerCardScreen(player: Player, nav = ''): string {
  const card = projectPlayerCard(player, ageOf(player), ['Antrenmanda dikkatli ve istikrarlı bir izlenim bırakıyor.']);
  const groups = ['Teknik','Zihinsel','Fiziksel','Kaleci'].map((group) => `<section class="attribute-group"><h3>${group}</h3><dl>${attributeKeys.filter((key) => groupFor(key) === group).map((key) => `<div><dt>${key.replaceAll('_',' ')}</dt><dd>${card.attributes[key]}</dd></div>`).join('')}</dl></section>`).join('');
  return `<article class="player-card"><header><div><p class="eyebrow">OYUNCU KARTI</p><h1>${card.name}</h1></div><div>${nationBadges(player)}</div>${nav}</header><p>${card.age} yaş · ${card.heightCm} cm · ${card.weightKg ?? '—'} kg · ${{left:'Sol',right:'Sağ',both:'İki'}[card.preferredFoot]} ayak</p><section><h2>Mevkiler ve uyum</h2><div class="position-list">${Object.entries(card.positions).map(([position,rating]) => `<span>${positionNames[position as Position]} <b class="fit fit-${positionFit(player,position as Position).class}">${rating}% · ${positionFit(player,position as Position).class}</b></span>`).join('')}</div></section><div class="attribute-grid">${groups}</div><section><h2>Sözleşme</h2><p>${card.contract ? `Haftalık maaş: ${card.contract.wageWeekly.toLocaleString('tr-TR')} · Bitiş sezonu: ${card.contract.expiresSeason}` : 'Sözleşmesi yok'}</p></section><section><h2>Durum</h2>${meter('Form',card.form*5)} ${meter('Kondisyon',card.condition)} ${meter('Keskinlik',card.sharpness)}<p>${card.injuryStatus === 'none' ? 'Sakatlık yok' : 'Sakatlık durumu mevcut'}</p></section><section><h2>Teknik direktör notu</h2><p>${card.hints.join(' ')}</p></section></article>`;
}
