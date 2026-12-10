import { recordPlayerHistory } from '../../sim/world/player-history';
import type { PersistedWorld } from '../../store/persistence';
import { offerContractRenewal, respondToContractOffer, acceptJobOffer } from '../../store/commands';
import type { FinancePeriod } from './finance';
import { createManagementState } from '../../sim/world/management/objectives';

export interface ManagementActionHooks {
  root: HTMLElement;
  getData: () => PersistedWorld | null;
  setData: (data: PersistedWorld) => void;
  render: () => void;
  setFinancePeriod: (period: FinancePeriod) => void;
  onJobAccepted: (clubId: string) => void;
  onNewCareer: () => void;
}

function commandId(data: PersistedWorld, prefix: string): string {
  const career = data.career;
  return `${prefix}-${career?.season ?? 0}-${career?.calendarWeek ?? 0}-`
    + `${career?.managementCommandIds?.length ?? 0}`;
}

function showStatus(root: HTMLElement, message: string): void {
  const status = root.querySelector<HTMLElement>('[data-contract-error]');
  if (status) status.textContent = message;
  else alert(message);
}

function bindContractActions(hooks: ManagementActionHooks): void {
  const { root, getData, setData, render } = hooks;
  root.querySelectorAll<HTMLButtonElement>('[data-contract-open]').forEach((button) => {
    button.onclick = () => {
      const dialog = root.querySelector<HTMLElement>(`[data-contract-dialog="${button.dataset.contractOpen}"]`);
      if (dialog) dialog.hidden = !dialog.hidden;
    };
  });
  root.querySelectorAll<HTMLFormElement>('[data-contract-form]').forEach((form) => {
    form.onsubmit = (event) => {
      event.preventDefault();
      const data = getData();
      if (!data) return;
      const values = new FormData(form);
      const result = offerContractRenewal(data, { commandId: commandId(data, 'contract-ui'),
        playerId: form.dataset.contractForm ?? '', years: Number(values.get('years')),
        wageWeekly: Number(values.get('wage')) });
      if (!result.ok) { showStatus(root, result.message); return; }
      setData(result.data); render();
    };
  });
  root.querySelectorAll<HTMLButtonElement>('[data-contract-respond]').forEach((button) => {
    button.onclick = () => {
      const data = getData();
      if (!data) return;
      const result = respondToContractOffer(data, commandId(data, 'contract-ui'),
        button.dataset.contractOffer ?? '', button.dataset.contractRespond as 'accept' | 'reject');
      if (!result.ok) { showStatus(root, result.message); return; }
      setData(result.data); render();
    };
  });
}

export function bindManagementActions(hooks: ManagementActionHooks): void {
  const { root, getData, setData } = hooks;
  root.querySelectorAll<HTMLButtonElement>('[data-finance-period]').forEach((button) => {
    button.onclick = () => {
      hooks.setFinancePeriod(button.dataset.financePeriod === 'season' ? 'season' : 'week');
      hooks.render();
    };
  });
  bindContractActions(hooks);
  root.querySelectorAll<HTMLButtonElement>('[data-accept-job]').forEach((button) => {
    button.onclick = () => {
      const data = getData();
      if (!data) return;
      const result = acceptJobOffer(data, commandId(data, 'job-ui'), button.dataset.acceptJob ?? '');
      if (!result.ok) { alert(result.message); return; }
      setData(result.data);
      hooks.onJobAccepted(result.data.career?.userClubId ?? '');
    };
  });
  root.querySelector<HTMLButtonElement>('[data-new-career]')?.addEventListener('click', hooks.onNewCareer);
}

/** Kulüp seçilince yönetim durumu ve sezon finans açılışı kurulur. */
export function withManagedCareer(data: PersistedWorld, clubId: string): PersistedWorld {
  const club = data.world.clubs.find((item) => item.id === clubId);
  const league = club && data.world.leagues.find((item) => item.id === club.leagueId);
  if (!club || !league || !data.career) return data;
  const season = data.career.season;
  const week = data.career.calendarWeek ?? data.career.currentWeek;
  return recordPlayerHistory({ ...data, career: { ...data.career, userClubId: clubId,
    management: createManagementState(club, league, season, data.world.clubs, data.players),
    finances: { lastTick: null, ledger: [], seasons: data.world.clubs.map((item) => ({
      clubId: item.id, season, openingBalance: item.balance, income: 0, expenses: 0, totals: {},
    })) } } }, season, week);
}
