import type { PersistedWorld } from '../../store/persistence';
export function clubDetailScreen(data: PersistedWorld, clubId: string, nav: string, storage: string): string {
  const club = data.world.clubs.find((item) => item.id === clubId);
  const squad = data.players.filter((player) => player.clubId === clubId);
  return `<header><h1>${club?.name ?? 'Kulüp'}</h1>${nav}</header><h2>Kadro <small>${squad.length} oyuncu</small></h2><div class="table-wrap"><table><thead><tr><th>Oyuncu</th><th>Yaş</th><th>Poz</th><th>Genel / CA</th><th class="secondary-column">Temel nitelikler</th></tr></thead><tbody>${squad.map((player) => `<tr><td>${player.givenName} ${player.familyName}</td><td>${Math.floor(35 - player.birthDay / 52)}</td><td>${Object.keys(player.positions).join(', ')}</td><td>${Math.round(player.attributes.reduce((sum, value) => sum + value, 0) / player.attributes.length)} / ${player.ca}</td><td class="secondary-column">${Array.from(player.attributes.slice(0, 3)).join(' · ')}</td></tr>`).join('')}</tbody></table></div>${storage}`;
}
