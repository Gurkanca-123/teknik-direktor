export const MATCH_DAY_ERRORS: Record<string, string> = {
  MAC_OYNANMIS: 'Bu maç daha önce oynandı.',
  MAC_BULUNAMADI: 'Bu haftaya ait maç bulunamadı.',
  ILK_ON_BIR_TAM_OLMALI: 'İlk 11 için 11 oyuncu seçin.',
  OYUNCU_UYGUN_DEGIL: 'Sakat veya cezalı oyuncu ilk 11’de olamaz.',
  POZISYON_UYGUN_DEGIL: 'Bir oyuncu seçildiği mevkiye uygun değil.',
  DIZILIS_UYUSMAZ: 'İlk 11 dizilişi ile taktik dizilişi eşleşmiyor.',
  KADRO_GECERSIZ: 'İlk 11 seçimi geçersiz.',
  LIG_YAPISI_GECERSIZ: 'Sezon geçişi için ligler eksik.',
  TABLO_EKSIK: 'Sezon geçişi için lig tablosu eksik.',
};

export function matchDayError(code: string): { code: string; message: string } {
  return { code, message: MATCH_DAY_ERRORS[code] ?? MATCH_DAY_ERRORS.KADRO_GECERSIZ! };
}
