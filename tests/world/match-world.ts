import { generateWorld } from '../../src/data/generators/world';
import { generateWorldPlayers } from '../../src/data/generators/player';
import { generateLeagueFixtures } from '../../src/sim/world/competitions/league';
import { chooseBestLineup } from '../../src/sim/world/squad/selection';
import { createDefaultTacticPackage } from '../../src/sim/world/squad/tactics';
import type { PersistedWorld } from '../../src/store/persistence';

export function makeCareer(): PersistedWorld {
  const world = generateWorld('match-loop-seed');
  const generated = generateWorldPlayers('match-loop-seed', world.country.id, world.clubs);
  const players = [...generated.clubPlayers, ...generated.freeAgents];
  const fixtures = Object.fromEntries(world.leagues.map((league) => [league.id,
    generateLeagueFixtures(league.clubIds, `match-loop:${league.id}`)]));
  const squadSelections = Object.fromEntries(world.clubs.map((club) => [club.id,
    chooseBestLineup(players.filter((player) => player.clubId === club.id), '4-4-2')]));
  const tacticalPackages = Object.fromEntries(world.clubs.map((club) => [club.id,
    createDefaultTacticPackage(club.id, squadSelections[club.id]!.formation)]));
  const fixtureStatus = Object.fromEntries(Object.entries(fixtures).map(([leagueId, rounds]) => [leagueId,
    Object.fromEntries(rounds.flat().map((fixture) => [fixture.id, 'scheduled' as const]))]));
  return { world, players, fixtures, squadSelections, tacticalPackages, fixtureStatus,
    career: { season: 1, currentWeek: 0, results: {}, archive: [] } };
}
