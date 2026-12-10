# MUH-10 / M1 — Canlı maç izleme planı


## Mevcut duruma göre karar

**Öneri: (a) hızlı motorun dakika/segment bazlı çalışması ve olaylardan türetilen tembel görsel iz. (b) gerçek uzamsal motor değil.**

- `simulateFast` zaten seed’li, saf ve hızlıdır. `MatchInput` kadro, yedek, taktik, durum, çevre ve seed taşır. `MatchOutput`; skor, istatistikler, oyuncu yorgunluğu ve dakika sıralı olaylar verir.
- Hızlı motorda oyun zamanı sabit dakikalı adımlardan çok, yaklaşık 180 sahiplik zinciri ve korner ek adımlarıyla ilerler. `clock`, skor, sahiplik, takım runtime’ı, kondisyon, yorgunluk, kartlar, değişiklik hakları/kullanımları ve taktikler simülasyon içinde tutulur.
- RNG `setup`, `chain`, `shot`, `foul`, `injury`, `rating` alt akışlarına ayrılmıştır. Bir alt akışa yeni çekiliş eklemek diğerlerini bütünüyle kaydırmaz; fakat aynı akışın çekiliş sayısı ve sırası korunmalıdır.
- Mevcut otomatik değişiklikler `calibration.ts` içindeki maç motoru kurallarıyla üretilir. `simulateFast` dışarıdan maç içi komut veya başlangıç durumu almıyor; tek çağrıda tüm maçı çalıştırıyor.
- `modelMode: 'spatial'` gerçek uzamsal simülasyon değildir: `src/engine/match/spatial/` yalnız tipler ve boş iskelettir; fabrika henüz uygulanmadığını belirten hata üretir. Dış `simulateMatch` yolu ise spatial seçimini hızlı modele düşürür. 22 oyuncu hareketi veya 10 Hz simülasyon mevcut değildir.
- Buna karşılık `spatial/types.ts`, 105×68 saha, 10 Hz adımı, oyuncu/top durumu ve taktik hedefleri için başlangıç sözleşmesi sağlar.
- YOL_HARITASI Aşama 5, hızlı modelle izlenen uzamsal modeli ayrı katmanlar olarak tarif ediyor. Bu MUH-10 işi, motor kalibrasyonu tamamlanmış hızlı maç sonucunu değiştirmeden görsel iz üretmek için daha dar bir dikey dilim olmalı.

**Net mimari:** Hızlı motor maç sonucunun tek otoritesi kalır. Maç başında aynı `MatchInput` ve fixture seed ile tam `MatchOutput` üretilir. Canlı gösterim, olay dakikaları ve olay ayrıntılarından deterministik bir 10 Hz iz türetir. İz; formasyon yuvaları, topa sahip olan taraf/faz, olayın oyuncusu ve hedef noktası, ayrıca etiketli seed alt akışından gelen küçük görsel sapmalarla oluşturulur. Görsel iz sonucu, istatistiği veya motor RNG’sini değiştiremez.

Kullanıcı komutu **hızlı motor sonucunu etkileyecekse**, olay sonrası görsel canlandırma tek başına yeterli değildir. Bunun için yalnız motor arayüzüne deterministik segment/komut desteği gerekir; kalibrasyon sabitleri değişmez. Bu ayrımı sözleşmede açık tutmak şarttır: komutlar etkinleştirilmeden canlı maça “sonuç üzerinde etkili” denmemeli.

## 1. Mimari ve deterministik sözleşme

### Komutsuz maç

- Aynı fixture seed’i ve aynı girdilerle `simulateFast(input)` sonucu, canlı izleme seçeneğinden bağımsız olarak üretilir.
- Komutsuz canlı izleme ile hızlı oynatma arasında skor, olaylar, istatistikler ve oyuncu durumu bit-bit aynı olmalıdır. Test hash’i bunları kapsamalı; UI izini ve oynatma konumunu kapsamasın.
- İzin 10 Hz örneklenmesi ve canvas kare hızı motor çağrısına geri besleme yapmaz. `requestAnimationFrame` yalnız çizim zamanlaması ve iki deterministik iz örneği arasındaki interpolasyon içindir.
- 1×/2×/4×/8× yalnız duvar saati ile maç saati arasındaki oynatma oranını ayarlar. “Sonuca atla” motoru yeniden çalıştırmaz; oynatma konumunu son kareye taşır.

