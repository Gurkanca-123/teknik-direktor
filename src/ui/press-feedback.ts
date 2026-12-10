/**
 * iOS Safari, bir dokunuşta :active durumunu ancak belgede bir touchstart dinleyicisi varsa uygular.
 * Ayrıca anında tepki için basılan elemana `is-pressed` sınıfı eklenir.
 * Kısa dokunuşlarda da görünür kalır.
 */
const PRESSABLE = 'button, summary, a[href], [role="button"]';
const MIN_VISIBLE_MS = 140;

export function installPressFeedback(doc: Document = document): void {
  let pressed: Element | null = null;
  let pressedAt = 0;
  const clear = (): void => {
    if (!pressed) return;
    const target = pressed;
    pressed = null;
    const wait = Math.max(0, MIN_VISIBLE_MS - (Date.now() - pressedAt));
    window.setTimeout(() => {
      if (pressed !== target) target.classList.remove('is-pressed');
    }, wait);
  };
  const start = (event: Event): void => {
    const element = event.target instanceof Element ? event.target.closest(PRESSABLE) : null;
    if (!element || (element instanceof HTMLButtonElement && element.disabled)) return;
    pressed = element;
    pressedAt = Date.now();
    element.classList.add('is-pressed');
  };
  doc.addEventListener('touchstart', start, { passive: true });
  doc.addEventListener('pointerdown', start, { passive: true });
  for (const type of ['touchend', 'touchcancel', 'pointerup', 'pointercancel']) {
    doc.addEventListener(type, clear, { passive: true, capture: true });
  }
}
