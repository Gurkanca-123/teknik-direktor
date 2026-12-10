import { generateWorld } from '../../data/generators/world';
import { randomSeed } from '../../shared/random';
import { generateWorldPlayers } from '../../data/generators/player';
import { generateLeagueFixtures } from '../../sim/world/competitions';
import { initialCupByes, initialCupRound } from '../../sim/world/competitions/cup';
import { loadSlot, saveSlot, type PersistedWorld } from '../../store/persistence';
import { downloadSave, importSave } from '../../store/export';
import { formations } from '../../sim/world/squad/formations';
import { autoSelect, selectFormation, setLineupPlayer, setSubstitute } from '../../store/commands/squad';
import type { SquadSelection } from '../../sim/world/squad';
import { renderScreen } from './router';
import { createDefaultTacticPackage } from '../../sim/world/squad/tactics';
import { bindMatchActions } from './match-actions';
import { bindTacticActions } from './tactic-actions';
import { saveTactic } from '../../store/commands/tactics';
import { advanceCareerDay } from '../../store/commands/day-advance';
import { startLiveMatch } from '../../store/commands/match-day';
import { toggleSort, type SquadSortKey, type SortDirection } from './squad-sort';
import { appShell } from './shell';
import { bindLiveMatchActions } from './live-match-actions';
import { bindTransferActions } from './transfer-actions';
import { defaultTransferUiState } from './transfer-market';
import { bindTrainingActions } from './training-actions';
import { calibrateInitialClubFinance } from '../../sim/world/economy';
import { bindManagementActions, withManagedCareer } from './management-actions';
import type { FinancePeriod } from './finance';
import { defaultBoardUi } from './tactics-board';
import { bindTacticBoardActions } from './tactics-board-actions';
import './style.css';
import './tactics-board.css';
import './home-cards.css';
export function renderApp(root: HTMLElement): void {
  let data: PersistedWorld | null = null;
  let selectedClub = '';
  let page = 'new';
  const history: string[] = [];
  let squadSort: { key: SquadSortKey; direction: SortDirection } | null = null;
  let currentLeague = '';
  let selectedPlayer = '';
  let financePeriod: FinancePeriod = 'week';
  const tacticUi = defaultBoardUi();
  const transferState = defaultTransferUiState();
  const selections: Record<string, SquadSelection> = {};
  const tacticDrafts: Record<string, ReturnType<typeof createDefaultTacticPackage>> = {};
  const nav = '<nav class="legacy-nav"><button data-page="table">Lig tablosu</button>'
    + '<button data-page="clubs">Kulüpler</button>'
    + '<button data-page="fixtures">Fikstür</button>'
    + '<button data-page="squad">Kadro</button>'
    + '<button data-page="lineup">İlk 11</button><button data-page="tactics">Taktik</button>'
    + '<button data-page="match-day">Maç günü</button><button data-page="cup">Kupa</button></nav>';
  let lineupError = ''; const render = (): void => {
    renderScreen({ root, data, page, selectedClub, selectedPlayer, currentLeague,
      selections, tacticDrafts, lineupError, nav, squadSort, transferState, financePeriod, tacticUi });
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
        generateLeagueFixtures(league.clubIds, `${seed}:${league.id}`, league.id, 1),
      ]));
      const allPlayers = [...players.clubPlayers, ...players.freeAgents];
      data = { world: { ...world, clubs: calibrateInitialClubFinance(world.clubs, allPlayers) },
        players: allPlayers, fixtures };
      currentLeague = world.leagues[0].id;
      selectedClub = world.clubs[0]!.id;
      data.career = { season: 1, currentWeek: 0, calendarWeek: 1, results: {}, archive: [],
        cupFixtures: initialCupRound(world.clubs.map((club) => club.id), seed, 1),
        cupByes: initialCupByes(world.clubs.map((club) => club.id), seed, 1), cupResults: [] };
      page = 'club-select';
      render();
    });
    root.querySelector('#confirm-club')?.addEventListener('click', () => {
      if (!data) return;
      selectedClub = root.querySelector<HTMLSelectElement>('#user-club')?.value ?? data.world.clubs[0]!.id;
      data.career = { ...data.career!, userClubId: selectedClub };
      data = withManagedCareer(data, selectedClub);
      const roster = data.players.filter((player) => player.clubId === selectedClub);
      const initial = autoSelect({ clubId: selectedClub, formation: '4-4-2', lineup: {}, substitutes: [] }, roster);
      selections[selectedClub] = initial.state;
      data.squadSelections = { ...data.squadSelections, [selectedClub]: initial.state };
      currentLeague = data.world.clubs.find((club) => club.id === selectedClub)?.leagueId ?? data.world.leagues[0]!.id;
      page = 'home';
      render();
    });
    if (data?.career?.userClubId && data.career.management?.status !== 'dismissed') {
      const calendarWeek = data.career.calendarWeek ?? data.career.currentWeek;
      const date = `Sezon ${data.career.season} · Hafta ${Math.max(1, calendarWeek)} · `
        + `${['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'][data.career.dayOfWeek ?? 0]}`;
      const userClub = data.world.clubs.find((club) => club.id === data?.career?.userClubId);
      const status = userClub ? `Bütçe ${userClub.transferBudget.toLocaleString('tr-TR')}` : '';
      const content = root.innerHTML;
      root.innerHTML = appShell(userClub?.name ?? '', date, status, nav, content);
      root.querySelector('[data-shell-back]')?.addEventListener('click', () => {
        page = history.pop() ?? 'home';
        render();
      });
      root.querySelector('[data-shell-home]')?.addEventListener('click', () => { page = 'home'; render(); });
      root.querySelector('[data-shell-next]')?.addEventListener('click', () => {
        if (!data) return;
        const result = advanceCareerDay(data);
        if (!result.ok) return;
        data = result.data;
        if (result.routeToMatchDay && page !== 'match-day') { history.push(page); page = 'match-day'; }
        render();
      });
    }
    root.querySelectorAll<HTMLElement>('[data-page]').forEach((element) => {
      element.onclick = () => {
        const target = element.dataset.page ?? 'table';
        if (target === 'more') {
          const extra = root.querySelector<HTMLElement>('.extra-nav');
          if (extra) {
            extra.hidden = !extra.hidden;
            root.querySelector('[data-page="more"]')?.setAttribute('aria-expanded', String(!extra.hidden));
          }
          return;
        }
        if (target !== page) history.push(page);
        page = target; tacticUi.pick = null; tacticUi.message = '';
        const extra = root.querySelector<HTMLElement>('.extra-nav');
        if (extra) extra.hidden = true;
        if (page === 'squad' || page === 'lineup') {
          selectedClub ||= data?.world.clubs[0]?.id ?? '';
        }
        render();
      };
    });
    bindManagementActions({ root, getData: () => data, setData: (next) => { data = next; }, render,
      setFinancePeriod: (period) => { financePeriod = period; },
      onJobAccepted: (clubId) => {
        if (!data) return;
        selectedClub = clubId; selections[clubId] = autoSelect(data.squadSelections?.[clubId]
          ?? { clubId, formation: '4-4-2', lineup: {}, substitutes: [] },
        data.players.filter((player) => player.clubId === clubId)).state;
        data.squadSelections = { ...data.squadSelections, [clubId]: selections[clubId] };
        currentLeague = data.world.clubs.find((club) => club.id === clubId)?.leagueId ?? currentLeague;
        history.length = 0; page = 'home'; render();
      },
      onNewCareer: () => { data = null; history.length = 0; page = 'new'; render(); } });
    root.querySelectorAll<HTMLButtonElement>('[data-squad-sort]').forEach((button) => {
      button.onclick = () => {
        const key = button.dataset.squadSort as SquadSortKey;
        squadSort = toggleSort(squadSort, key);
        render();
      };
    });
    root.querySelectorAll<HTMLElement>('[data-club]').forEach((element) => {
      element.onclick = () => { selectedClub = element.dataset.club ?? ''; page = 'detail'; render(); };
    });
    root.querySelectorAll<HTMLElement>('[data-player]').forEach((element) => {
      element.onclick = () => {
        selectedPlayer = element.dataset.player ?? '';
        if (page !== 'player') history.push(page);
        page = 'player';
        render();
      };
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
    bindTacticBoardActions({ root, getData: () => data, getSelectedClub: () => selectedClub, selections,
      ui: tacticUi, render });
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
    root.querySelectorAll<HTMLButtonElement>('[data-live-start]').forEach((button) =>
      button.addEventListener('click', () => {
        if (!data) return;
        const result = startLiveMatch(data, button.dataset.liveStart ?? '');
        if (!result.ok) { alert(result.message); return; }
        data = result.data; page = 'live-match'; render();
      }));
    bindLiveMatchActions({ root, getData: () => data, setData: (next) => { data = next; },
      render, showResult: () => { page = 'match-day'; } });
    bindTransferActions({ root, getData: () => data, setData: (next) => { data = next; },
      state: transferState, render, showMessage: (message) => alert(message) });
    bindTrainingActions(root, () => data, (next) => { data = next; }, render);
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
          const result = data!.career?.results[match.id] as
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