### Komutlu maç

Aynı seed ve aynı başlangıç girdisi tek başına komutlu maç sonucunu belirlemez; komut günlüğü de girdidir:

`{ minute, windowId, type, parameters, sequence }`

Aynı motor sürümü + aynı seed + aynı kadro/taktik girdisi + aynı geçerli komut günlüğü aynı maç sonucunu, olayları ve istatistik hash’ini üretmelidir. Komut günlüğü kayıtla saklanmalı; yükleme ve tekrar oynatmada aynı sıra kullanılmalıdır.

Mevcut `simulateFast`’a maçın ortasında yeniden başlatma eklemek doğrudan mümkün görünmüyor. Başlangıçta hazırlanıp kopyalanabilen tam bir runtime durumu dış API’de yok; seed’den setup ve gamma çekilişleri, sahiplik zinciri adımları ve dokuz kondisyon dilimi tek fonksiyon çağrısında kuruluyor. Dakika aralığını sonradan filtrelemek, önceki zincirlerin tam devam durumunu oluşturmaz. t anından sonrasını aynı seed’den tekrar başlatmak da önceki setup/RNG durumunu ve olayların kararlılığını tek başına garanti etmez.

**Arayüz önerisi:** motor içi durumu serileştirilebilir bir oturum olarak dışarı açın. `createFastSession(input)`, `advanceToWindow()` / `advanceToMinute()`, `applyCommand()` ve tamamlanınca `result()` gibi saf motor API’leri düşünülebilir. Komut pencereleri motorun tanımlı duraklamaları ve devre arasıdır; keyfî saniyede kesme desteklenmez. Devre arasında taktik uygulanır, ancak oturum skor, runtime kadrosu, kondisyon, kartlar ve RNG akışları korunarak devam eder.

Bunun kritik kabul koşulu: **hiç komut olmadan 90 dakikalık segmentli oturumun çıktısı tek çağrılı `simulateFast` ile birebir aynı olmalı.** Bunun mevcut RNG tüketimi ve durum sahipliğiyle mümkün olup olmadığı kodlama sırasında önce küçük bir prototip ve testle kanıtlanmalı. Kanıtlanamazsa komutların maç sonucuna etkisi bu sürümde açılmamalı; görsel komut günlüğü sonucu etkilemiyorsa UI bunu açıkça belirtmeli.

> **MOTOR SABİTİ DEĞİŞİMİ GEREKİR:** hayır. Önerilen iş motor arayüzü/runtime segmentlemesi ve iz/UI katmanıdır. `calibration.ts` ile `tests/engine` kalibrasyon testlerine dokunulmaz. Segment eşitliği başarısız çıkarsa bu bir motor arayüzü/durum devamlılığı engelidir; sabit değiştirme gerekçesi değildir.

## 2. Komut pencereleri ve maç kuralları

