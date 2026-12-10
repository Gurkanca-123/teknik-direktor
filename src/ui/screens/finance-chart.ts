import './finance-chart.css';
import type { LedgerEntry } from '../../sim/world/economy';

export const SEASON_WEEKS = 46;
const money = (amount: number): string => `${Math.round(amount).toLocaleString('tr-TR')} kr`;

export interface WeekFlow { week: number; income: number; wages: number; other: number }

/** Sezondaki haftalık gelir / maaş / diğer gider (transfer ve kiralama tek seferlik sayılır). */
export function weeklyFlows(ledger: readonly LedgerEntry[], clubId: string, season: number): WeekFlow[] {
  const byWeek = new Map<number, WeekFlow>();
  for (const entry of ledger) {
    if (entry.clubId !== clubId || entry.season !== season) continue;
    const flow = byWeek.get(entry.week) ?? { week: entry.week, income: 0, wages: 0, other: 0 };
    const recurring = entry.category !== 'transfer' && entry.category !== 'loan';
    if (entry.category === 'wages') flow.wages += Math.abs(entry.amount);
    else if (recurring && entry.amount > 0) flow.income += entry.amount;
    else if (recurring) flow.other += Math.abs(entry.amount);
    byWeek.set(entry.week, flow);
  }
  return [...byWeek.values()].sort((a, b) => a.week - b.week);
}

export interface CashProjection { weeksPlayed: number; weeksLeft: number; netPerWeek: number; projected: number }

/** Sezon sonu kasası: kasa + kalan hafta × sezon ortalaması net tekrar eden akış (tek seferlikler hariç). */
export function cashProjection(flows: readonly WeekFlow[], balance: number, currentWeek: number): CashProjection {
  const weeksPlayed = Math.max(1, Math.min(SEASON_WEEKS, currentWeek));
  const net = flows.reduce((sum, flow) => sum + flow.income - flow.wages - flow.other, 0);
  const netPerWeek = flows.length ? Math.round(net / weeksPlayed) : 0;
  const weeksLeft = Math.max(0, SEASON_WEEKS - weeksPlayed);
  return { weeksPlayed, weeksLeft, netPerWeek, projected: balance + netPerWeek * weeksLeft };
}

export function financeChart(flows: readonly WeekFlow[], projection: CashProjection, balance: number): string {
  if (!flows.length) {
    return '<article class="card finance-chart" data-finance-chart data-weeks="0"><h2>Haftalık gelir / maaş</h2>'
      + '<p>Henüz haftalık kayıt yok; ilk hafta kapanınca grafik dolar.</p></article>';
  }
  const shown = flows.slice(-14);
  const max = Math.max(1, ...shown.flatMap((flow) => [flow.income, flow.wages + flow.other]));
  const width = 320; const height = 130; const pad = 18;
  const slot = (width - pad * 2) / shown.length;
  const bar = (value: number) => Math.round(value / max * (height - pad * 2));
  const bars = shown.map((flow, index) => {
    const x = pad + index * slot;
    const income = bar(flow.income); const cost = bar(flow.wages + flow.other);
    return `<rect class="bar-income" x="${(x + 1).toFixed(1)}" y="${height - pad - income}" `
      + `width="${(slot / 2 - 1.5).toFixed(1)}" height="${income}"/>`
      + `<rect class="bar-cost" x="${(x + slot / 2).toFixed(1)}" y="${height - pad - cost}" `
      + `width="${(slot / 2 - 1.5).toFixed(1)}" height="${cost}"/>`
      + `<text x="${(x + slot / 2).toFixed(1)}" y="${height - 4}" text-anchor="middle">${flow.week}</text>`;
  }).join('');
  const tone = projection.projected >= balance ? 'positive' : 'negative';
  const sign = projection.netPerWeek >= 0 ? '+' : '−';
  return `<article class="card finance-chart" data-finance-chart data-weeks="${shown.length}">`
    + `<h2>Haftalık gelir / maaş</h2><svg viewBox="0 0 ${width} ${height}" role="img" `
    + `aria-label="Haftalık gelir ve maaş grafiği">${bars}</svg>`
    + `<div class="dev-legend"><span><i class="swatch-income"></i>Gelir</span>`
    + `<span><i class="swatch-cost"></i>Maaş + gider</span><span>Hafta numarası altta</span></div>`
    + `<p class="projection" data-cash-projection>Bu sezon tahmini kasa: <b class="${tone}">`
    + `${money(projection.projected)}</b></p>`
    + `<small>Haftalık ortalama net ${sign}${money(Math.abs(projection.netPerWeek))} × kalan `
    + `${projection.weeksLeft} hafta; transfer ve kiralama gibi tek seferlik işlemler hariç.</small></article>`;
}
