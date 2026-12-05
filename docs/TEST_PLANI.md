# Test Planı

## 1. Hedef ve ilkeler

- Testler oyun sisteminin doğru, tekrar üretilebilir, hızlı ve uzun süre dengeli çalıştığını gösterir.
- Her test, hata halinde seed, sürüm ve ilgili kayıt kimliğini raporlar.
- Maç motoru diğer sistemlerden bağımsız test edilir.
- Aynı girdi ve aynı seed aynı çıktıyı vermelidir.
- Hedef değerler tek bir sezon sonucuna göre değil, çoklu seed ve sezon örneklemlerine göre değerlendirilir.
- Oyun içi veri ve test verisi birbirinden ayrılır.
- Otomatik test, gerçek maç kalibrasyonu ve Gurkan'ın oynama testi birbirinin yerine geçmez.
- Rastgele başarı eşiği toleransla tanımlanır; tek maç sonucu gol ortalaması için hata sayılmaz.

## 2. Test piramidi

| Katman | Örnek | Hedef süre | Kullanım |
|---|---|---:|---|
| Birim | xG hesabı, isim normalleştirme | < 1 saniye/modül | Her değişiklikte |
| Özellik | Transfer, lig sıralaması | < 10 saniye/senaryo | İlgili modül değişiminde |
| Entegrasyon | Sezon ilerletme, kayıt yükleme | < 60 saniye | Her birleşimde |
| Simülasyon | 1–20 sezon, çoklu seed | 1–15 dakika | CI ve gece koşusu |
| Görsel/UI | Ekran görüntüsü, akış testi | < 5 dakika | Ekran değişikliklerinde |
| Kabul | Gurkan kariyer testi | 15–45 dakika | Aşama kapısında |

- Birim testleri çok sayıda ve küçük olmalıdır.
- Entegrasyon testleri gerçek modül sınırlarını kullanmalıdır.
- Uzun simülasyonlar her PR'da değil, tanımlı CI ve gece koşularında çalışabilir.
- Testte sabitlenmiş değerler sürüm etiketiyle saklanır.
- Kabul testi için adımlar kullanıcı dilinde yazılır.

## 3. Determinizm ve seed yönetimi

### 3.1 Seed kuralları

- `world_seed`: dünya üretimi.
- `match_seed`: maç olayları.
- `transfer_seed`: pazar ve teklif çözümleme.
- `development_seed`: gelişim, sakatlık ve emeklilik.
- `ui_test_seed`: görsel test dünyası.
- Seed 64-bit veya eşdeğer kapsamda saklanır.
- Her rastgele akışın adı ve sürümü kayda yazılır.
- Aynı seed ve aynı simülasyon sürümünde sonuç birebir aynı olmalıdır.
- PRNG algoritması değiştiğinde simülasyon sürümü artırılır.
- Seed'i olmayan rastgele çağrı CI'da yakalanır.
- Paralel test sırası, başka testin rastgele durumunu etkilemez.

### 3.2 Determinizm kabul eşikleri

| Test | Eşik |
|---|---:|
| Aynı dünya seed'iyle aynı dünya kimliği | %100 |
| Aynı maç girdisi ve seed ile olay dizisi | %100 aynı |
| Aynı transfer girdisi ve seed ile karar | %100 aynı |
| Aynı kayıt iki kez yüklenince state özeti | %100 aynı |
| Aynı simülasyon sürümünde golden-seed uyuşması | %100 |
| Seed olmadan PRNG çağrısı | 0 |
| Farklı seed'lerin tümünde aynı maç olay dizisi | Beklenmez; çeşitlilik raporlanır |

### 3.3 Golden-seed

- Her modül için en az 5 sabit seed.
- Maç motoru için en az 50 golden maç.
- Uzun sezon testi için en az 20 golden dünya.
- Seed değişmediği halde olay dizisi değişirse CI hata verir.
- Beklenen davranış kasıtlı değiştiyse golden kayıt sürüm notuyla yenilenir.
- Golden test tek başına kalite kanıtı değildir; kalibrasyon istatistiğiyle birlikte okunur.
- Kayıt boyutu sınırlanır; olay dizileri sıkıştırılmış ve sürümlü tutulur.

## 4. Modül bazlı test matrisi

| Modül | Birim | Özellik/entegrasyon | Uzun koşu | Görsel/kabul |
|---|---|---|---|---|
| Dünya üretimi | Seed, ad, tarih | Ülke ve kulüp ağı | 20 sezon | Dünya kurulum ekranı |
| Lig/kupa | Puan, eşitlik | Fikstür, terfi | Çoklu sezon | Tablo ve kupa akışı |
| Oyuncu/kadro | CA/PA, uygunluk | Kadro kayıt | Yaş ve nüfus dengesi | Kadro seçimi |
| Taktik | Parametre aralıkları | Maç girdisi | Taktik dağılımı | Taktik ekranı |
| Maç motoru | Aksiyon çözümü | 90 dakika | 100.000 maç | Saha tekrarı |
| Transfer | Teklif hesabı | Birden çok alıcı | Pazar enflasyonu | Teklif akışı |
| Scout | Bilgi aralığı | Rapor güncelleme | Bilgi ilerlemesi | Scout raporu |
| Antrenman | Yük ve gelişim | Haftalık çevrim | 20 sezon yaş eğrisi | Plan ekranı |
| Sakatlık | Risk hesabı | Oyuncu uygunluğu | Sakatlık oranı | Kadro uyarısı |
| Finans | Defter hesabı | Haftalık nakit | 20 sezon ekonomi | Finans ekranı |
| Yönetim | Güven ve hedef | Uyarı/kovma | Kariyer değişimi | Yönetim raporu |
| YZ kulüp | Karar puanı | Transfer/taktik | 20 sezon bot | Karar nedeni |
| Kayıt | Kodlama/çözme | Göç/dışa aktarım | 1.000 çevrim | Kayıt akışı |
| UI | Bileşen davranışı | Ekran akışı | Uzun oturum | Playwright görüntüsü |
| Telif/isim | Normalizasyon | Yasaklı eşleşme | 50.000 ad | Logo/forma incelemesi |

