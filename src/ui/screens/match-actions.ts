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

export function bindMatchActions(context: MatchActionContext): void {
  const { root, getData, setData, render, showError } = context;
  const button = root.querySelector<HTMLButtonElement>('#play-match');
  button?.addEventListener('click', () => {
    if (button.disabled) return;
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    const status = root.querySelector<HTMLElement>('#match-status');
    if (status) status.textContent = 'Haftanın maçları oynatılıyor…';
    const data = getData();
    if (!data) return;
    const result = playUserMatch(data);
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
