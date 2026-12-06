# Düzeltme Kaydı — Görev TEST (6 Ara 2026)

Kaynaklar: `td-report/calib/KARARLAR.md` (K1–K10, bağlayıcı), `td-report/context.md`, `docs/DENETIM.md` §2.5–2.9, §3.2, §4.1, §6, `docs/SOZLUK_ARAYUZ.md` (A, C, D, E). Yalnız şu dosyalar düzenlendi: TEST_PLANI, MIMARI, VERI_MODELI, PERFORMANS_KAYIT, TELIF. Ölçek kuralı (tüm formüllerde): oyuncu niteliği N(a) = (a − 1)/19 ∈ [0, 1]; bağlam değişkenleri (Pressure, Blockers, Tehlike, HakemKatılığı, taktik kaydırıcı motor değeri) ∈ [0, 1]; ΔE Elo puanı; h lojit-oran birimi.

## 1. Yapılan değişiklikler

| Dosya | Bölüm | ESKİ | YENİ | Neden |
|---|---|---|---|---|
| TEST_PLANI | §3.3 | Golden kuralları yalnız asgari sayı | §22'ye atıf | Golden + sürüm kapısı ayrı bölüme taşındı (K10) |
| TEST_PLANI | §6.1 | Tek tolerans, "hedef dışı → CI hata" | İki düzeyli tolerans: kabul bandı (uyarı) / alarm bandı (hata); örneklem standart hatası hesabı | K3 tek tolerans tablosu |
| TEST_PLANI | §6.2 | Gol ±0,25/±0,30; şut ±2,5/±3,0; isabetli şut ±1,0; isabet % ±3; korner ±1,2/±1,3; faul ±3; sarı ±0,8; ev/ber/dep ±5 | Gol ±0,10 / ±0,25; şut ±1,5 / ±3; isabetli şut ±0,7 / ±1,4 (türetilmiş); isabet % ±1,5 / ±3; korner ±0,7 / ±1,5; faul ±1,5 / ±3; sarı ±0,4 / ±0,8; ev/ber/dep ±2,5 / ±5 (kabul / alarm) | K3 tolerans tablosu; hedef değerler context.md ile aynı (değişmedi) |
| TEST_PLANI | §6.3 | "Bir kalıp %15'i aşmamalı" (tanımsız); gol dağılımı "Poisson'a yakın" | Gol kalıbı alarmı TEK tanım: (a) 7 tür bölmesinden biri ≥ %45, (b) tek (başlangıç → bitiriş bölgesi) kalıbı ≥ %15; ayrı ölçütler. Gol dağılımı negatif binom σ_m = 0,30; xG/şut 0,105; blok 0,26; SoT/şut 0,34; gol/SoT 0,309; eşit güç + h = 0,20 → %45/%24/%30 | K1, K2, K3 |
| TEST_PLANI | §6.5 | Dominans için sayısal ölçüt yok | §6.7 T2'ye bağlandı; SOZLUK B.1–B.3 test adlarıyla talimat tüketim testi kuralı (≥ 2 000 maç, < 2 SH → "tüketilmiyor") | SOZLUK E (TEST_PLANI satırı) |
| TEST_PLANI | §6.6 (yeni) | — | Elo 0/100/200/400 W/D/L tablosu (200 → %60–63/%20–21/%17–19; 400 → %78–82/%13–15/%5–7) | K3 |
| TEST_PLANI | §6.7 (yeni) | — | K10 testleri T1–T9 (amaç, girdi, ölçü, eşik, aşama) | K10 |
| TEST_PLANI | §11.1 | 100 seed × 20 sezon her kapıda | Erken aşamalarda 20 seed × 5 sezon; 100 × 20 yalnız Aşama 10/sürüm kapısı; süre tahmini | DENETIM §1.2, §3.1 |
| TEST_PLANI | §12.1 | Masaüstü / düşük seviye mobil iki profil; maç ≤150 / ≤500 ms; sezon ≤30 / ≤90 sn; 20 sezon ≤10 dk | Tek profil (K8): telefon bağlayıcı, dizüstü bilgi; maç p95 ≤ 15 / ≤ 5 ms; sezon ≤ 15 / ≤ 5 sn; 20 sezon ≤ 6 / ≤ 2 dk | K8; DENETIM §3.2 cihaz profili çelişkisi |
| TEST_PLANI | §12.2 | p95 %10 aşılırsa hata | Mutlak bütçe aşımı veya ana dala göre > %20 yavaşlama hata; %10–20 uyarı | PERFORMANS_KAYIT §2 ile tek kural |
| TEST_PLANI | §16, §21 | — | T1–T9, §22, §23, telif politikası kapı maddeleri | K10 |
| TEST_PLANI | §22 (yeni) | — | Golden kümesi (50 maç, 20 dünya, 5/modül), `simVersion`, kapı kuralı pseudo-code | K10 |
| TEST_PLANI | §23 (yeni) | — | 1 000+ sezon: Mod A (264 000 maç), Mod B (≈ 287 000 maç); gol/puan/şampiyon eşikleri | K10 |
| VERI_MODELI | §3 | Yalnız `Attribute1to20` | + `HiddenTrait1to20`, `AttributeKey`/`HiddenTraitKey`; N(a) ölçeği | SOZLUK E (§3) |
| VERI_MODELI | §9.1 | `technical`/`physical`/`mental`/`goalkeeping` uint8[] (sayısız); ayrı `leadership` alanı | `attributes: uint8[49]` sabit dizinli; `hiddenTraits: uint8[20]`; `leadership` ayrı alanı kaldırıldı (görünür zihinsel dizin 27); `heightCm`, `weightKg` eklendi | SOZLUK A, D-01, D-07 |
| VERI_MODELI | §9.2 | `form` int8[10] | `formHistory` int8[10]; `injuryStatus` kalıcı / `injuryState` motor ayrımı | SOZLUK C.3, D-14, D-15 |
| VERI_MODELI | §9.3 | Örnek ad kümeleri (hız, şut, kontrol karışık) | Küme sayıları (17/14/9/9 = 49; gizli 20) ve ad ayrımları | DENETIM §2.5; SOZLUK D-02 |
| VERI_MODELI | §9.4–9.5 (yeni) | — | Kanonik dizin sırası; `formHistory → form` dönüşümü `clamp(round(1 + 19·(m+100)/200),1,20)` vb. | SOZLUK E (§9.3) |
| VERI_MODELI | §18.1 | "30 nitelik" 30 B; toplam 370–500 B; hedef 512 B/oyuncu (bütçeler karışık) | Yapısal ≈ 270 B (hedef ≤ 320 B); IndexedDB ≈ 0,8–1,2 KiB; sıkıştırılmış ≈ 0,3–0,45 KiB; JS RAM ayrı | DENETIM §2.6 |
| VERI_MODELI | §18.2 | 2 lig / 30 kulüp / 500 oyuncu → 0,7–1,4 MiB; 12 000 oyuncu → 13–26 MiB | K8 (24 kulüp, ≈ 600 oyuncu) → IndexedDB 1,4–2,5 MiB, sıkıştırılmış 0,5–0,9 MiB; genişleme → 35–60 MiB / 11–18 MiB | K8; DENETIM §6 madde 9 |
| PERFORMANS_KAYIT | §1 | "Güncel orta sınıf telefon ve masaüstü" | K8 senaryosu + tek cihaz profili; telefon bağlayıcı | K8 |
| PERFORMANS_KAYIT | §2 | 30 kulüp/500 oyuncu: gün ≤ 80 ms, maç ≤ 120 ms, hafta ≤ 500 ms, sezon ≤ 45 sn, 20 sezon ≤ 15 dk | §2.0 türetme (740 aksiyon/maç); telefon: maç p50 ≤ 6 / p95 ≤ 15 ms, gün ≤ 25 ms, maç günü ≤ 250 ms, hafta ≤ 400 ms, sezon ≤ 15 sn (tipik ≈ 6 sn; yalnız maçlar 287 × 6 ms ≈ 1,7 sn), 20 sezon ≤ 6 dk | K7 profili, K8 maç sayısı (264 + ≈ 23) |
| PERFORMANS_KAYIT | §2 (genişleme) | 20 lig: sezon ≤ 8 dk, 20 sezon ≤ 120 dk | Sezon ≤ 5 dk, 20 sezon ≤ 100 dk (tahmin, kapı değil) | Doğrusal ölçek |
| PERFORMANS_KAYIT | §2.2 | Gün 80 ms dağılımı | Gün 25 ms dağılımı (K8 dayanaklı) | K8 |
| PERFORMANS_KAYIT | §3 | ≤ 40 MiB (500 oyuncu) / ≤ 220 MiB | ≤ 32 MiB (tekrar açıkken ≤ 40) / ≤ 200 MiB | K8 türetmesi |
| PERFORMANS_KAYIT | §10 | Yalnız 20 lig 20 sezon tablosu; ilk sürüm "< 25 MiB sıkıştırılmış" | §10.1 K8 20 sezon: IndexedDB ≈ 17–32 MiB, dışa aktarma ≈ 5–10 MiB (hedef ≤ 35 / ≤ 12); §10.2 genişleme toplamı 230–850 / 61–216 MiB | K8; snapshot boyutu VERI_MODELI §18.2'ye eşitlendi |
| PERFORMANS_KAYIT | §12 | 30 kulüp/500 oyuncu snapshot ≤ 1,4 MiB; 20 sezon büyük dünya ≤ 120 dk telefon | K8 snapshot ≤ 2,5 MiB; 20 sezon ≤ 6 dk; yükleme ≤ 3 sn; büyük dünya yalnız rapor | K8; DENETIM §2.6 |
| MIMARI | §1 | 20–30 kulüp | + K8 tek senaryo | K8 |
| MIMARI | §3.1 | `data/prohibited/` (liste yeri belirsiz); ad kuralı yok | Liste dosyaları `data/yasakli/*.txt`; tek motor yolu `src/engine/match/` kuralı, yasak adlar listelendi | DENETIM §2.8, §6 madde 7 |
| MIMARI | §3.2.1 (yeni) | — | MatchInput/MatchOutput ↔ SOZLUK C eşleme tablosu (`duration` yapı, `teamBehaviorMetrics`, `roleAssignments`, `form`, `injuryState`) | Görev 4; SOZLUK C |
| MIMARI | §7 | Golden 100 dünya tohumu; telif 10 000 ad | Golden 50 maç + 20 dünya (+ kapıda 100 × 20); telif 50 000 + 10 000 ad | TEST_PLANI §22, DUNYA §7.7 ile hizalama |
| MIMARI | §9.1 (yeni) | ADR-0001 yoktu | ADR-0001 strict TypeScript (bağlam, seçenekler, karar, sonuçlar, gözden geçirme koşulu) | DENETIM §2.8 |
| TELIF | "Çalıştırılabilir politika" (yeni) | Liste kaynağı/sürümü, fonetik, insan raporu, aşama tanımsız | P1 liste ve sürüm başlığı; P2 normalleştirme; P3 E1–E7 (tam ad, takma ad, parça, fonetik `fon()`, Levenshtein ≤ 1 / > 8 harfte ≤ 2); P4 ihlal davranışı; P5 insan inceleme raporu; P6 test-aşama tablosu | DENETIM §4.1, §6 madde 8 |

