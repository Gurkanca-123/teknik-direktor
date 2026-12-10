import { randomSeed } from '../../shared/random';
import type { PersistedWorld } from '../../store/persistence';
import type { SquadSelection } from '../../sim/world/squad';
import { createDefaultTacticPackage } from '../../sim/world/squad/tactics';
import { newCareerScreen } from './new-career';
import { standingsScreen } from './standings';
import { clubsScreen } from './clubs';
import { clubDetailScreen } from './club-detail';
import { fixturesScreen } from './fixtures';
import { saveSlots } from './save-slots';
import { squadScreen, playerCardScreen } from './squad';
import { lineupScreen } from './lineup';
import { tacticsScreen } from './tactics';
import type { TacticBoardUi } from './tactics-board';
import { matchDayScreen } from './match-day';
import { cupScreen } from './cup';
import { homeScreen } from './home';
import { liveMatchScreen } from './live-match';
import { transferScreen } from './transfer';
import { trainingScreen } from './training';
import type { TransferUiState } from './transfer-market';
import type { SquadSortKey, SortDirection } from './squad-sort';
import { financeScreen, type FinancePeriod } from './finance';
import { gameOverScreen } from './game-over';
import { managementScreen } from './management-screen';
import { settingsScreen } from './settings';

export interface ScreenRouterState {
  root: HTMLElement;
  data: PersistedWorld | null;
  page: string;
  selectedClub: string;
  selectedPlayer: string;
  currentLeague: string;
  selections: Record<string, SquadSelection>;
  tacticDrafts: Record<string, ReturnType<typeof createDefaultTacticPackage>>;
  lineupError: string;
  nav: string;
  squadSort?: { key: SquadSortKey; direction: SortDirection } | null;
  transferState: TransferUiState;
  financePeriod?: FinancePeriod;
  tacticUi?: TacticBoardUi;
}

export function renderScreen(state: ScreenRouterState): void {
  const { root, data, page, nav } = state;
  const slots = saveSlots(data);
  if (data?.career?.management?.status === 'dismissed') {
    root.innerHTML = gameOverScreen(data);
    return;
  }
  if (page === 'new') root.innerHTML = newCareerScreen(randomSeed().toString());
  else if (data && page === 'club-select') {
    root.innerHTML = `<section class="welcome"><h1>Kulübünü seç</h1>
      <label for="user-club">Yöneteceğin kulüp</label><select id="user-club">${data.world.clubs.map((club) =>
        `<option value="${club.id}" data-roster-size="${data.players.filter((player) =>
          player.clubId === club.id).length}">${club.name}</option>`).join('')}</select>
      <button id="confirm-club" class="primary">Kulübü seç ve devam et</button></section>${slots}`;
  } else if (data && page === 'home') root.innerHTML = homeScreen(data);
  else if (data && page === 'table') {
    root.innerHTML = standingsScreen(data, state.currentLeague, slots);
  } else if (data && page === 'clubs') root.innerHTML = clubsScreen(data.world, nav, slots);
  else if (data && page === 'detail') {
    root.innerHTML = clubDetailScreen(data, state.selectedClub, nav, slots);
  } else if (data && page === 'squad') {
    root.innerHTML = squadScreen(data, state.selectedClub || data.world.clubs[0]!.id, nav,
      state.squadSort);
  } else if (data && page === 'player') {
    const player = data.players.find((item) => item.id === state.selectedPlayer);
    if (player) root.innerHTML = playerCardScreen(player, nav,
      data.career?.season ?? 1, data.career?.calendarWeek ?? data.career?.currentWeek ?? 0,
      data.career?.contractOffers ?? [], data.career?.userClubId,
      data.career?.playerHistory?.[player.id] ?? []);
  } else if (data && page === 'lineup') {
    state.selectedClub = data.career?.userClubId
      ?? (state.selectedClub || data.world.clubs[0]!.id);
    const selection = state.selections[state.selectedClub] ?? {
      clubId: state.selectedClub,
      formation: '4-4-2' as const,
      lineup: {},
      substitutes: [],
    };
    state.selections[state.selectedClub] = selection;
    root.innerHTML = lineupScreen(data, state.selectedClub, selection, state.lineupError, nav);
  } else if (data && page === 'tactics') {
    state.selectedClub = data.career?.userClubId
      ?? (state.selectedClub || data.world.clubs[0]!.id);
    const tactic = state.tacticDrafts[state.selectedClub]
      ?? data.tacticalPackages?.[state.selectedClub]
      ?? createDefaultTacticPackage(state.selectedClub);
    root.innerHTML = tacticsScreen(data, state.selectedClub, tactic, nav, state.tacticUi);
  } else if (data && page === 'match-day') {
    state.selectedClub = data.career?.userClubId
      ?? (state.selectedClub || data.world.clubs[0]!.id);
    root.innerHTML = matchDayScreen(data, state.selectedClub, nav);
  } else if (data && page === 'live-match' && data.career?.liveMatch) {
    root.innerHTML = liveMatchScreen(data, data.career.liveMatch);
  } else if (data && page === 'cup') {
    root.innerHTML = cupScreen(data, data.career?.userClubId ?? state.selectedClub, nav);
  } else if (data && page === 'transfer') {
    root.innerHTML = transferScreen(data, state.transferState);
  } else if (data && page === 'training') {
    root.innerHTML = trainingScreen(data, nav);
  } else if (data && page === 'finance') {
    root.innerHTML = financeScreen(data, state.financePeriod);
  } else if (data && page === 'management') {
    root.innerHTML = managementScreen(data);
  } else if (data && page === 'settings') {
    root.innerHTML = settingsScreen(data);
  } else if (data) root.innerHTML = fixturesScreen(data, nav, slots);
}
