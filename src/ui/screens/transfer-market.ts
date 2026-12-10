import { blockerList, buyBlockers, squadStatus } from './transfer-status';
import type { PersistedWorld } from '../../store/persistence';
import { transferMarket, userTransferBudget } from '../../store/projections/transfer-market';
import { visibleOverall } from '../../sim/world/squad/visibleRating';
import type { Position } from '../../data/generators/player';

export interface TransferUiState {
  tab: 'market' | 'offers' | 'squad' | 'history';
  query: string;
  position: Position | '';
  minAge: string;
  maxAge: string;
  minValue: string;
  maxValue: string;
  clubId: string;
  selectedPlayerId: string;
  sellPick: string;
  page: number;
}

export function defaultTransferUiState(): TransferUiState {
  return { tab: 'market', query: '', position: '', minAge: '', maxAge: '',
    minValue: '', maxValue: '', clubId: '', selectedPlayerId: '', sellPick: '', page: 0 };
}

export function transferWindowText(week: number): string {
  if (week >= 1 && week <= 9) return `Transfer dönemi açık: yaz, 9. hafta sonuna kadar (${10 - week} hafta)`;
  if (week >= 17 && week <= 20) return `Transfer dönemi açık: kış, 20. hafta sonuna kadar (${21 - week} hafta)`;
  if (week >= 21) return 'Transfer dönemi kapalı, sonraki pencere hafta 1 (sonraki sezon)';
  const next = week < 1 ? 1 : 17;
  return `Transfer dönemi kapalı, sonraki pencere hafta ${next}`;
}

function money(value: number): string {
  return `${value.toLocaleString('tr-TR')} kr`;
}

function matchingTransferPlayers(data: PersistedWorld, state: TransferUiState) {
  const filter = {
    ...(state.position ? { position: state.position } : {}),
    ...(state.minAge ? { minAge: Number(state.minAge) } : {}),
    ...(state.maxAge ? { maxAge: Number(state.maxAge) } : {}),
    ...(state.minValue ? { minValue: Number(state.minValue) } : {}),
    ...(state.maxValue ? { maxValue: Number(state.maxValue) } : {}),
    ...(state.clubId ? { clubId: state.clubId } : {}),
  };
  const firstPage = transferMarket(data, { ...filter, page: 0, pageSize: 100 });
  const pages = [firstPage.items];
  for (let page = 1; page * firstPage.pageSize < firstPage.total; page += 1) {
    pages.push(transferMarket(data, { ...filter, page, pageSize: 100 }).items);
  }
  return pages.flat().filter((player) => player.clubId !== data.career?.userClubId
    && player.clubId !== null
    && data.players.filter((item) => item.clubId === player.clubId).length > 20
    && player.name.toLocaleLowerCase('tr').includes(state.query.toLocaleLowerCase('tr')))
    .sort((a, b) => a.name.localeCompare(b.name, 'tr') || a.playerId.localeCompare(b.playerId));
}

export function filterTransferPlayers(data: PersistedWorld, state: TransferUiState) {
  const matches = matchingTransferPlayers(data, state);
  return matches.slice(state.page * 50, (state.page + 1) * 50);
}

function marketRows(data: PersistedWorld, state: TransferUiState): string {
  const players = filterTransferPlayers(data, state);
  const rows = players.map((player) => {
    const best = player.positions[0]?.position ?? 'MC';
    const rawPlayer = data.players.find((item) => item.id === player.playerId)!;
    return `<button class="transfer-player-row" data-transfer-player="${player.playerId}" `
      + `data-market-value="${player.marketValue}" data-testid="transfer-player-${player.playerId}">`
      + `<span class="position-badge">${best}</span>`
      + `<span>${player.name}<small>${player.clubName}</small></span><span>${player.age} yaş</span>`
      + `<span class="overall-badge">${visibleOverall(rawPlayer)}</span>`
      + `<strong>${money(player.marketValue)}</strong></button>`;
  }).join('');
  return rows || '<p class="empty-state">Bu filtrelerle oyuncu bulunamadı.</p>';
}

