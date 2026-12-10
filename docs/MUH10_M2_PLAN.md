# M2-PLAN — Transfer Pazarı

**Kapsam:** MUH-10 madde 2. Bu plan salt okunur incelemeye dayanır; dosya değiştirilmedi.

**Mevcut durum:** Kayıt şeması v7. Kulüplerde `transferBudget` var; üst şerit bunu “Bütçe” olarak gösteriyor. Oyuncu sözleşmesi şu an `{ wageWeekly, expiresSeason } | null`. Kariyer; gün, hafta ve sezon durumunu taşıyor. Takvim 46 hafta; transfer pencereleri 1–9 ve 17–20. Kadro sınırı 20–24, maç kadrosundaki yabancı sınırı 6. Mevcut kabukta mobil alt sekmeler ve “Daha” paneli bulunuyor.

## 1. Veri modeli ve v7 → v8 göçü

- `Player` alanları:
  - `marketValue: number` — deterministik piyasa değeri, kr.
  - `contract: { until: { season: number; week: number }; wageWeekly: number } | null`. Mevcut `wageWeekly` korunur; `expiresSeason` ilgili sezonun 46. haftasına çevrilir.
  - `loan: { fromClubId: string; untilWeek: number } | null`. Kiralık oyuncuda `clubId` geçici kulübü, `fromClubId` asıl kulübü gösterir.
- `Club.transferBudget` mevcut kalır; alım ve satışta güncellenir. Maaş bütçesi M4’e bırakılır; `wageWeekly` alanı ve tekliflerdeki maaş şartları uyumlu biçimde taşınır.
- `career` alanları:
  - `transferOffers`: alınan, verilen ve AI–AI teklif kayıtları; taraflar, oyuncu, tür, ücret, ücret/maaş şartları, pencere, tur, durum ve deterministik kimlik.
  - `transferHistory`: tamamlanan kalıcı transferler ve kiralamalar.
  - `negotiations`: açık pazarlıkların tarafları, son teklif, karşı teklif, tur sayısı ve durumu.
  - `lastTransferTickWeek`: aynı hafta AI pazar adımının yinelenmesini önler.
- `SCHEMA_VERSION` 8’e çıkarılır. v7 göçü, v1–v6 göç zincirinin ardından çalışır; dışa aktarma göçüne de aynı adım eklenir.
- Göç, girdiyi mutate etmez. Oyuncu değeri, kulübün ligi/itibarı, yaş, görünür nitelikler, mevcut sözleşme ve form verilerinden; seed ve oyuncu kimliğiyle sabitlenmiş formülle atanır. Mevcut sözleşmelerin ücreti korunur, bitişi sezon/haftaya çevrilir; sözleşmesiz oyuncular `null` kalır. Mevcut kiralama yoksa `loan: null` eklenir.
- Teklif, geçmiş ve pazarlık dizileri deterministik boş varsayılanlarla başlatılır; bütçeler korunur. Migration ve import doğrulaması yeni alanları sınırlarıyla kontrol eder.

## 2. Piyasa değeri ve AI kararları

- Değer formülü yalnızca hesaplama katmanında çalışır: görünür niteliklerden mevkiye uygun güç ortalaması, yaş katsayısı, scout bilgisinden türetilmiş potansiyel ipucu, sözleşme kalan süresi, son maçların formu ve lig düzeyi birleştirilir. Yuvarlama ve katsayılar sabitlenir; aynı girdi aynı değeri üretir.
- `CA`, `PA` ve `hiddenTraits` hiçbir ekran, rapor, teklif açıklaması veya AI karar günlüğünde gösterilmez. AI, yalnızca kullanıcının da görebileceği bilgilerle hedef puanlar.
- AI alıcı; pozisyon derinliği/ihtiyacı, kadro boyutu, bütçe, lig ve oyuncunun görünür seviyesi üzerinden hedef seçer. Kadroyu 24’ün üzerine çıkaracak alım yapmaz; 20 kişilik alt sınırın altına indirecek satış veya kiralama yapmaz. Pozisyon dağılımı kaleci, savunma, orta saha ve hücum için temel kapsama koşullarını korur.
- Yabancı uygunluğu, Veyruna’da maç kadrosuna seçilebilecek yabancı sayısının 6 sınırına göre değerlendirilir. Transfer tek başına maç kadrosuna oyuncu eklemez; son seçim mevcut kadro doğrulamasından geçer.
- Satıcı kabul eşiği piyasa değeri, kalan sözleşme, kadro fazlası/ihtiyacı ve kulübün bütçe durumuna bağlıdır. Teklif eşiği karşılamıyorsa en fazla **2 karşı teklif turu** yapılır; ardından kabul veya ret gelir. Eşik üzeri teklif doğrudan kabul edilebilir.
- Kulüp ihtiyacı, mevki dengesi, bütçe ve kadro büyüklüğü teklif üretme sırasını belirler. Eşitlikler sabit kimlik sıralamasıyla çözülür; rastgele seçim gerekirse yalnız `shared/random` ve seed’li türev akışı kullanılır. `Math.random` ve simülasyonda saat kullanımı yoktur.