## 5. Özellik bazlı testler

### 5.1 Dünya ve isimler

- Kulüp sayısı lig kuralına uyar.
- Aynı kulüp iki lige kaydolamaz.
- İsimler aynı kategori içinde tekildir.
- Gerçek ad yasak listesiyle eşleşme oluşmaz.
- Kulüp ve stadyum kimlikleri dünya içinde tekildir.
- Tarihçe kuruluş yılından önce başlayamaz.
- Derbi ilişkisi simetrik olmalıdır; tek taraflı ise açıkça özel durum olarak işaretlenir.
- Seed tekrarında aynı dünya oluşturulur.
- Yasaklı ad listesi eksikse üretim uyarı verir.
- Üreteç tükenen havuzda sonsuz döngüye girmez.

### 5.2 Lig ve kupa

- Takım başına maç sayısı çift devreli ligde `2 × (N-1)` olmalıdır.
- 12 takımlı ligde takım başına 22 maç oynanır.
- Her kulüp bir turda en fazla bir maç oynar.
- Her fikstür eşleşmesi iki takım için aynı sonuç kaydına bağlanır.
- Puan: galibiyet 3, beraberlik 1, mağlubiyet 0.
- Eşit puanda sıralama kuralı deterministiktir.
- Kupa tek maçsa beraberlikte uzatma veya seri atış kuralı açıkça uygulanır.
- Yükselme/düşme, lig sınırını aşan kulüp üretmez.
- Lig formatı değişikliği sezon ortasında uygulanmaz.
- Ertelenen maç takvime en fazla bir kez yeniden eklenir.
- Sezon kapanınca ödül ve gelirler bir defa işlenir.

### 5.3 Oyuncu ve kadro

- Oyuncu yaşı ve sözleşme tarihi tutarlıdır.
- CA ≤ PA.
- Emekli oyuncu aktif maç kadrosuna alınamaz.
- Sakat veya cezalı oyuncu uygunluk kuralına göre seçilemez.
- Bir oyuncu aynı anda iki kulüpte sözleşmeli olamaz.
- Kadro ve maç listesinde yinelenen oyuncu kimliği bulunamaz.
- Kaleci rolü için kadroda uygun oyuncu bulunmadığında açık uyarı verilir.
- Oyuncu pozisyonu ile rol uyumu ölçüsü 0–100 aralığında kalır.
- Scout raporu görünmeyen niteliği kesin sayı olarak göstermez.
- Oyuncu karakteri arayüzde gizli kalır; rapor tahmini aralık kullanır.
- Sözleşme süresi eksiye inmez.
- Yaşlanma yıl geçişinde bir kez uygulanır.
- Emeklilik oyuncu kaydını silmez; kariyer geçmişini korur.

### 5.4 Taktik

- Hücum ve savunma dizilişi ayrı saklanır.
- Oyuncu başına en fazla bir aktif rol bulunur.
- Geçersiz rol/pozisyon seçimi kullanıcıya açıklanır.
- Tempo, genişlik, pres, çizgi ve direktlik tanımlı aralık dışına çıkamaz.
- Takım talimatları birbirini geçersiz kılıyorsa uyarı verilir.
- Taktik uyumu kadro ve oyuncu özelliklerinden hesaplanır.
- Taktik kaydet-yükle çevriminde ayarlar değişmez.
- Aynı taktik girdisi maç motoruna aynı veri paketini verir.
- Rakip analizi sadece gözlenen geçmiş maç verisini kullanır.
- Taktik motoru maç sonucuna doğrudan puan eklemez; aksiyon olasılık ve kararlarını değiştirir.

## 6. Maç motoru kalibrasyon testleri

### 6.1 Örneklem ve tolerans

- İlk kalibrasyon seti 100.000 maçtır.
- Her lig tipi için en az 10.000 maç test edilir.
- Her maç için iki takımın toplam istatistikleri ölçülür.
- Hedefler bağlam belgesindeki düşük, orta ve yüksek skorlu lig profillerine göre seçilir.
- Tek bir seed veya tek maç, kalibrasyon başarısızlığı sayılmaz.
- Ortalama ve %95 güven aralığı birlikte raporlanır.
- Hedef dışına çıkışta CI hata verir; değişiklik açıklaması olmadan tolerans genişletilmez.

### 6.2 Hedef aralıklar

| Metrik | Düşük skorlu | Orta | Yüksek skorlu |
|---|---:|---:|---:|
| Gol/maç | 2,75 ±0,25 | 3,00 ±0,25 | 3,44 ±0,30 |
| Şut/maç | 27,6 ±2,5 | 29,0 ±2,5 | 30,8 ±3,0 |
| İsabetli şut | 8,7 ±1,0 | 9,9 ±1,0 | 10,6 ±1,0 |
| İsabet oranı | %31,5 ±3 puan | %34 ±3 puan | %34,4 ±3 puan |
| Korner | 9,6 ±1,2 | 9,2–9,9 | 10,4 ±1,3 |
| Faul | 23,4 ±3 | 22–25 | 21,8 ±3 |
| Sarı kart | 4,3 ±0,8 | 3,3–3,7 | 3,8 ±0,8 |
| Ev galibiyeti | %43 ±5 | %45–48 | %49 ±5 |
| Beraberlik | %28 ±5 | %18–23 | %23 ±5 |
| Deplasman galibiyeti | %28 ±5 | %34 ±5 | %28 ±5 |

- Yuvarlama nedeniyle galibiyet ve beraberlik yüzdeleri toplamı tam 100 olmayabilir.
- Sonuç oranları takım güç dengesi eşitlenmiş alt kümede ayrıca ölçülür.
- Takım güç farkı büyüdükçe favori galibiyet oranı artmalıdır; ancak zayıf takımın gol şansı sıfırlanmamalıdır.

### 6.3 Ek maç motoru hedefleri

