import type { PersistedWorld } from '../../store/persistence';
import type { LedgerCategory } from '../../sim/world/economy';
import { cashProjection, financeChart, weeklyFlows } from './finance-chart';

export type FinancePeriod = 'week' | 'season';
const labels: Record<string, string> = {
  ticket: 'Bilet ve stadyum', broadcast: 'Yayın', sponsor: 'Sponsor',
  'league-prize': 'Lig ödülü', 'cup-prize': 'Kupa ödülü', wages: 'Maaşlar',
  transfer: 'Bonservis', loan: 'Kiralama', 'transfer-sales': 'Transfer satışları',
  'loan-income': 'Kiralama gelirleri',
};
const income: LedgerCategory[] = ['ticket', 'broadcast', 'sponsor', 'league-prize', 'cup-prize'];
const money = (amount: number): string => `${amount.toLocaleString('tr-TR')} kr`;

export function financeProjection(data: PersistedWorld, period: FinancePeriod) {
  const clubId = data.career?.userClubId ?? '';
  const club = data.world.clubs.find((item) => item.id === clubId);
  const season = data.career?.season ?? 1;
  const allLedger = (data.career?.finances?.ledger ?? []).filter((entry) => entry.clubId === clubId);
  const seasonLedger = allLedger.filter((entry) => entry.season === season);
  // Haftalık görünüm, kaydı olan son haftayı gösterir (hafta işlemleri hafta kapanırken yazılır).
  const week = seasonLedger.reduce((max, entry) => Math.max(max, entry.week),
    seasonLedger.length ? 0 : data.career?.calendarWeek ?? data.career?.currentWeek ?? 0);
  const ledger = allLedger.filter((entry) => period === 'season'
    ? entry.season === season : entry.season === season && entry.week === week);
  const totals = (categories: string[]): Record<string, number> => Object.fromEntries(categories.map((category) =>
    [category, ledger.filter((entry) => entry.category === category)
      .reduce((sum, entry) => sum + Math.abs(entry.amount), 0)]));
  const incomeTotals: Record<string, number> = { ...totals(income), 'transfer-sales': ledger.filter((entry) =>
    entry.category === 'transfer' && entry.amount > 0).reduce((sum, entry) => sum + entry.amount, 0),
  'loan-income': ledger.filter((entry) => entry.category === 'loan' && entry.amount > 0)
    .reduce((sum, entry) => sum + entry.amount, 0) };
  const expenseTotals: Record<string, number> = { wages: totals(['wages']).wages ?? 0,
    transfer: ledger.filter((entry) => entry.category === 'transfer' && entry.amount < 0)
      .reduce((sum, entry) => sum + Math.abs(entry.amount), 0),
    loan: ledger.filter((entry) => entry.category === 'loan' && entry.amount < 0)
      .reduce((sum, entry) => sum + Math.abs(entry.amount), 0) };
  const rosterValue = data.players.filter((player) => player.clubId === clubId)
    .reduce((sum, player) => sum + player.marketValue, 0);
  const spent = seasonLedger.filter((entry) => entry.category === 'transfer' && entry.amount < 0)
    .reduce((sum, entry) => sum + Math.abs(entry.amount), 0);
  const payroll = data.players.filter((player) => player.clubId === clubId && player.contract)
    .reduce((sum, player) => sum + (player.contract?.wageWeekly ?? 0), 0);
  const periodIncome = ledger.reduce((sum, entry) => sum + Math.max(0, entry.amount), 0);
  const periodExpenses = ledger.reduce((sum, entry) => sum + Math.max(0, -entry.amount), 0);
  return { club, ledger: ledger.slice(-12).reverse(), income: incomeTotals, expenses: expenseTotals,
    transferSpent: spent, payroll, rosterValue, period, periodIncome, periodExpenses, week };
}

export function financeScreen(data: PersistedWorld, period: FinancePeriod = 'week'): string {
  const model = financeProjection(data, period);
  const club = model.club;
  if (!club) return '<section class="finance-screen"><h1>Finans</h1><p>Kulüp bulunamadı.</p></section>';
  const flows = weeklyFlows(data.career?.finances?.ledger ?? [], club.id, data.career?.season ?? 1);
  const calendarWeek = data.career?.calendarWeek ?? data.career?.currentWeek ?? 0;
  const projection = cashProjection(flows, club.balance, Math.max(calendarWeek, model.week));
  const bar = (label: string, value: number, max: number) => `<div class="budget-line"><span>${label}</span>`
    + `<b class="budget-track"><i style="width:${Math.min(100, max ? value / max * 100 : 0)}%"></i></b>`
    + `<strong>${money(value)}</strong></div>`;
  const rows = (items: Record<string, number>) => Object.entries(items).map(([category, amount]) =>
    `<p><span>${labels[category] ?? category}</span><b>${money(amount)}</b></p>`).join('');
  return `<section class="finance-screen"><header><div><p class="eyebrow">KULÜP MERKEZİ</p><h1>Finans</h1></div>`
    + `<strong class="balance">Kasa ${money(club.balance)}</strong></header>`
    + `<nav class="tabs" aria-label="Finans dönemi"><button data-finance-period="week" `
    + `aria-pressed="${period === 'week'}">Haftalık · ${model.week}. hafta</button>`
    + `<button data-finance-period="season" `
    + `aria-pressed="${period === 'season'}">Sezonluk</button></nav>`
    + `<div class="finance-grid">${financeChart(flows, projection, club.balance)}`
    + `<article class="card"><h2>Gelirler</h2>${rows(model.income)}`
    + `<p class="finance-total"><span>Dönem toplamı</span><b>${money(model.periodIncome)}</b></p></article>`
    + `<article class="card"><h2>Giderler</h2>${rows(model.expenses)}`
    + `<p class="finance-total"><span>Dönem toplamı</span><b>${money(model.periodExpenses)}</b></p></article>`
    + `<article class="card"><h2>Bütçe kullanımı</h2>`
    + `${bar('Transfer harcaması', model.transferSpent,
      Math.max(1, club.transferBudget + model.transferSpent))}`
    + `<p>Kullanılan ${money(model.transferSpent)} · Kalan `
    + `${money(Math.max(0, club.transferBudget))} (yönetim tavanı)</p>`
    + `${bar('Haftalık maaş taahhüdü', model.payroll, club.wageBudgetWeekly)}`
    + `<p>${money(model.payroll)} / ${money(club.wageBudgetWeekly)}</p></article>`
    + `<article class="card"><h2>Son defter hareketleri</h2><div class="ledger-list">`
    + `${model.ledger.map((entry) => `<p><span>${entry.description}<small>Hafta ${entry.week}</small></span>`
      + `<b class="${entry.amount < 0 ? 'negative' : 'positive'}">${entry.amount < 0 ? '−' : '+'}`
      + `${money(Math.abs(entry.amount))}</b></p>`).join('') || '<p>Bu dönemde kayıt yok.</p>'}`
    + `</div></article></div></section>`;
}
