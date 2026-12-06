import { generateWorld } from '../../data/generators/world';
import { randomSeed } from '../../shared/random';
import { generateWorldPlayers } from '../../data/generators/player';
import { generateLeagueFixtures } from '../../sim/world/competitions';
import { loadSlot, saveSlot, type PersistedWorld } from '../../store/persistence';
import { downloadSave, importSave } from '../../store/export';
import { newCareerScreen } from './new-career';
import { standingsScreen } from './standings';
import { clubsScreen } from './clubs';
import { clubDetailScreen } from './club-detail';
import { fixturesScreen } from './fixtures';
import { saveSlots } from './save-slots';
import './style.css';

export function renderApp(root: HTMLElement): void {
  let data: PersistedWorld | null = null;
  let selectedClub = '';
  let page = 'new';
  let currentLeague = '';
  const nav = '<nav><button data-page="table">Lig tablosu</button><button data-page="clubs">Kulüpler</button><button data-page="fixtures">Fikstür</button></nav>';
  const render = (): void => {
    const slots = saveSlots(data);
    if (page === 'new') root.innerHTML = newCareerScreen(slots);
    else if (data && page === 'table') root.innerHTML = standingsScreen(data.world, currentLeague, slots);
    else if (data && page === 'clubs') root.innerHTML = clubsScreen(data.world, nav, slots);
    else if (data && page === 'detail') root.innerHTML = clubDetailScreen(data, selectedClub, nav, slots);
    else if (data) root.innerHTML = fixturesScreen(data, nav, slots);

    root.querySelector('#random-seed')?.addEventListener('click', () => {
      const input = root.querySelector<HTMLInputElement>('#seed');
      if (input) input.value = randomSeed().toString();
    });
    root.querySelector('#start')?.addEventListener('click', () => {
      const seed = root.querySelector<HTMLInputElement>('#seed')?.value ?? '2026';
      const world = generateWorld(seed);
      const players = generateWorldPlayers(seed, world.country.id, world.clubs);
      const fixtures = Object.fromEntries(world.leagues.map((league) => [league.id, generateLeagueFixtures(league.clubIds, `${seed}:${league.id}`)]));
      data = { world, players: [...players.clubPlayers, ...players.freeAgents], fixtures };
      currentLeague = world.leagues[0].id;
      page = 'table';
      render();
    });
    root.querySelectorAll<HTMLElement>('[data-page]').forEach((element) => {
      element.onclick = () => { page = element.dataset.page ?? 'table'; render(); };
    });
    root.querySelectorAll<HTMLElement>('[data-club]').forEach((element) => {
      element.onclick = () => { selectedClub = element.dataset.club ?? ''; page = 'detail'; render(); };
    });
    root.querySelectorAll<HTMLElement>('[data-league]').forEach((element) => {
      element.onclick = () => { currentLeague = element.dataset.league ?? ''; render(); };
    });
    root.querySelector('#week')?.addEventListener('change', (event) => {
      const round = Number((event.target as HTMLSelectElement).value);
      const output = root.querySelector('#matches');
      if (output && data) output.innerHTML = Object.entries(data.fixtures).map(([leagueId, weeks]) => {
        const matches = (weeks as Array<Array<{ homeClubId: string; awayClubId: string }>>)[round - 1] ?? [];
        return `<h2>${data!.world.leagues.find((league) => league.id === leagueId)?.name ?? leagueId}</h2>${matches.map((match) => `<p>${data!.world.clubs.find((club) => club.id === match.homeClubId)?.name} – ${data!.world.clubs.find((club) => club.id === match.awayClubId)?.name}</p>`).join('')}`;
      }).join('');
    });
    root.querySelectorAll<HTMLButtonElement>('[data-save]').forEach((button) => {
      button.onclick = async () => { if (data) { await saveSlot(Number(button.dataset.save), data); alert('Kariyer kaydedildi.'); } };
    });
    root.querySelectorAll<HTMLButtonElement>('[data-load]').forEach((button) => {
      button.onclick = async () => { data = await loadSlot(Number(button.dataset.load)); if (data) { page = 'table'; currentLeague = data.world.leagues[0].id; render(); } else alert('Bu yuva boş.'); };
    });
    root.querySelector('#export')?.addEventListener('click', () => { if (data) downloadSave(data); });
    root.querySelector('#import-file')?.addEventListener('change', async (event) => {
      const file = (event.target as HTMLInputElement).files?.[0];
      if (file) { data = importSave(await file.text()); page = 'table'; currentLeague = data.world.leagues[0].id; render(); }
    });
    root.querySelector<HTMLSelectElement>('#week')?.dispatchEvent(new Event('change'));
  };
  render();
}
