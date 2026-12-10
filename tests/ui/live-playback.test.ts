import { describe, expect, it } from 'vitest';
import { liveEventText, playbackTarget, substitutionError } from '../../src/ui/screens/live-playback';

describe('canlı maç arayüzü saf yardımcıları', () => {
  it('oynatma hızına göre tam dakika hedefi üretir ve 90’da sınırlar', () => {
    expect(playbackTarget(10, 1500, 2)).toBe(13);
    expect(playbackTarget(43, 7000, 8)).toBe(90);
    expect(playbackTarget(12, -200, 4)).toBe(12);
    expect(playbackTarget(45, 1000, 1)).toBe(46);
  });

  it('motor olaylarını Türkçe akış metnine çevirir', () => {
    expect(liveEventText('goal')).toBe('Gol');
    expect(liveEventText('half_time')).toBe('Devre arası');
    expect(liveEventText('unknown')).toBe('Maç olayı');
  });

  it('değişiklik doğrulama hatalarını kullanıcı dilinde gösterir', () => {
    expect(substitutionError('DEGISIKLIK_HAKKI_YOK')).toBe('Oyuncu değişikliği hakkı kalmadı.');
    expect(substitutionError('PENCERE_HAKKI_YOK')).toBe('Değişiklik penceresi hakkı kalmadı.');
    expect(substitutionError('YEDEK_GECERSIZ')).toContain('yedek uygun değil');
    expect(substitutionError('OYUNCU_SAHADA_DEGIL')).toContain('sahada değil');
    expect(substitutionError('KIRMIZI_KART')).toContain('Kırmızı kart');
  });
});