- KARARLAR K1–K11 içinde canlı değişiklik için sayısal bir kural tanımı yok. Motor dokümanında komutlar duruş/devre arası için tasarım gereksinimi olarak geçse de mevcut `fast.ts` bu komutları kabul etmiyor.
- Mevcut motorda otomatik değişiklik hakkı en fazla 5; yedek sayısı kadar kullanılabiliyor. Otomatik zamanlar `EVENT_PROFILE.substitutionWindow` ile belirleniyor. Bu mevcut kural, kullanıcının istenen **5 değişiklik / 3 pencere + devre arası** kuralıyla aynı şey değil.
- Kullanıcı değişiklikleri için maç motorunda uygulanabilir pencere kimliği, takım bazlı pencere sayacı, devre arası istisnası veya komut doğrulayıcısı yok.
- M1-a başlamadan önce belgelerde kaynak kabul edilen net sözleşme: her takım için 5 oyuncu; normal sürede en fazla 3 ayrı değişiklik penceresi; devre arası ayrı pencere ve normal 3’e sayılmıyor mu; sakatlık/kırmızı kart değişikliği bu sınırlara sayılıyor mu; kullanılmış veya sahada olmayan oyuncu seçilebilir mi? Planlanan politika kullanıcı isteğindeki **3 normal pencere + devre arası**; yaralanma değişikliğinin pencere/hak sayımı belgede bulunana kadar otomatik istisna varsayılmamalı.
- Mevcut uygunluk katmanı sakat/cezalı ilk 11’i maç öncesinde engelliyor. Kırmızı kartlı oyuncu maç içinde sahadan çıkarılıyor; simülatör onu değiştirme olanağını mevcut hak/yedek mekanizmasına göre ele alıyor. Komut doğrulaması bu durumları runtime üzerinden kontrol etmeli.
- Maç içi taktik paketi; hücum/savunma planı, talimatlar ve rol atamalarını kapsayabilir. `MatchOutput` oyuncu istatistiklerinde kullanılan mevkileri verir, ancak başlangıçta oyuncu rol atamalarını taşımaz. İz başlatılırken kadro, yuva ve rol eşlemesi ayrı, kararlı bir girdi olarak saklanmalı.
- Taktik komutu yalnız bir sonraki geçerli duraklamada devreye girmeli. UI komutu pencere dışında veriyorsa “bekleyen talimat” olarak sıraya koymalı veya eylemi kapatmalı; doğrudan motor state’ine UI tarafından yazılmamalı.
- Otomatik motor değişiklikleri ile kullanıcı değişikliklerinin önceliği ve aynı pencerede çakışmaları tanımlanmalı. İlk sürümde çakışan kullanıcı/otomatik değişikliği reddetmek ve açıklama sunmak en güvenli, deterministik davranıştır.

## 3. İz üretimi ve kaynak bütçesi

- `SPATIAL_STEPS_PER_MATCH = 54.000` ifadesi belgede “90 dakika × 60 saniye × 10 Hz” olarak geçiyor; maç motoru `MATCH_MINUTES` ve devre/ek süre modelini belirler. Sabit sayıyı maç saatiyle tutarlı kılın. Ekranda 45+ ve 90+ dakikalar gösterilecekse ek süre için karar verin.
- 54.000 karede her karede 22 oyuncu, hız/hedef ve topu JS nesneleriyle saklamak **tembel üretim yapılmazsa** yüz binlerce nesne ve çok yüksek bellek kullanımı doğurur. Tam maç izi bellekte tutulmamalı.
- İzi saf üretici olarak `frameAt(step)` / deterministik blok iterator’ı şeklinde üretin. Yalnız geçerli step, önceki/sonraki örnek ve küçük LRU önbelleği saklansın. Tek bir kareye 22 oyuncu konumu, top ve gerekli görsel bayraklar yeter.
- Önerilen kaynak kapısı 360×800 cihaz emülasyonunda: ilk oynatılabilir kare ≤100 ms, iz üretimi toplam ≤250 ms CPU, kalıcı tam iz belleği 0, geçerli kare + 2 komşu kare ≤128 KB; hedef canvas çizimi 60 fps’te p95 ≤16,7 ms. Bu değerler gerçek telefon ölçümü değildir; gerçek cihaz profili sonradan doğrulanmalı.
- Olay aralıklarında oyuncular formasyon yuvasına göre hücum/savunma hedeflerine yumuşak geçiş yapar. Olay hedefi şut pozisyonu `x/y` ise, motor şut konumunu 105×68’e uygun koordinat sistemine çevirip oyuncuyu/atıcının bulunduğu bölgeyi o noktaya taşır. Gol/şut gibi olay anında top hedefe yönelir; faul/kart/sakatlık/değişiklik için ilgili taraf ve oyuncu sahne hedefi kullanılır.
- Olay koordinatı olmayan olaylara koordinat uydurulmuş motor verisi gibi davranılmamalı. Görsel hedef, olay tipi/takım/oyuncu/dakika ve seed’den deterministik türetilen, saha sınırlarına kırpılmış kozmetik koordinattır; raporlanmış gerçek bir aksiyon noktası diye sunulmaz.
- Gizli özellikler, CA/PA ve bunlardan türetilen metrikler iz, tooltip, olay metni veya rapora girmemeli.

## 4. Kayıt ve devam etme

**Öneri: canlı oturum kayda girsin.** Kullanıcı yenileme sonrası oynatmayı aynı noktadan sürdürebilmeli.

`career` altına doğrulanan, sürümlü `liveMatch` alanı eklenebilir:

