import { playUserMatch } from '../../store/commands/match-day';
import type { PersistedWorld } from '../../store/persistence';

interface MatchActionContext {
  root: HTMLElement;
  getData: () => PersistedWorld | null;
  setData: (data: PersistedWorld) => void;
  getSelectedClub: () => string;
  render: () => void;
  showError: (message: string) => void;
}

interface Fixture {
  id: string;
  homeClubId: string;
  awayClubId: string;
}

function userFixture(data: PersistedWorld, clubId: string): Fixture | undefined {
  const week = data.career?.currentWeek ?? 0;
  return Object.entries(data.fixtures).flatMap(([leagueId, value]) => {
    const rounds = value as Fixture[][];
    return (rounds[week] ?? []).map((fixture) => ({
      ...fixture,
      id: `${leagueId}:${fixture.id}`,
    }));
  }).find((fixture) => fixture.homeClubId === clubId || fixture.awayClubId === clubId);
}

export function bindMatchActions(context: MatchActionContext): void {
  const { root, getData, setData, getSelectedClub, render, showError } = context;
  const button = root.querySelector<HTMLButtonElement>('#play-match');
  button?.addEventListener('click', () => {
    if (button.disabled) return;
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    const status = root.querySelector<HTMLElement>('#match-status');
    if (status) status.textContent = 'Haftanın maçları oynatılıyor…';
    const data = getData();
    if (!data) return;
    const fixture = userFixture(data, getSelectedClub());
    if (!fixture) return;
    const result = playUserMatch(data, fixture.id);
    if (!result.ok) {
      button.disabled = false;
      button.setAttribute('aria-busy', 'false');
      if (status) status.textContent = result.message;
      showError(result.message);
      return;
    }
    setData(result.data);
    render();
  });
}