## 3. Takvim ve AI pazar döngüsü

- Tek pencere kuralı, `generateCalendar()` olaylarından türetilir: yaz 1–9, kış 17–20. Pencere dışı kullanıcı teklifi, AI teklifi ve tescil reddedilir.
- Kullanıcı teklif komutları `career.calendarWeek` üzerinden pencere kontrolü yapar. `advanceCareerDay` haftayı değiştirdiğinde AI transfer adımı o hafta için bir kez çalışır; `lastTransferTickWeek` tekrar çağrıyı etkisiz kılar.
- Haftalık işlem, deterministik kulüp/oyuncu sırası ve sabit işlem tavanları kullanır. İlk sürüm performans hedefi: AI adımı başına en fazla 24 aday değerlendirmesi, 8 yeni teklif ve 4 tamamlanmış AI–AI transferi; kullanıcı oyuncularına haftada en fazla 2 AI teklifi. Bu sınırlar test ve ölçümle ayarlanır.
- Teklif/pazarlık AI adımı yalnız pencere haftalarında çalışır. Sezon sonu kiralık dönüşleri rollover içinde, sezon bir kez kapatılırken uygulanır: oyuncu asıl kulübüne döner, `loan` temizlenir ve kadro/maaş ilişkisinin kayıtları tutarlı kalır.

## 4. Store komutları ve maç kadrosu

`src/store/commands/transfer/` altında saf, atomik komutlar:

- `makeOffer`: kullanıcı oyuncu alım teklifi; pencere, oyuncu durumu, transfer bütçesi, hedef kadro sınırı ve teklif kimliği doğrulanır.
- `respondToOffer`: gelen teklifi kabul/ret; kabulde aynı işlem içinde transfer tescili ve bütçe/kadro güncellemesi yapılır.
- `counterOffer`: karşı teklif; tur limiti ve pencere doğrulanır.
- `listPlayer`: satışa/kiralığa açık oyuncu durumunu günceller.
- `loanOut` / `loanIn`: kiralık verme ve alma; geçerli hedef, tarih, kadro ve maaş şartı kontrol edilir.
- `cancel`: açık teklif veya pazarlığı iptal eder; tamamlanan transfer geri alınamaz.

Her komut doğrulamaları önce izole kopyada yapar, tüm koşullar sağlanırsa tek yeni durum döndürür. Tekrarlanan `commandId` aynı sonucu verir ve ikinci kez para/transfer kaydı üretmez. Aynı oyuncu için çakışan açık görüşmeler engellenir.

Kadrodan ayrılan oyuncu mevcut `squadSelections` içindeki ilk 11 ve yedeklerden temizlenir; seçim kaydedilip yeniden doğrulanır. Boşalan ilk 11 yuvası sessizce doldurulmaz. Aktif canlı maç varken kadro transferi engellenir; böylece maçın giriş snapshot’ı değişmez. Transfer sonrası maç günü kadro kurucusu kalan kadroyu doğrular.

## 5. UI ve navigasyon