- fixture kimliği, sezon/hafta, fixture seed’i
- maç motoru/sim sürümü ve kalibrasyon profili
- başlangıç girdisinin gerekli snapshot’ı veya doğrulanmış hash’i
- komut günlüğü (dakika, pencere, tür, parametre, sıra)
- doğrulanmış son motor checkpoint’i veya yeniden üretim için gerekli olay günlüğü
- oynatma konumu, oynatma hızı ve duraklatıldı bilgisi
- maç tamamlandıktan sonra normal arşiv/sonuç bağlantısı

`requestAnimationFrame` zamanı ve duvar saati ilerlemesi kaydedilmez; bunlar sonucu etkilemez. Yenilemede motor devamı checkpoint + komut günlüğüyle veya seed/girdi/komut günlüğünü baştan deterministik yeniden oynatıp saved playback konumuna atlayarak yapılabilir. 10 Hz karelerin tamamını IndexedDB’ye yazmayın. İçe aktarılan kayıtta komut/oturum alanları çalışma anında doğrulanmalı; bozuk veya uyumsuz canlı oturum tamamlanmış kariyer sonuçlarını bozmayacak şekilde düşürülmeli/karantinaya alınmalı.

M1-e uygulaması kayıt şemasını v6'dan v7'ye yükseltti. `migrateRecord` ve `migrateExportPayload` v6→v7 adımı ekler; v1–v6 kayıtlar yüklenir ve göç girdiyi değiştirmez. Decode canlı oturum yapısını ve başlangıç girdisi kimliğini doğrular.

## 5. UI ve maç günü akışı

- Görsel motoru: **Canvas 2D**. 360×800 ekranda 22 oyuncuyu 10 Hz kaynaktan alıp 60 fps interpolasyonla çizmek SVG’de de yapılabilir; canvas her karede çok sayıda DOM düğümü güncellemeden çizimi basit tutar. SVG erişilebilir HTML olay paneliyle birlikte kullanılabilir, fakat saha için ana yüzey canvas olmalı. Erişilebilir skor/olay bilgisi DOM metni olarak da sağlanmalı.
- Saha özgün 105:68 oranına yakın; telefon yatay çevrilmeden 360×800’e sığması için üstten, dikey/ekrana uyan saha sunumu. Çizgiler, ceza alanı, orta çizgi ve daire kendi Canvas çiziminle yapılmalı; lisanslı/gerçek logo veya forma kopyası kullanılmamalı.
- Oyuncu işaretleri kulüp renklerinden üretilen forma dairesi/rozet, forma numarası ve erişilebilir ad etiketidir. Top ayrı işaretlenir. Ev/deplasman renk ayrımı kontrast denetiminden geçer.
- Üst bilgi: skor, simüle edilen dakika, hız ve duraklat/devam. Hızlar: 1×, 2×, 4×, 8×, “Sonuca atla”.
- Olay akışı Türkçe ve motor olaylarından türetilir. Örnek metinler: “Şut kalecide kaldı”, “Faul”, “Sarı kart”, “Gol”, “İlk yarı sona erdi”. Oyuncu adları yalnız görünür oyuncu kaydından çözülür. Günlük aynı dakika/`seq` sırasını korur.
- Kontroller: “Taktik” ve “Değişiklik” panelleri; geçerli komut penceresinde uygulanabilirlik, yedek ve oyuncu uygunluğu; devre arasında ayrı özet/karar ekranı.
- Maç sonu mevcut sonuç ve “Neden?” raporunu kullanır; tablo güncellemesi yalnız maç sonucu atomik biçimde uygulandıktan sonra görünür.
- Mevcut maç günü tek “Haftayı oyna” düğmesi haftanın maçlarını hızlı modelle topluca oynatıyor. Kullanıcı maçı tek başına izleme seçeneği henüz yok. Kullanıcı fikstürü için “Maçı izle” canlı oturumu veya “Sonucu gör” hızlı oynatma seçeneği ekleyin; haftanın diğer lig/kupa maçları aynı fixture seed’leriyle hızlı motorda kalsın. Sonuca atla canlı oturumun kalan motor adımlarını yine çalıştırmalı/sonuçlandırmalı, diğer fikstürleri de mevcut atomik hafta akışında tamamlamalı.
- Var olan kabuk `shell.ts` (üst şerit, alt sekme, Daha paneli, yan menü) korunmalı; ekran yönlendirmesi `scripts/lib/nav.mjs` ile uyumlu güncellenmeli.

