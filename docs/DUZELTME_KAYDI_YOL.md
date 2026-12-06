# Düzeltme kaydı — YOL (docs/YOL_HARITASI.md)

Kapsam: DENETIM_2 §5 Paket C (V0.1 dikey dilim, XL/L bölme, sürüm matrisi) ve Paket H'nin YOL_HARITASI kısmı (sayısal kapıların paketlere bağlanması). Yalnız `docs/YOL_HARITASI.md` düzenlendi. Kod yazılmadı; tüm paketler ve kapılar "planlandı" durumunda.

| Dosya | Bölüm | ESKİ → YENİ | Neden |
|---|---|---|---|
| YOL_HARITASI | §1 | Genel "küçük iş" kuralı → tek kişi + yapay zekâ kodlayıcı düzeni; S boy paket tanımı (tek oturum, tek dosya grubu, sayısal kabul testi, dar prompt başlığı `A<aşama>-<sıra> · <klasör>: <amaç> (<kapı>)`); paket durumları planlandı → sürüyor → çalıştırıldı → geçti/kaldı | Brif (C): V0.1 tek kişi + YZ kodlayıcı için daraltılmalı; DENETIM_2 Paket C |
| YOL_HARITASI | §1 | — → MIMARI §3.1 yol kuralı (`src/engine/match`, `src/workers/match.worker`, `src/render/pitch`, `src/ui/screens`; `src/simulation`, `src/worker`, `src/ui/match-view`, `src/domain` yasak) | MIMARI §3.1 ad kuralı; kalıntı yollar |
| YOL_HARITASI | §1 | — → ölçek kuralı N(a) = (a − 1)/19, bağlam [0, 1]; K11 ilkesi (taktik/yetenek etkisi +0,15…+0,30 gol, lig ≈ 3 gol, ΔE 400 zayıf %5–10, ΔE 200 güçlü %60–63) | K7 ölçek notu; K11 |
| YOL_HARITASI | §2 | "V0.1 kapsamı" (Dahil/Yarım/Hariç listeleri) → "Daraltılmış dikey dilim": §2.0 çerçeve + dikey döngü tanımı + tüketim kuralı; §2.1 K8 ölçek tablosu; §2.2 A–T sistem tablosu (V0.1 minimum / ertelenen → sürüm); §2.3 hiçbir sürümde olmayanlar; §2.4 kritik yol | DENETIM_2 Paket C; TASARIM bu bölümü kanonik V0.1 kapsamı olarak gösteriyor |
| YOL_HARITASI | §2 Oyuncular | 528–624 oyuncu → kulüp oyuncusu 480–576 (tipik 528) + ≈ 60 havuz = ≈ 600 (540–640) | K8 |
| YOL_HARITASI | §2 Kupa | "Tek ulusal kupa" → 24 takım tek maç eleme, 8 bay, 23 maç; resmî maç 287 | K8 (264 + ≈ 23) |
| YOL_HARITASI | §2 Maç | "2D izometrik/üstten" → üstten 2D; izometrik V0.3 | TASARIM J (izometrik V0.3) ile tutarlılık |
| YOL_HARITASI | §2 Lig | Yükselme/düşme belirsiz → 2 iner / 2 çıkar; baraj, play-off, Süper Kupa V0.2 | TASARIM §4.4 (play-off/baraj V0.2+); DUNYA §3 (baraj Oskelith ile V0.2). Not: TASARIM_KULUP Ek A L satırı V0.1'de play-off/baraj/Süper Kupa yazıyor; §4'e atıfla düzeltilmeli (o dosyanın sahibine) |
| YOL_HARITASI | §2 Perf | — → hızlı maç p95 telefon ≤ 15 ms, dizüstü ≤ 5 ms; sezon ≤ 15 sn; 20 sezon bot ≤ 6 dk / ≤ 2 dk | PERFORMANS_KAYIT §2 |
| YOL_HARITASI | §3 giriş | — → paket tablosu sütun açıklaması; M/L/XL takvim tahmini, iş birimi S paket | Paket C |
| YOL_HARITASI | Aşama 1 | — → durum notu (belgeler üretildi, Gurkan onayı bekleniyor) | Durum açıklığı |
| YOL_HARITASI | Aşama 2 Çıktılar | `src/domain/world`, `src/domain/competition`, `src/domain/names`, `src/data/seed-world`, `docs/DATA_MODEL.md` → `src/shared/random`, `src/data/names`, `src/data/prohibited`, `src/data/generators/world|club`, `src/sim/world/competitions|calendar|season`, `src/store/persistence|migrations|export`, `src/ui/screens`; VERI_MODELI güncellemesi | MIMARI §3.1 |
| YOL_HARITASI | Aşama 2 paketler | 8 tarif maddesi → A2-01…A2-12 (PRNG Aşama 2'ye alındı; fikstür 22 hafta; kupa 23 maç; 46 hafta/322 gün takvim; golden modül) | L → S paketler; G-K8, G-K9, G-K10c |
| YOL_HARITASI | Aşama 3 Çıktılar + paketler | `src/domain/player|squad|scouting`, `src/data/player-generation` → `src/data/generators/player`, `src/shared/math`, `src/store/commands|projections`, `src/sim/world/squad` (önerilen alt klasör), `src/sim/ai/scouting`; 8 madde → A3-01…A3-09 | MIMARI §3.1; K8 nüfus testi |
| YOL_HARITASI | Aşama 4 Çıktılar | `src/domain/tactics|roles`, `src/adapters/match-input`, `docs/TACTICS_MODEL.md` → `src/engine/match/api`, `src/engine/match/calibration`, `src/store/projections`, `src/sim/training/weekly-plan`, `src/ui/screens`; TAKTIK.md güncellemesi | MIMARI §3.1 / §3.2.1 |
| YOL_HARITASI | Aşama 4 paketler | 8 madde → A4-01…A4-11 (K4 tavan birim testi, K6 7 × 5 matris statik doğrulayıcı, K5 FatigueFactor, markaj bedeli) | L → S; G-K4, G-K5, G-K6a, G-K6c |
| YOL_HARITASI | Aşama 5 Çıktılar | `src/simulation/match`, `src/simulation/actions`, `src/ui/match-view`, `src/worker/match-worker` → `src/engine/match/*`, `src/workers/match.worker`, `src/workers/protocol`, `src/render/pitch`, `src/ui/screens` | MIMARI §3.1 ad kuralı (açıkça bu bölümü işaret ediyordu) |
| YOL_HARITASI | Aşama 5 paketler | 8 madde → 28 paket, 4 alt hat (5A motor A5-01…15, 5B kalibrasyon A5-16…23, 5C görsel A5-24…27, 5D performans + 1 000 sezon ön kapısı A5-28) | XL → S; K1, K2, K3, K4, K5, K6, K7, K10, K11 kapıları |
| YOL_HARITASI | Aşama 5 testler | Masaüstü p95 ≤ 150 ms; düşük seviye mobil p95 ≤ 500 ms → telefon p95 ≤ 15 ms (p50 ≤ 6), dizüstü ≤ 5 ms (p50 ≤ 2); uzamsal ≤ 1,5 / 0,5 sn; §9 kapıları | PERFORMANS_KAYIT §2.1; K8 tek cihaz profili |
| YOL_HARITASI | Aşama 6 Çıktılar + paketler | `src/domain/transfers|contracts|scouting`, `src/simulation/market` → `src/sim/transfer/*`, `src/sim/ai/scouting`, `src/sim/ai/transfer-market`; 8 madde → A6-01…A6-08; satın alma opsiyonu V0.2 notu | MIMARI; §2.2 |
| YOL_HARITASI | Aşama 7 Çıktılar + paketler | `src/domain/training|staff`, `src/simulation/development` → `src/sim/training/*`, `src/sim/youth/*`, `src/sim/world/retirement`; 8 madde → A7-01…A7-08 (38 aktif hafta, ×1,21) | MIMARI; K9; G-K5 |
| YOL_HARITASI | Aşama 8 Çıktılar + paketler | `src/domain/finance|board|club-management`, `src/simulation/economy` → `src/sim/economy/*`, `src/sim/ai/club`; 8 madde → A8-01…A8-08 | MIMARI |
| YOL_HARITASI | Aşama 9 Çıktılar + paketler | `src/ai/club-manager|tactical-manager|scoring`, `src/simulation/autopilot` → `src/sim/ai/club|manager|transfer-market|scouting`, `src/sim/world/daily-step`; 8 madde → A9-01…A9-13 (karşı plan ≤ 0,06, markaj adaptasyonu +%30, YZ günlük ≤ 6 ms) | XL → S; G-K6b, G-K6c, G-PERF |
| YOL_HARITASI | Aşama 10 Çıktılar + paketler | `docs/BALANCE_REPORT.md` → `docs/DENGE_RAPORU.md`; `tests/golden` eklendi; 8 madde → A10-01…A10-12 | XL → S; G-K10b, G-K10c, G-K11, G-PERF |
| YOL_HARITASI | Aşama 10 testler | — → 1 000+ sezon (Mod A + B) ve golden kapısı; §9'da "planlandı/kaldı" kapı varken V0.1 paylaşılmaz | K10 |
| YOL_HARITASI | §4 | "Sürüm genişleme planı" (yalnız içerik sütunu; V0.2 Oskelith, V0.4 dört ülke …) → **Sürüm matrisi (KANONİK)**: §4.1 ölçek (ülke/lig/kulüp/oyuncu kaydı/turnuva; V0.1 24 kulüp ≈ 600; V0.2 52 / ≈ 1 270; V0.3 52 + 8 takımlı kıta turnuvası; V0.4 120 / ≈ 2 940; V0.6 176 / ≈ 4 310; V0.7 236 / ≈ 5 780; V0.8–V1.0 244 / ≈ 5 980) + sayım kuralı; §4.2 sistem listesi + giriş/çıkış kapısı | Brif (C): matris tek yerde kanonik; DUNYA §4.1 ve TASARIM_KULUP Ek A buna atıf yapacak. Not: DUNYA §4.1 eski "V1.0: 16–24 lig, 250–400 kulüp" ve "V0.2: 48–56" değerleri bu tabloya çekilmeli (V1.0 = 16 lig, 244 kulüp; V0.2 = 52) |
| YOL_HARITASI | §4 | Sistemlerin sürüm ataması: sponsorluk/tesis/yönetim/basın V0.5, gençlik/menajer V0.6 → ayrıntı V0.2 (sponsor slotları, tesis yükseltme, vizyon, hızlı yanıt, U19), V0.3 (menajer pazarlığı, VIP/stadyum, izometrik), V0.5 (ilişki ağı, genel kurul, tam basın, akademi felsefesi) | §2.2 minimum/ertelenen tablosuyla tutarlılık; TASARIM_KULUP Ek A ile mümkün olduğunca hizalı |
| YOL_HARITASI | §7 | Değişmedi (Gurkan onay kapıları korundu) | Brif (H) |
| YOL_HARITASI | §8 | Şablon → paket kimliği + prompt başlığı, bağlı kapı + durum, örneklem/seed alanları eklendi | Paket C/H |
| YOL_HARITASI | §9 (yeni) | — → Sayısal kapılar tablosu: G-K1a (baskı 0,1/0,3/0,5/0,7 → 0,24/0,21/0,19/0,17), G-K1b, G-K2, G-K3a (K3 kabul/alarm toleransları), G-K3b (Elo 0/100/200/400; 400'de zayıf %5–10, kabul %4–10), G-K3c, G-K3d, G-K4, G-K5, G-K6a, G-K6b (her taktik çifti 10 000 maç; 105 koşul ≈ 1,05 M maç), G-K6c, G-K7, G-K8, G-K9, G-K10a, G-K10b (1 000+ sezon Mod A/B), G-K10c (golden-seed + sürüm kapısı), G-K11, G-PERF; her satırda belge bölümü, paket → çıktı, örneklem, eşik, durum = planlandı | Brif (H); DENETIM_2 Paket H |
| YOL_HARITASI | §9 not | — → TEST_PLANI §6.6/T5'teki "ΔE 400 zayıf > %3" K11'in %5–10 bandından gevşek; K11 üstün | K11; TEST_PLANI sahibine bildirim |

## Başka dosyaların sahiplerine açık notlar (bu görevde dokunulmadı)

1. `DUNYA.md` §4.1: tablo bu belgenin §4'üne atıf yapmalı; V0.2 = 52 kulüp (48–56 değil), V1.0 = 8 ülke / 16 lig / 244 kulüp (250–400 değil). §3'teki "528–624 oyuncu" → 540–640 (K8).
2. `TASARIM_KULUP.md` Ek A: L satırındaki V0.1 play-off, baraj, Süper Kupa → V0.2; M/N/O/P/R/S satırlarındaki V0.1 içerikleri §2.2 minimum sütununa göre daraltılmalı (ör. 3 sponsor slotu → V0.2; maç sonrası hızlı yanıt → V0.2).
3. `TEST_PLANI.md` §6.6 ve §6.7 T5: ΔE 400 zayıf galibiyet eşiği "> %3" → %5–10 (kabul %4–10) (K11).
4. `MIMARI.md` §3.1: `src/sim/world/squad/` alt klasörünün eklenmesi önerilir (Aşama 3 kadro kuralları).
5. `PERFORMANS_KAYIT.md`: V0.2+ ölçekleri için maçsız gün bütçesi (≈ 25 ms × kulüp / 24) tahmin olarak eklenebilir.