- Yeni **Transfer** ekranı: oyuncu arama; mevki, yaş, değer aralığı ve kulüp filtreleri; oyuncu kartında görünür mevki/güç ipucu, piyasa değeri, sözleşme bitişi ve **“Teklif yap”**.
- Ayrı **Gelen teklifler** görünümü; AI kulüplerden kullanıcı oyuncularına gelen teklifler ve kullanıcı pazarlıkları aynı ekranda durum/son tarih/tur bilgisiyle listelenir.
- Pazarlık panelinde teklif bedeli, karşı teklif, kabul, ret ve iptal akışı bulunur. Tur sınırı açıkça gösterilir.
- Üst şerit transfer bütçesini zaten gösteriyor; etiketi Transfer ekranında daha açıklayıcı sunulur. Güncel bütçe, teklif sonrası kalan bütçe ve teklifin bütçeye etkisi ekran içinde yer alır.
- Masaüstünde `desktop-nav`’a Transfer eklenir. Mobil ana sekmeler korunur; Transfer, mevcut düzenle uyumlu şekilde “Daha” (`extra-nav`) paneline konur. `scripts/lib/nav.mjs openScreen` bu rotayı açabilmelidir.
- Tasarım koyu tema ve mevcut shell ile tutarlı olmalı; 360×800 ve 1366×768’de filtreler, teklifler ve pazarlık aksiyonları taşmadan kullanılmalıdır.

## 6. Testler ve paketleme

Birim testleri; değer formülünün deterministikliğini ve sınırlarını, pencere içi/dışı davranışını, teklif kabul/ret/karşı teklif turunu, bütçe ve kadro sınırlarını, yabancı uygunluğunu, transfer/kiralık dönüşünü, idempotansı ve atomik hata durumlarını kapsar. Migration testleri v1–v7 kayıtlarını v8’e yükler, kaynak girdinin değişmediğini ve yeni kayıt doğrulamasını doğrular. UI testleri gizli bilgi sızıntısı olmadığını kontrol eder.

E2E akışı: pencere içinde oyuncu al → AI kulüp teklifi gelen kutusuna düşsün ve oyuncu satışı kabul edilsin → oyuncuyu kirala → her adımda bütçe, kulüp üyeliği, sözleşme/kiralık durumu ve kadro seçimi değişimini doğrula. `scripts/ui-check.mjs`, `scripts/e2e-flow.mjs` ve ekran görüntüsü betikleri güncellenir; Chromium/Playwright bu ortamda çalıştırılmaz.

İş paketleri:

- **M2-a:** v8 tipleri, migration, doğrulama ve migration testleri.
- **M2-b:** piyasa değeri, transfer penceresi, teklif/pazarlık ve deterministik AI kararları.
- **M2-c:** atomik/idempotent store komutları, bütçe ve kadro entegrasyonu, kiralık dönüşü.
- **M2-d:** Transfer ekranı, gelen kutusu/pazarlık paneli ve shell rotaları.
- **M2-e:** birim/UI testleri, E2E betik güncellemesi, performans sınırları ve dokümantasyon.

Yeni dosyalar yaklaşık 300 satırı aşmamalı; sorumluluklar değerleme, pazar döngüsü, pazarlık, tescil, store komutları ve ekran bileşenlerine ayrılmalı.

## İlerleme — M2-D + M2-E

- [x] Transfer ekranı: Pazar filtreleri/oyuncu kartı, Teklifler, Kadrom ve Geçmiş sekmeleri; pencere durumu ve bütçe; kapalı dönemde teklif düğmesi pasif.
- [x] Masaüstü yan menü, mobil Daha paneli, ana sayfa transfer kartı ve router bağlantısı eklendi.
- [x] Kadro ve oyuncu kartında piyasa değeri ile sözleşme bitişi gösteriliyor.
- [x] DOM'suz filtre/sıralama, pencere metni ve gizli bilgi sızıntısı testleri eklendi.
- [x] UI-check, E2E ve ekran görüntüsü betikleri transfer akışını kapsayacak şekilde güncellendi; Chromium bu ortamda çalıştırılmadı.
- [ ] Koordinatör Chromium akışını iki viewportta çalıştırıp ekran görüntülerini/performance sınırlarını doğrulayacak.