| Metrik | Hedef |
|---|---:|
| Kırmızı kart | 0,03–0,20 / maç |
| xG/şut | 0,10–0,11 |
| Gol ile xG farkı | ±0,20 gol/maç |
| Ev sahibi gol farkı avantajı | Yaklaşık +0,3 gol/maç |
| Beraberlik oranı | %18–28 |
| Gol dağılımı | Poisson'a yakın, hafif aşırı dağılım |
| Aynı gol olay kalıbı payı | Bir kalıp %15'i aşmamalı |
| Kaleci kurtarış ortalaması | Saha ve şut bağlamıyla tutarlı; sabit yüksek puan yok |

### 6.4 Maç aksiyonu ve tutarlılık

- Pas tamamlanma sayısı toplam pas sayısını aşamaz.
- İsabetli şut, toplam şut sayısını aşamaz.
- Gol, isabetli şut veya tanımlı kendi kalesine gol olayıyla ilişkilidir.
- Topa sahip olma yüzdelerinin toplamı %100 ±0,1 olmalıdır.
- Kart gören oyuncunun sonraki olayları maç durumuna göre işlenmelidir.
- Değişiklik sayısı kural sınırını aşamaz.
- xG, şut başına 0–1 aralığında kalır.
- Yüksek kaliteli şut ortalama olarak düşük kaliteli şuttan daha çok gol üretir.
- Baskı altında karar kalitesi düşebilir; etkisi oyuncu karakteri ve yeteneğiyle sınırlıdır.
- Ev avantajı, iki takım eşit güçteyken görülmeli; maç sonucunu garanti etmemelidir.
- Maç koşulları, saha ve hava etkileri belirli küçük aralıklarla ölçülür.
- Güçlü takım maçta daha fazla şut üretebilir; her maçta daha fazla gol atması şart değildir.

### 6.5 Taktik kalibrasyon senaryoları

- Yüksek pres takımı daha fazla top kazanma girişimi yapar.
- Yüksek presin kondisyon maliyeti 90 dakikada görünür.
- Düşük blok takımının rakip şut kalitesi düşebilir; hücum üretimi de azalabilir.
- Geniş hücum kanat aksiyonlarını artırır.
- Dar hücum merkezde top bulmayı artırabilir.
- Direkt pas hücum süresini kısaltır ve top kaybı riskini değiştirir.
- Karşı pres, top kaybından hemen sonraki aksiyonlara etki eder.
- Rakip markaj, işaretlenen oyuncunun karar ve alanını etkiler.
- Aynı taktiğin aynı kadroda farklı rakibe karşı sonuçları aynı olmak zorunda değildir.
- Tek bir taktik tüm takım profillerinde baskın hale gelmemelidir.

## 7. Transfer ve scout testleri

### 7.1 Teklif kuralları

- Teklif toplam değeri peşin ve koşullu kalemlere ayrılır.
- Taksitler kulüp nakit akışına doğru tarihte yansır.
- Maaş yükü yıllık ve haftalık olarak gösterilir.
- Maaş tavanı olan ligde tescil tavanı aşıyorsa engellenir.
- Oyuncu teklifi rol, süre, itibar ve para bileşimiyle değerlendirir.
- Yüksek maaş teklifi kabul garantisi değildir.
- Başka kulübün aynı oyuncuya teklif vermesi deterministik açık artırma sırasına uyar.
- Kiralık sözleşmenin bitişi ve opsiyon penceresi bulunur.
- Opsiyon kullanılmazsa oyuncu önceki kulübüne döner.
- Transfer iptalinde bonservis ve maaş defteri tutarlı geri alınır.

### 7.2 Pazar dengesi

- Transfer bedelleri kulüp bütçeleriyle ölçeklenir.
- Maaş enflasyonu yıllık izlenir.
- Her kulüp için yıllık transfer zararı ve satış geliri raporlanır.
- Bir kulüp toplam bütçesinin %100'ünden fazlasını transfer taahhüdüne bağlayamaz.
- Kadroda aynı pozisyonda 5'ten fazla eşdeğer oyuncu oluşması uyarı üretir.
- YZ oyuncu PA bilgisini kullanmaz.
- Scout bilgi aralığı her izlemeyle monoton daralır veya sabit kalır.
- Bilgi gizleme testi YZ'nin gözlenmeyen özelliği tahmin etmediğini doğrular.
- Sezon başına serbest oyuncu arzı kadro ihtiyacını karşılayabilir, fakat bütünüyle sınırsız değildir.

### 7.3 Oyuncu karar testi örnekleri

- Aynı oyuncu düşük maaş ve yedek rolü teklifini reddedebilir.
- Daha düşük maaşlı fakat düzenli ilk 11 rolü teklifi kabul edilebilir.
- Yüksek itibarlı kulüp, düşük sportif rolü tek başına telafi etmemelidir.
- Oyuncu kararı 0–100 ilgi puanına bağlıdır; eşik altında teklif reddedilir.
- Oyuncu karakteri karar ağırlıklarını değiştirir ama her seferinde aynı profili zorunlu kılmaz.
- Sözleşme vaadi tutulmazsa güven değişir.
- Teklif kabulü ve tescil ayrı olaylardır; bütçe kuralı tescilde yeniden kontrol edilir.

## 8. Antrenman, gelişim ve sakatlık testleri

### 8.1 Gelişim

- CA, PA sınırını aşmaz.
- Gelişim miktarı haftalık sınırla korunur.
- Yaş eğrisi teknik, fiziksel ve zihinsel gruplarda farklıdır.
- 18 yaş altı oyuncuda antrenman ağırlığı; yetişkin oyuncuda maç deneyimi etkisi görünür.
- Sürekli oynamayan genç oyuncu uygun gelişim veya kiralama önerisi alır.
- Antrenör uzmanlığı yalnız ilgili özellik grubuna etki eder.
- Profesyonellik, yükü kaldırma veya toparlanma düzeyini etkileyebilir.
- Aynı plan aynı seed'de aynı gelişimi verir.
- 20 sezonluk gelişim grafiğinde tüm oyuncuların üst sınıra yığılması engellenir.
- Emeklilik öncesi düşüş hızı yaş ve fiziksel profile göre değişebilir.

