import { blockerList, sellBlockers, squadStatus } from './transfer-status';
import type { PersistedWorld } from '../../store/persistence';
import type { Player } from '../../data/generators/player';
import { visibleOverall } from '../../sim/world/squad/visibleRating';
import { defaultBoardUi, pitchMarkup } from './tactics-board';
import type { TransferUiState } from './transfer-market';

const money = (value: number): string => `${value.toLocaleString('tr-TR')} kr`;

function bestPosition(player: Player): string {
  return (Object.entries(player.positions) as [string, number][])
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0] ?? 'MC';
}

function listButtons(player: Player, disabled: string, listed: boolean): string {
  const off = disabled || listed ? 'disabled' : '';
  return `<button ${off} data-list-player="${player.id}" data-list-kind="permanent">Satışa çıkar</button>`
    + `<button ${off} data-list-player="${player.id}" data-list-kind="loan">Kiralığa çıkar</button>`;
}

/** "Kadrom" sekmesi: kadro sahada (dokun-seç), tek dokunuşla ilana ekleme, fiyat liste ekranında. */
export function sellTab(data: PersistedWorld, state: TransferUiState, windowClosed: boolean): string {
  const clubId = data.career?.userClubId;
  const players = data.players.filter((player) => player.clubId === clubId);
  const status = squadStatus(data);
  const sellIssues = sellBlockers({ ...status, windowOpen: !windowClosed });
  const disabled = sellIssues.length ? `disabled title="${sellIssues[0]}"` : '';
  const listings = (data.career?.transferListings ?? []).filter((item) => item.status === 'listed');
  const listedIds = new Set(listings.map((item) => item.playerId));
  const selection = clubId ? data.squadSelections?.[clubId] : undefined;
  const picked = players.find((player) => player.id === state.sellPick);
  const pitch = selection ? pitchMarkup(selection, players, defaultBoardUi(), false,
    { picked: state.sellPick, listed: listedIds }) : '';
  const bar = picked
    ? `<div class="sell-bar" data-sell-bar><span><b>${picked.givenName} ${picked.familyName}</b> · `
      + `${money(picked.marketValue)}</span>${listButtons(picked, disabled, listedIds.has(picked.id))}</div>`
    : '<p class="sell-bar hint" data-sell-bar>Sahadaki bir oyuncuya dokun ya da aşağıdan seç.</p>';
  const listRows = listings.map((listing) => {
    const player = players.find((item) => item.id === listing.playerId);
    if (!player) return '';
    const price = listing.askingPrice ?? player.marketValue;
    return `<article class="transfer-row listing-row" data-listing-row="${listing.id}"><div>`
      + `<strong>${player.givenName} ${player.familyName}</strong>`
      + `<small>${listing.kind === 'loan' ? 'Kiralık' : 'Satış'} · `
      + `değer ${money(player.marketValue)}</small></div>`
      + `<div class="transfer-actions"><label class="price-box">İstenen (kr)<input ${disabled} type="number" min="0" `
      + `step="100" value="${price}" data-listing-price="${listing.id}"></label>`
      + `<button ${disabled} data-listing-save="${listing.id}">Kaydet</button>`
      + `<button ${disabled} data-transfer-cancel="${listing.id}">Kaldır</button></div></article>`;
  }).join('');
  const rows = players.map((player) => `<article class="transfer-row" data-player-id="${player.id}">`
    + `<div><span class="position-badge">${bestPosition(player)}</span> <strong>${player.givenName} `
    + `${player.familyName}</strong><small><span class="overall-badge">${visibleOverall(player)}</span> · `
    + `${money(player.marketValue)}${listedIds.has(player.id) ? ' · İlanda' : ''}</small></div>`
    + `<div class="transfer-actions">${listButtons(player, disabled, listedIds.has(player.id))}</div></article>`)
    .join('');
  return blockerList(sellIssues) + `<section class="sell-pitch">${pitch}${bar}</section>`
    + `<section class="listing-list" data-listing-list><h2>İlan listem <small>${listings.length}</small></h2>`
    + `${listRows || '<p>Listede oyuncu yok. Bir oyuncuyu tek dokunuşla ekle.</p>'}</section>`
    + `<section><h2>Tüm kadro</h2><div class="transfer-player-list">${rows}</div></section>`;
}
