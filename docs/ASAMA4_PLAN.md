# Aşama 4 Planı

> **Durum:** Gurkan onayı verilmiş. Bu plan, mevcut hızlı motoru taktik ve sezon döngüsüne bağlar. Dosyalar salt okunur ortam nedeniyle yazılmadı; aşağıdaki metin `docs/ASAMA4_PLAN.md` olarak kaydedilmek üzere hazırlandı.

## 1. Mevcut durum

- `src/engine/match/tactics.ts`, `TacticsInput` içindeki hücum/savunma planlarını K6 matrisiyle; tempo, pres, çizgi, sabır, genişlik, mücadele ve diğer kaydırıcıları `staticOffsets` ve maç içi hesaplarla tüketiyor. Matris K6 sınırlarını test ediyor; `tests/engine/tactics.test.ts` taktik eşleşmesi etkisini ortak tohumlarla ölçüyor.
- `src/engine/match/adapter.ts`, oyuncu niteliklerini, gizli motor özelliklerini, formunu, kondisyonunu ve mevki aşinalığını `EnginePlayer`’a çeviriyor. `buildTeamInput` ilk 11, yedek, basit `TacticsInput` ve takım durumunu motor girdisine taşıyor.
- `src/engine/match/fast.ts` hızlı maç sonucunu, takım/oyuncu istatistiklerini, olayları, kondisyon değişimini ve tanılamayı üretiyor. `modelMode: 'spatial'` da hızlı motora düşüyor; bu plan 10 Hz saha görünümünü kapsamıyor.
- Eksikler: kayıtlı taktik paketi ve takım/oyuncu rol eşlemesi; taktik paketi ile seçilmiş kadro arasındaki uyum hesabı; maç günündeki ilk 11/taktik seçimini fikstüre bağlayan servis; diğer maçların aynı motorla oynanması; sonuç, form, kondisyon, tablo ve hafta/sezon ilerletme; sonuçtan sayısal ve Türkçe “Neden” üretimi; istatistik/olay özeti ve bu akışın UI’si.
- `src/sim/world` fikstür üretimi, takım seçimi, dinlenme ve tablo hesaplamasını sunuyor. Kalıcı `PersistedWorld` şu anda `fixtures` ve `squadSelections` taşıyor; hafta indeksi ve maç sonuçları tanımlı değil. `SCHEMA_VERSION` 2.
- Mevcut UI’de ilk 11/yedek, fikstür ve tablo ekranları var; tablo sabit sıfır değerleri gösteriyor. Var olan Playwright tabanlı ekran görüntüsü altyapısı `npm run screenshot` ve `npm run screenshot:stage3`.

## 2. Kapsam

**Dahil:** maç için ilk 11 ve taktik seçimi; hücum/savunma planı ve takım talimatlarının motor girdisine aktarılması; oyuncu rolü/rol becerisi; kadro-taktik uyumu; haftanın kullanıcının maçı ve aynı ligde kalan maçların hızlı motorda simülasyonu; sonuç/istatistik/olay ve “Neden”; puan tablosu, form ve kondisyon güncellemesi; hafta ve sezon sonu ilerletme; kayıt şeması ve geriye uyumluluk; taktik ve maç günü/sonuç/tablo UI’si.

**Kapsam dışı:** 10 Hz saha görünümü, uzamsal motor, gerçek zamanlı maç komutları, derin rakip YZ taktik analizi, transfer/ekonomi/geniş sezon sistemleri, gerçek futbolcu/kulüp verileri. Mevcut motor kalibrasyon sabitleri değiştirilmeyecek. Bir paket bunların değişmesini zorunlu gösterirse, önce **“motor sabiti değişimi gerekir”** bulgusu ve ayrı onay kapısı açılacak.

## 3. Paketler

Kişi çakışmasını önlemek için her paketi **tek kodlayıcı** (Claude) uçtan uca tamamlar; Codex paketi sonrasında salt okunur denetler. Aynı anda aynı dosya grubuna iki kodlayıcı girmez. Bağımlılık sırası aşağıdadır. Her kabul testi ilgili paketin `tests/` yolunda yer alır; örneklemlerde seed’ler sabit ve tekrarlanabilir olur.

