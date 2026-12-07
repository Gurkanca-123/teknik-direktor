import { advanceWeek, playUserMatch } from '../../store/commands/match-day';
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
  root.querySelector('#play-match')?.addEventListener('click', () => {
    const data = getData();
    if (!data) return;
    const fixture = userFixture(data, getSelectedClub());
    if (!fixture) return;
    const result = playUserMatch(data, fixture.id);
    if (!result.ok) {
      showError(result.message);
      return;
    }
    setData(result.data);
    render();
  });

  root.querySelector('#advance-week')?.addEventListener('click', () => {
    const data = getData();
    if (!data) return;
    const result = advanceWeek(data);
    if (!result.ok) {
      showError(result.message);
      return;
    }
    setData(result.data);
    render();
  });
}
