export type PlaybackSpeed = 1 | 2 | 4 | 8;

export function playbackTarget(startMinute: number, elapsedMs: number, speed: PlaybackSpeed): number {
  const elapsedMinutes = Math.floor(Math.max(0, elapsedMs) * speed / 1000);
  return Math.min(90, Math.max(0, startMinute) + elapsedMinutes);
}

export function liveEventText(type: string): string {
  const messages: Record<string, string> = {
    goal: 'Gol', shot: 'Şut', foul: 'Faul', yellow: 'Sarı kart', red: 'Kırmızı kart',
    substitution: 'Oyuncu değişikliği', injury: 'Sakatlık', half_time: 'Devre arası',
    full_time: 'Maç sonu', corner: 'Korner', offside: 'Ofsayt', penalty_awarded: 'Penaltı',
  };
  return messages[type] ?? 'Maç olayı';
}

export function substitutionError(code: string): string {
  const messages: Record<string, string> = {
    DEGISIKLIK_HAKKI_YOK: 'Oyuncu değişikliği hakkı kalmadı.',
    PENCERE_HAKKI_YOK: 'Değişiklik penceresi hakkı kalmadı.',
    OYUNCU_SAHADA_DEGIL: 'Çıkacak oyuncu sahada değil.',
    YEDEK_GECERSIZ: 'Seçilen yedek uygun değil veya daha önce oyuna girdi.',
    KIRMIZI_KART: 'Kırmızı kart gören oyuncu değişiklikte kullanılamaz.',
    OYUNCU_CIKTI: 'Bu oyuncu daha önce oyundan çıktı.',
  };
  return messages[code] ?? 'Değişiklik uygulanamadı.';
}
