import type { PersistedWorld } from '../../store/persistence';
export function clubDetailScreen(data: PersistedWorld, clubId: string, nav: string, storage: string): string {
  const club = data.world.clubs.find((item) => item.id === clubId);
  const squad = data.players.filter((player) => player.clubId === clubId);
  return `<header><h1>${club?.name ?? 'Kulüp'}</h1>${nav}</header><h2>Kulüp özeti</h2><p>${squad.length} oyuncu</p><div class="club-actions"><button data-page="squad">Kadroya git</button><button data-page="lineup">İlk 11</button></div>${storage}`;
}
