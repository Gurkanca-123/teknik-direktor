# M3-PLAN — Antrenman ve gelişim

**Depo bulgusu:** Transfer işi kayıtta şema v9’a ulaşmış (`SCHEMA_VERSION = 9`); v8→v9 göçü zaten var. Bu nedenle M3 şema adımı **v9→v10** olmalı. v1–v8’den gelen göç zinciri ve dışa aktarma göçü de v10’a kadar çalışmalı. Bu plan salt okunurdur; dosya değiştirilmedi.

## 1. Veri modeli ve v9→v10 göçü

- `Player` için kalıcı gelişim geçmişi ekle: son dört haftanın, oyuncu ve nitelik bazında `season`, `week` ve görünür `AttributeKey` değişimlerini tut. Nitelik değişmediyse kayıt gerekmez. Geçmişi dört haftayla sınırla.
- Sakatlık durumu için mevcut `injuryStatus` ve `injuryDaysRemaining` alanlarını kullan. Yeni paralel sakatlık alanı açma. Haftalık ilerlemede süreyi yedi gün azalt; süre sıfırlanınca durumu `none` yap.
- `career` içine takım antrenman ayarlarını ekle: odak (`attack`, `defense`, `physical`, `tactical`, `set-piece`, `balanced`), yoğunluk (`low`, `normal`, `high`) ve oyuncu kimliğinden seçilmiş bireysel odak (`attribute group` veya `role`). Odak yoksa takım programı geçerli olsun.
- `career` içine sezon+hafta ile tanımlanmış son gelişim tick’ini ekle. Böylece eski veya yeni bir hafta aynı kariyerde ikinci kez uygulanmaz. Sezon değişince yeni sezon haftaları yeniden işlenebilir.
- Giden oyuncu haberleri için kararlı `id`, kısa metin, sezon/hafta ve `read`/`dismissed` durumu taşıyan kariyer haber listesi ekle. Haber kimliği transfer geçmişi kaydından türetilebilir; aynı ayrılık için yinelenen haber oluşmamalı.
- v9→v10 göçü varsayılan antrenman ayarları, boş gelişim geçmişi ve haber listesi oluşturmalı. Girdi nesnelerini değiştirmemeli; migration sonrası payload mevcut doğrulamadan geçmeli. Doğrulama haber kimliği benzersizliğini, enumları, hafta aralıklarını, oyuncu referanslarını ve geçmiş uzunluğunu denetlemeli.

## 2. Formüller ve deterministik haftalık tick

- Yaşı mevcut `birthDay` alanından türet. Gençlerde gelişim pozitif; oyuncunun yaklaşık 30 yaşından sonra nitelik bazlı düşüş başlayıp 32+ dönemde daha belirgin olsun. Bu yaş profili ile potansiyel etkisi **görünür nitelik artışına** uygulanmalı.
- CA ve PA sistem içinde kalır; toplam gelişim CA’yı artırabilir ama CA hiçbir zaman PA’yı aşmaz. CA/PA, antrenman ekranı ve rapor projeksiyonlarına girmez.
- Haftalık gelişim puanını yaş profili, potansiyel aralığı, profesyonellik/öğrenme karakteri, takım odağı/yoğunluğu ve bireysel odaktan hesapla. Yalnız `shared/random` üzerinden seed’li rastgelelik kullan; seed’i sezon, hafta ve oyuncu kimliğinden türet ki işlem sırası sonucu değiştirmesin.
- Puanı mevki profiline uygun görünür niteliklere dağıt. Kaleci profili kaleci niteliklerini, saha oyuncusu profilleri ilgili teknik/zihinsel/fiziksel nitelikleri ağırlıklandırsın. Bireysel grup/rol, o hafta dağıtım ağırlığını değiştirsin; nitelikler 1–20 aralığında kalsın.
- K9 gereği gelişim yalnız 1–38. haftalarda çalışsın. 39–46 haftalarında antrenman niteliği gelişimi sıfır; sezon sonu yaşlanma/düşüş işlemi tek seferlik ve idempotent olsun.
- Yüksek yoğunluk daha fazla gelişim getirirken kondisyonu daha çok düşürsün ve sakatlık riskini artırsın. Risk; yoğunluk, o haftaki maç yükü ve oyuncunun sakatlık yatkınlığından türesin. Sakatlık oluşursa seed’li seçimle süreyi hafta cinsinden belirle ve `injuryDaysRemaining` alanına gün olarak yaz.
- Mevcut `formHistory` maç performansını zaten saklıyor; maç notundan gelen formu aynı kaynak üzerinden göstermeye devam et. Mevcut `condition` değerini maç girdisine taşı; `fitness` ile senkron gereksinimini doğrula ve yeni bir yorgunluk sayacı eklemeden mevcut condition/toparlanma yolunu kullan.
- Haftalık işlem tek saf simülasyon fonksiyonu olsun. `advanceCareerDay` yeni takvim haftasına girerken o haftayı işler; `playWeek` ise o haftaya kadar henüz işlenmemiş haftaları sırayla tamamlar. Her iki yol da aynı sezon+hafta tick anahtarını kullanır; hafta atlama ve canlı maç akışı aynı haftayı iki kez işleyemez. Kullanıcıya ait maç sonucu hazırlanırken sakat oyuncu seçimi engellenmiş olmalı.