### 8.2 Yük ve sakatlık

- Antrenman yükü yükseldikçe yorgunluk artar.
- Dinlenme, yorgunluğu azaltır.
- Sakatlık olasılığı oyuncu yatkınlığı, yük, kondisyon ve maç yoğunluğuna dayanır.
- Aynı sakatlık olayı iki defa yazılmaz.
- Sakat oyuncunun iyileşme tarihi geçersiz veya eksi olamaz.
- Aşırı yükte risk artar ama her yoğun antrenman sakatlık üretmez.
- Sakatlık dönüşünde kondisyon ve maç ritmi ayrı ele alınır.
- Sezonluk sakatlık toplamı oyuncu başına ve lig başına izlenir.
- YZ antrenmanı oyuncu kulübünde de aynı kuralı kullanır.

### 8.3 Gelişim kabul eşikleri

| Ölçüm | Eşik |
|---|---:|
| CA > PA oyuncu | 0 |
| Haftalık gelişim üst sınır ihlali | 0 |
| 20 sezon sonunda yaş grubu dağılım sapması | ±7 yüzde puanı |
| Sakatlık kaydı mükerrerliği | 0 |
| İyileşme tarihi olmayan aktif sakatlık | 0 |
| Aynı antrenman planında seed tekrarı | %100 aynı |
| Maksimum özellikte oyuncu payı | Lig nüfusunun %2'sinden az |

## 9. Finans, yönetim ve ekonomi testleri

### 9.1 Defter tutarlılığı

- Gelir ve giderler işlem defterine tek kez yazılır.
- Nakit bakiyesi, açılış bakiyesi + hareketler toplamına eşittir.
- Transfer ve sözleşme işlemleri ortak işlem kimliği taşır.
- Maaş haftalık doğru tarihte düşer.
- Taksit tutarı ve vadesi sözleşmeyle aynı olmalıdır.
- Faiz hesaplama aralığı ve oranı açıkça raporlanır.
- Negatif bakiye oluştuğunda sistem uyarı veya kriz aşamasına geçer.
- Aynı sezon kapanışı iki defa çalıştırılamaz.
- Kupa ve yayın gelirleri hem kulüp hem lig havuzunda tutarlı işlenir.
- Bütçe tahmini ile gerçekleşen harcama ayrı gösterilir.

### 9.2 Ekonomi uzun dönem eşikleri

| Metrik | Hedef/eşik |
|---|---:|
| Sezonluk kulüp iflası | Yaklaşık %0–2 |
| Yıllık toplam gelir enflasyonu | %0–12 |
| Ücret artışı | Gelir artışıyla uyumlu; kalıcı >%15 CI hatası |
| Tek kulübün lig gelir payı | %30 üstünde 3 sezon kalırsa uyarı |
| Transfer gideri/bütçe | %100 üstü yasak veya açık risk |
| Negatif nakit sonrası uyarı | 1 hafta içinde |
| Finans işlemi kaybolması | 0 |
| Maaş tavanı ihlalli tescil | 0 |
| Kurtarma paketiyle sınırsız yaşama | 0 |

- İflas yüzdesi tek sezonda düşük örneklemin etkisiyle değişebilir; 10 sezonluk kayan ortalama raporlanır.
- İflas oranı sıfırsa risk sisteminin hiç çalışmadığı varsayılmaz; borç ve uyarı dağılımı ayrıca incelenir.
- İflas oranı yüksekse önce gelir dağılımı ve maaş yükü incelenir; eşiği doğrudan gevşetmek son çaredir.
- Küçük kulüplerin gelir büyümesi, lig ve kupa performansı üzerinden zamanla mümkün olmalıdır.
- Şampiyonluk geliri büyük kulübe kalıcı ve sınırsız üstünlük vermemelidir.

### 9.3 Yönetim testleri

- Zorunlu ve tercih edilen hedefler ayrıdır.
- Güven puanı yalnız bir maç sonucuna bağlı değildir.
- Kovulma değerlendirmesi en az tanımlı maç penceresi üzerinden yapılır.
- İyi sonuçların iş güvenliğine katkısı ölçülür.
- Bütçe talebi reddi güven üzerinde tanımlı etki yapar.
- Kulüp kişiliği sabır ve hedef ağırlıklarını değiştirir.
- Yönetim kararı için neden raporu üretilir.
- Oyuncu teknik direktörünün kariyer durumu kayıt göçünde korunur.

## 10. YZ bot yöneticileri

### 10.1 Bot profilleri

| Profil | Davranış | Beklenen risk |
|---|---|---|
| Pasif | Az transfer, mevcut kadroyu korur, düşük taktik değişikliği | Kadro açığı kapanmayabilir |
| Makul | İhtiyaca göre transfer, bütçe ve rol uyumu gözetir | Dengeli temel |
| Agresif | Yüksek tempo ve pres, daha sık hedef kovalar | Kondisyon ve maliyet baskısı |
| Finans-riskçi | Borç ve bütçeyi göze alır, daha pahalı hedeflere gider | Mali kriz ve satış ihtiyacı |

Bot profilleri hile katmanı değildir. Farkları aynı geçerli karar seçeneklerinin ağırlıklandırılmasından doğar.

### 10.2 Bot karar testleri

- Pasif botun transfer sayısı makul bottan ortalamada düşük olmalıdır.
- Agresif botun pres/taktik risk puanı daha yüksek olmalıdır.
- Finans-riskçi botun borçlanma olasılığı makul bottan yüksek olabilir; bütçe sınırını yine aşamaz.
- Makul botun maaş yükü gelirle sürdürülebilir kalmalıdır.
- Her bot, karar günlüğünde hedef ve gerekçe gösterir.
- Botların oyuncu bilgisi seviyesi aynı scout yatırımıyla karşılaştırılır.
- Aynı profil ve seed aynı karar dizisini üretir.
- Bir bot diğer kulüplerin transfer kararlarını gelecekte göremez.
- YZ, insan oyuncunun taktiğine karşı yalnız maç ve scout verisinden analiz yapar.
- YZ teknik direktör kovmaları sezon ve kulüp itibarıyla raporlanır.
- YZ oyuncu kadroları kadro sayısı sınırını aşmaz.
- YZ'nin oyuncuya karşı özel maç bonusu bulunmadığı test edilir.

