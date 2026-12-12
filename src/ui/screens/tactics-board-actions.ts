import type { PersistedWorld } from '../../store/persistence';
import type { SquadSelection } from '../../sim/world/squad';
import type { CommandResult } from '../../store/commands/squad';
import { benchPlayer, exchangeSubstitute, placePlayerInSlot, releaseFromMatchSquad, swapLineupSlots }
  from '../../store/commands/squad-board';
import type { TeamInstructionKey } from '../../sim/world/squad/tactics/types';
import { effectText, instructionEffects } from '../../sim/world/squad/tactics/effects';
import { formationChangeText, type BoardPick, type BoardTab, type TacticBoardUi } from './tactics-board';

export interface BoardTarget { slot?: string; player?: string; zone?: 'bench' | 'reserve' }

export interface BoardActionContext {
  root: HTMLElement;
  getData: () => PersistedWorld | null;
  getSelectedClub: () => string;
  selections: Record<string, SquadSelection>;
  ui: TacticBoardUi;
  render: () => void;
}

/** Kaynak (seçili/sürüklenen) ve hedefe göre kadro komutunu belirler; komut yoksa null. */
export function resolveBoardMove(state: SquadSelection, source: BoardPick, target: BoardTarget,
  players: PersistedWorld['players']): CommandResult | null {
  if (target.slot) {
    if (source.slot) return swapLineupSlots(state, source.slot, target.slot, players);
    if (source.player) return placePlayerInSlot(state, target.slot, source.player, players);
    return null;
  }
  if (target.zone && source.player) {
    return target.zone === 'bench' ? benchPlayer(state, source.player, players)
      : releaseFromMatchSquad(state, source.player);
  }
  if (!target.player) return null;
  if (source.slot) return placePlayerInSlot(state, source.slot, target.player, players);
  if (!source.player || source.player === target.player) return null;
  const sourceBench = state.substitutes.includes(source.player);
  const targetBench = state.substitutes.includes(target.player);
  if (sourceBench && !targetBench) return exchangeSubstitute(state, source.player, target.player, players);
  if (!sourceBench && targetBench) return exchangeSubstitute(state, target.player, source.player, players);
  return null;
}

function targetFrom(element: Element): BoardTarget {
  const card = element.closest<HTMLElement>('.board-card');
  const slot = element.closest<HTMLElement>('[data-drop-slot]')?.dataset.dropSlot;
  if (slot) return { slot };
  if (card?.dataset.boardPlayer) return { player: card.dataset.boardPlayer };
  const zone = element.closest<HTMLElement>('[data-drop-zone]')?.dataset.dropZone;
  return zone === 'bench' || zone === 'reserve' ? { zone } : {};
}

function pickFrom(card: HTMLElement): BoardPick {
  return { ...(card.dataset.boardSlot ? { slot: card.dataset.boardSlot } : {}),
    ...(card.dataset.boardPlayer ? { player: card.dataset.boardPlayer } : {}) };
}

function commit(context: BoardActionContext, source: BoardPick, target: BoardTarget): void {
  const data = context.getData();
  const clubId = context.getSelectedClub();
  const state = context.selections[clubId] ?? data?.squadSelections?.[clubId];
  if (!data || !state) return;
  const players = data.players.filter((player) => player.clubId === clubId);
  const result = resolveBoardMove(state, source, target, players);
  if (!result) {
    context.ui.pick = target.player || target.slot ? { ...target } as BoardPick : null;
    context.render();
    return;
  }
  context.ui.pick = null;
  context.ui.message = result.error?.message ?? 'Kadro güncellendi.';
  if (!result.error) {
    context.selections[clubId] = result.state;
    data.squadSelections = { ...data.squadSelections, [clubId]: result.state };
  }
  context.render();
}

/** Kartların saha içindeki yüzde konumları (oyuncu kimliğine göre). */
function cardOffsets(pitch: HTMLElement): Record<string, { x: number; y: number }> {
  const box = pitch.getBoundingClientRect();
  const offsets: Record<string, { x: number; y: number }> = {};
  pitch.querySelectorAll<HTMLElement>('.board-card[data-board-player]').forEach((card) => {
    const rect = card.getBoundingClientRect();
    if (!box.width || !box.height) return;
    offsets[card.dataset.boardPlayer!] = { x: (rect.left - box.left) / box.width,
      y: (rect.top - box.top) / box.height };
  });
  return offsets;
}

/** Diziliş değişince kartları eski yerlerinden yenisine kaydırır (FLIP) ve kısa
 * "uyum hesaplanıyor" bildirimi verir. */
