import type { PersistedWorld } from '../../store/persistence';
export function clubDetailScreen(data: PersistedWorld, clubId: string, nav: string, storage: string): string {
  const club = data.world.clubs.find((item) => item.id === clubId);
  const squad = data.players.filter((player) => player.clubId === clubId);
  const heading = `<header><h1>${club?.name ?? 'Kulüp'}</h1>${nav}</header>`;
  const actions = '<div class="club-actions"><button data-page="squad">Kadroya git</button>'
    + '<button data-page="lineup">İlk 11</button></div>';
  return `${heading}<h2>Kulüp özeti</h2><p>${squad.length} oyuncu</p>${actions}${storage}`;
}