## 6. Test planı

**Vitest**

1. Komutsuz canlı sonuç hash’i = aynı fixture seed ile hızlı motor hash’i; skor/olay/istatistik hash’i tam eşit.
2. Aynı seed + aynı başlangıç girdisi + aynı komut günlüğü iki kez aynı sonuç hash’ini verir.
3. Segmentli, komutsuz oturum = tek parça `simulateFast` çıktısı; skor, bütün olay sırası, takım/oyuncu istatistikleri ve yorgunluk birebir.
4. Komut günlüğü sıralaması ve geçersiz pencere/oyuncu komutu için deterministik hata/ret.
5. 5 değişiklik/3 pencere/devre arası sınırları; sakat/cezalı, sahada olmayan, kullanılmış oyuncu, yedek yok ve kırmızı kart durumları.
6. İz aynı girdide aynı step’te aynı kareyi verir; art arda/ters sıra `frameAt` çağrısı aynı kare hash’ini verir. RNG etiketi ve trace olay sırası test edilir.
7. 54.000 step izi tembel üretimle çalışır; tam kare dizisi oluşturulmadığını kanıtlayan bellek/perf testi kabul bütçelerini denetler.
8. Canvas çizim fonksiyonları için DOM/canvas mock ile saha, 22 oyuncu sınırı, top, skor/dakika ve olay erişilebilir metninin render testleri.
9. v1–v6 migration, v7 doğrulama, round-trip ve girdiyi mutate etmeme testleri.
10. Motor kalibrasyon testleri değiştirilmez ve yeşil kalır.

**E2E betiği (yaz/güncelle, bu sandbox’ta çalıştırma):**

`yeni kariyer → kulüp seç → kadro/taktik hazırla → maç günü → Maçı izle → 8× → devre arası taktik değiştir + 1 oyuncu değiştir → devam → maç sonu/Neden → tablo güncellendi`

360×800 ve 1366×768; yatay taşma yok, console/uncaught hata yok, maç sonucu tabloya bir kez uygulanmış, fixture arşivinde tek kayıt ve diğer haftalık maçlar hızlı motorla tamamlanmış olmalı.

## 7. Paketler ve kabul ölçütleri

| Paket | Dosya grubu / amaç | Sayısal kabul |
|---|---|---|
| **M1-a** | Motor segment oturumu ve komut sözleşmesi: `src/engine/match/{types,fast,index}.ts`, gerekirse `src/engine/match/session/`; `tests/engine/`. | 100 fixture seed’inde komutsuz segment/tek-parça çıktı tam hash eşitliği; 100 aynı komut günlüğü tekrarı hash eşit; kalibrasyon sabitlerinde diff 0. |
| **M1-b** | Maç günü canlı fixture orchestration, atomik sonuç uygulama, diğer maçları hızlı oynatma: `src/sim/world/match-day/`, `src/store/commands/match-day.ts`, `src/store/projections/match-day.ts`. | Aynı fixture iki kez uygulanma 0; bir kullanıcı haftasında diğer lig/kupa maçları tamamlanma %100; komutsuz kullanıcı maçı hızlı sonuçla birebir. |
| **M1-c** | Trace üretimi/koordinat eşleme: `src/engine/match/spatial/` ya da önerilen UI bağımsız iz modülü, yeni `src/render/pitch/`; `tests/engine/` veya `tests/render/`. | 54.000 step deterministik erişim; 100 seed’de saha dışı oyuncu/top koordinatı 0; 22’den fazla saha oyuncusu 0; CPU ≤250 ms, iz belleği ≤128 KB (tanımlı CI ortamında). |
| **M1-d** | Canvas saha ve interpolasyon: `src/render/pitch/`; UI canlı maç ekranı `src/ui/screens/`; `style.css`. | 360×800 ve 1366×768 taşma 0; çizim p95 ≤16,7 ms (60 fps hedefi), canvas içeriği 22 oyuncu + top; a11y olay bilgisi DOM’da mevcut. |
| **M1-e** | Kalıcı canlı oturum, v6→v7 migration ve doğrulama: `src/store/persistence/`, `src/store/migrations/`, export doğrulama ve `tests/store/`. | v1–v6 kayıt yükleme %100; girdiyi mutate etme 0; yenileme simülasyon devamı aynı sonuç hash’i %100; canlı oturum round-trip %100. |
| **M1-f** | Maç günü seçenekleri, paneller, Türkçe olaylar, e2e betikleri: `src/ui/screens/`, `src/ui/screens/shell.ts`, `scripts/lib/nav.mjs`, `scripts/e2e-flow.mjs`, `scripts/ui-check.mjs`. | E2E iki viewportta başarılı; aynı maç sonucu tabloda bir kez; hız 8× kontrolü işler; devre arasında bir taktik ve değişiklik kabul edilir; dosya ≤300 satır ve satır ≤120 karakter sınırları korunur. |