## 11. 20 sezonluk dünya simülasyonu

### 11.1 Çalıştırma planı

- Her gece koşusunda en az 20 seed çalıştırılır.
- Sürüm kapısında en az 100 seed × 20 sezon çalıştırılır.
- Kısa CI koşusu 1 sezon ve 5 seed kullanır.
- Uzun testte maç olayları toplu moda geçebilir; istatistik hesabı aynı kuralları kullanır.
- Her sezon sonu metrik özeti saklanır.
- Hata olan seed, sezon, hafta ve kulüp kimliğiyle yeniden oynatılabilir.
- Başarı yalnız “simülasyon bitti” ile ölçülmez; ekonomi ve nüfus eşikleri kontrol edilir.

### 11.2 Lig performans metrikleri

| Metrik | Hedef |
|---|---:|
| Lig başına gol ortalaması | Kalibrasyon tipine göre hedef ±0,25 |
| Gol/maç sezonlar arası oynaklık | ±%10 |
| Puan dağılımı | Şampiyon ve son sıra farkı tanımlı aralıkta |
| Aynı kulübün ardışık şampiyonluğu | Uzun dönem oranı %35'in altında |
| Şampiyon çeşitliliği | 10 sezonda en az 4 farklı şampiyon |
| Terfi eden kulübün tekrar düşmesi | İzlenir; tek sezon %50'yi aşarsa uyarı |
| Yükselme/düşme hareketi | Her sezon kural sayısıyla aynı |
| Ev galibiyeti | Lig tipinin kalibrasyon aralığında |
| Beraberlik | %18–28 aralığında |
| Puan eşitliği sıralaması | Her durumda deterministik |

- 12 takımlı ligde 10 sezonda en az 4 farklı şampiyon hedeflenir.
- Güçlü kulüp birden fazla kez üst üste şampiyon olabilir; hegemonya sürekli ve kaçınılmaz olmamalıdır.
- Başlangıç bütçesi, itibar, takım gücü ve altyapı birlikte raporlanır.
- Aynı seed'lerde denge değişiklikleri öncesi ve sonrası fark tablosu tutulur.

### 11.3 Ekonomi metrikleri

- Toplam lig geliri.
- Medyan kulüp geliri.
- Maaş/gelir oranı.
- Borç/bakiye oranı.
- Transfer harcaması ve geliri.
- Ücret enflasyonu.
- İflas, kurtarma ve mali yaptırım oranı.
- Kulüp varlık ve tesis değeri.
- Yayın gelirinin eşit ve başarıya bağlı dağılım etkisi.
- Birinci ve sonuncu kulüp gelir oranı.
- Küçük kulübün ilk 5'e çıkma süresi.
- Şampiyonluğa ulaşan altyapı mezunu payı.
- Finans-riskçi botların borç ve iflas oranı.
- Aylık zarar dönemlerinin sezon sonu bilançosuyla ilişkisi.

Eşikler:

| Metrik | Hedef |
|---|---:|
| Sezon başına iflas | Yaklaşık %0–2 |
| Oyuncu maaşı/gelir | Medyan kulüpte %40–70 |
| Maaş/gelir >%90 kulüp payı | %10'dan az |
| Gelir enflasyonu | %0–12 |
| Tek kulüp bütçe payı | %18 başlangıç sınırı; büyüme izlenir |
| 10 yıllık şampiyon çeşitliliği | En az 4 kulüp |

### 11.4 Oyuncu nüfusu ve yaş

- Başlangıç ve sezon sonu oyuncu sayısı.
- Aktif, emekli, serbest ve gençlik oyuncusu sayısı.
- Yaş grubu dağılımı.
- Lig ve yaşa göre CA medyanı.
- PA üst dilim oyuncu sayısı.
- Emeklilik yaşı dağılımı.
- Akademiden A takıma geçiş oranı.
- Serbest oyuncu havuzunun büyüklüğü.
- Oyuncu nüfusu toplamı başlangıca göre ±%5 içinde kalmalıdır.
- Bir yaş grubunda nüfus payı başlangıca göre ±7 yüzde puanından fazla saparsa uyarı verilir.
- Yüksek potansiyelli oyuncu sayısı her sezon sabit sayı olarak eklenmez; nüfus ve emeklilik dengesiyle oluşur.
- Yaşlanma ve emeklilik tek sezonda nüfusun %10'undan fazlasını silemez.

### 11.5 Transfer ekonomisi

- Ortalama bonservis ve medyan bonservis.
- Maaşın bonservise oranı.
- Transfer edilen oyuncu yaşı.
- Kulüp başına transfer sayısı.
- Serbest transfer ve kiralama payı.
- Satış ve alım arasındaki fark.
- Üst lig ve alt lig arasında oyuncu akışı.
- Aynı oyuncuya teklif sıklığı ve teklif farkı.
- Kulüp başına pozisyon yoğunluğu.
- Transfer ücret artışı oyuncu değer ve gelir artışını kalıcı biçimde aşmamalıdır.
- Oyuncu satışlarından küçük kulüpler gelir elde edebilmelidir.
- YZ kulüplerinde gereksiz transfer oranı %10 altında hedeflenir.
- Kadroda sözleşmesiz veya iki kulübe bağlı oyuncu: 0.

### 11.6 YZ taktik çeşitliliği

