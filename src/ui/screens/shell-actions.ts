import type { PersistedWorld } from '../../store/persistence';
import { advanceCareerDay } from '../../store/commands/day-advance';
import { playUserMatch } from '../../store/commands/match-day';
import { matchDayStatus } from '../../sim/world/match-day/schedule';
import { appShell } from './shell';

const DAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

export interface ShellContext {
  root: HTMLElement;
  data: PersistedWorld;
  page: string;
  nav: string;
  history: string[];
  setData: (data: PersistedWorld) => void;
  goTo: (page: string, remember?: boolean) => void;
  notify: (message: string) => void;
}

/** Bugün kullanıcının maç günü mü (maç oynanmadan takvim ilerlemez). */
export function isUserMatchDay(data: PersistedWorld): boolean {
  const status = matchDayStatus(data);
  return Boolean(status?.due && status.userPlays);
}

/** Uygulama çerçevesini çizer ve üst çubuk ile ana sayfa maç günü düğmelerini bağlar. */
export function wrapInShell(context: ShellContext): void {
  const { root, data } = context;
  const career = data.career!;
  const calendarWeek = career.calendarWeek ?? career.currentWeek;
  const date = `Sezon ${career.season} · Hafta ${Math.max(1, calendarWeek)} · ${DAYS[career.dayOfWeek ?? 0]}`;
  const userClub = data.world.clubs.find((club) => club.id === career.userClubId);
  const status = userClub ? `Bütçe ${userClub.transferBudget.toLocaleString('tr-TR')}` : '';
  root.innerHTML = appShell(userClub?.name ?? '', date, status, context.nav, root.innerHTML,
    isUserMatchDay(data));
  root.querySelector('[data-shell-back]')?.addEventListener('click', () => {
    context.goTo(context.history.pop() ?? 'home', false);
  });
  root.querySelector('[data-shell-home]')?.addEventListener('click', () => context.goTo('home', false));
  root.querySelector('[data-shell-next]')?.addEventListener('click', () => {
    const result = advanceCareerDay(data);
    if (!result.ok) {
      // Maç günü: takvim durur, kullanıcı ana sayfadaki maç günü şeridine yönlendirilir.
      if (result.code === 'MAC_GUNU') {
        context.goTo('home', context.page !== 'home');
        revealBanner(root);
        return;
      }
      if (result.code === 'CANLI_MAC_SURUYOR') { context.goTo('live-match', true); return; }
      context.notify(result.message);
      return;
    }
    context.setData(result.data);
    context.goTo(result.routeToMatchDay ? 'home' : context.page,
      result.routeToMatchDay && context.page !== 'home');
    if (result.routeToMatchDay) revealBanner(root);
  });
}

function revealBanner(root: HTMLElement): void {
  const banner = root.querySelector<HTMLElement>('[data-matchday-banner]');
  if (!banner) return;
  banner.scrollIntoView?.({ block: 'start' });
  banner.querySelector<HTMLButtonElement>('button.primary')?.focus({ preventScroll: true });
}

/** Ana sayfadaki "Maçı oyna (hızlı)" düğmesi: haftayı oynatır ve sonucu maç günü ekranında gösterir. */
export function bindQuickPlay(root: HTMLElement, getData: () => PersistedWorld | null,
  setData: (data: PersistedWorld) => void, showResult: () => void, notify: (message: string) => void): void {
  root.querySelectorAll<HTMLButtonElement>('[data-quick-play]').forEach((button) => {
    button.addEventListener('click', () => {
      const data = getData();
      if (!data || button.disabled) return;
      button.disabled = true;
      const result = playUserMatch(data);
      if (!result.ok) { button.disabled = false; notify(result.message); return; }
      setData(result.data);
      showResult();
    });
  });
}

/** Hızlı aksiyon sonrası: hedef denetime odaklan ya da sözleşme penceresini aç. */
export function followQuickAction(root: HTMLElement, element: HTMLElement): void {
  const focus = element.dataset.focusTarget;
  if (focus) {
    const target = root.querySelector<HTMLElement>(focus);
    target?.scrollIntoView?.({ block: 'center' });
    target?.focus({ preventScroll: true });
  }
  if (element.dataset.openContract) {
    const open = root.querySelector<HTMLButtonElement>('[data-contract-open]');
    open?.click();
    root.querySelector<HTMLElement>('[data-contract-dialog]')?.scrollIntoView?.({ block: 'center' });
  }
}
