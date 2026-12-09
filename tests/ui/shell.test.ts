import { describe, expect, it } from 'vitest';
import { appShell } from '../../src/ui/screens/shell';

describe('uygulama kabuğu', () => {
  it('geri, ana sayfa, bir günlük ilerleme ve beş ana sekmeyi tüm ekranlarda sunar', () => {
    const html = appShell('Örnek Kulüp', 'Sezon 1 · Hafta 1 · Pzt', 'Bütçe 1.000', '', '<h1>İçerik</h1>');
    expect(html).toContain('aria-label="Geri"');
    expect(html).toContain('aria-label="Ana sayfa"');
    expect(html).toContain('İleri (1 gün)');
    expect(html.match(/data-page="(?:home|squad|tactics|fixtures|table)"/g)).toHaveLength(5);
    expect(html).toContain('data-page="more"');
    expect(html).toContain('data-page="lineup"');
    expect(html).toContain('data-page="cup"');
  });
});
