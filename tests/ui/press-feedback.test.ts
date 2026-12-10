import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync('src/ui/screens/press-feedback.css', 'utf8');
const bootstrap = readFileSync('src/app/bootstrap/index.ts', 'utf8');

describe('dokunma hissi', () => {
  it('tüm tıklanabilir elemanlara basılma geri bildirimi verir (renk + hafif küçülme)', () => {
    expect(css).toContain(':active');
    expect(css).toContain('.is-pressed');
    expect(css).toMatch(/transform: scale\(0\.9[67]\)/);
    expect(css).toContain('-webkit-tap-highlight-color: transparent');
    expect(css).toMatch(/transition: background-color \d+ms/);
  });

  it('azaltılmış hareket tercihinde küçülmeyi kaldırır, renk değişimini korur', () => {
    const reduced = css.slice(css.indexOf('prefers-reduced-motion'));
    expect(reduced).toContain('transform: none');
    expect(css.indexOf('background-color: #3b5a73')).toBeGreaterThan(-1);
  });

  it('iOS için touchstart dinleyicisi uygulama başlangıcında kurulur', () => {
    const source = readFileSync('src/ui/press-feedback.ts', 'utf8');
    expect(source).toContain("'touchstart'");
    expect(bootstrap).toContain('installPressFeedback()');
    expect(bootstrap).toContain('press-feedback.css');
  });
});