function animateFormationChange(root: HTMLElement, ui: TacticBoardUi): void {
  const pitch = root.querySelector<HTMLElement>('[data-testid="tactic-pitch"]');
  if (!pitch) return;
  const formation = pitch.dataset.formation ?? '';
  const score = Number(root.querySelector('[data-team-score]')?.textContent ?? 0);
  const fit = Number(root.querySelector('[data-fit-value]')?.textContent ?? 0);
  const offsets = cardOffsets(pitch);
  const previous = ui.last;
  ui.last = { formation, score, fit, offsets };
  if (!previous || previous.formation === formation) return;
  const status = root.querySelector<HTMLElement>('[data-recalc]');
  const result = formationChangeText(previous.formation, formation, previous.score, score, fit);
  if (status) {
    status.hidden = false;
    status.dataset.result = result;
    status.textContent = 'Uyum hesaplanıyor…';
    status.classList.add('busy');
    window.setTimeout(() => {
      status.classList.remove('busy');
      status.textContent = result;
      window.setTimeout(() => { status.hidden = true; }, 2600);
    }, 450);
  }
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;
  const box = pitch.getBoundingClientRect();
  pitch.querySelectorAll<HTMLElement>('.board-card[data-board-player]').forEach((card) => {
    const before = previous.offsets[card.dataset.boardPlayer!];
    const after = offsets[card.dataset.boardPlayer!];
    if (!before || !after) { card.classList.add('board-enter'); return; }
    const dx = (before.x - after.x) * box.width;
    const dy = (before.y - after.y) * box.height;
    if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
    card.animate?.([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'translate(0, 0)' }],
      { duration: 480, easing: 'cubic-bezier(.2,.8,.2,1)' });
  });
}

/** Talimat kaydırıcıları sürüklenirken etki önizlemesini canlı günceller (motor katsayılarından). */
function bindEffectPreview(root: HTMLElement): void {
  const sliders = [...root.querySelectorAll<HTMLInputElement>('[data-instruction]')];
  const refresh = (): void => {
    const raws = Object.fromEntries(sliders.map((input) => [input.dataset.instruction, Number(input.value)]));
    for (const input of sliders) {
      const key = input.dataset.instruction as TeamInstructionKey;
      const preview = root.querySelector<HTMLElement>(`[data-effect-preview="${key}"]`);
      if (preview) preview.textContent = effectText(instructionEffects(key, raws));
      const value = root.querySelector<HTMLElement>(`[data-instruction-value="${key}"]`);
      if (value) value.textContent = input.value;
    }
  };
  sliders.forEach((input) => input.addEventListener('input', refresh));
}

export function bindTacticBoardActions(context: BoardActionContext): void {
  const { root, ui, render } = context;
  animateFormationChange(root, ui);
  bindEffectPreview(root);
  root.querySelectorAll<HTMLButtonElement>('[data-recommend-player]').forEach((button) => {
    button.onclick = () => {
      const id = button.dataset.recommendPlayer ?? '';
      ui.pick = ui.pick?.player === id && !ui.pick.slot ? null : { player: id };
      ui.message = ui.pick ? 'Önerilen oyuncu seçildi; sahada bir yuvaya dokun.' : '';
      render();
    };
  });
  root.querySelectorAll<HTMLButtonElement>('[data-table-sort]').forEach((button) => {
    button.onclick = () => { ui.sort = button.dataset.tableSort ?? 'ovr'; render(); };
  });
  root.querySelectorAll<HTMLButtonElement>('[data-board-tab]').forEach((button) => {
    button.onclick = () => { ui.tab = button.dataset.boardTab as BoardTab; render(); };
  });
  root.querySelectorAll<HTMLButtonElement>('[data-formation-pick]').forEach((button) => {
    button.onclick = () => {
      const select = root.querySelector<HTMLSelectElement>('#tactic-formation');
      if (!select) return;
      select.value = button.dataset.formationPick ?? select.value;
      select.dispatchEvent(new Event('change', { bubbles: true }));
    };
  });
  root.querySelectorAll<HTMLElement>('.board-card[data-board-player]:not([disabled])').forEach((card) => {
    card.onclick = (event) => {
      event.stopPropagation();
      const picked = pickFrom(card);
      if (!ui.pick) { ui.pick = picked; ui.message = ''; render(); return; }
      if (ui.pick.slot === picked.slot && ui.pick.player === picked.player) { ui.pick = null; render(); return; }
      commit(context, ui.pick, targetFrom(card));
    };
    card.ondragstart = (event) => {
      event.dataTransfer?.setData('text/plain', JSON.stringify(pickFrom(card)));
      if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
    };
  });
  root.querySelectorAll<HTMLElement>('[data-drop-zone]').forEach((zone) => {
    zone.onclick = (event) => {
      if (event.target === zone && ui.pick?.player) commit(context, ui.pick, targetFrom(zone));
    };
  });
  root.querySelectorAll<HTMLElement>('[data-drop-slot], [data-drop-zone], .board-grid .board-card').forEach((area) => {
    area.ondragover = (event) => { event.preventDefault(); area.classList.add('drag-over'); };
    area.ondragleave = () => area.classList.remove('drag-over');
    area.ondrop = (event) => {
      event.preventDefault();
      event.stopPropagation();
      const raw = event.dataTransfer?.getData('text/plain');
      if (!raw) return;
      let source: BoardPick;
      try { source = JSON.parse(raw) as BoardPick; } catch { return; }
      commit(context, source, targetFrom(event.target as Element));
    };
  });
}