| Paket | Tek oturumluk iş / dosya grubu | Bağımlılık | Sayısal kabul testi |
|---|---|---|---|
| **A4-01** | Taktik/rol veri modeli ve kayıt doğrulama: `src/sim/world/squad/`, `src/store/persistence/serialization.ts`, `src/shared/constants/` | — | 6 mevcut formasyonun her biri 11 yuvaya ve tam 1 kaleciye sahip; 14 V0.1 rolünün tür kataloğu %100 kapsanır; bozuk rol/diziliş/talimat örnekleri 10/10 reddedilir. Test: `tests/world/tactics-schema.test.ts`, `tests/store/serialization.test.ts`. |
| **A4-02** | Kayıt şeması v2→v3: `src/shared/constants/`, `src/store/migrations/`, `src/store/persistence/` | A4-01 | Geçerli v2 kaydı v3’e dönüşür; taktik/hafta/sonuç varsayılanları deterministiktir; 100 v2 fixture’ı dönüşüm sonrası doğrulamadan geçer; v3 kayıt round-trip hash’i eşittir. Test: `tests/store/migrations.test.ts`, `tests/store/persistence.test.ts`. |
| **A4-03** | Takım talimatları → mevcut `TacticsInput` eşlemesi: `src/engine/match/adapter.ts`, `src/engine/match/types.ts`, `src/sim/world/squad/` | A4-01 | 10 takım talimatının her biri doğru motor alanına aktarılır; tüm normalize değerler tanımlı aralıkta; aynı girdi 1.000 kez aynı `TeamInput` hash’ini üretir; her talimat yalnız bir kez uygulanır. Test: `tests/engine/tactics-adapter.test.ts`. |
| **A4-04** | Oyuncu rolleri → rol becerisi/rol uygunluğu: `src/engine/match/players.ts`, `src/engine/match/adapter.ts`, `src/sim/world/squad/` | A4-01, A4-03 | 14 rol × 4 mevki grubu için tablo testi; `role_fit` 0–100; rolün öncelikli niteliği 8→16 olduğunda beceri monoton artar (56 eşleme); gizli özellikler hiçbir projeksiyon/UI çıktısına girmez. Test: `tests/engine/roles.test.ts`. |
| **A4-05** | Taktik uyumu hesabı: `src/sim/world/squad/`, `src/store/projections/` | A4-01, A4-04 | 100 belirlenmiş kadro/taktik birleşiminde uyum 0–100; aynı girdi 1.000 tekrar aynı değeri verir; uygunluk iyi/kötü iki uç kadroda en az 10 puan ayrışır; motor çarpan etkisi K4 0.90–1.10 dışına çıkmaz. Test: `tests/world/tactical-fit.test.ts`. |
| **A4-06** | Taktik etkisi ölçümü ve K6/K11 kapısı: `tests/engine/` | A4-03, A4-05 | Aynı 11 ve ortak seed’lerle iki taktik, **10.000 eşleşmiş maç**: iyi/kötü eşleşme xG farkı ±0.15–0.30 gol/maç hedefinde, puan farkı sıfırdan istatistiksel olarak ayrışır; K6 matrisi sıfır toplamlı, hücre mutlak değeri ≤0.08, zayıf dominans 0, maximin ≤+0.01 kalır. Test: `tests/engine/tactics.integration.test.ts`. |
| **A4-07** | Maç günü servisi (kullanıcı maçı): `src/sim/world/match-day/` | A4-02–A4-05 | Eksik/uygunsuz ilk 11 10/10 reddedilir; maç sonucu aynı seed’de 1.000 tekrar aynı hash’i verir; kayıtlı maç başına sonuç bir kez uygulanır. Test: `tests/world/match-day.test.ts`. |
| **A4-08** | Diğer maçlar, tablo/form/kondisyon ve hafta/sezon ilerlemesi: `src/sim/world/match-day/`, `src/sim/world/season/`, `src/sim/world/competitions/` | A4-07 | 12 kulüplü haftada 6 maçın her biri bir kez tamamlanır; sonuçlar tabloda 6/6 görünür; oynayanların maç kondüsyonu uygulanır, dinlenenler haftalık dinlenme alır; form geçmişi 10 girdide kalır; 22 lig haftası doğru sırayla biter; sezon sonu geçişi bir kez çalışır. Test: `tests/world/season-match-loop.test.ts`. |
| **A4-09** | “Neden” raporu ve olay/istatistik özeti: `src/sim/world/match-day/`, `src/store/projections/` | A4-07 | 100 maçta rapor taktik uyumu, güç/Elo farkı ve en fazla 3 kilit oyuncu katkısını sayısal değerle içerir; skor ve istatistikle çelişki 0; metin Türkçe alan/kod kataloğundan üretilir; gizli özellik anahtar/değer sızıntısı 0. Test: `tests/world/match-explanation.test.ts`. |
| **A4-10** | Taktik ekranı: `src/ui/screens/`, `src/store/commands/` | A4-01, A4-05 | Taktiği kaydet/aç sonrası fark 0; 20 taktik düzeni 20 doğru özet üretir; rol değişimi uyum değerini değiştirir; 360×800 ve 1366×768 Playwright ekran görüntüsü. Test: `tests/ui/tactics.spec.ts`. |
| **A4-11** | Maç günü, sonuç/Neden ve lig tablosu ekranları: `src/ui/screens/`, `src/store/commands/`, `src/store/projections/` | A4-07–A4-09 | Tam akışta kullanıcı haftanın maçını başlatır, sonuç/istatistik/olay/Neden görür; tablo puanı sonuçla aynı; mobil ve masaüstü için ekran görüntüleri; 22 haftalık UI akışı sonunda sezon tamamlanır. Test: `tests/ui/match-day.spec.ts`, `tests/ui/standings.spec.ts`. |

