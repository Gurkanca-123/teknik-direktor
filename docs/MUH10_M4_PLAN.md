# M4-PLAN — Kulüp yönetimi

**Salt okunur plan.** Dosya değiştirilmedi, test çalıştırılmadı. Dayanak olarak K1–K14 ve istenen tasarım belgeleri ile mevcut transfer, antrenman, maç haftası, kayıt, kadro ve gezinme akışları incelendi.

Mevcut kodda `Club.balance`, `transferBudget`, `wageBudgetWeekly` ve `Player.contract` zaten var. Transfer tescili şu an transfer bütçesini değiştiriyor, fakat kasayı ve defteri işlemiyor. M4’ün ana işi bu alanları tutarlı bir ekonomi akışına bağlamak ve yönetim/sözleşme katmanını eklemek.

## 1. Veri modeli ve v10→v11 göçü

- `SCHEMA_VERSION` 11’e çıkarılsın. Kayıt ve dışa aktarma göç zinciri v1–v10’dan v11’e kadar çalışsın; göç girdiyi mutate etmesin. Yeni alanlar doğrulansın ve eski kayıtların yüklenmesi test edilsin.
- `balance` tek nakit doğruluk kaynağı olsun. `transferBudget` kullanılabilir nakit değil, yönetimin izin verdiği transfer harcama tavanı; `wageBudgetWeekly` ise haftalık maaş yükümlülüğü tavanı olsun. Transfer geliri ve gideri kasaya da yazılsın; aynı para iki yerde varmış gibi sayılmasın.
- Kulüp sezon finansı için `career.finances` altında kulüp başına son işlenen sezon/hafta, haftalık defter kayıtları ve sezon toplamları tutulsun. Defter kalemleri kimlikli ve kategori bazlı olsun: bilet, yayın, sponsor, lig/kupa ödülü, maaş, bonservis, kiralama. Tekrarlanan haftada/müsabakada aynı kimlik ikinci kez yazılmasın. AI kayıtları kişi başına değil kulüp ve kalem bazında toplansın.
- Sezonlar arasında geçmiş sezon toplamları saklansın; ayrıntılı haftalık kayıtlar için sınırlı bir saklama politikası belirlensin. Bakiye, güncel defter toplamları ve sezon başı açılış bakiyesiyle mutabık kalsın.
- `career.management`: hedefler, güven (0–100), düşük güvenün haftalık sayacı, görevde/kovuldu durumu ve yeni iş teklifleri. İşsiz durumunu temsil edecek açık kariyer durumu olsun.
- `Player.contract` mevcut maaş ve bitiş alanlarını korusun. Sözleşme yenileme teklifleri ve durumları kariyerde saklansın; teklif, karşı teklif, kabul, ret ve süre aşımı aynı oyuncu için yinelenen açık görüşme üretmesin.
- v10→v11 göçünde mevcut bakiye, bütçeler ve maaşlar korunsun; varsa sözleşme bitişleri aynen taşınsın. Eksik sözleşmeli kulüp oyuncularına deterministik, görünür güç/değer temelli maaş ve gelecek sezon sonu bitişi atanabilir; serbest oyuncular sözleşmesiz kalır. Eksik defter için göç anındaki kasa açılış bakiyesi kaydedilip geçmiş haftalara yapay gelir/gider yazılmaz. Eksik hedef, güven ve sezon finansı sabit varsayılanlarla başlatılır.

## 2. Formüller ve sabitler

Yeni sabitler `src/sim/world/economy/` ve `src/sim/world/management/` altında, maç kalibrasyonundan ayrı tutulmalı. Finans hesabı tam sayı para birimiyle ve yalnız tohumlu rastgelelik kullanmadan deterministik çalışmalı.

