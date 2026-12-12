import type { TacticPackage, TeamInstructionKey } from '../../sim/world/squad/tactics/types';
import { activePreset, applyPreset } from './tactics-panel';

/** Hızlı taktik sayfası: aç/kapat, hazır mentalite ve 3 talimat; her dokunuş anında komut olarak uygulanır. */
export function bindQuickSheet(root: HTMLElement, current: () => TacticPackage | undefined,
  applyPackage: (pkg: TacticPackage) => boolean): void {
  const sheet = root.querySelector<HTMLElement>('[data-live-sheet]');
  const toggle = root.querySelector<HTMLButtonElement>('[data-live-sheet-toggle]');
  if (!sheet || !toggle) return;
  // Canlı komutlar kalıcı taktik paketini değiştirmez; maç içi son hali burada tutulur.
  let live: TacticPackage | undefined;
  const latest = (): TacticPackage | undefined => live ?? current();
  const commit = (next: TacticPackage): void => {
    if (applyPackage(next)) { live = next; sync(next); }
  };
  const setOpen = (open: boolean): void => {
    sheet.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  };
  toggle.addEventListener('click', () => setOpen(sheet.hasAttribute('hidden')));
  sheet.querySelector('[data-live-sheet-close]')?.addEventListener('click', () => setOpen(false));
  const sync = (pkg: TacticPackage): void => {
    const active = activePreset(pkg);
    sheet.querySelectorAll<HTMLButtonElement>('[data-live-preset]').forEach((button) =>
      button.setAttribute('aria-pressed', String(button.dataset.livePreset === active)));
    sheet.querySelectorAll<HTMLButtonElement>('[data-live-seg]').forEach((button) => {
      const raw = pkg.instructions[button.dataset.liveSeg as TeamInstructionKey]?.raw ?? 50;
      button.setAttribute('aria-checked', String(Math.abs(Number(button.dataset.value) - raw) <= 12.5));
    });
  };
  sheet.querySelectorAll<HTMLButtonElement>('[data-live-preset]').forEach((button) =>
    button.addEventListener('click', () => {
      const pkg = latest();
      if (pkg) commit(applyPreset(pkg, button.dataset.livePreset ?? ''));
    }));
  sheet.querySelectorAll<HTMLButtonElement>('[data-live-seg]').forEach((button) =>
    button.addEventListener('click', () => {
      const pkg = latest();
      const key = button.dataset.liveSeg as TeamInstructionKey;
      if (!pkg || !pkg.instructions[key]) return;
      const raw = Number(button.dataset.value);
      commit({ ...pkg, instructions: { ...pkg.instructions, [key]: { raw, value: raw / 100 } } });
    }));
}
