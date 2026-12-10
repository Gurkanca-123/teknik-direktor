import type { PersistedWorld } from '../../store/persistence';
import type { SquadSelection } from '../../sim/world/squad';
import { formations } from '../../sim/world/squad/formations';
import { positionFit } from '../../sim/world/squad/eligibility';
import type { Position } from '../../data/generators/player';
import { isUnavailable } from '../../sim/world/squad/eligibility';

function slotMarkup(
  slot: (typeof formations)[keyof typeof formations]['slots'][number],
  selection: SquadSelection,
  players: PersistedWorld['players'],
  lookup: Map<string, PersistedWorld['players'][number]>,
): string {
  const current = lookup.get(selection.lineup[slot.id] ?? '');
  const eligible = players.filter((player) => positionFit(player, slot.position).rating > 0
    || player.id === current?.id);
  const options = eligible.map((player) => {
    const fit = positionFit(player, slot.position).rating;
    const unavailable = isUnavailable(player);
    const unavailableLabel = player.injuryStatus !== 'none' ? 'Sakat' : player.suspendedMatches ? 'Cezalı' : '';
    return `<option title="${unavailable ? `${unavailableLabel}; seçilemez` : ''}" `
      + `value="${player.id}" ${current?.id === player.id ? 'selected' : ''} ${unavailable ? 'disabled' : ''}>`
      + `${player.givenName} ${player.familyName} (${fit}%)${unavailable ? ` · ${unavailableLabel}` : ''}</option>`;
  }).join('');
  const fitName = current ? `${positionFit(current, slot.position).class} uyum` : 'Boş';
  return `<label class="pitch-slot"><span>${slot.position}</span>`
    + `<select data-slot="${slot.id}" aria-label="${slot.position} oyuncusu">`
    + `<option value="">Oyuncu seç</option>${options}</select><small>${fitName}</small></label>`;
}

function substituteOptions(players: PersistedWorld['players'], selection: SquadSelection): string {
  const starters = new Set(Object.values(selection.lineup));
  return players.filter((player) => !starters.has(player.id)
    && !selection.substitutes.includes(player.id)).map((player) => {
    const unavailable = isUnavailable(player);
    const label = player.injuryStatus !== 'none' ? 'Sakat' : player.suspendedMatches ? 'Cezalı' : '';
    return `<option title="${unavailable ? `${label}; seçilemez` : ''}" `
      + `value="${player.id}" ${unavailable ? 'disabled' : ''}>`
      + `${player.givenName} ${player.familyName}${unavailable ? ` · ${label}` : ''}</option>`;
  }).join('');
}

export function lineupScreen(
  data: PersistedWorld,
  clubId: string,
  selection: SquadSelection,
  error = '',
  nav = '',
): string {
  const players = data.players.filter((player) => player.clubId === clubId);
  const lookup = new Map(players.map((player) => [player.id, player]));
  const slots = formations[selection.formation].slots;
  const slotHtml = slots.map((slot) => slotMarkup(slot, selection, players, lookup)).join('');
  const substitutes = players.filter((player) => selection.substitutes.includes(player.id));
  const options = substituteOptions(players, selection);
  const clubName = data.world.clubs.find((club) => club.id === clubId)?.name ?? '';
  const formationOptions = Object.keys(formations).map((id) =>
    `<option ${id === selection.formation ? 'selected' : ''}>${id}</option>`).join('');
  const substituteList = substitutes.map((player) =>
    `<li>${player.givenName} ${player.familyName}</li>`).join('');
  return `<header><div><h1>İlk 11 ve yedekler</h1><p>${clubName}</p></div>${nav}</header>`
    + `<label>Diziliş <select id="formation">${formationOptions}</select></label>`
    + `<div class="pitch"><div class="pitch-grid">${slotHtml}</div></div>`
    + `<section><h2>Yedek kulübesi <small>${substitutes.length}/7</small></h2>`
    + `<ul>${substituteList}</ul><label>Yedek ekle <select id="sub-player">`
    + `<option value="">Oyuncu seç</option>${options}</select></label></section>`
    + `<div class="lineup-actions"><button id="auto-select">Otomatik seç</button></div>`
    + `<p id="lineup-error" role="alert">${error}</p>`;
}