### M1-b + M1-e uygulama notu

- Sim katmanı canlı lig fikstürü için `buildMatchTeam`/`fixtureSeed` yolunu kullanır; kullanıcı tarafında otomatik değişiklikleri kapatıp oyuncu kimliklerini motor kadro indekslerine çevirir. Taktik paketi mevcut `instructionsToTacticsInput` adaptöründen geçer.
- Bitişte canlı kullanıcı çıktısı `playWeek` içine verilir; haftanın diğer lig ve kupa maçları hızlı yoldan simüle edilir. Bütün hafta kopya dünya üzerinde hazırlanır, hata halinde kaynak dünya değişmez. Maç sonucu/arşiv kimliği tekrar uygulanamaz.
- Kayıt v7 `career.liveMatch` içinde fixture, seed, giriş snapshot/kimliği, komut günlüğü ve dakika saklar. v1–v6 göçü `null` varsayılanı verir; girişin kimliği ve temel oturum biçimi decode sırasında doğrulanır.
- Yeni testler: `tests/world/live-match-day.test.ts`, `tests/store/live-match.test.ts`; migration testi v6→v7 ve kaynak girdinin değişmezliğini kapsar. Bu paket motor sabitlerine ve kalibrasyon testlerine dokunmaz.
- Kalan: UI saha/iz/çizim ve tarayıcı akışı M1-c–M1-f kapsamındadır. Devre arası komut kabulü testle belirtilmiştir; sim/store doğrulaması koordinatörün tam paket çalıştırmasına bırakılır.

### M1-c uygulama notu

- `src/sim/match-view/` saf ve tembel iz API'si sunar: `buildMatchTrace(input, output)` olay listesini indeksler, `frameAt(trace, step)` 0–54.000 adımda 10 Hz kareyi hesaplar; tam kare dizisi saklanmaz. Görsel sapma oyuncu kimliğinden seed'lenir, maç motoru RNG'sine dokunmaz.
- Karelerde normalized saha koordinatları (105×68), oyuncu kimliği/taraf/numarası, top, dakika, olay sonrası skor, top sahibi ve son olay bulunur. Diziliş yuvaları pozisyondan türetilir; değişiklik ve kırmızı kart olayları kadroyu günceller. `interpolate` çizim için iki kareyi yumuşatır.
- Hedefli Vitest ölçümü: 100 seed iz + kare üretimi **5.99 ms**, iz başına serileştirilmiş olay listesi **6,938 bayt**. Kare/anahtar kare tutulmaz; input/output ve olay kayıt nesneleri paylaşılır. `frameAt` istenen kareyi doğrudan hesaplar. Bu, CI/telefon performansı iddiası değildir.
- Doğrulama: `tests/world/match-trace.test.ts` ve motor oturum/komut testleri geçti; `npx tsc --noEmit` temiz.

### M1-d + M1-f uygulama notu

