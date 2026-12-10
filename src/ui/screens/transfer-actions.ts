import { cancel, counterOffer, listPlayer, makeOffer, respondToOffer, setAskingPrice } from '../../store/commands';
import type { PersistedWorld } from '../../store/persistence';
import type { TransferUiState } from './transfer-market';

export interface TransferActionOptions {
  root: HTMLElement;
  getData: () => PersistedWorld | null;
  setData: (data: PersistedWorld) => void;
  state: TransferUiState;
  render: () => void;
  showMessage: (message: string) => void;
}

export function bindTransferActions(options: TransferActionOptions): void {
  const { root, getData, setData, state, render, showMessage } = options;
  const run = (command: (data: PersistedWorld, id: string) => ReturnType<typeof cancel>): void => {
    const data = getData();
    if (!data) return;
    const id = `transfer-ui-${data.career?.transferCommandIds?.length ?? 0}`;
    const result = command(data, id);
    if (!result.ok) { showMessage(result.message); return; }
    setData(result.data);
    render();
  };

  root.querySelectorAll<HTMLButtonElement>('[data-transfer-tab]').forEach((button) => {
    button.onclick = () => { state.tab = button.dataset.transferTab as TransferUiState['tab']; render(); };
  });
  root.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[data-transfer-filter]').forEach((input) => {
    input.onchange = () => {
      const key = input.dataset.transferFilter as keyof TransferUiState;
      (state[key] as string) = input.value;
      state.page = 0;
      render();
    };
  });
  root.querySelectorAll<HTMLButtonElement>('[data-market-page]').forEach((button) => {
    button.onclick = () => { state.page = Math.max(0, Number(button.dataset.marketPage)); render(); };
  });
  root.querySelectorAll<HTMLButtonElement>('[data-transfer-player]').forEach((button) => {
    button.onclick = () => { state.selectedPlayerId = button.dataset.transferPlayer ?? ''; render(); };
  });
  root.querySelector<HTMLFormElement>('[data-transfer-offer]')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement;
    const values = new FormData(form);
    const data = getData();
    if (!data) return;
    const id = `transfer-ui-${data.career?.transferCommandIds?.length ?? 0}`;
    const result = makeOffer(data, { commandId: id, playerId: state.selectedPlayerId,
      fee: Number(values.get('fee')), wageWeekly: Number(values.get('wage')),
      kind: values.get('kind') === 'loan' ? 'loan' : 'permanent' });
    if (!result.ok) { showMessage(result.message); return; }
    setData(result.data);
    state.tab = 'offers';
    render();
  });
  root.querySelectorAll<HTMLButtonElement>('[data-transfer-accept]').forEach((button) => {
    button.onclick = () => run((data, id) => respondToOffer(data, id, button.dataset.transferAccept ?? '', 'accept'));
  });
  root.querySelectorAll<HTMLButtonElement>('[data-transfer-reject]').forEach((button) => {
    button.onclick = () => run((data, id) => respondToOffer(data, id, button.dataset.transferReject ?? '', 'reject'));
  });
  root.querySelectorAll<HTMLButtonElement>('[data-transfer-cancel]').forEach((button) => {
    button.onclick = () => run((data, id) => cancel(data, id, button.dataset.transferCancel ?? ''));
  });
  root.querySelectorAll<HTMLButtonElement>('[data-transfer-counter]').forEach((button) => {
    button.onclick = () => {
      const data = getData();
      const id = button.dataset.transferCounter ?? '';
      const offer = data?.career?.transferOffers?.find((item) => item.id === id);
      const fee = Number(window.prompt('Karşı teklif bedeli (kr):', String(offer?.fee ?? 0)));
      if (!Number.isSafeInteger(fee) || fee < 0) return;
      run((current, commandId) => counterOffer(current, { commandId,
        playerId: offer?.playerId ?? '', fee,
        ...(offer ? { wageWeekly: offer.wageWeekly } : {}) }));
    };
  });
  root.querySelectorAll<HTMLButtonElement>('[data-list-player]').forEach((button) => {
    button.onclick = () => run((data, id) => listPlayer(data, id,
      button.dataset.listPlayer ?? '', button.dataset.listKind === 'loan' ? 'loan' : 'permanent'));
  });
  root.querySelectorAll<HTMLButtonElement>('[data-sell-pick]').forEach((card) => {
    card.onclick = () => {
      const id = card.dataset.sellPick ?? '';
      state.sellPick = state.sellPick === id ? '' : id;
      render();
    };
  });
  root.querySelectorAll<HTMLButtonElement>('[data-listing-save]').forEach((button) => {
    button.onclick = () => {
      const listingId = button.dataset.listingSave ?? '';
      const input = root.querySelector<HTMLInputElement>(`[data-listing-price="${listingId}"]`);
      run((data, id) => setAskingPrice(data, id, listingId, Math.round(Number(input?.value ?? 0))));
    };
  });
}