## 3. Maç motoruyla bağlantı

- `calibration.ts` ve `tests/engine` değişmez; maç motoru yalnız oyuncu nitelikleri, kondisyonu ve mevcut sakatlık girdilerini okur.
- Güncellenmiş görünür nitelikler ile kondisyon `buildMatchTeam`/engine bridge üzerinden maça yansısın. Motor formüllerine, sabitlerine ve kalibrasyon testlerine dokunma.
- `injuryStatus === 'injured'` veya iyileşmesi sürmekte olan uygun olmayan oyuncu kadro seçiminde reddedilsin. Mevcut `isUnavailable` ve `validateSelection` yolunu koru; tedavi/rehab kuralı ayrıca gerekiyorsa yalnız mevcut alanlarla ifade et.
- Ekranlar ve raporlar yalnız görünen nitelikleri, formu, kondisyonu ve sakatlık durumunu kullanmalı. `ca`, `pa`, `hiddenTraits` hiçbir kullanıcı projeksiyonuna taşınmamalı.

## 4. Store komutları

- Antrenman ayarı kaydetme komutu: takım odağı/yoğunluğu için geçerli enum ve kariyer doğrulaması.
- Bireysel odak komutu: oyuncunun seçili kulüpte olduğunu doğrula; oyuncu başına en fazla bir odak tut.
- Haftalık tick komutu/simülasyon çağrısı: sezon-hafta idempotansı, saf giriş/çıkış, atomik hata davranışı; gün ilerlemesi ile `playWeek` ortak uygulamayı çağırmalı.
- Haber komutları: `read` ve `dismiss` işlemlerini haber kimliğiyle yap; yinelenen çağrı idempotent olsun. Ayrılık haberi yalnız oyuncu kullanıcı kulübünden ayrıldığında üretilsin; haber metni oyuncu adı ve ayrılık olayını içerir.
- Export/import, serializasyon, migration, dünya doğrulaması ve store barrel export’larını v10 alanlarıyla güncelle.

## 5. UI

- Yeni **Antrenman** ekranı: takım odağı, yoğunluk, oyuncu başına bireysel odak listesi, haftalık kazanım/yük özeti ve “antrenman gelişimi 1–38. haftalarda işler” açıklaması.
- Gelişim ipuçlarını CA/PA göstermeden sun: “hızlı gelişiyor”, “zirvede”, “düşüşte”. Oyuncu/kadro kartında nitelik bazında son dört haftanın yönünü `↑`/`↓` ile göster; erişilebilir metinle değişimin anlamını belirt.
- Kadro ve oyuncu kartında form, kondisyon ve sakatlık durumunu göster; sakat oyuncular ilk 11/yedek seçiminde seçilemesin.
- Ana sayfadaki haber/olay alanında `read` ve kapat eylemleri haber kimliğiyle çalışsın; kapatılan haber kalıcı olarak gizlensin.
- Koyu tema ve mevcut shell düzenini koru. Antrenman rotasını `shell.ts` gezinmesine, router’a, `scripts/lib/nav.mjs` `openScreen` akışına ve ilgili mobil Daha paneline ekle.

## 6. Testler ve kabul