- Canlı ekran `live-match.ts` ve `live-match-actions.ts` ile kabuk içindeki `live-match` rotasına bağlandı. Dikey Canvas sahası çizgileri, iki ceza alanı, orta çizgi/daire, 22 numaralı oyuncu ve topu içerir; kareler `requestAnimationFrame` ile interpolasyonla çizilir.
- Maç günü ekranında uygun kullanıcı fikstürü için “Maçı izle” bulunur; hızlı “Haftayı oyna” akışı korunur. Ana sayfa ve maç günü kaydedilmiş `career.liveMatch` için “Canlı maça dön” bağlantısı gösterir.
- Türkçe olay akışı görünür oyuncu adlarını kullanır. Taktik paneli planları ve takım talimatlarını mevcut taktik paketinden düzenler; oyuncu değişikliği paneli store komutunu kullanır. Devre arasında oynatma durur, özet ve karar kontrolleri görünür. Yeniden yüklemede 45. dakika görünümü de devre panelini açar.
- E2E ve UI-check betiklerine canlı başlangıç, canvas/dakika/taşma kontrolleri ve maç bitirme eklendi. `screenshot-stage4.mjs`, her iki viewportta `canli-mac` ve `devre-arasi` görüntülerini alacak şekilde güncellendi.
- Hedefli doğrulama: `npx tsc --noEmit` temiz; `npx vitest run tests/engine/commands.test.ts tests/engine/session.test.ts tests/ui/live-playback.test.ts` 3 dosya/13 test geçti. Chromium sandboxında çalışmadığı için UI-check, E2E ve ekran görüntüsü betikleri çalıştırılmadı; koordinatör çalıştırması bekleniyor.

## 8. Riskler ve kapılar

1. Motor oturumu ve komutları M1-a'da tamamlandı; komutsuz tam oturum `simulateFast` çıktısını korur. Sim/store tarafı bu API'yi kayıtlı komut günlüğü üzerinden yeniden kurar.
2. Mevcut motorun otomatik değişiklik planı ile yeni kullanıcı pencereleri çakışabilir. Eski motor davranışının kalibrasyon/golden etkisi segment eşitliğiyle korunmalı; yeni komutlu maç için ayrı motor sürümü ve golden kapısı gerekir.
3. Maç dakika modeli zincir tabanlı ve her zincir süresi aynı değil. 10 Hz izde 90×60×10 örnek, olay dakikalarını görsel zamana eşler; motor “ek süre” olaylarını açıkça üretmiyorsa ek süre kurgusu motor sonucu gibi sunulmamalı.
4. Hızlı sonuç ve canlı izleme aynı maç sonucunu vermeli; kullanıcı komut verdiğinde farklı sonuç beklenir. UI’da hızlı sonucu canlı maç sonucu gibi sonradan değiştirmeyin.
5. Tembel iz üretimi önbelleksiz ters/ileri seek için yeniden hesap maliyeti yaratabilir; saf `frameAt` ve küçük deterministik blok önbelleğiyle sınırlandırın.
6. Mevcut arşiv maç başına özet ve açıklamayı saklıyor, tam `MatchOutput`’u `output: undefined` yaparak çıkarıyor. Tekrar oynatma için seed, giriş snapshot/hash’i ve komut günlüğü yeterli mi; motor sürümü uyumsuzsa nasıl davranılacağı belirlenmeli.
7. UI render hızı ve telefon performans hedefi Chromium sandbox’ında doğrulanamaz; betikler hazırlanır, gerçek tarayıcı ölçümü koordinatör ortamında yapılır.

## Kaynak belge notları

- `docs/KARARLAR.md` K1–K11: motor sabitleri değiştirilemez; maç komut penceresi ve 5/3 değişiklik kuralı burada tanımlı değil.
- `docs/MAC_MOTORU.md` §2, §11–13, §14: saf hızlı motor, olay/çıktı, RNG alt akışları, kayıt ve deterministik testler.
- `docs/MIMARI.md` §3 ve §7: katmanlar; `src/render/pitch/` ve Canvas tercihi; motor ile UI ayrımı.
- `docs/VERI_MODELI.md` §18: IndexedDB ve şema/migration yaklaşımı; güncel şema kodda v6.
- `docs/YOL_HARITASI.md` §5–6: hızlı/spatial ayrımı, 10 Hz izlenen maç, komutların duruş/devre arasıyla sınırlanması; A5-15 ve A5-24…A5-27 kalıntıları.
- `docs/TASARIM.md` §J ve D-13/D-18: canlı maç UX’i ve V0.1 komut sınırı; arayüzde gösterilecek eylemler.
- `docs/TASARIM_KULUP.md`, `docs/OYUNCU_KARAKTERI.md`, `docs/TELIF.md`: kulüp renkleri, görünür oyuncu verisi ve kurgusal varlık kuralları.
