import type { World } from '../../data/generators/world';
export function clubsScreen(world: World, nav: string, storage: string): string {
  return `<header><h1>Kulüpler</h1>${nav}</header>${world.clubs.map((club) => `<button class="club-row" data-club="${club.id}">${club.name}<small>${world.leagues.find((league) => league.id === club.leagueId)?.name}</small></button>`).join('')}${storage}`;
}