### Sıralı uygulama

A4-01 → A4-02 → A4-03 → A4-04 → A4-05 → A4-06 → A4-07 → A4-08 → A4-09 → A4-10 → A4-11. UI paketleri ayrı oturumlarda ve önceki paketlerin dosya değişiklikleri bittikten sonra kodlanır. A4-06 ölçüm başarısızsa motor sabitleri değiştirilmez; sonuç “motor sabiti değişimi gerekir” olarak raporlanır ve taktik katmanı yeniden tasarlanır veya ayrı karar istenir.

## 4. Taktik etkisi, hedef ve ölçüm

- K6 matrisi mevcut 7 hücum × 5 savunma planıdır; matris değiştirilmez. Taktik etkisi K4 tavanı altında ve mevcut motor girişlerinden geçmelidir.
- Tek bir taktik faktörün ölçülebilir sonucu **±0.15–0.30 gol/xG farkı/maç** hedefidir; bu, farklı taktiklerin deterministik biçimde aynı motor girdisine düşmesini engeller.
- Önce faktörler ayrı ayrı ortak seed’lerle ölçülür: plan matrisi, takım talimatı, rol uygunluğu ve taktik uyumu. Sonra iki takımın tüm taktik paketi uçtan uca sınanır.
- 10.000 maçlık rapor: xG/maç, atılan/yenen gol, W/D/L ve puan/maç farkı; eşleşmiş fark ve %95 güven aralığı; seed ve motor/kalibrasyon sürümü. Aşırı uyum için 7×5 plan taramasında her planın en kötü rakibe karşı beklenen sonucu ve satır/sütun ortalamaları raporlanır.
- K11 lig gol ortalaması hedefi 2.95–3.05; kabul bandı 2.75–3.44. Taktik testi gol ortalamasını yapay biçimde yükselterek geçemez. K4 birleşik bağlam çarpanı her maç olayında 0.90–1.10 içinde kalır.
- Rol becerisi K3’teki `ROLE_WEIGHTS`/`ROLE_GENERAL_SHARE` sözleşmesiyle hesaplanır; ayrı bir gol bonusu vermez. Mevcut rol/oyuncu katkısı ve K6 matrisi aynı eylemi iki kez ödüllendirmemelidir.

### Riskler ve ölçümü

| Risk | Ölçüm/kapı |
|---|---|
| Taktikler motor alanına bağlanır ama sonuçta etkisiz kalır | Ortak seed’li 10.000 maçta xG ve puan farkının %95 GA’sı; kabul aralığı |
| Bir taktik tüm rakiplere üstün çıkar | 7×5 matris dominans ve maximin testleri; K6 kapısı |
| Yeni rol becerisi K3 oyuncu gücünü veya gol ortalamasını şişirir | Aynı oyuncu rol değişimi testi, 10.000 maç; K3 nitelik/Elo ve K11 gol kapıları |
| Takım talimatları çift uygulanır veya K4 tavanını aşar | Girdi alanı sayımı ve 10.000 rastgele bağlam bileşimi |
| Haftanın sonuçları iki kez uygulanır ya da tekrar yüklemede değişir | Komut idempotansı, kaydet/yükle golden hash’i, aynı seed tekrar |
| Taktik raporu gizli özellik sızdırır | Çıktı anahtar allowlist’i ve gizli trait canary’leri |
| 12 maçlık hafta telefonu yavaşlatır | Hedef telefonda 3 koşu, 20 hafta ölçümü; p50/p95 ve en kötü süre |

## 5. Kayıt, determinizm ve performans

### Kayıt/şema etkisi