## 2. Başka dosyalarda bulunan çelişkiler (dokunulmadı; sahiplerine)

| Dosya | Bölüm | Mevcut | Olması gereken | Neden |
|---|---|---|---|---|
| MAC_MOTORU | §12.7 | Yalnız "tek gol kategorisi > %45 → inceleme" | TEST_PLANI §6.3'teki tek tanım aynen: (a) tür payı ≥ %45, (b) bölge kalıbı payı ≥ %15; 11 kategori raporlamada, alarmda 7 bölme | K3 |
| MAC_MOTORU | §12.2 | Elo 200 → güçlü %64–70, ber %17–23, zayıf %12–17 | %60–63 / %20–21 / %17–19 (TEST_PLANI §6.6) | K3 |
| MAC_MOTORU | §12.5 | Şut ±1,0; isabetli ±0,5; isabet ±2 puan; korner ±0,6; sarı ±0,35 | Şut ±1,5; isabet ±1,5 puan; korner ±0,7; sarı ±0,4 (kabul); alarm bandı da yazılmalı | K3 tek tolerans tablosu |
| MAC_MOTORU | §2.1, §2.5 | `duration` birimi "Dakika"; `tacticalFingerprint`; `lineup[11]` | `duration` yapı; `teamBehaviorMetrics`; `lineup` (MIMARI §3.2.1) | SOZLUK C, D-16, D-19 |
| SOZLUK_ARAYUZ | A.1 karar gerekçesi | "50 ayrı beceri anahtarı" | A.1 tablosu 49 satır (17 + 14 + 9 + 9); VERI_MODELI 49 kullanır | Sayım hatası |
| SOZLUK_ARAYUZ | A.2 `card_tendency` | V0.1 etkin: Hayır | Evet — K7 kart lojiti N(kart_eğilimi) okur; VERI_MODELI §9.4 etkin sayar (V0.1 etkin gizli: 7) | KARARLAR üstün |
| DUNYA | §7.5 | Adım 4'te boşluklar kaldırılıyor, adım 5'te ek soyuluyor, adım 6'da "birden fazla boşluk teke" | Boşluk ek soyma bitene kadar korunmalı, sonra kaldırılmalı (TELIF P2 sırası) | Kelime sınırı olmadan ek soyma yanlış eşleşir |
| DUNYA | §7.5 | "Şüpheli durumda üretim durur" | Oyun içi üretim yeniden dener (≤ 20 deneme, sonra yedek kalıp); elle yazılmış içerikte CI durur (TELIF P4) | Oyun içi üretimin kullanıcı önünde durması kabul edilemez |
| DUNYA | §7.5 | Kısa adlar için "ses benzerliği" tanımsız | TELIF P3 `fon()` ve E6 kısa ad kuralı | DENETIM §4.1 |
| YOL_HARITASI | Aşama 5 çıktıları | `src/simulation/match/`, `src/worker/match-worker/`, `src/ui/match-view/` | `src/engine/match/`, `src/workers/match.worker/`, `src/render/pitch/` + `src/ui/screens/` (MIMARI §3.1 ad kuralı) | DENETIM §2.8 |
| YOL_HARITASI | Aşama 5 | Masaüstü p95 150 ms, düşük seviye mobil 500 ms | Telefon p95 ≤ 15 ms, dizüstü ≤ 5 ms (PERFORMANS_KAYIT §2.1) | K8 tek cihaz profili |
| TEST_PLANI | §15.1 (dokunulmadı) | "Tanımlı yakınlık eşiği" tanımsız | TELIF P3 eşikleri bağlanmalı | DENETIM §4.1 |

## 3. Açık notlar

- PERFORMANS_KAYIT §2.0 sayıları işlem sayımından türetilmiş **tahmindir**; ilk prototipte gerçek telefon ölçümüyle güncellenecek. Telefon ≈ 3 × dizüstü katsayısı da ölçülecek.
- TEST_PLANI §23 puan dağılımı ve favori şampiyonluk payı bantları geçicidir; bağlayıcı değer ilk tam 1 000 sezon koşusunda dondurulur (bu turda simülasyon koşulmadı).