function selectedPlayer(data: PersistedWorld, playerId: string): string {
  const player = data.players.find((item) => item.id === playerId);
  if (!player) return '';
  const clubName = data.world.clubs.find((club) => club.id === player.clubId)?.name ?? 'Serbest oyuncu';
  const until = player.contract
    ? `${player.contract.until.season}. sezon, ${player.contract.until.week}. hafta`
    : 'Sözleşmesi yok';
  const { blocking, warnings } = buyBlockers(squadStatus(data), player);
  const closed = blocking.length > 0;
  return `<article class="card transfer-player-detail" data-testid="transfer-selected-player">`
    + `<h2>${player.givenName} ${player.familyName}</h2><p>${clubName} · `
    + `${Math.floor(40 - player.birthDay / 52)} yaş · Görünür güç `
    + `<span class="overall-badge">${visibleOverall(player)}</span></p>`
    + `<p>Piyasa değeri: <strong>${money(player.marketValue)}</strong> · Sözleşme: ${until}</p>`
    + `<form data-transfer-offer><label>Teklif türü<select name="kind"><option value="permanent">Bonservis</option>`
    + `<option value="loan">Kiralık</option></select></label>`
    + `<label>Bedel (kr)<input name="fee" type="number" min="0" step="1" `
    + `value="${player.marketValue}" required></label>`
    + `<label>Haftalık maaş (kr)<input name="wage" type="number" min="0" step="1" `
    + `value="${player.contract?.wageWeekly ?? 0}" required></label>`
    + `<button class="primary" data-testid="make-transfer-offer" ${closed ? 'disabled' : ''}>Teklif yap</button>`
    + blockerList(blocking) + blockerList(warnings, 'warn') + '</form></article>';
}

export function transferMarketTab(data: PersistedWorld, state: TransferUiState): string {
  const total = matchingTransferPlayers(data, state).length;
  const clubs = data.world.clubs.map((club) => `<option value="${club.id}" `
    + `${state.clubId === club.id ? 'selected' : ''}>${club.name}</option>`).join('');
  const positions: Position[] = ['GK', 'DC', 'DL', 'DR', 'DM', 'MC', 'ML', 'MR', 'AMC', 'ST'];
  return `<div class="transfer-filters"><label>Oyuncu ara<input data-transfer-filter="query" `
    + `value="${state.query}" placeholder="İsim"></label><label>Mevki<select data-transfer-filter="position">`
    + `<option value="">Tümü</option>${positions.map((position) => `<option ${state.position === position
      ? 'selected' : ''}>${position}</option>`).join('')}</select></label>`
    + `<label>Yaş min<input data-transfer-filter="minAge" type="number" value="${state.minAge}"></label>`
    + `<label>Yaş maks<input data-transfer-filter="maxAge" type="number" value="${state.maxAge}"></label>`
    + `<label>Değer min<input data-transfer-filter="minValue" type="number" value="${state.minValue}"></label>`
    + `<label>Değer maks<input data-transfer-filter="maxValue" type="number" value="${state.maxValue}"></label>`
    + `<label>Kulüp<select data-transfer-filter="clubId"><option value="">Tüm kulüpler</option>${clubs}`
    + `</select></label></div><div class="transfer-player-list" data-testid="transfer-market-list">`
    + marketRows(data, state) + '</div>'
    + `<div class="transfer-pagination"><button data-market-page="${state.page - 1}" `
    + `${state.page <= 0 ? 'disabled' : ''}>Önceki</button><span>Sayfa ${state.page + 1}</span>`
    + `<button data-market-page="${state.page + 1}" `
    + `${(state.page + 1) * 50 >= total ? 'disabled' : ''}>Sonraki</button></div>`
    + selectedPlayer(data, state.selectedPlayerId);
}

export function transferHeader(data: PersistedWorld): string {
  const week = data.career?.calendarWeek ?? data.career?.currentWeek ?? 0;
  const club = data.world.clubs.find((item) => item.id === data.career?.userClubId);
  const payroll = data.players.filter((player) => player.clubId === club?.id && player.contract)
    .reduce((sum, player) => sum + (player.contract?.wageWeekly ?? 0), 0);
  return `<section class="card transfer-summary"><strong>Transfer bütçesi: `
    + `${money(userTransferBudget(data))}</strong><span>${transferWindowText(week)}</span>`
    + `<small>Haftalık maaş: ${money(payroll)} / ${money(club?.wageBudgetWeekly ?? 0)}</small></section>`;
}