- `SCHEMA_VERSION` 2’den **3’e** çıkar. v2→v3 migration; mevcut kariyerlere varsayılan `currentWeek`, oynanmamış fikstür durumları ve boş sonuç/arşiv ekler. Eski kadro seçimleri korunur; taktik paketi yoksa motorun mevcut varsayılanları kullanılır.
- v3’te her kulüp için taktik paketi/sürümü, ilk 11 ve 7 yedek seçimi; kariyer için sezon/hafta, maç sonucu ve özet; fikstür için oynandı/oynanmadı durumu saklanır. Maç arşivi `engineVersion`, `calibrationProfileId`, `seed`, sonuç ve gerekli rapor/istatistik snapshot’ını taşır.
- Migration girdi nesnesini yerinde değiştirmez; deterministik çıktı üretir. Save/load sonrası `worldHash` ve aynı seed’li henüz oynanmamış maçların sonucu eşleşir. Tam olay günlüğü/arşiv büyümesi ayrıca sınırlanmalı; A4’te yalnız maç özetleri ve olay özeti saklanır.
- Maç seed’i fixture ID + sezon + sim sürümünden ayrıştırılmış `shared/random` akışıyla türetilir. Maç RNG’si, haftanın diğer maçları ve sezon RNG akışları ayrıdır; kullanıcı maçı oynama sırası diğer sonuçları değiştirmez.
- Sabit motor/kalibrasyonla aynı kayıt + aynı fixture seed’i aynı skor, olay ve istatistik hash’ini verir. Sürüm değişiminde geçmiş sonuçlar yeniden simüle edilmez.

### Performans bütçesi

**12 maçlık lig haftası için hedef: orta sınıf telefon p95 ≤ 250 ms** (warm-up sonrası, 20 tekrar × 3 koşunun medyan p95’i; UI çizimi hariç). Bu, mevcut hızlı motorun maç başına telefon ≤15 ms kapısını 12 kez çalıştırmaya 70 ms’den fazla ek yük ve kayıt/özet maliyeti payı bırakır. Gerçek cihaz ölçümünde aşılırsa paket geçmez; motor sabitleri değişmez, profil ve seri darboğaz raporlanır. Tek maç motor bütçesi `PERFORMANS_KAYIT.md` ile aynı kalır: telefon p95 ≤15 ms, dizüstü ≤5 ms; ortalama <2 ms.

## 6. Açık sorular ve bilinen riskler

- **Haftada 12 maç mı yoksa kullanıcı maçı dahil iki ligde 24 maç mı?** Bu plan yalnız oyuncunun liginde 12 kulübün 6 maçını oynatır; diğer lig fikstürünün aynı haftada ilerlemesi gerekiyorsa kapsam/performans kabulü 12’den 24 maça çıkarılmalı. Varsayılan kabul 12 lig maçıdır.
- Takım talimatı sayısı `TAKTIK.md` V0.1 10 ayarıyla hizalanmalı; motorun bugünkü `TacticsInput` alanlarıyla birebir olmayan talimatlar UI’da gösterilmemeli veya etkisiz bırakılmamalı.
- Hızlı motorda roller mevcut `TacticsInput` içinde yoktur. Rol becerisi K3 güç hesabına mı, olay/şutçu seçimlerine mi bağlanacağı A4-04’te mevcut `players.ts` formülleriyle sınırlı tutulmalı; ayrı bonus eklemek kalibrasyon riski taşır.
- “Kilit oyuncu etkisi” mevcut hızlı motor çıktısında maç içi katkı istatistiklerinden türetilmeli; önceden belirlenmiş yıldız etiketi veya gizli özellik kullanımı olmamalı.
- Takvim 46 dünya haftası ve 22 lig haftası içerir. Transfer penceresi, dinlenme ve sezon sonu sistemleri mevcut kapsam kadar yürütülür; sezon sonu yükselme/düşme sırası ve kupa sonuçlarının lig ilerlemesiyle ilişkisi A4-08’de netleştirilmelidir.
- Playwright için bu depoda `npm run screenshot` altyapısı vardır; yeni akışın test giriş noktası ve ekran görüntüsü adlandırması A4-10/11’de mevcut betiklerle uyumlu tutulmalıdır.

## 7. Koordinatör kararları (6 Ara 2026, 22:35)
- Hafta başına iki ligin tüm maçları (6 + 6 = 12 maç) aynı hızlı motorla oynanır; performans kabulü 12 maç üzerinden.
- Ulusal kupa oynatılması A4 kapsamı DIŞI (kalan açık). Lig 22 hafta oynanır, sezon sonu geçişi (2/2 yükselme-düşme) çalışır.
- Kodlama: Claude Code (paket grupları sırayla: K-A = A4-01…03, K-B = A4-04…06, K-C = A4-07…09, K-D = A4-10…11); Codex denetler (salt okunur). Claude durursa veya 00:00 TRT'den sonra Codex kodlar.
- Motor sabitleri (calibration.ts) değiştirilmez; A4-06 başarısızsa dur ve raporla.
- (23:20) V0.1: 9 takım talimatı (mevcut TacticsInput ile birebir eşlenenler). 10. talimat sonraki sürüme; A4-03 kabul testi 9 talimata göre. Claude 22:37'de api_error/limit ile durdu; kodlamanın kalanı Codex'te.
