import type { Player } from '../../data/generators/player';
import type { PlayerCardListing } from './squad';

export const MIN_ROSTER = 20;

/** Kendi oyuncunun kartında "Sözleşme yenile" yanındaki tek dokunuşluk liste düğmeleri. */
export function playerListingActions(player: Player, info: PlayerCardListing): string {
  if (player.loan) return '';
  const listing = info.listings.find((item) => item.playerId === player.id && item.status === 'listed');
  const blocked = info.windowClosed
    ? 'Transfer dönemi kapalı; listeye ekleme yalnız transfer döneminde yapılabilir.'
    : info.rosterSize <= MIN_ROSTER
    ? `Kadron ${info.rosterSize}/${MIN_ROSTER} alt sınırda; satış ve kiralamada kadro en az ${MIN_ROSTER} olmalı.`
    : '';
  const button = (kind: 'permanent' | 'loan'): string => {
    const label = kind === 'loan' ? 'Kiralık listesine ekle' : 'Transfer listesine ekle';
    if (listing?.kind === kind) {
      return `<button data-transfer-cancel="${listing.id}" data-unlist>Listeden çıkar `
        + `(${kind === 'loan' ? 'kiralık' : 'transfer'})</button>`;
    }
    const off = blocked ? ` disabled title="${blocked}"` : '';
    return `<button${off} data-list-player="${player.id}" data-list-kind="${kind}">${label}</button>`;
  };
  const status = listing
    ? `<p class="listing-state" data-listing-state>${listing.kind === 'loan' ? 'Kiralık' : 'Transfer'} listesinde. `
      + 'İstenen bedeli Transfer › Sat / Kirala listesinde ayarla.</p>'
    : blocked ? `<p class="listing-state warn" data-listing-state>${blocked}</p>` : '';
  return button('permanent') + button('loan') + status;
}
