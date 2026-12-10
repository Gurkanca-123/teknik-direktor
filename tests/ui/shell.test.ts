import { describe, expect, it } from 'vitest';
import { appShell } from '../../src/ui/screens/shell';

describe('uygulama kabuğu', () => {
  it('mobil sekmeleri ikon + metinle, açık etiketli menüyü ve tek masaüstü gezinmesini sunar', () => {
    const html = appShell('Örnek Kulüp', 'Sezon 1 · Hafta 1 · Pzt', 'Bütçe 1.000', '', '<h1>İçerik</h1>');
    expect(html).toContain('aria-label="Geri"');
    expect(html).toContain('aria-label="İleri (1 gün)"');
    expect(html.match(/class="mobile-nav"/g)).toHaveLength(1);
    expect(html.match(/class="desktop-nav"/g)).toHaveLength(1);
    const mobile = html.slice(html.indexOf('class="mobile-nav"'), html.indexOf('class="extra-nav"'));
    expect(mobile.match(/<button[^>]*>(<svg[\s\S]*?<\/svg>)<span>/g)).toHaveLength(6);
    for (const label of ['Ana', 'Maç', 'Taktik', 'Kadro', 'Transfer', 'Menü']) {
      expect(mobile).toContain(`<span>${label}</span>`);
    }
    expect(mobile).not.toContain('<span>Fikstür</span>');
    for (const [, text] of mobile.matchAll(/<span>([^<]+)<\/span>/g)) expect(text!.length).toBeLessThanOrEqual(8);
    expect(html).not.toContain('>Daha<');
    expect(html).toContain('class="extra-nav" aria-label="Diğer ekranlar" hidden');
    const menu = html.slice(html.indexOf('class="extra-nav"'));
    for (const label of ['Kulüp', 'Rekabet', 'Transfer', 'Antrenman', 'Finans', 'Yönetim', 'Ayarlar', 'Maç günü',
      'İlk 11', 'Kupa', 'Kulüpler', 'Fikstür', 'Lig tablosu']) expect(menu).toContain(label);
  });

  it('maç günü üst çubuk düğmesini "Maç günü" yapar', () => {
    const html = appShell('Örnek', 'Sezon 1', '', '', '', true);
    expect(html).toContain('matchday-next');
    expect(html).not.toContain('aria-label="İleri (1 gün)"');
  });
});
