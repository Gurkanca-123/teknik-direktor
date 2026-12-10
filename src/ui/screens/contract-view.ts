import type { Player } from '../../data/generators/player';
import type { ContractOffer } from '../../sim/world/management';
import { CONTRACT_MAX_YEARS, requestedWeeklyWage } from '../../sim/world/management';

export const CONTRACT_WARNING_WEEKS = 23;
const money = (amount: number): string => `${amount.toLocaleString('tr-TR')} kr`;

/** formHistory ham değeri (not − 6) × 20; kullanıcıya 1–10 maç notu olarak döner.
 * 0 = oynamadı/boş kayıt (tam 6,0 not da 0'a düşer; gösterilmez). */
export function matchNotes(player: Pick<Player, 'formHistory'>, count = 5): string[] {
  return Array.from(player.formHistory).filter((raw) => raw !== 0).slice(-count)
    .map((raw) => Math.max(1, Math.min(10, 6 + raw / 20)).toLocaleString('tr-TR',
      { minimumFractionDigits: 1, maximumFractionDigits: 1 }));
}

export function contractWeeksLeft(player: Player, season: number, week: number): number | null {
  if (!player.contract) return null;
  return (player.contract.until.season - season) * 46 + player.contract.until.week - week;
}

export function contractMeta(player: Player, season: number, week: number): string {
  if (!player.contract) return 'Sözleşmesiz';
  const remaining = contractWeeksLeft(player, season, week) ?? -1;
  return `${money(player.contract.wageWeekly)}/hafta · Sözleşme `
    + `${player.contract.until.season}. sezon ${player.contract.until.week}. hafta`
    + (remaining >= 0 && remaining <= CONTRACT_WARNING_WEEKS
      ? ` <span class="contract-warning">Son ${CONTRACT_WARNING_WEEKS} hafta</span>` : '');
}

function negotiationMarkup(player: Player, offers: readonly ContractOffer[]): string {
  const own = offers.filter((offer) => offer.playerId === player.id);
  const active = own.find((offer) => offer.status === 'pending' || offer.status === 'countered');
  if (active) {
    return `<p data-contract-result>Oyuncunun karşı teklifi: ${money(active.wageWeekly)}/hafta · `
      + `${active.years} yıl</p><div class="contract-actions">`
      + `<button data-contract-respond="accept" data-contract-offer="${active.id}">Karşı teklifi kabul et</button>`
      + `<button data-contract-respond="reject" data-contract-offer="${active.id}">Reddet</button></div>`;
  }
  const last = own.at(-1);
  if (!last) return '<p data-contract-result>Henüz sözleşme görüşmesi yok.</p>';
  const status = last.status === 'accepted' ? 'Sözleşme imzalandı' : 'Görüşme reddedildi';
  return `<p data-contract-result>${status} · ${money(last.wageWeekly)}/hafta · ${last.years} yıl</p>`;
}

export function contractSection(player: Player, season: number, week: number,
  offers: readonly ContractOffer[], ownPlayer: boolean, extraActions = ''): string {
  const head = `<section><h2>Sözleşme</h2><p>Piyasa değeri: ${money(player.marketValue)}</p>`
    + `<p>${contractMeta(player, season, week)}</p>`;
  if (!ownPlayer || !player.contract || player.loan) return `${head}${extraActions}</section>`;
  const open = offers.some((offer) => offer.playerId === player.id);
  const demand = requestedWeeklyWage(player);
  const years = Array.from({ length: Math.min(3, CONTRACT_MAX_YEARS) }, (_, index) =>
    `<option value="${index + 1}"${index === 1 ? ' selected' : ''}>${index + 1}</option>`).join('');
  return `${head}<div class="contract-actions"><button data-contract-open="${player.id}">Sözleşme yenile</button>`
    + `${extraActions}</div><div class="contract-dialog" data-contract-dialog="${player.id}"${open ? '' : ' hidden'}>`
    + `<h3>Sözleşme yenileme</h3><p>Oyuncunun beklentisi: yaklaşık ${money(demand)}/hafta</p>`
    + negotiationMarkup(player, offers)
    + `<form data-contract-form="${player.id}"><label>Süre (yıl)<select name="years">${years}</select></label>`
    + `<label>Haftalık maaş (kr)<input name="wage" type="number" min="100" step="50" `
    + `value="${player.contract.wageWeekly}"></label><button class="primary">Teklif gönder</button>`
    + '<small data-contract-error role="status"></small></form></div></section>';
}