- Maç başına kullanılan taktik kümesi.
- Takım başına sezonluk taktik değişikliği.
- Pres, tempo, çizgi ve genişlik dağılımı.
- Taktik ile kadro uyumu.
- Rakibe göre yapılan uyarlama payı.
- Tek taktik kümesinin lig maçlarının %35'inden fazlasında görülmesi uyarı üretir.
- En az 6 anlamlı taktik kümesi sezon içinde aktif olmalıdır.
- YZ değişikliği maç sonucunu garanti etmemelidir.
- Aynı kadroya sahip kişilikleri farklı takımlar farklı taktik seçebilmelidir.
- Sık değişim takım uyumuna maliyet getirmelidir.

## 12. Performans testleri

### 12.1 Süre hedefleri

| İşlem | Masaüstü p95 | Düşük seviye mobil p95 |
|---|---:|---:|
| Bir maç simülasyonu | ≤150 ms | ≤500 ms |
| Bir maç sahası çizimi | ≤16,7 ms kare | ≤33,3 ms kare |
| Bir sezon ilerletme, 24 kulüp | ≤30 sn | ≤90 sn |
| 20 sezon toplu simülasyon | CI bütçesine göre ≤10 dk | Uygulanmaz |
| Kayıt yükleme | ≤2 sn | ≤5 sn |
| Büyük kayıt dışa aktarma | ≤5 sn | ≤10 sn |

- Ölçüm cihaz ve tarayıcı profiliyle kaydedilir.
- p50, p95 ve p99 raporlanır.
- Simülasyon, çizim ve kayıt yükü ayrı profillenir.
- UI iş parçacığında uzun hesaplama tespit edilirse performans hatası açılır.
- Maç simülasyonu render kare hızına bağlı değildir.
- Uzun simülasyon Worker'da çalışır.
- Typed array veya aktarılabilir veri maliyeti ayrıca ölçülür.

### 12.2 Bütçe aşımında CI hatası

- Performans bütçesi sürümlü bir tabloyla saklanır.
- p95 hedefi %10'dan fazla aşılırsa CI hata verir.
- Bellek kullanımı önceki sürüme göre %15'ten fazla artarsa inceleme gerektirir.
- 24 kulüplü sezon senaryosu sabit seed ile ölçülür.
- 100.000 maçlık toplu koşuda doğruluk ve süre birlikte raporlanır.
- Test makinesi profili değişirse eski ve yeni ölçüm karşılaştırması ayrı raporlanır.
- Performans hatası eşiği, tek ölçüm dalgalanması için üç tekrarın medyanı üzerinden değerlendirilir.
- CI hata raporu en pahalı 10 işlevi ve çağrı sayısını verir.
- Render kare bütçesi aşıldığında maç simülasyonunun doğruluğu değiştirilmez; görsel akış seyreltilir.

## 13. Kayıt ve veri dayanıklılığı

### 13.1 Kayıt testleri

- Kaydet ve yükle çevrimi temel state'i değiştirmemelidir.
- Yarım yazılmış kayıt, geçerli son kayıt üzerine yazmamalıdır.
- Bozuk kayıt algılanmalı ve kullanıcıya geri yükleme seçenekleri gösterilmelidir.
- İçeri aktarma öncesi dosya boyutu ve sürüm doğrulanmalıdır.
- Aynı kariyer için otomatik yedek sayısı kota içinde tutulmalıdır.
- QuotaExceededError yakalanıp açıklayıcı hata verilir.
- Dışa aktarma dosyası, tarayıcı verisi silinse bile yedeği geri kurmalıdır.
- IndexedDB kalıcılık izni istenir.
- Kayıt verisi bütünlük özetiyle doğrulanır.
- Bir sezonda kayıt açma, otomatik kayıt ve dışa aktarma çakışmaları test edilir.

### 13.2 Bozulma ve sürüm göçü

- Her kayıt `save_schema_version` içerir.
- Eski şemadan yeni şemaya göç bir kez ve atomik yapılır.
- Göç başarısız olursa orijinal kayıt korunur.
- Tanınmayan yeni sürüm dosyası eski sürümde sessizce açılmaz.
- İsteğe bağlı alanlara varsayılan değer atanabilir; temel kimlik alanı uydurulmaz.
- Göç sonrası kulüp, oyuncu, fikstür ve defter sayıları karşılaştırılır.
- Her sürüm için en az 3 eski kayıt fixture'ı tutulur.
- Bozuk JSON, kesik dosya ve yanlış checksum test edilir.
- Dışa aktarılan dosya yeniden içe alındığında state özeti eşleşmelidir.
- Kayıt göçü sırasında üretim RNG akışı çalıştırılmaz.

### 13.3 Kota

- Tahmini kayıt boyutu 1, 5, 10 ve 20 sezon için ölçülür.
- Olay tekrarı verisi sınırlı tutulur.
- Kullanıcıya en az 3 kurtarma yolu verilir: mevcut kayıt, yedek, dışa aktarma.
- Eski otomatik yedekler kota baskısında sırayla temizlenebilir.
- Aktif kariyerin son geçerli kaydı otomatik silinmez.
- Kota uyarısı, kayıt yazma başarısız olduktan sonra değil önce gösterilir.
- Harici dosya yedeği temel güvenlik yolu olarak görünür.
- Mobil tarayıcı kapatılıp açıldığında kayıt tekrar yüklenebilir.
- Tarayıcı depolaması temizlendiğinde uygulama yedek dosyasından kurtarma açıklaması verir.

## 14. UI testleri

### 14.1 Playwright ekran görüntüsü

- Temel akışlar Playwright ile otomatik çalıştırılır.
- Ekran görüntüsü sabit seed'li kariyerle alınır.
- Yazı tipi ve yüklenen görseller hazır olmadan görüntü alınmaz.
- Görsel karşılaştırma eşiği küçük anti-alias farklarını tolere eder.
- Büyük düzen kayması CI'da hata üretir.
- Erişilebilir adlar, klavye gezinmesi ve odak görünümü test edilir.
- Tıklanabilir kontrollerin etkileşim alanı ölçülür.
- Hata durumlarında ekran görüntüsü ve Playwright trace saklanır.

