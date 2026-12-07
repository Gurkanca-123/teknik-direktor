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
import { squadScreen, playerCardScreen } from './squad';
import { lineupScreen } from './lineup';
import { formations } from '../../sim/world/squad/formations';
import { autoSelect, selectFormation, setLineupPlayer, setSubstitute } from '../../store/commands/squad';
import type { SquadSelection } from '../../sim/world/squad';
import { tacticsScreen } from './tactics';
import { matchDayScreen } from './match-day';
import { createDefaultTacticPackage } from '../../sim/world/squad/tactics';
import { bindMatchActions } from './match-actions';
import { bindTacticActions } from './tactic-actions';
import { saveTactic } from '../../store/commands/tactics';
import './style.css';

export function renderApp(root: HTMLElement): void {
  let data: PersistedWorld | null = null;
  let selectedClub = '';
  let page = 'new';
  let currentLeague = '';
  let selectedPlayer = '';
  const selections: Record<string, SquadSelection> = {};
  const tacticDrafts: Record<string, ReturnType<typeof createDefaultTacticPackage>> = {};
  const nav = '<nav><button data-page="table">Lig tablosu</button>'
    + '<button data-page="clubs">Kulüpler</button>'
    + '<button data-page="fixtures">Fikstür</button>'
    + '<button data-page="squad">Kadro</button>'
    + '<button data-page="lineup">İlk 11</button><button data-page="tactics">Taktik</button>'
    + '<button data-page="match-day">Maç günü</button></nav>';
  let lineupError = '';
  const render = (): void => {
    const slots = saveSlots(data);
    if (page === 'new') root.innerHTML = newCareerScreen(slots);
    else if (data && page === 'club-select') root.innerHTML = `<section class="welcome"><h1>Kulübünü seç</h1>
      <label for="user-club">Yöneteceğin kulüp</label><select id="user-club">${data.world.clubs.map((club) =>
        `<option value="${club.id}">${club.name}</option>`).join('')}</select>
      <button id="confirm-club" class="primary">Kulübü seç ve devam et</button></section>${slots}`;
    else if (data && page === 'table') root.innerHTML = standingsScreen(data, currentLeague, slots);
    else if (data && page === 'clubs') root.innerHTML = clubsScreen(data.world, nav, slots);
    else if (data && page === 'detail') root.innerHTML = clubDetailScreen(data, selectedClub, nav, slots);
    else if (data && page === 'squad') root.innerHTML = squadScreen(data, selectedClub || data.world.clubs[0]!.id, nav);
    else if (data && page === 'player') {
      const player = data.players.find((item) => item.id === selectedPlayer);
      if (player) root.innerHTML = playerCardScreen(player, nav);
    }
    else if (data && page === 'lineup') {
      selectedClub = data.career?.userClubId ?? (selectedClub || data.world.clubs[0]!.id);
      const selection = selections[selectedClub] ?? {
        clubId: selectedClub,
        formation: '4-4-2' as const,
        lineup: {},
        substitutes: [],
      };
      selections[selectedClub] = selection;
      root.innerHTML = lineupScreen(data, selectedClub, selection, lineupError, nav);
    }
    else if (data && page === 'tactics') {
      selectedClub = data.career?.userClubId ?? (selectedClub || data.world.clubs[0]!.id);
      root.innerHTML = tacticsScreen(data, selectedClub,
        tacticDrafts[selectedClub] ?? data.tacticalPackages?.[selectedClub]
          ?? createDefaultTacticPackage(selectedClub), nav);
    }
    else if (data && page === 'match-day') {
      selectedClub = data.career?.userClubId ?? (selectedClub || data.world.clubs[0]!.id);
      root.innerHTML = matchDayScreen(data, selectedClub, nav);
    }
    else if (data) root.innerHTML = fixturesScreen(data, nav, slots);

    root.querySelector('#random-seed')?.addEventListener('click', () => {
      const input = root.querySelector<HTMLInputElement>('#seed');
      if (input) input.value = randomSeed().toString();
    });
    root.querySelector('#start')?.addEventListener('click', () => {
      const seed = root.querySelector<HTMLInputElement>('#seed')?.value ?? '2026';
      const world = generateWorld(seed);
      const players = generateWorldPlayers(seed, world.country.id, world.clubs);
      const fixtures = Object.fromEntries(world.leagues.map((league) => [
        league.id,
        generateLeagueFixtures(league.clubIds, `${seed}:${league.id}`),
      ]));
      data = { world, players: [...players.clubPlayers, ...players.freeAgents], fixtures };
      currentLeague = world.leagues[0].id;
      selectedClub = world.clubs[0]!.id;
      data.career = { season: 1, currentWeek: 0, results: {}, archive: [] };
      page = 'club-select';
      render();
    });
    root.querySelector('#confirm-club')?.addEventListener('click', () => {
      if (!data) return;
      selectedClub = root.querySelector<HTMLSelectElement>('#user-club')?.value ?? data.world.clubs[0]!.id;
      data.career = { ...data.career!, userClubId: selectedClub };
      const roster = data.players.filter((player) => player.clubId === selectedClub);
      const initial = autoSelect({ clubId: selectedClub, formation: '4-4-2', lineup: {}, substitutes: [] }, roster);
      selections[selectedClub] = initial.state;
      data.squadSelections = { ...data.squadSelections, [selectedClub]: initial.state };
      currentLeague = data.world.clubs.find((club) => club.id === selectedClub)?.leagueId ?? data.world.leagues[0]!.id;
      page = 'table';
      render();
    });
    root.querySelectorAll<HTMLElement>('[data-page]').forEach((element) => {
      element.onclick = () => {
        page = element.dataset.page ?? 'table';
        if (page === 'squad' || page === 'lineup') {
          selectedClub ||= data?.world.clubs[0]?.id ?? '';
        }
        render();
      };
    });
    root.querySelectorAll<HTMLElement>('[data-club]').forEach((element) => {
      element.onclick = () => { selectedClub = element.dataset.club ?? ''; page = 'detail'; render(); };
    });
    root.querySelectorAll<HTMLElement>('[data-player]').forEach((element) => {
      element.onclick = () => { selectedPlayer = element.dataset.player ?? ''; page = 'player'; render(); };
    });
    root.querySelectorAll<HTMLSelectElement>('[data-slot]').forEach((select) => {
      select.addEventListener('change', () => {
      if (!data) return;
      const state = selections[selectedClub]!;
      const clubPlayers = data.players.filter((player) => player.clubId === selectedClub);
      const result = select.value
        ? setLineupPlayer(state, select.dataset.slot ?? '', select.value, clubPlayers)
        : {
          state: {
            ...state,
            lineup: Object.fromEntries(Object.entries(state.lineup)
              .filter(([slot]) => slot !== select.dataset.slot)),
          },
          error: null,
        };
      selections[selectedClub] = result.state;
      data.squadSelections = { ...data.squadSelections, [selectedClub]: result.state };
      lineupError = result.error?.message ?? '';
      render();
      });
    });
    root.querySelector<HTMLSelectElement>('#formation')?.addEventListener('change', (event) => {
      if (!data) return;
      const formation = (event.target as HTMLSelectElement).value as keyof typeof formations;
      const result = selectFormation(selections[selectedClub]!, formation);
      selections[selectedClub] = result.state;
      data.squadSelections = { ...data.squadSelections, [selectedClub]: result.state };
      data = alignSavedTactic(data, selectedClub, formation);
      delete tacticDrafts[selectedClub];
      lineupError = result.error?.message ?? '';
      render();
    });
    root.querySelector<HTMLSelectElement>('#sub-player')?.addEventListener('change', (event) => {
      if (!data) return;
      const id = (event.target as HTMLSelectElement).value;
      if (!id) return;
      const clubPlayers = data.players.filter((player) => player.clubId === selectedClub);
      const result = setSubstitute(selections[selectedClub]!, id, clubPlayers);
      selections[selectedClub] = result.state;
      data.squadSelections = { ...data.squadSelections, [selectedClub]: result.state };
      lineupError = result.error?.message ?? '';
      render();
    });
    root.querySelector('#auto-select')?.addEventListener('click', () => {
      if (!data) return;
      const result = autoSelect(selections[selectedClub]!, data.players.filter((p) => p.clubId === selectedClub));
      selections[selectedClub] = result.state;
      data.squadSelections = { ...data.squadSelections, [selectedClub]: result.state };
      lineupError = result.error?.message ?? '';
      render();
    });
    bindTacticActions({
      root,
      getData: () => data,
      setData: (next) => {
        data = next;
        const userClubId = next.career?.userClubId;
        const league = next.world.leagues.find((item) => item.clubIds.includes(userClubId ?? ''));
        if (league) currentLeague = league.id;
      },
      getSelectedClub: () => selectedClub,
      selections,
      tacticDrafts,
      render,
    });
    bindMatchActions({
      root,
      getData: () => data,
      setData: (next) => {
        data = next;
        const userClubId = next.career?.userClubId;
        const league = next.world.leagues.find((item) => item.clubIds.includes(userClubId ?? ''));
        if (league) currentLeague = league.id;
      },
      getSelectedClub: () => selectedClub,
      render,
      showError: (message) => {
        lineupError = message;
        alert(message);
      },
    });
    root.querySelectorAll<HTMLElement>('[data-league]').forEach((element) => {
      element.onclick = () => { currentLeague = element.dataset.league ?? ''; render(); };
    });
    root.querySelector('#week')?.addEventListener('change', (event) => {
      const round = Number((event.target as HTMLSelectElement).value);
      const output = root.querySelector('#matches');
      if (output && data) output.innerHTML = Object.entries(data.fixtures).map(([leagueId, weeks]) => {
        const rounds = weeks as Array<Array<{ id: string; homeClubId: string; awayClubId: string }>>;
        const matches = rounds[round - 1] ?? [];
        const leagueName = data!.world.leagues.find((league) => league.id === leagueId)?.name ?? leagueId;
        const matchHtml = matches.map((match) => {
          const home = data!.world.clubs.find((club) => club.id === match.homeClubId)?.name;
          const away = data!.world.clubs.find((club) => club.id === match.awayClubId)?.name;
          const result = Object.entries(data!.career?.results ?? {})
            .find(([key]) => key.endsWith(`:${match.id}`))?.[1] as
              { homeGoals?: number; awayGoals?: number } | undefined;
          return `<p>${home} ${result ? `${result.homeGoals}–${result.awayGoals}` : '–'} ${away}</p>`;
        }).join('');
        return `<h2>${leagueName}</h2>${matchHtml}`;
      }).join('');
    });
    root.querySelectorAll<HTMLButtonElement>('[data-save]').forEach((button) => {
      button.onclick = async () => {
        if (!data) return;
        data.squadSelections = { ...selections };
        await saveSlot(Number(button.dataset.save), data);
        alert('Kariyer kaydedildi.');
      };
    });
    root.querySelectorAll<HTMLButtonElement>('[data-load]').forEach((button) => {
      button.onclick = async () => {
        data = await loadSlot(Number(button.dataset.load));
        if (!data) {
          alert('Bu yuva boş.');
          return;
        }
        Object.assign(selections, data.squadSelections ?? {});
        selectedClub = data.career?.userClubId ?? data.world.clubs[0]!.id;
        page = data.career?.userClubId ? 'table' : 'club-select';
        currentLeague = data.world.leagues[0].id;
        render();
      };
    });
    root.querySelector('#export')?.addEventListener('click', () => { if (data) downloadSave(data); });
    root.querySelector('#import-file')?.addEventListener('change', async (event) => {
      const file = (event.target as HTMLInputElement).files?.[0];
      if (file) {
        data = importSave(await file.text());
        selectedClub = data.career?.userClubId ?? data.world.clubs[0]!.id;
        page = data.career?.userClubId ? 'table' : 'club-select';
        currentLeague = data.world.leagues[0].id;
        render();
      }
    });
    root.querySelector<HTMLSelectElement>('#week')?.dispatchEvent(new Event('change'));
  };
  render();
}

function alignSavedTactic(
  data: PersistedWorld,
  clubId: string,
  formation: keyof typeof formations,
): PersistedWorld {
  const saved = data.tacticalPackages?.[clubId];
  if (!saved || saved.formation === formation) return data;
  const base = createDefaultTacticPackage(clubId, formation);
  const aligned = {
    ...base,
    version: saved.version + 1,
    attackPlan: saved.attackPlan,
    defencePlan: saved.defencePlan,
    instructions: saved.instructions,
  };
  return saveTactic(data, aligned);
}
