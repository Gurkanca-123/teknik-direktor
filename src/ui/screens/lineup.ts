import type { PersistedWorld } from '../../store/persistence';
import type { SquadSelection } from '../../sim/world/squad';
import { formations } from '../../sim/world/squad/formations';
import { positionFit } from '../../sim/world/squad/eligibility';
import type { Position } from '../../data/generators/player';

export function lineupScreen(data: PersistedWorld, clubId: string, selection: SquadSelection, error = '', nav = ''): string {
  const players = data.players.filter((player) => player.clubId === clubId);
  const lookup = new Map(players.map((player) => [player.id, player]));
  const slots = formations[selection.formation].slots;
  const slotHtml = slots.map((slot) => {
    const current = lookup.get(selection.lineup[slot.id] ?? '');
    const options = players.filter((player) => positionFit(player, slot.position).rating > 0).map((player) => `<option value="${player.id}" ${current?.id === player.id?'selected':''}>${player.givenName} ${player.familyName} (${positionFit(player,slot.position).rating}%)</option>`).join('');
    return `<label class="pitch-slot"><span>${slot.position}</span><select data-slot="${slot.id}" aria-label="${slot.position} oyuncusu"><option value="">Oyuncu seç</option>${options}</select><small>${current ? `${positionFit(current,slot.position).class} uyum` : 'Boş'}</small></label>`;
  }).join('');
  const subs = players.filter((player) => selection.substitutes.includes(player.id));
  const subOptions = players.filter((player) => !Object.values(selection.lineup).includes(player.id) && !selection.substitutes.includes(player.id)).map((player) => `<option value="${player.id}">${player.givenName} ${player.familyName}</option>`).join('');
  return `<header><div><h1>İlk 11 ve yedekler</h1><p>${data.world.clubs.find((club)=>club.id===clubId)?.name ?? ''}</p></div>${nav}</header><label>Diziliş <select id="formation">${Object.keys(formations).map((id)=>`<option ${id===selection.formation?'selected':''}>${id}</option>`).join('')}</select></label><div class="pitch"><div class="pitch-grid">${slotHtml}</div></div><section><h2>Yedek kulübesi <small>${subs.length}/7</small></h2><ul>${subs.map((player)=>`<li>${player.givenName} ${player.familyName}</li>`).join('')}</ul><label>Yedek ekle <select id="sub-player"><option value="">Oyuncu seç</option>${subOptions}</select></label></section><div class="lineup-actions"><button id="auto-select">Otomatik seç</button><button id="advance-week">Haftayı ilerlet (dinlenme)</button></div><p id="lineup-error" role="alert">${error}</p>`;
}