- **Maaş:** Haftalık toplam, kulüpte sözleşmesi olan oyuncuların maaşlarından hesaplanır. Transfer, kiralama ve yenileme; yeni kulüp toplam maaşını `wageBudgetWeekly` altında tutmuyorsa reddedilir ve kullanıcıya bütçe aşımı uyarısı gösterilir. Maaş kalemi haftalık bir kez kasadan düşer.
- **Bütçe tahsisi:** Sezon başında yönetim kasadan harcanabilir nakit ayırmaz; transfer limiti için nakit rezervi ve harcama tavanı belirler. Yeni transfer bütçesi kasadaki korunan işletme payını aşamaz. Mevcut v10 değerleri göçte korunur; yeni kariyer başlangıç değerleri piyasa değerleri ve kadro maaşlarıyla sezon simülasyonunda kalibre edilir.
- **Bilet:** İç saha maçında kapasite, kulüp itibarı, form ve rakibin itibarıyla deterministik seyirci oranı; bu oran bilet gelirini belirler. Seyirci kapasiteyi aşamaz. Lig ve kupa iç saha maçları aynı formül ve tekil maç kimliğiyle kaydedilir.
- **Yayın, ödül, sponsor:** Yayın geliri lig düzeyi ve sıralama bileşenleriyle sezon içinde haftalara dağıtılır. Sponsor geliri sezon başında itibar bandına göre belirlenir. Lig sırası ve kupa tur ödülleri sezon/tur kapanışında tek seferlik yazılır.
- **Giderler:** Maaşlar haftalık; bonservis ve kiralama bedelleri tescilde tek seferlik deftere ve kasaya yazılır. Transfer bütçesi ve nakit uygunluğu birlikte kontrol edilir. Kiralama ücretinin hangi kulübe gelir/gider yazacağı tek tescil kuralında belirlenir.
- **Yönetim hedefi ve güven:** Sezon hedefi kulüp itibarı/kadro görünür gücü sıralamasından türetilsin: şampiyonluk, ilk N, orta sıra veya kümede kalma; ayrıca kupa ve finans beklentisi. Haftalık güven güncellemesi maç sonucu, hedefe göre lig konumu ve finans durumunu ağırlıklandırsın. Eşik, süre ve ağırlıklar isimli sabitler olsun; ana sayfadaki ipucu hangi etkenin güveni değiştirdiğini açıklasın. Önerilen basit kovulma kuralı: güven eşik altında art arda belirli sayıda haftalık tick veya sezon sonunda ciddi hedef ıskalama.
- **Sezon dengesi:** Bilet/yayın/sponsor/ödül ve maaş/transfer gideri katsayıları deterministik sezon simülasyonuyla ayarlansın. Mevcut oyuncu değer formülüyle başlangıç transfer bütçelerinin oranı özellikle ölçülsün; yeni değer katsayıları motor sabitlerine dokunmadan bu testten türetilsin.

## 3. Haftalık ve sezonluk tick

- Tek bir `tickWeeklySystemsThrough` orkestratörü önerilir. `advanceCareerDay` hafta değiştirirken ve `playWeek` geçmiş haftaları tamamlarken aynı fonksiyonu çağırmalı. İçeride antrenman, ekonomi ve yönetim tick’leri kendi sezon+hafta idempotans anahtarlarını kullanmalı.
- Gün ilerletme ve `playWeek` için aynı hafta tekrar çağrısı maaş/gelir/defter/güven değişikliğini yinelememeli. M3’ün `lastTrainingTick` işareti ayrı kalmalı; ekonomi işareti antrenmanla paylaşılmamalı.
- `playWeek` haftaları sırayla kapatmalı. Haftalık maaş ve yayın payı her hafta bir kez; bilet ve ödüller ilgili maç/tur/sezon kapanırken bir kez yazılmalı. Maç geliri hafta tick’inden sonra oluşabileceği için maç işlem kimlikleri hafta kilidinden ayrı olmalı.
- Sezon rollover, son haftanın maaş/gelir işlemlerinden sonra sözleşme bitişlerini ve ödülleri kapatmalı; sözleşmesi sona eren ve yenilenmeyen oyuncuları kullanıcı veya AI kulübünden serbest oyuncu havuzuna taşımalı. Kiralık dönüşleri ve sezon defteri kapanışı aynı rollover idempotans sınırında çalışmalı.
- AI kulüpler de aynı gelir/gider kurallarını ve haftalık maaş kontrolünü kullanmalı. Performans için oyuncu başı defter yerine kulüp/kalem toplamları tutulmalı.

## 4. Store komutları ve doğrulama

`src/store/commands/management/` altında atomik komutlar:

- `offerContractRenewal`, `respondToContractOffer` ve gerekirse `counterContractOffer`: süre/maaş aralığı, kulüp ve oyuncu ilişkisi, açık görüşme, transfer penceresinden bağımsız sözleşme durumu ve maaş bütçesi doğrulansın.
- Oyuncu talebi deterministik olarak yaş, görünür güç, piyasa değeri, moral ve görünür kadro rolünden hesaplansın. Teklif/karşı teklif ve ret akışı olsun; gizli özellikler talep formülüne, açıklamaya veya projeksiyona girmesin.
- Maaş bütçesi aşımı transfer, kiralama ve yenilemede tutarlı hata kodu döndürsün. Mevcut transfer komutları tescilde kasayı, transfer bütçesini, maaş taahhüdünü ve defteri aynı atomik işlemde güncellesin.
- Sezon hedefi/güven ve sezon rollover kararları ayrı saf fonksiyonlarda olsun. Kovulma ve yeni iş kabulü idempotent store komutlarıyla yürüsün.
- Finans, yönetim ve sözleşme alanları dünya doğrulama, dışa aktarma, yükleme, store barrel ve projeksiyonlara eklensin. Negatif/NaN tutarlar, geçersiz hafta/sezon, bozuk enum, yinelenen defter kimliği ve olmayan oyuncu/kulüp referansı reddedilsin.