### 14.2 Telefon ve masaüstü

| Profil | Viewport | Kontrol |
|---|---|---|
| Küçük telefon | 360×740 | Kadro, maç ve finans ekranı taşmamalı |
| Büyük telefon | 390×844 | Alt gezinme, modal ve klavye davranışı |
| Tablet | 768×1024 | İki sütun ve dokunma alanı |
| Masaüstü | 1366×768 | Ana panel, tablo ve maç ekranı |
| Geniş masaüstü | 1920×1080 | Boş alan ve içerik ölçeği |

- Dar ekranda tablo yatay kaydırılabilir olmalı.
- Maç sahası 360 piksel genişlikte oyuncu konumlarını okunabilir göstermeli.
- Metin ve etkileşim boyutları erişilebilirlik tabanını karşılamalıdır.
- Odak klavye ile görünür olmalıdır.
- Dokunmatik kontrolde hover'a bağlı tek erişim yolu bulunmamalıdır.
- Sistem yazı ölçeği artırıldığında ana işlevler kaybolmamalıdır.
- Renk tek başına sakatlık, kart veya form bilgisini taşımamalıdır.
- UI akışı için masaüstü ve telefon golden görüntüsü tutulur.

### 14.3 Kritik UI akışları

- Yeni kariyer oluşturma.
- Seed girme ve aynı seed ile dünya üretme.
- Kadrodan ilk 11 seçme.
- Taktik düzenleme ve kaydetme.
- Maç izleme ve olay tekrarı.
- Scout görevi başlatma.
- Transfer teklifi verme.
- Haftalık antrenman planı değiştirme.
- Finans projeksiyonu görüntüleme.
- Sezon ilerletme.
- Kaydı dışa ve içe aktarma.
- Bozuk kayıt uyarısı ve yedek seçimi.
- Telefon görünümünde maça çıkma ve taktik değiştirme.
- Tarayıcı sekmesi arka plana gidip geri geldiğinde simülasyon state'ini koruma.

## 15. Telif ve isim çakışması testleri

### 15.1 Ad listesi kontrolü

- Kulüp, lig, kupa, stadyum, ülke ve kişi adları ayrı kategorilerde kontrol edilir.
- Gerçek ad listesi kısa dizelerden oluşur.
- Normalleştirme küçük harf, Unicode, Türkçe karakter, boşluk ve noktalama kurallarını uygular.
- Kategoriye özgü ekler çıkarıldıktan sonra eşleşme yeniden yapılır.
- Tam eşleşme eşiği 0 olmalıdır.
- Tanımlı yakınlık eşiğini aşan kabul edilmiş isim sayısı 0 olmalıdır.
- 50.000 kişi adı ve 10.000 dünya adı test havuzu olarak üretilir.
- Üretim öncesi ve içerik güncellemesi sonrası test çalışır.
- Reddedilen adın kategorisi ve nedeni raporda görünür.
- Liste güncellemesi mevcut kariyer adlarını sessizce değiştirmez.

### 15.2 Logo ve forma incelemesi

- Prosedürel logolar renk, şekil ve yerleşim özellikleriyle kontrol edilir.
- Gerçek arma benzerliği için otomatik görsel yakınlık taraması ve insan incelemesi birlikte kullanılır.
- Gerçek takım renk dizilimiyle yüksek benzerlik uyarı üretir.
- Forma deseni tek başına gerçek forma kopyası olamaz.
- Örnek logo galerisi sürüm öncesi görsel olarak gözden geçirilir.
- Kullanılan font ve ikon lisansı `docs/LISANSLAR.md` içinde kayıtlı olmalıdır.
- Harici veri tabanı veya gerçek kadro içe aktarımı testle engellenir.
- Telif denetim listesi her sürümde imzalanır.

## 16. Aşamaya göre test ekleme

| Aşama | Eklenen testler |
|---|---|
| 1. Araştırma + GDD | Kapsam tutarlılığı, sistem girdisi/çıktısı, V0.1 sınırı |
| 2. Dünya + veri | Seed, isim, fikstür, yükselme/düşme, veri göçü |
| 3. Oyuncu + kadro | CA/PA, yaş, pozisyon, uygunluk, gizli bilgi |
| 4. Taktik | Parametre aralıkları, rol uyumu, maç girdisi eşitliği |
| 5. Maç | Golden-seed, kalibrasyon, olay tekrarı, performans |
| 6. Transfer + scout | Teklif, bilgi aralığı, ihale, maaş ve kiralık |
| 7. Antrenman | Gelişim, yük, sakatlık, yaşlanma |
| 8. Finans | Defter, nakit, bütçe, borç, maaş tavanı |
| 9. YZ | Bot kişilikleri, bilgi sınırı, karar nedeni, hilesizlik |
| 10. Uzun sezon | 20 sezon, ekonomi, nüfus, rekabet, kayıt ve UI |

- Yeni aşama, önceki testleri devralır.
- Bir modülde kritik hata bulunursa ona bağlı aşama testleri de çalıştırılır.
- Test isimleri davranışa göre verilir; iç fonksiyon adına bağlı olmamalıdır.
- Kabul testleri oyuncunun gördüğü sonuca odaklanır.

## 17. Hata ayıklama araçları

### 17.1 Maç olay tekrarı

- Her maç seed'i saklanır.
- Maç girdisi ve simülasyon sürümü olay günlüğüne eklenir.
- Olay günlüğü top konumu, takım, oyuncu, aksiyon türü ve sonuç taşır.
- Kullanıcı maçı baştan oynatabilir veya bir olaya atlayabilir.
- Olay tekrarı özgün maç state'ini değiştirmez.
- Hata raporu olay indeksi ve son geçerli state özetini içerir.
- Aynı kayıt başka makinede aynı sürümde yeniden çalıştırılabilir.
- Uzun süreli saklama için olay verisi sıkıştırılır.

### 17.2 Seed paylaşımı