- Migration: v1–v9 kayıtlar v10’a yüklenir; göç girdisini mutate etmez; round-trip/export/import ve geçersiz yeni alan doğrulaması.
- Tick: aynı seed ve aynı kariyer aynı sonucu verir; aynı hafta ikinci çağrıda hiçbir oyuncu/ayar/haber değişmez. `advanceCareerDay` ile `playWeek` sırası çift uygulama üretmez.
- Yaş eğrisi: sabit bir sezonluk seed kümesinde gençlerin ortalama görünür güç değişimi `> 0`, 32+ yaş grubunun ortalama değişimi `< 0`; PA sınırı ve 1–20 nitelik sınırı korunur.
- Yoğunluk: yeterli sayıda sabit seed ile yüksek yoğunluk sakatlık oranı normalden yüksek; aynı zamanda kondisyon kaybı daha fazla ve gelişim ortalaması daha yüksektir. Eşikler istatistiksel toleransla tanımlanıp testte sabitlenmeli.
- Sakatlık: sakat oyuncu kadroya seçilemez; haftalık süre azalır ve sıfırda durum temizlenir. 39–46. haftalarda gelişim artışı olmaz; sezon kapanışı iki kez gelişim/düşüş uygulamaz.
- Projeksiyon/UI: CA, PA ve gizli özelliklerin kadro/antrenman/haber ekranlarına sızmadığı; `↑↓`, form, kondisyon, sakatlık ve haber kapatmanın doğru gösterildiği test edilir.
- Performans: tam oyuncu havuzunda haftalık tick ölçüm testi hedefi `≤ 30 ms`; süre testi simülasyon sonucunu etkilemez.
- E2E akışı: kariyer başlat → Antrenman’da takım ve bireysel odak belirle → hafta ilerlet → gelişim ipucu/kondisyonu gör → sakat oyuncunun seçilemediğini doğrula → haber kapat → kaydet/yükle sonrası kapanmış haberin gizli kaldığını doğrula. `scripts/e2e-flow.mjs`, `scripts/ui-check.mjs` ve `scripts/screenshot-stage4.mjs` güncellenir; Chromium/Playwright bu ortamda çalıştırılmaz.
- Paket: hedefli yeni `tests/world`, `tests/store`, `tests/ui` ve migration testleri; koordinatörde tam Vitest, typecheck, build, `ui:check` ve e2e doğrulaması.

## Uygulama ilerleme notu (M3-A, 10 Ara 2026)

- [x] §1–§4 ve §7 backend kapsamı: Player gelişim geçmişi ve kariyer antrenman/tick/haber alanları; v9→v10 kayıt ve export göçü; dünya/player doğrulaması; saf seed'li haftalık tick; `advanceCareerDay` ve `playWeek` ortak idempotans işareti; sakatlık yenilemesi ve maça uygun kadro; antrenman ve haber store komutları; transfer ayrılığı ve altyapı haberleri.
- [x] Sezon geçişinde kulüp başına 1–2 deterministik genç eklenir; 24 kişilik kadro sınırı aşılmaz. Kullanıcı kulübünde katılan gençler için tekil haber üretilir.
- [ ] §5 UI bu turda ertelendi; Antrenman ekranı, haber projeksiyonu/kapatma UI'si ve tarayıcı betik güncellemeleri sonraki run kapsamıdır.
- [x] Doğrulama: `npx tsc --noEmit` temiz; 9 hedefli test dosyasında 40 test geçti (antrenman, komutlar, v1–v9 göçleri, sezon/kupa/gün döngüsü, transfer haberi, projeksiyon sınırı ve golden hash).

### M3-B UI tamamlama notu (10 Ara 2026)

- Antrenman ekranı, kadro/oyuncu kartı gelişim yönleri, sakatlık durumları, haber okuma/kapatma ve kullanıcı ilk 11'inde tek oyuncu değişimi eklendi.
- Masaüstü/Mobil gezinme, DOM'suz arayüz testleri ve koordinatörde çalıştırılacak Playwright akışları güncellendi. Bu ortamda Chromium betikleri çalıştırılmaz.

## 7. Küçük transfer işi

Transfer tescil akışında kullanıcı kulübünden ayrılan oyuncu için `transferHistory` kaydına bağlı tekil haber oluştur. Haber `read` ve `dismissed` durumlarını kariyerde sakla; ana sayfa “Haber ve olay” projeksiyonu kapatılan haberleri filtrelesin. Bu iş antrenman paketine dahil edilir; haber için ayrı bir genel bildirim sistemi kapsamı açılmaz.
