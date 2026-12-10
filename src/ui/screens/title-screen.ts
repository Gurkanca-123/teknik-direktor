import './title-screen.css';
import { loadSlotWithMeta, type PersistedWorld } from '../../store/persistence';
import { logoSvg } from './logo';

export interface SlotSummary { slot: number; club: string; season: number; week: number; updatedAt: number }

export function slotSummary(slot: number, data: PersistedWorld, updatedAt: number): SlotSummary {
  const career = data.career;
  const club = data.world.clubs.find((item) => item.id === career?.userClubId)?.name ?? 'Kulüp seçilmedi';
  return { slot, club, season: career?.season ?? 1,
    week: Math.max(1, career?.calendarWeek ?? career?.currentWeek ?? 1), updatedAt };
}

const stamp = (time: number): string => new Date(time).toLocaleString('tr-TR',
  { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

const pitchLines = `<svg class="title-pitch" viewBox="0 0 400 260" aria-hidden="true" focusable="false">`
  + `<g fill="none" stroke="currentColor" stroke-width="2"><rect x="8" y="8" width="384" height="244" rx="4"/>`
  + `<path d="M200 8v244"/><circle cx="200" cy="130" r="38"/><rect x="8" y="76" width="62" height="108"/>`
  + `<rect x="330" y="76" width="62" height="108"/><rect x="8" y="104" width="24" height="52"/>`
  + `<rect x="368" y="104" width="24" height="52"/></g></svg>`;

const emptyCard = (slot: number): string => `<div class="slot-card empty" data-slot-card="${slot}">`
  + `<b>Yuva ${slot}</b><span>Yükleniyor…</span></div>`;

/** Açılış ekranı: logo, slogan, büyük "Yeni kariyer", yuva kartları; tohum ve içe aktarma "Gelişmiş" altında. */
export function titleScreen(defaultSeed: string): string {
  return `<section class="title-screen"><div class="title-bg" aria-hidden="true">${pitchLines}</div>`
    + `<div class="title-hero">${logoSvg(120)}<h1>Teknik Direktör</h1>`
    + `<p class="slogan">Kendi kariyerini yaz.</p>`
    + `<button class="primary title-start" id="start" type="button">Yeni kariyer</button></div>`
    + `<div class="title-saves" data-title-saves><button class="continue-card" data-continue hidden></button>`
    + `<h2>Kayıtlarım</h2><div class="slot-cards">${[1, 2, 3].map(emptyCard).join('')}</div></div>`
    + `<details class="title-advanced"><summary>Gelişmiş</summary><div class="advanced-body">`
    + `<label for="seed">Kariyer tohumu</label><div class="seed-row">`
    + `<input id="seed" value="${defaultSeed}" aria-label="Kariyer tohumu">`
    + `<button id="random-seed" type="button">Rastgele</button></div>`
    + `<label class="file-label">Kayıt dosyası içe aktar`
    + `<input id="import-file" type="file" accept="application/json"></label></div></details></section>`;
}

/** Yuva kartlarını IndexedDB'den doldurur; en son oynanan kariyer "Devam et" olarak öne çıkar. */
export async function hydrateTitleSlots(root: HTMLElement,
  onLoaded: (data: PersistedWorld) => void): Promise<void> {
  const container = root.querySelector('[data-title-saves]');
  if (!container) return;
  const loaded = await Promise.all([1, 2, 3].map(async (slot) => {
    try {
      const result = await loadSlotWithMeta(slot);
      return result ? { summary: slotSummary(slot, result.data, result.updatedAt), data: result.data } : null;
    } catch { return null; }
  }));
  if (!root.contains(container)) return;
  loaded.forEach((entry, index) => {
    const card = root.querySelector<HTMLElement>(`[data-slot-card="${index + 1}"]`);
    if (!card) return;
    if (!entry) { card.innerHTML = `<b>Yuva ${index + 1}</b><span>Boş yuva</span>`; return; }
    const { summary } = entry;
    card.className = 'slot-card filled';
    card.innerHTML = `<b>${summary.club}</b><span>Sezon ${summary.season} · Hafta ${summary.week}</span>`
      + `<small>Yuva ${summary.slot} · ${stamp(summary.updatedAt)}</small>`;
    card.setAttribute('role', 'button');
    card.tabIndex = 0;
    const open = () => onLoaded(entry.data);
    card.addEventListener('click', open);
    card.addEventListener('keydown', (event) => { if (event.key === 'Enter') open(); });
  });
  const latest = loaded.flatMap((entry) => entry ? [entry] : [])
    .sort((a, b) => b.summary.updatedAt - a.summary.updatedAt)[0];
  const button = root.querySelector<HTMLButtonElement>('[data-continue]');
  if (latest && button) {
    button.hidden = false;
    button.innerHTML = `<small>Devam et</small><strong>${latest.summary.club}</strong>`
      + `<span>Sezon ${latest.summary.season} · Hafta ${latest.summary.week}</span>`;
    button.onclick = () => onLoaded(latest.data);
  }
}
