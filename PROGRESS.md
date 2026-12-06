# İlerleme

## Aşama 1 — Araştırma + GDD (6 Aralık 2026)
- [x] Depo ve klasör yapısı
- [x] Araştırma (kaynaklı), karşılaştırma
- [x] GDD (A–T), sistem ilişkileri
- [x] Maç motoru matematiği (+ eleştiri turu)
- [x] Mimari, veri modeli, performans/kayıt planı
- [x] Dünya/isim/YZ tasarımı, yol haritası, test planı
- [x] Codex bağımsız denetimi (`docs/DENETIM.md`)
- [ ] **Gurkan onayı** (geliştirmeye geçmeden önce zorunlu)

## Sıradaki
Onaydan sonra Aşama 2 (dünya, ligler, veri altyapısı). Kod henüz yazılmadı.

## Düzeltme turu 2 (MUH-4, 6 Ara 2026 05:24–06:15 İstanbul)
Bağlayıcı sayısal kararlar: `docs/KARARLAR.md` (K1–K10; Python kalibrasyon denemeleri sandbox dışında, tek seferlik). Teknik Ahmet ikinci görüşü uygulandı.

Uygulandı (kısmen, bkz. `docs/DENETIM_2.md`):
- `MAC_MOTORU.md`: xG sabiti 0.40, şut konumu dağılımı, tek koşullu şut ağacı, nitelik→Elo, çarpan tavanı, kondisyon, taktik matrisi, olay profili (kısmen).
- `TAKTIK.md`, `OYUNCU_KARAKTERI.md`, `SOZLUK_ARAYUZ.md`: sözlük kesinleşti (49 görünür + 20 gizli), uyum/form ±%4, gelişim 38 aktif hafta (×1.21).
- `TASARIM.md` (gelişim 38 hafta), `TASARIM_KULUP.md` (12+12).
- `TEST_PLANI.md`, `VERI_MODELI.md`, `PERFORMANS_KAYIT.md`, `MIMARI.md`, `TELIF.md`: tamam (`DUZELTME_KAYDI_TEST.md`).

## Durdurma notu (6 Ara 2026, 06:03 İstanbul)
Claude kotası doldu; **10:20 (İstanbul)** sonrası devam. Bekleyen iş paketleri `docs/DENETIM_2.md` §5 (A–H):
- A: `MAC_MOTORU.md` §12.1, §12.5, §15 eski hedef/tolerans/özet tablosunu K1–K3'e getir (3.00 gol / 0.34 xG/şut → 0.105 xG/şut, ≈3.05 gol; ±%8/±%6 aralıkları; tolerans tablosu); §12.2 Elo bantlarını TEST_PLANI §6.6 ile tek tabloya bağla; Türkçe takma adları sözlük anahtarlarına eşle.
- B: `SISTEM_ILISKILERI.md`: §5 etkin güç modeli K4'e (kimya/form ±%4, tavan 0.90–1.10) uyarla; T/N/O/S/scout karar A/B → sonuç V0.1 test tablosu; pres/matris bağlantıları.
- C: `YOL_HARITASI.md`: V0.1 daraltılmış dikey dilim; XL/L paketlerini küçük paketlere böl; sürüm matrisi (§4) tek yerde kanonik; sayısal kapılar; yol/dosya adları (`src/engine/match`).
- D: `DUNYA.md`, `TASARIM_KULUP.md`, `TASARIM.md`: 24 kulüp/≈600 kayıt/22 hafta kalıntıları, kadro 20–24 kuralı, `DUNYA.md` §7.5 ad normalleştirme sırası ve üretim davranışı (TELIF P2/P4 ile).
- E: `VERI_MODELI.md`, `SOZLUK_ARAYUZ.md`: V0.1 etkin gizli özellik sayısı 6/7 tekleştir (`card_tendency`).
- F: `MAC_MOTORU_ELESTIRI.md`, `DENETIM.md`: eski sayıları "tarihsel/geçersiz" etiketle.
- G/H: `TEST_PLANI.md` Elo tablosu (100 → 0.62, 400 → 0.85–0.87 sapma gerekçesi), K10 test durum alanı; `YOL_HARITASI` sayısal kapılar.
Kod yok; Gurkan onayı beklenir.

## Düzeltme turu 3 (6 Ara 2026, 10:33–12:10 İstanbul)
Yazan: Claude (k1–k5, 10:34–10:59, paket A–H); Claude 5 saatlik limite ~11:20'de takıldı (sıfırlanma **15:30 İstanbul**, rutin kurulmadı). Kalan düzeltmeleri **Codex** (`codex exec -s workspace-write`, 11:24–11:54) yazdı; bağımsız denetim Codex (read-only).
- K11 (Gurkan t116u) `KARARLAR.md`'ye eklendi: taktik/yetenek etkili, lig ort. ≈3 gol, Elo 400'de zayıf takım %5–10 (kabul %4–10).
- A–H uygulandı; kayıtlar: `DUZELTME_KAYDI_MAC/ILISKI/YOL/DUNYA/VERI/KALAN.md`.
- K3 düzeltmesi: Elo 200 beklenen skor 0.73–0.76 → **0.705–0.73** (S=G+B/2; eski aralık G/B bantlarından türetilemiyordu).
- Gizli özellik sayımı: 49 görünür + **16 saklanan** (BRIF'teki 20'den sapma; Gurkan onayına sunulur); V0.1'de 12 etkin (7 maç + 5 motor dışı); `card_tendency` türetilmiş.

Kalan açıklar: bkz. sonraki bağımsız denetim; hiçbir sayı simülasyonla yeniden doğrulanmadı (Python kalibrasyonu yalnız K1–K3 için yapıldı, kod yazılmadı). Gurkan onayı beklenir.
