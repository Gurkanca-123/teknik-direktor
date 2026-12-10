# İlerleme

## Aşama 1 — Araştırma + GDD (6 Aralık 2026)
- [x] Depo ve klasör yapısı
- [x] Araştırma (kaynaklı), karşılaştırma
- [x] GDD (A–T), sistem ilişkileri
- [x] Maç motoru matematiği (+ eleştiri turu)
- [x] Mimari, veri modeli, performans/kayıt planı
- [x] Dünya/isim/YZ tasarımı, yol haritası, test planı
- [x] Codex bağımsız denetimi (`docs/DENETIM.md`)
- [x] **Gurkan onayı** verildi (6 Ara 2026, t117u): Vite + strict TypeScript, tarayıcı öncelikli, V0.1'de 16 gizli özellik.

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

## Aşama 2 — Dünya, ligler, veri altyapısı (6 Ara 2026, 13:42–16:00 İstanbul)
Kodlayan: Codex (`codex exec -s workspace-write`; Claude limiti 15:30'a kadar doluydu). Denetim: ayrı Codex oturumları (salt okunur). Koordinatör testleri, typecheck ve build'i çalıştırıp doğruladı.
- [x] A2-01 shared/random + ids · A2-02 kültür+isim üreteci · A2-03 yasaklı ad denetimi (`data/yasakli/*.txt`, başlangıç listeleri; tam liste değil)
- [x] A2-04 Veyruna dünyası (2 lig, 12+12 kulüp), oyuncu üretimi (538 kulüp oyuncusu + 60 serbest; 49 görünür + 16 gizli, `Uint8Array`)
- [x] A2-05 çift devre fikstür · A2-06 24 takımlı kupa · A2-07 46 haftalık takvim · A2-08 tablo + 2/2 yükselme-düşme
- [x] A2-09 IndexedDB 3 yuva (fake-indexeddb ile test) · A2-10 dışa/içe aktarma + şema doğrulama · A2-11 golden (dünya, fikstür, isim)
- [x] A2-12 Türkçe HTML arayüz (yeni kariyer, lig tablosu, kulüpler, kadro, fikstür, kayıt yuvaları); ekran görüntüleri `screenshots-out/`
Komutlar: `npm test`, `npm run typecheck`, `npm run build`, `npm run ui:check`, `npm run screenshot`, `npm run golden:update`.
Kalan açıklar / bilinçli sınırlar: yasaklı listeler küçük başlangıç kümesi; oyuncu CA/PA ve pozisyon-nitelik ilişkisi için ayrıntılı kabul testi yok; hash 32 bit (kazara bozulma içindir); tarayıcıda gerçek IndexedDB elle denenmedi (testler fake-indexeddb). Maç motoru ve taktik YAZILMADI; Aşama 3–4 Gurkan'ın yeni onayını bekler.

## Maç motoru — hızlı olay modeli (6 Ara 2026, 17:55–19:50 İstanbul)
Kodlayan: Claude Code (3 tur); denetim: 3 ayrı Codex oturumu (salt okunur). Kapsam: `src/engine/match/**`, `tests/engine/**` (19 dosya, 50 test, ≈55 sn). Commitler: 0773037, 860d1dc, f5f7436, c334dad.
- [x] Deterministik, seed'li, saf TS (DOM/Math.random/Date yok); adaptör Player → motor girdisi; K1 şut konumu + xG, K2 tek koşullu şut ağacı (kaleci gol yolunda), K3 Elo→λ negatif binom, K4 birleşik tavan, K5 kondisyon, K6 matris, K7 olay profili.
- [x] Ölçülen (20 000 maç): 3.01 gol, 29.0 şut, xG/şut 0.104, isabet %34.4, ev/ber/dep 44.1/22.8/33.1; ΔE200 62.1/20.7/17.2 (S 0.724), ΔE400 77.0/16.2/6.8 (S 0.851); 0-0 %8.0; kaleci 8→16 +41 Elo; saha mevkileri 38–44 Elo (≤45); en büyük tek nitelik ≈+10 Elo; 0.74 ms/maç ort, p95 1.30 ms.
- [ ] Mekansal 10 Hz model ve taktik motoru: yalnız arayüz/iskelet (`spatial/`), `modelMode:'spatial'` hızlı modele düşer.
Karar bekleyen K3 sapmaları (KARARLAR güncellenmedi): K2 gol sabiti −0.806 → −1.34 (gerçek K1 dağılımında −0.806 ≈3.85 gol veriyordu); σ_m 0.30 → 0.52 (0.30 ile ΔE200 güçlü %65, S 0.75, 0-0 %5.9); rol becerisinde γ=0.50 genel nitelik payı + yeni mevki ağırlıkları (≤+45 Elo için). Açık test notları: T1 nokta başına 1 500 maç (plan 10 000), var/ort eşiği 1.45 (bant 1.40), T2 sütun 2SE yalnız uyarı.

## Aşama 3 — Oyuncular ve kadro (6 Ara 2026, 17:53–21:15 İstanbul)
Gurkan onayı: t118u (Aşama 2 onaylandı; uyruk önemli; ölçek sonra artırılabilir; Netlify yok). Kodlayan: Codex (T1–T7, `codex exec -s workspace-write`); denetim: ayrı Codex oturumu (salt okunur, 16 bulgu → T6'da giderildi). Testleri/build/ui:check'i koordinatör çalıştırdı.
- [x] Uyruk: 8 kurgusal ülke (3 harfli kod + renk çifti, bayrak yok), ikinci uyruk, isim kültürüyle tutarlı; Veyruna kulüplerinde yerli çoğunluk, maç kadrosunda yabancı ≤ 6; şema v2 + v1→v2 migration (içe aktarma dahil); VERI_MODELI/DUNYA güncel.
- [x] Kulüp adları: seed'e bağlı şehir + kalıp (Spor, FK, SK, Atletik, Birlik, İdman Yurdu, renk, hayvan); TELIF yasaklı denetimi çalışır.
- [x] WORLD_CONFIG: lig/kulüp/kadro/havuz sayıları tek yapılandırmadan; küçük dünya testi (2×4 kulüp).
- [x] Oyuncu kartı (49 görünür nitelik Türkçe, mevki uyumu, uyruk rozeti, sözleşme, form/kondisyon, TD notu); CA/PA ve gizli özellik arayüzde yok, 'Genel' görünür niteliklerden türetilir.
- [x] İlk 11 + 7 yedek: 6 diziliş, mevki uyumu, sakat/cezalı engeli, otomatik seçim, kadro seçimi kayıt şemasında.
- [x] Form/kondisyon: K4 (±%4, tavan 0.90–1.10), K5; haftalık dinlenme; PlayerInput projeksiyonu (maç motoru arayüzü); scouting aralık/güven API'si.
- Test: tüm paket 121 test (Aşama 2–3: 71, maç motoru: 50) geçti; typecheck, build ve `npm run ui:check` temiz. Ekran görüntüleri: `screenshots-out/` (`npm run screenshot:stage3`).
Bilinçli sınırlar / açıklar: yasaklı liste başlangıç kümesi; scouting yorumları gizli yönü ima edebilir (ürün kararı); gerçek tarayıcıda IndexedDB elle denenmedi; yabancı sınırı 11+7'ye uygulanır; PlayerInput'ta bazı alanlar Aşama 4+'ta doldurulacak (minutesRecent, relationshipVector, roleAssignments).

## Aşama 4 — Taktik ve sezon maç döngüsü

Gurkan onayı alındı. Claude Code Aşama 4'te yaklaşık 22:37'de kullanım limiti nedeniyle durdu; kalan kodlamanın tamamı Codex tarafından yapıldı.

- [x] A4-01…A4-11 temel uygulaması: taktik/rol şeması, kayıt v3, motor adapter'ı, rol uygunluğu, taktik uyumu, ölçüm, maç günü, haftalık lig simülasyonu, sonuç açıklaması, taktik ve maç/lig ekranları. Ana dosyalar: `src/sim/world/squad/`, `src/engine/match/adapter.ts`, `src/sim/world/match-day/`, `src/store/commands/match-day.ts`, `src/store/projections/match-day.ts`, `src/ui/screens/`. Denetim düzeltmelerinden açık kalanlar aşağıda belirtilmiştir.
- [x] Aşama 4 taktik ölçümü: xG/maç 1.7695'e karşı 1.5089; fark +0.261 [+0.252, +0.269]. Puan/maç farkı +0.037 [+0.030, +0.045]; lig ortalaması 3.138. Ayrıntı: [docs/ASAMA4_OLCUM.md](docs/ASAMA4_OLCUM.md).
- Test: tüm Vitest paketi 43 dosyada 151 test geçti; `npx tsc --noEmit` ve `npm run build` temiz.

### Nasıl oynanır

`npm install` → `npm run dev` → tarayıcıda yeni kariyer → kulüp seç → Kadro/İlk 11 ekranında “Otomatik seç” → Taktik ekranında plan/talimat/rol seç → Maç günü ekranında “Haftayı oyna” → sonuç ve Neden raporu → Lig tablosu. Lig sezonu 22 haftadır.

### Kayıt ve sınırlar

- Ekran görüntüleri: `screenshots-out/taktik-*`, `mac-gunu-*`, `sonuc-neden-*`, `tablo-*` (360×800 ve 1366×768).
- Açık kalanlar: 10. takım talimatı sonraki sürümde; gerçek telefon performans ölçümü yok; Playwright tam akış ve 22 haftalık UI sezon testi yok; denetim raporunda kısmen karşılanan Aşama 4 maddeleri bulunuyor.
- Kod düzenleme borcu: `src/store/commands/match-day.ts` ve `src/ui/screens/index.ts` ayrı yönlendirme/sonuç/sezon modüllerine tam bölünmedi; PlayerInput projeksiyonunun engine-only sınırı da ayrıca taşınmadı.
- Bilinen sınırlar ve ölçüm kapsamı: [docs/ASAMA4_OLCUM.md](docs/ASAMA4_OLCUM.md).

### P3 — Ulusal kupa maç döngüsü

- [x] 46 takvim haftasında lig ve kupa eşzamanlı oynatılır; kupa haftasında turdaki tüm eşleşmeler hızlı motor, takım seçimi ve taktik yolunu kullanır.
- [x] Eşitlikler seed'li 5'er penaltı, sudden death ve en çok 20 tur sonrası seed'li karar ile çözülür. Kupa sonuçları lig tablosundan ayrıdır; şampiyon geçmişi kariyerde saklanır.
- [x] Maç günü kupa turu/sonucu ve penaltı bilgisi gösterir; tur eşleşmeleri için Kupa ekranı eklendi.
- [x] Kayıt şeması v5'e yükseltildi; v3 ve v4 kayıtları göçle yüklenir, kupa alanları doğrulanır.
- Test: `tests/world/cup-loop.test.ts` turlar, 1.000 penaltı tohumu, deterministik sonuç, round-trip ve kupa haftası 250 ms bütçesini kapsar. `scripts/screenshot-stage4.mjs` kupa ekranı akışını da alır (bu ortamda çalıştırılmadı). Tam paket: 46 dosyada 158 test geçti; `npx tsc --noEmit` temiz.
- P3b: “Haftayı oyna” maçsız haftaları dinlenme uygulayarak atlar ve ilk çağrıda 6. haftanın maçlarını oynatır. Lig haftası göstergeleri tablodaki oynanan maç sayısını izler; son lig/kupa maçından sonra kapanış haftaları atlanıp sezon bir kez yenilenir. Tam doğrulama: 46 dosya, 158 test geçti; `npx tsc --noEmit` temiz. Playwright betikleri güncellendi, bu ortamda çalıştırılmadı.

### P5 — Aşama 4 kalanları + arayüz yenileme

- [x] Önceki kalanlar: ulusal kupa döngüsü, tek sezon/lige bağlı fikstür kimliği, kayıt v5 göçleri ve engine bridge uygulanmış durumda.
- [x] Kayıt v6: `dayOfWeek` ve `calendarWeek` alanları varsayılan/doğrulama ile eklendi; v1–v5 kayıtlar göçle yüklenebilir.
- [x] Koyu mobil öncelikli arayüz kabuğu: sabit üst şerit, geri/ana sayfa/1 gün ileri, ana sekmeler ve ek ekran menüsü; ana sayfa kartları eklendi.
- [x] Kadro sıralama işlevi saf modüle alındı; başlıklarda artan/azalan yön, `aria-sort` ve ok göstergesi var.
- [x] UI-check, e2e ve Aşama 3/4 ekran görüntüsü betikleri yeni başlangıç akışına uyarlandı; ana sayfa/kadro görüntüleri eklendi.
- Doğrulama (koordinatör, gerçek Chromium): `npx tsc --noEmit` temiz; tüm paket 49 dosyada 169 test geçti; `npm run build`, `npm run ui:check` ve `npm run e2e` (yeni kariyer, otomatik ilk 11, taktik kaydet, 3 hafta oyna, tablo, kaydet/yükle, İleri 1 gün, kadro sıralama; 360×800 ve 1366×768) geçti.
- Denetim düzeltmeleri (7063048): atomik hafta oynatma, sezon geçişi idempotent, kupa elenme mesajı, kupa kayıt doğrulaması, arşiv ≤400 maç, penaltı sudden death sınırı 100.
- Ekran görüntüleri: `screenshots-out/{ana-sayfa,kadro,taktik,mac-gunu,sonuc-neden,tablo,kupa,ilk11,oyuncu-karti}-{360x800,1366x768}.png`.
- Açık kalanlar: gerçek telefonda performans ölçümü yok; UI doğrudan store/sim modüllerini içe aktarır (katman sıkılaştırması sonraya); kupada elenen kullanıcı için kupa akışı otomatik sürer (mesajla gösterilir); 10. takım talimatı sonraki sürümde; Netlify yayını koordinatörde.

## MUH-10 — M1-b + M1-e (sim/store)

- [x] Canlı kullanıcı fikstürü aynı takım girdisi ve fixture seed'iyle oturum açar; oyuncu kimlikli değişiklikler motor kadro indekslerine, taktik paketi mevcut TacticsInput adaptörüne çevrilir.
- [x] Canlı çıktı haftalık atomik maç döngüsüne enjekte edilir; diğer lig ve kupa maçları hızlı yolla tamamlanır. Canlı bitiriş ve fikstür uygulaması yinelenemez.
- [x] Kayıt v7 `career.liveMatch` alanını, giriş snapshot/kimliğini, komut günlüğünü ve oynatma dakikasını saklar; v6→v7 göçü `null` varsayılanı ekler. v1–v6 göçü ve round-trip testleri eklendi.
- [x] Dünya/store testleri: canlı çıktı = izlenen oturum (kullanıcı tarafı elle yönetilir, `manualSubsFor`; komutsuz canlı maç hızlı yolla birebir değil, kararlı ve tekrar üretilebilir), idempotans, atomiklik, round-trip, devre arası taktik/değişiklik ve göç.
- Doğrulama: `npx tsc --noEmit` temiz; tam paket koordinatörde çalıştırıldı (sonuç commit mesajında). Chromium betikleri ve UI kapsamı M1-c–M1-f'de.

## MUH-10 — M1-d + M1-f (canlı maç arayüzü)

- [x] Canlı maç günü seçeneği, ana sayfa/maç günü dönüş bağlantısı ve shell router rotası eklendi; hızlı hafta oynatma korundu.
- [x] Dikey Canvas saha, 22 oyuncu işareti/numarası ve top; 1×/2×/4×/8× oynatma, duraklat/devam, sonuca atla, Türkçe olay akışı ve erişilebilir skor/dakika.
- [x] Taktik plan/talimat ve oyuncu değişikliği panelleri, devre arası duraklatma/özet/komut akışı tamamlandı.
- [x] E2E, UI-check ve Aşama 4 ekran görüntüsü betikleri canlı akışa ve iki viewporta güncellendi.
- [x] Oynanmış haftadan sonra sonraki lig maçı da "Sonraki maçı izle" ile canlı izlenebilir.
- Doğrulama (koordinatör, 10 Ara 2026): 195 test geçti, `tsc` + `build` temiz, `ui:check` ve `e2e` (Chromium, 360×800 ve 1366×768; canlı maç → 8× → devre arasında taktik + değişiklik → sonuca atla → Neden → tablo) geçti.
- Ekran görüntüleri: `screenshots-out/{canli-mac,devre-arasi}-{360x800,1366x768}.png`.
- **Madde 1 (canlı maç izleme) tamamlandı.** Açık: gerçek telefonda çizim fps ölçümü yapılmadı; canlı izleme yalnız lig maçlarında (kupa maçları hızlı yolla oynanır).

## MUH-10 — M2-a + M2-b (transfer pazarı veri/sim)

- [x] Kayıt şeması v8: piyasa değeri, haftalı sözleşme bitişi, kiralık kaydı ve kariyer teklif/geçmiş/pazarlık/tick alanları; v1–v7 göç zinciri ve dışa aktarma göçü deterministik, girdi değiştirmeden çalışır.
- [x] Transfer değerleme, pencere, AI hedef/teklif kararları, iki karşı teklif turu, tescil ve sezon sonu kiralık dönüşü saf/deterministik modüllere ayrıldı.
- [x] AI haftalık adımı yalnız pencere haftalarında ve idempotent; 24 aday, 8 teklif, 4 AI–AI tescil ve 2 kullanıcı teklifi üst sınırları uygulanır. Günlük ve hızlı maç haftası ilerlemesine bağlandı; maç haftasının simülasyonu transfer adımından önce tamamlanır.
- [x] Migration ve transfer pazarı testleri eklendi; `npx tsc --noEmit` temiz, izin verilen hedefli motor testleri 10/10 geçti.

## MUH-10 — M2-c (store komutları ve projeksiyonlar)

- [x] Beş regresyon kök nedeni düzeltildi: export göçünde oyuncu `TypedArray` alanları diziye çevriliyor; transfer sonrası kaynak/hedef kadrolar otomatik yeniden seçiliyor; kiralık dönüşü aynı seçimi iki kulüpte yeniliyor. Tescil test verisi, 20 kişilik alt sınırı ihlal etmeyen kulüp seçiyor.
- [x] Kayıt şeması v9: ilanlar ve tamamlanmış transfer `commandId` kimlikleri eklendi; v8→v9 ve v1–v7→v9 göçleri doğrulanıyor.
- [x] `makeOffer`, `respondToOffer`, `counterOffer`, `listPlayer`, `loanOut`, `loanIn`, `cancel`: pencere, canlı maç, bütçe, kadro ve durum kontrolleri; atomik/idempotent sonuçlar ve Türkçe hata kodları.
- [x] Pazar, gelen teklif, açık pazarlık, ilan ve kullanıcı bütçesi projeksiyonları; yalnız görünür alanlar döner.
- Hedefli doğrulama: 5 dosyada 28 test geçti (`transfer-market`, kupa/sezon döngüsü, migration, yeni store komutları); `npx tsc --noEmit` temiz.
- M2-d/M2-e arayüz ve betik güncellemesi aşağıdaki bölümde tamamlandı; Chromium koordinatörde çalıştırılmayı bekliyor.

## MUH-10 — madde 2 (M2-d + M2-e arayüz)

- [x] Transfer ekranı: oyuncu arama/filtreleri, görünür güç ve değer kartı, bonservis/kiralık teklif formu, gelen teklifler ve açık pazarlıklar, kadrom ve transfer geçmişi.
- [x] Pencere/bütçe özeti; pencere kapalıyken teklif düğmesi pasif. Masaüstü yan menü, mobil Daha paneli ve ana sayfa transfer kartı eklendi.
- [x] Kadro ve oyuncu kartında piyasa değeri/sözleşme bitişi gösteriliyor. Ekran projeksiyonu CA/PA/hiddenTraits alanlarını taşımıyor.
- [x] DOM'suz UI filtre/sıralama, pencere metni ve gizli bilgi testleri eklendi.
- [x] `scripts/e2e-flow.mjs`, `scripts/ui-check.mjs`, `scripts/screenshot-stage4.mjs` transfer akışına/ekranlarına güncellendi.
- [x] Koordinatör düzeltmeleri: AI kulübü transfer sonrası kadro kuramayınca hafta kilitleniyordu (deterministik yeniden kurulum); İleri ile maç gününe yönlendirmede geçmişe yinelenen kayıt; üst şerit hafta +1 kayması; pencere metni.
- Doğrulama (koordinatör, 10 Ara 2026): 217 test, `tsc` + `build` temiz, `ui:check` ve `e2e` (Chromium, 360×800 ve 1366×768: al, AI teklifi/sat, kirala, pencere kapalıyken pasif) geçti. Şema v8.
- Ekran görüntüleri: `screenshots-out/{transfer-pazar,transfer-teklifler}-{360x800,1366x768}.png`.
- **Madde 2 (transfer pazarı) tamamlandı.** Açık: kadrodan ayrılan oyuncu haberi ana sayfa/maç gününde kalıcı duruyor (kapatma yok); sözleşme yenileme ve maaş madde 4'te.

## MUH-10 — M3-A (antrenman ve gelişim backend)

- [x] Şema v10: oyuncu başına son dört takvim haftasının görünür nitelik değişim geçmişi; kariyer takım/bireysel odağı, yoğunluğu, son sezon+hafta tick'i ve `read`/`dismissed` haberleri. v1–v9 kayıt ve export göçleri girdiyi değiştirmeden v10'a yükseltir.
- [x] Deterministik saf haftalık tick: gelişim 1–38. haftalarda, sakatlık toparlanması 1–46. haftalarda; yaş/potansiyel/kişilik/odak/yoğunluk profilleri; PA ve nitelik sınırları; idempotans. Gün ilerletme ve `playWeek` aynı tick işaretini kullanır.
- [x] Sakatlanan seçili oyuncu maç girdisine alınmaz; uygun kadro deterministik yenilenir. Transfer ayrılış haberi tekil; sezon sonunda 24 kişilik sınırı aşmadan kulüp başına 1–2 deterministik altyapı oyuncusu eklenir, kullanıcı kulübü için haber oluşturulur.
- [x] Store komutları takım/bireysel antrenman ayarlarını ve haber okundu/kapatıldı durumunu doğrular; kullanıcıya yönelik haber metni dışında CA/PA/gizli nitelik projeksiyonu eklenmedi.
- [x] Antrenman ve haber arayüzü ile iki viewport için Chromium betikleri tamamlandı.
- Doğrulama: `npx tsc --noEmit` temiz; 9 hedefli dosyada 40 test geçti (antrenman, komutlar, v1–v9 göçleri, sezon/kupa/gün döngüsü, transfer haberi, projeksiyon sınırı ve golden hash). Tam Vitest paketi ve UI/Chromium akışı koordinatörde.

## MUH-10 — madde 3 (M3-B antrenman ve gelişim arayüzü)

- [x] Antrenman ekranı: takım odağı/yoğunluğu, yüksek yoğunluk etkisi, bireysel odak, mevki/yaş/gelişim ipucu, son 4 hafta değişim sayısı, kondisyon ve sakatlık günü.
- [x] Kadro ve oyuncu kartı form/kondisyon/sakatlık bilgisi ile nitelik başına erişilebilir ↑/↓ değişim yönü gösterir. İlk 11 seçeneklerinde uygun olmayan oyuncu pasif ve açıklamalı.
- [x] Ana sayfa haberleri okunmamış vurgusu ve kalıcı kapatma ile çalışır; ayrılık haberi ana sayfa ve maç gününde aynı haber kaydından görünür.
- [x] Kullanıcı ilk 11'inde sakat oyuncunun yalnız kendi yuvası en uygun müsait oyuncuyla değiştirilir; diğer tercihler korunur ve haber üretilir. AI kadro davranışı korunur.
- [x] Shell masaüstü ve mobil Daha navigasyonu, router, DOM'suz UI testleri, `ui-check`, E2E ve stage4 ekran görüntüsü betikleri güncellendi.
- [x] Hedefli doğrulama: 7 dosyada 35 test geçti; `npx tsc --noEmit` temiz. Playwright betiklerinde sözdizimi kontrolü yapıldı; Chromium akışı ve tam Vitest koordinatörde çalıştırılacak.
- Açık madde: koordinatör iki viewportta E2E/UI-check/ekran görüntüsü betiklerini ve tam Vitest paketini çalıştırmalı.
- [x] Koordinatör düzeltmeleri: **mevcut hata** — kondisyon ~5 maç haftasında 0'a çöküyordu (5765550'da da vardı); haftalık doğal toparlanma eklendi (yoğunluk + doğal kondisyona bağlı, sakatken 1/3). Yüksek yoğunlukta kondisyon tavanı 90. Antrenman ayarları artık yalnız kullanıcı kulübüne uygulanıyor (önceden tüm dünyaya uygulanıyordu). Gelişim/düşüş hızı artırıldı (0,12→0,22 / 0,08→0,12). Seçili oyuncu boşalınca ilk 11'e `undefined` sızması, oyuncu kartından Geri'nin yanlış ekrana dönmesi, `.development-hint` sınıfı ve oyuncu kartı ölçer düzeni düzeltildi. Yeni test: `tests/world/condition-recovery.test.ts`.
- Doğrulama (koordinatör, 10 Ara 2026): 63 dosyada 236 test, `tsc` + `build` temiz, `ui:check` ve `e2e` (Chromium, 360×800 ve 1366×768) geçti. Şema v10.
- Ekran görüntüleri: `screenshots-out/{antrenman,oyuncu-karti-gelisim}-{360x800,1366x768}.png` (diğerleri yenilendi).
- **Madde 3 (antrenman ve gelişim) tamamlandı.** Açık: maç sonrası kondisyon ~80 görünür; AI mevki dışı doldurma yabancı sınırını gözetmez; kupa maçları canlı izlenemez; gerçek telefonda kare hızı ölçülmedi.

## MUH-10 — M4-A kulüp yönetimi backend'i (10 Ara 2026)

- [x] Kayıt v11: finans defteri, sezon toplamları, yönetim güveni/hedefleri/iş teklifleri ve sözleşme
  görüşmeleri; v1–v10 kayıt ve export göçleri, girdi mutate etmeden. v10'daki kasa/bütçeler/mevcut maaşlar
  korunur; eksik sözleşmeler görünür piyasa değerinden oluşturulur.
- [x] Ortak idempotent haftalık tick: maaş, yayın, sponsor, antrenman ve yönetim; iç saha bileti maç
  kimliğiyle tekil. Sezon kapanışında lig/kupa ödülü, defter kapanışı, sözleşme bitişi/serbest oyuncu ve
  kadro min 20 koruması.
- [x] Transfer tescili kasa + transfer bütçesi + defteri atomik günceller; bonservis/kiralama/kasa/maaş
  sınırları denetlenir. Sözleşme yenileme teklif/karşı teklif/kabul/ret ve kovulma/yeni iş komutları eklendi.
- Hedefli doğrulama: 12 dosyada 56 test geçti; `npx tsc --noEmit` temiz. Sabit seed 24 kulüp/46 hafta:
  iflas 0/24, kullanıcı kasa oranı 1,011 (başlangıca göre), 3.313 defter kalemi; haftalık tick 16,31 ms.
- M4-A tarihsel başlangıç ölçümü `transferBudget / kadro piyasa değeri` 3,954–25,575'ti; M4-C'de yeni
  kariyer ve sezon başı tahsisi 0,600 hedefiyle dengelendi. v11 kayıt göçü değiştirilmedi.
- `calibration.ts` ve `tests/engine` değiştirilmedi.

## MUH-10 — madde 4 (M4-B + M4-C UI ve denge)

- [x] Finans ekranı: kasa, haftalık/sezonluk görünüm, gelir/gider kategorileri, son defter satırları,
  transfer kullanımı ve maaş taahhüdü; masaüstünde iki sütun, mobilde tek sütun.
- [x] Ana sayfa yönetim paneli: lig/kupa/finans hedefi, 0–100 güven, renkli risk ve eşik altı hafta
  ipucu. Kovulmuş kariyerde diğer sayfalar/ilerleme kapanır; sezon özeti, yeni iş kartları ve yeni
  kariyer seçeneği açılır. Yeni iş aynı dünya/sezonda kulüp değiştirir.
- [x] Sözleşme maaşı/bitişi kadroda ve oyuncu kartında; son 23 hafta rozeti; oyuncu talebi/karşı teklif,
  kabul/ret ve maaş bütçesi uyarısı. Transfer ve kiralama maaş hataları Türkçe.
- [x] Ham `formHistory` notları `6 + raw / 20` ile 1 ondalık rating'e çevrilir, 1–10 sınırına kırpılır;
  ham sıfırlar gösterilmez. Arşiv oyuncu dakikalarını saklamadığından, arşivden katılım ayırımı
  şimdilik mümkün değil.
- [x] Yeni kariyer başlangıcında kasa kadro değeri/maaş yüküyle, maaş tavanı taahhüdün %125'iyle,
  transfer bütçesi kadro değerinin %60'ıyla ölçeklenir. Her sezon başında transfer tavanı yeniden
  tahsis edilir; v11 göçündeki mevcut tutarlar korunur.
- [x] DOM'suz UI testleri ve `e2e-flow`, `ui-check`, stage4 ekran görüntüsü betikleri güncellendi.
- Hedefli doğrulama: sezon ekonomisi + transfer pazarı 11 test geçti; tsc temiz (ilk UI test koşusu
  ve ilgili store/world hedefleri sürüyor). Sezon seed'i: iflas 0/24, kullanıcı kasa oranı 1,112,
  transfer bütçesi/değer oranı 0,600–0,600, haftalık tick 7,02 ms. Chromium betikleri bu sandbox'ta
  çalıştırılmadı; koordinatör çalıştıracak. Tam Vitest paketi çalıştırılmadı.
- [x] Koordinatör tamamlaması (Codex koşusu yarıda kesildi, kalan iş elle): yönetim/sözleşme UI olayları
  `management-actions.ts`'e taşındı; sözleşme bölümü `contract-view.ts` (yalnız kendi oyuncusu); maaş
  talebi mevcut maaş ölçeğine bağlandı (önceden mevcut maaşın ~1/8'i çıkıyordu → bedava yenileme);
  güven/risk metni eşik sabitlerinden; oyun sonu ekranında sezon ortası/sonu nedeni ve teklif hedefleri;
  finans haftalık görünümü kaydı olan son haftayı gösterir; transfer bütçesi çubuğu düzeltildi.
  Ekonomi: bilet fiyatı ve yayın geliri yeniden ölçeklendi (sezon testi artık tüm biletleri ve ödülleri
  içerir; kasa oranı 0,847–1,210, iflas 0/24). Yeni test: `tests/world/contract-demand.test.ts`.
- Doğrulama (koordinatör, 10 Ara 2026): tam Vitest, `tsc` + `build`, `ui:check`, `e2e` (Chromium,
  360×800 ve 1366×768; finans, sözleşme teklifi/karşı teklif kabulü) geçti. Şema v11.
- Ekran görüntüleri: `screenshots-out/{finans,finans-sezon,yonetim,sozlesme}-{360x800,1366x768}.png`.
- **Madde 4 (kulüp yönetimi) tamamlandı.** Açık: kovulma ekranı yalnız DOM'suz testle doğrulandı (E2E'de
  kovulmaya kadar oynamak uzun); maç notlarında tam 6,0 not da gizlenir; AI kulüplerinin sözleşme
  yenilemeleri basit kural; mevcut v11 kayıtlarında transfer tavanı ilk sezon başı tahsisinde düzelir.

## MUH-10 — madde 5 (taktik tahtası ve kartlı ana sayfa; Codex kullanılmadan)

- [x] Taktik ekranı yeşil saha + 11 oyuncu kartı (güç, mevki kodu, kondisyon, form; uyum rengi), sağ panelde
  Kadro (yedekler + kadro ızgarası), Diziliş, Talimatlar, Roller sekmeleri; alt göstergede takım puanı,
  taktik uyumu ve diziliş. Dokun-seç ve masaüstünde sürükle-bırak; seçili yuvaya en uygun oyuncular vurgulanır.
  Yeni dosyalar: `tactics-board.ts`, `tactics-board-actions.ts`, `tactics-board.css`,
  `src/store/commands/squad-board.ts`.
- [x] Kartlı ana sayfa (`home-cards.ts`, `home-cards.css`, `crest.ts` SVG arma): sıradaki maç, gelen kutusu,
  yönetim, lig özeti, son transferler, öne çıkan oyuncu, sakat/cezalı, finans özeti, tesisler, haber şeridi.
- [x] Testler: `tests/store/squad-board.test.ts`, `tests/ui/tactics-board.test.ts`, `tests/ui/home.test.ts`;
  E2E'ye taktik tahtası akışı (`scripts/lib/tactic-board-flow.mjs`), ui-check'e sekme ve ana sayfa taşma
  kontrolleri, stage4'e `taktik-secim` ve `taktik-talimatlar` görüntüleri.

## MUH-10 — oyun testi turu (Gurkan geri bildirimi, Codex/Claude Code kullanılmadan)

- [x] Adım 1 — tarih/maç günü senkronu (K17): `schedule.ts` (`matchDayStatus`), `day-advance.ts` maç gününde
  durur (`MAC_GUNU`), AI'ye özel haftaları otomatik oynatır; `playWeek` takvimi cumartesiye hizalar.
  Ana sayfa: "Maç günü" şeridi (Maçı izle / Maçı oyna (hızlı) / Taktik), sıradaki maç kartında geri sayım;
  üst çubukta "Maç günü" düğmesi (`shell-actions.ts`). Testler: `tests/world/day-advance.test.ts` (6),
  `tests/ui/home.test.ts` maç günü senaryosu; E2E `scripts/lib/matchday-flow.mjs` (takvim maçsız ilerlemiyor),
  `advanceDay` yardımcı. Görüntü: `screenshots-out/mac-gunu-{360x800,1366x768}.png`.
- [x] Adım 2 — ana sayfa hiyerarşisi + menü: en üstte 4 büyük karo (Sıradaki maç geri sayımı, Yönetim güveni,
  Kasa + son hafta net, Sakat/cezalı) `home-kpis.ts`; birincil satır sıradaki maç + kısa yönetim kartı
  ("Hedef: … · Kupa: …", güven, risk, sıra/son maç; uzun "Son etken…" metni kalktı); ikincil kartlar ayrı,
  kompakt bölümde. Yeni ekranlar: Yönetim (`management-screen.ts`: hedef, güven kuralı, biten sözleşmeler,
  bütçe) ve Ayarlar (`settings.ts`: kayıt yuvaları, gol sesi [varsayılan kapalı] / titreşim tercihleri,
  `src/ui/preferences.ts`, localStorage). Alt menü: 5 sekme + "Menü" hepsi ikon + metin; "Daha" yerine
  Kulüp (Transfer, Antrenman, Finans, Yönetim) / Rekabet / Oyun (Ayarlar) başlıklı ikonlu ızgara; masaüstü
  yan menü ikonlu. Testler: `tests/ui/home-hierarchy.test.ts`, `tests/ui/shell.test.ts`; ui-check Yönetim/
  Ayarlar taşma + menü etiketleri. Görüntü: `screenshots-out/{ana-sayfa,menu}-*.png`.
- [x] Adım 3 — taktik netliği: kartlarda 3 px uyum renkli kenar + renkli arka plan tonu, renkli mevki rozeti
  ve her saha kartında uyum %'si; saha altında renk açıklaması. Diziliş değişince kartlar eski yerlerinden
  yenisine kayar (FLIP, `prefers-reduced-motion`'a uyar), "Uyum hesaplanıyor…" → "4-4-2 → 4-3-3: takım puanı
  X (±Δ) · taktik uyumu Y" bildirimi. Kadro sekmesinde "Önerilen yedekler" (her hattan ilk 11 dışı en uygun,
  uyum ≥40, %'li; dokununca seçilir). Testler `tests/ui/tactics-board.test.ts`; E2E öneri seçimi + diziliş
  değişimi. Görüntü: `screenshots-out/taktik-dizilis-{360x800,1366x768}.png`, `taktik-*.png`.
- [x] Adım 4 — maç izleme: şut/korner/penaltı/golde kanvasta kısa vurgu (topun kaleye/ceza sahasına kesik
  çizgili hareketi, hedefte halka, etiket: "ŞUT · KURTARIŞ/BLOK/AUT/DİREK", "KORNER", "PENALTI", "GOL!"; golde
  takım renginde saha flaşı). Süre gerçek zamanlı (gol 2,2 sn) — 8×'te de görünür (`live-highlight.ts`).
  Skor + dakika büyük ve sabit (sticky) şerit; golde skor alanında renk flaşı, `navigator.vibrate` (Ayarlar'da
  kapatılabilir), isteğe bağlı kısa ses (Web Audio, varsayılan kapalı). Devre arası paneli kontrollerin hemen
  altında, sarı çerçeveli ve görünür alana kaydırılır. Testler `tests/ui/live-highlight.test.ts`; E2E sticky skor,
  vurgu ve devre arası paneli görünürlüğü. Görüntü: `screenshots-out/{mac-vurgu,devre-arasi-panel}-*.png`.
- [x] Adım 5a — ana sayfa "Hızlı aksiyonlar" şeridi (`quickActions`): Antrenman odağı (Antrenman ekranı,
  takım odağı seçimine odaklanır), Sözleşme uzat (sözleşmesi en yakın biten oyuncunun kartı, yenileme penceresi
  açık gelir), Transfer teklifi (Transfer ekranı pazar sekmesi). `index.ts` 300 satır altına indirildi
  (`save-actions.ts`). Test: `tests/ui/home-hierarchy.test.ts`; E2E `scripts/lib/quick-actions-flow.mjs`.
- [x] Adım 5b — Talimatlar sekmesinde her kaydırıcının yanında canlı etki önizlemesi (K18; `effects.ts`,
  sürüklerken güncellenir, değer rozeti). Testler `tests/world/tactic-effects.test.ts` (katsayılarla birebir);
  E2E pres 100 → "Yorgunluk +%…" görünür. Görüntü: `screenshots-out/taktik-etki-{360x800,1366x768}.png`.
- [x] Adım 5c — Oyuncu detay sayfası: son 5 maç notu çubukları, gelişim grafiği (SVG, genel/teknik/zihinsel/
  fiziksel), karakter ipuçları (sayısız, yalnız kendi oyuncular). Şema v12 (`career.playerHistory`, K19) göçle.
  Taktik tahtasında seçili karttan detay düğmesi. Testler `tests/ui/player-detail.test.ts`; E2E
  `scripts/lib/player-detail-flow.mjs`. Görüntü: `screenshots-out/oyuncu-detay{,-grafik}-*.png`. 282 test.
- [x] Adım 6 — Finans ekranı haftalık gelir/maaş grafiği + sezon sonu kasa tahmini; ana sayfada "Son 5 maç" formu
  ve takım kimyası çubuğu (K20). Testler `tests/ui/finance-form.test.ts`; E2E kimya/grafik kontrolü. 287 test.