- Paylaşım kodu seed, dünya sürümü, simülasyon sürümü ve fikstür kimliğini kapsar.
- Kullanıcı özel kariyer verisini paylaşmak zorunda kalmaz.
- Kod tek başına gizli kayıt veya kişisel veri içermez.
- Aynı sürümde paylaşım kodu aynı test maçına götürür.
- Sürüm uyuşmazlığında sonuçların birebir aynı olamayacağı bildirilir.
- QA raporlarında seed ve sürüm alanı zorunludur.

### 17.3 “Neden?” raporu

Maç sonrası rapor en az şu alanları verir:

- Takımların şut ve xG farkı.
- Top kaybı bölgeleri.
- Başarılı ve başarısız pres sayısı.
- Taktik uyum farkı.
- Kondisyon düşüşü.
- Kart ve sakatlık etkisi.
- Büyük şansların oluşma nedeni.
- Oyuncu rol performansı.
- Ev sahibi avantajının sınırlı katkısı.
- Rastgele olaylar için açıkça “olasılık etkisi” kaydı.
- Sonuç ile istatistik ayrıştıysa örneklem uyarısı.

Rapor, sonucu tek bir sebebe bağlamaz. Birden çok etkiyi katkı sırasına göre gösterir.

## 18. Denge ayar paneli

### 18.1 Geliştirici paneli kapsamı

- Lig gol oranı hedefi.
- Şut ve xG dağılımı.
- Ev avantajı.
- Sakatlık taban riski ve yük katsayısı.
- Gelişim eğrisi.
- Transfer ücret katsayısı.
- Maaş/gelir hedefleri.
- Yayın dağıtım oranı.
- YZ karar ağırlıkları.
- YZ transfer bütçesi davranışı.
- Takvim ve toparlanma parametreleri.
- Seed ve test senaryosu seçimi.

### 18.2 Güvenlik ve izlenebilirlik

- Panel yalnız geliştirici/test derlemesinde görünür.
- Değişiklikler kariyer kaydına uygulanmadan önce simülasyon önizlemesi gösterir.
- Her parametre için eski değer, yeni değer ve etki aralığı tutulur.
- Varsayılan değerlere dönme düğmesi bulunur.
- Parametre değişikliği simülasyon sürümünü artırabilir.
- Aktif kariyerin üretim verisi test panelinden sessizce değiştirilmez.
- Denge karşılaştırması aynı seed setinde yapılır.
- Panel, parametre doğrulama sınırını aşan değerleri reddeder.
- Sonuç raporu en az 5 seed ve 1 sezon karşılaştırması sunar.

## 19. Hata önem dereceleri

| Düzey | Tanım | Örnek |
|---|---|---|
| S0 | Kayıt kaybı veya kariyerin açılamaması | Bozuk kayıt, veri silinmesi |
| S1 | Kural dışı sonuç veya hile etkisi | YZ'nin gizli PA bilmesi |
| S2 | Önemli sistem hatası | Lig sezonunun ilerlememesi |
| S3 | Görsel/işlevsel hata | Taktik ekranı taşması |
| S4 | Küçük metin veya kozmetik sorun | Hatalı açıklama |

- S0 ve S1 açıkken sürüm kapısı geçilemez.
- S2 için geçici çözüm ve takip maddesi gerekir.
- S3/S4 önceliklendirilir; temel akışı engellemiyorsa sürüm notunda yer alabilir.
- Tüm hatalar seed, sürüm, cihaz profili ve tekrar adımıyla kaydedilir.

## 20. Gurkan kabul testleri

### Aşama 2 kabulü

- Yeni seed ile dünya oluştur.
- 24 kulübü, iki ligi ve fikstürü gör.
- Seed'i tekrar kullan ve aynı dünya adlarını gör.

### Aşama 3 kabulü

- Kadroda oyuncuları pozisyon ve özellikleriyle incele.
- Sakat ve cezalı oyuncu seçimini dene.
- Scout aralığının gizli bilgiyi sakladığını gör.

### Aşama 4 kabulü

- Hücum ve savunma dizilişini farklı kur.
- Rol ve talimat değiştir.
- Maç öncesi uyum açıklamasının değiştiğini doğrula.

### Aşama 5 kabulü

- Maçın akışını saha üzerinde izle.
- Gol, şut, pas ve kart olayını tekrar oynat.
- İstatistiğin olaylarla uyumunu kontrol et.

### Aşama 6 kabulü

- Scout görevi oluştur.
- Transfer teklifi ver.
- Rakip kulübün teklifini ve oyuncunun rol/para kararını gör.

### Aşama 7 kabulü

- Haftalık antrenman planı değiştir.
- Yük ve kondisyon göstergelerini karşılaştır.
- Genç oyuncunun sezon sonu gelişim raporunu incele.

### Aşama 8 kabulü

- Transfer ve maaşın nakit akışına etkisini gör.
- Bütçe ile nakit farkını incele.
- Mali riskte yönetim uyarısı al.

### Aşama 9 kabulü

- Dört bot profilini karşılaştır.
- Transfer ve taktik kararlarının farklı olduğunu gör.
- Her kararın neden raporunu aç.

### Aşama 10 kabulü

- 20 sezon ilerlet.
- Emeklilik, yeni oyuncu, lig hareketliliği ve ekonomi özetini gör.
- Bir golden seed'i yeniden oynatıp aynı sonucu elde et.

## 21. Sürüm kapısı kontrol listesi

- Önceki aşamaların otomatik testleri geçiyor.
- Seed determinismi korunuyor.
- Golden-seed farkı açıklanmış.
- Maç kalibrasyonu hedef içinde.
- Ekonomi ve nüfus eşikleri hedef içinde.
- Kayıt göçü ve dışa aktarma testleri geçiyor.
- Telefon ve masaüstü UI testleri geçiyor.
- Telif ve isim çakışması denetimi temiz.
- CI performans bütçesi aşılmıyor.
- Gurkan kabul ölçütü tamamlanmış.
- Açık S0/S1 hatası bulunmuyor.
- Sürüm ve simülasyon parametreleri belgelenmiş.
