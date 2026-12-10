import type { PersistedWorld } from '../../store/persistence';
import { incomingTransferOffers, listedTransferPlayers, openTransferNegotiations } from
  '../../store/projections/transfer-market';
import { visibleOverall } from '../../sim/world/squad/visibleRating';
import { transferHeader, transferMarketTab, type TransferUiState } from './transfer-market';

function money(value: number): string { return `${value.toLocaleString('tr-TR')} kr`; }
function closed(data: PersistedWorld): boolean {
  const week = data.career?.calendarWeek ?? data.career?.currentWeek ?? 0;
  return !((week >= 1 && week <= 9) || (week >= 17 && week <= 20));
}

function offersTab(data: PersistedWorld): string {
  const disabled = closed(data) ? 'disabled title="Transfer dönemi kapalı"' : '';
  const incoming = incomingTransferOffers(data).map((offer) => `<article class="transfer-row">`
    + `<div><strong>${offer.playerName}</strong><small>${offer.clubName} · ${money(offer.fee)} · `
    + `${offer.kind === 'loan' ? 'Kiralık' : 'Bonservis'} · Tur ${offer.round}/2</small></div>`
    + `<div class="transfer-actions"><button ${disabled} data-transfer-accept="${offer.id}" `
    + `data-testid="accept-offer-${offer.id}">Kabul et</button>`
    + `<button ${disabled} data-transfer-reject="${offer.id}">Reddet</button>`
    + `<button ${disabled} data-transfer-counter="${offer.id}" ${offer.round >= 2 ? 'disabled' : ''}>`
    + `Karşı teklif</button></div></article>`).join('');
  const outgoing = openTransferNegotiations(data).map((negotiation) => {
    const offer = data.career?.transferOffers?.find((item) => item.id === negotiation.offerId);
    const otherId = negotiation.fromClubId === data.career?.userClubId
      ? negotiation.toClubId : negotiation.fromClubId;
    const other = data.world.clubs.find((club) => club.id === otherId)?.name ?? 'Kulüp';
    return `<article class="transfer-row"><div><strong>${negotiation.playerName}</strong>`
      + `<small>${other} · ${money(offer?.fee ?? negotiation.lastFee)} · `
      + `Tur ${negotiation.rounds}/2 · `
      + `${negotiation.status === 'countered' ? 'Karşı teklif geldi' : 'Yanıt bekleniyor'}`
      + `</small></div><button ${disabled} data-transfer-cancel="${offer?.id ?? negotiation.offerId}">`
      + `İptal et</button></article>`;
  }).join('');
  return `<section><h2>Gelen teklifler</h2>${incoming || '<p>Bekleyen teklif yok.</p>'}</section>`
    + `<section><h2>Açık pazarlıklar</h2>${outgoing || '<p>Açık pazarlık yok.</p>'}</section>`;
}

function squadTab(data: PersistedWorld): string {
  const disabled = closed(data) ? 'disabled title="Transfer dönemi kapalı"' : '';
  const clubId = data.career?.userClubId;
  const players = data.players.filter((player) => player.clubId === clubId);
  const listings = listedTransferPlayers(data);
  const rows = players.map((player) => {
    const best = (Object.entries(player.positions) as [string, number][])
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0] ?? 'MC';
    const until = player.contract
      ? `${player.contract.until.season}. sezon · ${player.contract.until.week}. hafta`
      : 'Sözleşme yok';
    const targets = data.world.clubs.filter((club) => club.id !== clubId
      && data.players.filter((item) => item.clubId === club.id).length < 24);
    const listing = listings.find((item) => item.playerId === player.id);
    const listedLabel = listing
      ? `İlanda: ${listing.kind === 'loan' ? 'Kiralık' : 'Satış'}` : '';
    return `<article class="transfer-row" data-player-id="${player.id}">`
      + `<div><span class="position-badge">${best}</span> `
      + `<strong>${player.givenName} ${player.familyName}</strong><small>`
      + `${Math.floor(40 - player.birthDay / 52)} yaş · ${listedLabel} `
      + `<span class="overall-badge">${visibleOverall(player)}`
      + `</span> · ${money(player.marketValue)} · Bitiş: ${until}</small></div>`
      + `<div class="transfer-actions"><button ${disabled || listing ? 'disabled' : ''} `
      + `data-list-player="${player.id}" data-list-kind="permanent">`
      + `Satışa çıkar</button><button ${disabled || listing ? 'disabled' : ''} `
      + `data-list-player="${player.id}" data-list-kind="loan">`
      + `Kiralığa çıkar</button>`
      + `<select data-loan-target="${player.id}" aria-label="Kiralık hedef kulüp">${targets.map((club) =>
        `<option value="${club.id}">${club.name}</option>`).join('')}</select>`
      + `<input ${disabled} data-loan-fee="${player.id}" aria-label="Kiralık bedeli" type="number" min="0" value="0">`
      + `<button ${disabled} data-loan-out="${player.id}" ${targets.length ? '' : 'disabled'}>Kiralığa ver</button>`
      + (listing ? `<button ${disabled} data-transfer-cancel="${listing.listingId}">İlanı kaldır</button>` : '')
      + '</div></article>';
  }).join('');
  return `<div class="transfer-player-list">${rows}</div>`;
}

function historyTab(data: PersistedWorld): string {
  const entries = [...(data.career?.transferHistory ?? [])].reverse().map((entry) => {
    const player = data.players.find((item) => item.id === entry.playerId);
    const from = data.world.clubs.find((club) => club.id === entry.fromClubId)?.name ?? 'Serbest';
    const to = data.world.clubs.find((club) => club.id === entry.toClubId)?.name ?? 'Kulüp';
    const playerName = player ? `${player.givenName} ${player.familyName}` : 'Oyuncu';
    const kind = entry.kind === 'loan' ? 'Kiralık' : 'Bonservis';
    return `<article class="transfer-row"><strong>${playerName}</strong><span>${from} → ${to}</span>`
      + `<span>${kind} · ${money(entry.fee)}</span></article>`;
  }).join('');
  return entries || '<p>Henüz tamamlanmış transfer yok.</p>';
}

export function transferScreen(data: PersistedWorld, state: TransferUiState): string {
  const tabs = [['market', 'Pazar'], ['offers', 'Teklifler'], ['squad', 'Kadrom'], ['history', 'Geçmiş']] as const;
  const body = state.tab === 'market' ? transferMarketTab(data, state)
    : state.tab === 'offers' ? offersTab(data) : state.tab === 'squad' ? squadTab(data) : historyTab(data);
  const tabButtons = tabs.map(([key, label]) => `<button data-transfer-tab="${key}" `
    + `aria-pressed="${state.tab === key}" data-testid="transfer-tab-${key}">${label}</button>`).join('');
  return `<section class="transfer-screen" data-testid="transfer-screen"><header><div><p class="eyebrow">`
    + `KULÜP MERKEZİ</p><h1>Transfer</h1></div></header>${transferHeader(data)}`
    + `<nav class="tabs" aria-label="Transfer bölümleri">${tabButtons}</nav><div class="transfer-content">`
    + body + '</div></section>';
}