## 5. Arayüz ve gezinme

- Yeni **Finans** ekranı: kasa bakiyesi, haftalık ve sezonluk özet, gelir/gider kalemleri, defter satırları, transfer bütçesi kullanımı ve haftalık maaş bütçesi/taahhüdü. Haftalık ve sezonluk görünüm tek ekranda seçilebilir olsun.
- Ana sayfaya **Yönetim** paneli: sezon hedefi, kupa/finans beklentisi, 0–100 güven göstergesi, kovulma riski ve kısa açıklama ipuçları.
- Oyuncu kartı ve kadro satırına sözleşme bitişi, maaş ve son altı ay uyarısı eklensin. 46 haftalık takvimde altı ay yaklaşık 23 hafta olarak gösterilsin; uyarı ve kariyer haberi yinelenmesin.
- Oyuncu kartındaki yenileme diyaloğu süre/haftalık maaş teklifini, oyuncu talebini, karşı teklifi ve kabul/ret seçeneklerini göstersin. Bütçe aşımı anlaşılır biçimde açıklansın.
- Kovulma sonrası basit oyun sonu ekranı; itibarla uyumlu 2–3 kurgusal kulüp teklifi, “Yeni iş” kabulü veya yeni kariyer akışı. Yeni iş kabulünde aynı kariyer, dünya ve sezon durumu korunup kullanıcı kulübü/manager durumu değiştirilir.
- Finans rotası masaüstü yan menüye ve mobil Daha paneline eklenmeli; Finans ve yeni iş ekranı `router.ts`, `shell.ts`, `scripts/lib/nav.mjs` ile açılmalı. Ana sekmeler ve mevcut koyu shell korunmalı. Finans görünümü 360×800 ve masaüstünde taşmadan kullanılmalı.
- **Son maç notları hatası:** `applyMatchResult` ham maç notunu `(rating - 6) × 20` olarak `formHistory`’ye çeviriyor; kadro şu anda bu ham değeri gösteriyor. Kullanıcıya geri dönüşüm `rating = 6 + raw / 20` ile, bir ondalık basamakta ve 1–10 sınırında gösterilsin. Oynamama durumunu sıfır nottan ayırmak için `formHistory` dizisini değiştirmeden, maç arşivindeki oyuncu istatistiklerinden son maçlara katılım belirlenip oynamadığı maçlar gizlensin. İlgili ekran projeksiyonu/UI testi eklensin.

## 6. Testler ve kabul

- **Göç:** v1–v10 kayıt ve export; girdinin mutate edilmemesi; varsayılan sözleşme/maaş/hedef/defter; geçersiz alan doğrulaması; v11 round-trip.
- **Finans birimleri:** Maaş tavanı, kasa yetersizliği, transfer/maaş defteri mutabakatı, bilet kapasitesi, tekil ödül ve idempotans; kullanıcı ve AI kulüp finansı.
- **Sözleşme:** Talep aynı girdide aynı sonucu verir; teklif/karşı teklif/kabul/ret; maaş bütçesi engeli; altı ay uyarısı/haberi tekil; sezon sonunda kullanıcı ve AI sözleşme bitişi; serbest oyuncu pazarı ve yenilenen sözleşmeler.
- **Yönetim akışı:** Haftalık güven yönü/hedef, eşik altı kovulma, sezon sonu kovulma, iş teklifleri, kabul ile aynı kariyerde yeni kulübe geçiş.
- **Sezon ekonomisi:** Sabit seed’li tam sezon ve 24 kulüp. Ortalama kulüp iflas etmemeli; makul/transfer yapmayan kullanıcı kulübünün kasa değişimi aşırı büyümemeli veya erimemeli. Testte başlangıç kasasına göre kabul aralığı açık sabit olarak tanımlansın (öneri: ±%20); transfer bütçesi ve piyasa değerleri oranları da raporlansın. Aynı seed aynı defter ve bakiyeleri üretmeli.
- **Performans:** Haftalık toplu ekonomi/yönetim tick’i yaklaşık 600 oyuncu ve 24 kulüpte ölçülsün; ölçüm sonucu simülasyon kararını etkilemesin.
- `scripts/e2e-flow.mjs`, `scripts/ui-check.mjs` ve ekran görüntüsü betikleri; finans ekranı, sözleşme yenileme, kovulma/yeni iş ve iki viewport akışlarıyla güncellensin. Chromium/Playwright betikleri yazılsın/güncellensin, bu sandbox’ta çalıştırılmasın. Yalnız hedefli Vitest dosyaları çalıştırılsın; tam paket çalıştırılmasın.

