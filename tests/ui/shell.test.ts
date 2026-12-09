import { describe, expect, it } from 'vitest';
import { appShell } from '../../src/ui/screens/shell';

describe('uygulama kabuğu', () => {
  it('mobil sekmeleri, açılır ek ekranları ve tek masaüstü gezinmesini sunar', () => {
    const html = appShell('Örnek Kulüp', 'Sezon 1 · Hafta 1 · Pzt', 'Bütçe 1.000', '', '<h1>İçerik</h1>');
    expect(html).toContain('aria-label="Geri"');
    expect(html).toContain('aria-label="Ana sayfa"');
    expect(html).toContain('İleri (1 gün)');
    expect(html).toContain('aria-label="İleri (1 gün)"');
    expect(html.match(/class="mobile-nav"/g)).toHaveLength(1);
    expect(html.match(/class="desktop-nav"/g)).toHaveLength(1);
    expect(html.match(/data-page="(?:home|squad|tactics|fixtures|table)"/g)).toHaveLength(10);
    expect(html).toContain('aria-label="Lig tablosu"><svg');
    expect(html).toContain('<span>Lig</span>');
    expect(html).toContain('data-page="more" aria-expanded="false"');
    expect(html).toContain('aria-label="İlk 11"');
    expect(html).toContain('aria-label="Maç günü"');
    expect(html).toContain('aria-label="Kupa"');
    expect(html).toContain('aria-label="Kulüpler"');
    expect(html).toContain('class="extra-nav" aria-label="Diğer ekranlar" hidden');
  });
});