## 7. Uygulama koşularına bölme

**M4-A — Veri, ekonomi ve yönetim backend’i**

- v11 tipleri/göç/doğrulama; yeni ekonomi/yönetim saf modülleri; ortak haftalık tick; transfer tescil muhasebesi; hedef/güven/kovulma; sözleşme komutları.
- Birim, migration, determinizm, sezon ekonomisi ve kovulma akışı hedefli testleri. Önce bu paketle formül/bütçe ölçeği sabitlenir.

**M4-B — UI ve tarayıcı betikleri**

- Finans ekranı, ana sayfa yönetim paneli, sözleşme diyaloğu, kovulma/yeni iş ekranı, shell/router/nav ve maç notu gösterimi.
- UI projeksiyon testleri, `ui-check`, e2e ve ekran görüntüsü betikleri.

**M4-C — Gerekirse dengeleme ve performans**

- Yalnız M4-A’nın sezon simülasyonu bütçe/gelir dengesini veya performans kapısını geçmezse ayrı koşu. Katsayı ve sabitler ekonomi/management dosyalarında ayarlanır; motor sabitleri ve `tests/engine` değişmez.

## M4-A ilerleme notu (10 Ara 2026)

- Backend uygulanıyor: şema v11, v10→v11 kayıt/export göçü ve doğrulaması; tek nakit kaynağı,
  8.000 kalemlik kimlikli defter, kulüp/sezon toplamları ve 46 haftalık ortak idempotent tick.
- Eklenenler: görünür veriye dayalı bilet/yayın/sponsor/maaş formülleri, lig/kupa ödülleri, transfer
  tescilinde kasa + transfer bütçesi + defter güncellemesi, sözleşme teklif/karşı teklif/kabul/ret,
  haftalık güven ve 3 haftalık eşik sonrası kovulma, aynı dünyada yeni iş kabulü. UI ve maç notu gösterimi
  M4-B'de kalıyor.
- Sezon sabitleri ve kabul bandı K15'te. 24 kulüp/46 hafta sabit seed testi: iflas 0/24, kullanıcı
  kulübü başlangıç kasasının 1,011 katında bitti (izin verilen 0,75–1,25), defterde 3.313 kalem.
  `transferBudget / kadro piyasa değeri` 3,954–25,575; başlangıç bütçesi M4-C'de tekrar dengelenecek.
  Tek haftalık 24 kulüp/~600 oyuncu tick'i 16,31 ms ölçüldü (30 ms kapısı). 12 hedefli dosyada
  56 test geçti; `npx tsc --noEmit` temiz. Kaynak: hedefli koşu, 10 Ara 2026.
- Açık: UI Finans/Yönetim ekranları, yenileme diyaloğu, kovulma/yeni iş akışı, son maç notu gösterimi;
  tarayıcı betikleri güncellenip koordinatörde çalıştırılacak. `calibration.ts` ve `tests/engine` değişmedi.

## M4-B + M4-C uygulama notu (10 Ara 2026)

- Finans/Yönetim UI'ı, sözleşme yenileme, kovulma/yeni iş ekranı, shell rotaları ve formHistory maç notu
  düzeltmesi uygulandı. v11 göçü değiştirilmedi.
- Yeni kariyer nakdi kadro piyasa değeri ve maaş taahhüdüne göre ölçeklenir; haftalık maaş tavanı
  mevcut maaş toplamının %125'i, transfer tavanı kadro değerinin %60'ı olur. Sezon rollover aynı
  transfer tahsisini yeni kadroya göre yeniler. v11 eski kayıtlar bu tahsise göçte dokunulmadan kalır.
- Hedefli sezon denemesi: iflas 0/24, kullanıcı kasa oranı 1,112, transfer bütçesi/değer oranı
  0,600–0,600. Aynı ölçekle AI transfer hedefleri ve teklifler test edilir.
- Chromium betikleri güncellendi ancak bu sandbox'ta çalıştırılmadı; koordinatör iki viewportta
  `ui-check`, `e2e-flow` ve stage4 ekran görüntülerini çalıştırır.
