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
- Golden kümenin tam tanımı, parametre değişikliğinde golden yenileme kuralı ve birleştirme (merge) kapısı §22'dedir; bu bölüm yalnız asgari sayıları verir.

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
- **İki düzeyli tolerans (KARARLAR K3, tek tablo):** *kabul bandı* otomatik kalibrasyonun (MAC_MOTORU §12.4) bir parametre setini "aday" sayması için gereken banttır; *alarm bandı* birleştirilmiş bir sürümün regresyon alarmı verdiği banttır. Kabul bandı dışı ama alarm bandı içi sonuç CI'da **uyarı**, alarm bandı dışı sonuç **hata**dır.
- Örneklem yeterliliği: 10 000 maçta gol/maç ortalamasının standart hatası ≈ √(Var/n) ≈ √(4,2/10 000) ≈ 0,021 (negatif binom, σ_m = 0,52 ile varyans ≈ 1,4·ortalama; K3); ev galibiyeti oranının standart hatası ≈ √(0,45·0,55/10 000) ≈ 0,5 puan. Bu yüzden ±0,10 gol ve ±2,5 puan kabul bandı 10 000 maçlık lig tipi örnekleminde ≥ 5 standart hata genişliğindedir; daha küçük örneklemde (ör. 1 000 maç) yalnız alarm bandı uygulanır.

### 6.2 Hedef aralıklar

Hedefler `td-report/context.md` gerçek dünya kalibrasyon tablosu ve MAC_MOTORU §12.1 ile **aynıdır** (iki takım toplamı, 90 dakika). Toleranslar KARARLAR K3 tablosundandır: hücredeki biçim **hedef / kabul ± / alarm ±**. Hedefi aralık olan hücrelerde (ör. 9,2–9,9) tolerans aralığın uçlarına uygulanır.

| Metrik | Düşük skorlu | Orta | Yüksek skorlu | Kabul ± | Alarm ± |
|---|---:|---:|---:|---:|---:|
| Gol/maç | 2,75 | 3,00 | 3,44 | 0,10 | 0,25 |
| Şut/maç | 27,6 | 29,0 | 30,8 | 1,5 | 3,0 |
| İsabetli şut | 8,7 | 9,9 | 10,6 | 0,7 (türetilmiş) | 1,4 (türetilmiş) |
| İsabet oranı | %31,5 | %34,0 | %34,4 | 1,5 puan | 3,0 puan |
| Korner | 9,6 | 9,2–9,9 | 10,4 | 0,7 | 1,5 |
| Faul | 23,4 | 22–25 | 21,8 | 1,5 | 3,0 |
| Sarı kart | 4,3 | 3,3–3,7 | 3,8 | 0,4 | 0,8 |
| Ev galibiyeti | %43 | %45–48 | %49 | 2,5 puan | 5,0 puan |
| Beraberlik | %28 | %18–23 | %23 | 2,5 puan | 5,0 puan |
| Deplasman galibiyeti | %28 | %34 | %28 | 2,5 puan | 5,0 puan |

- İsabetli şut toleransı K3'te ayrı verilmemiştir; şut (±1,5) ve isabet oranı (±1,5 puan) toleranslarından türetilmiştir: 9,9·(1,5/29) ≈ 0,51 ve 29·0,015 ≈ 0,44, karesel toplam ≈ 0,67 → 0,7; alarm iki katı.
- Ev galibiyeti toleransı K3'te verilen ±2,5 / ±5 puandır; aynı tolerans beraberlik ve deplasman galibiyetine de uygulanır (üç oran birbirine bağlı olduğundan ayrı tolerans tanımlanmaz).
- V0.1 varsayılan lig profili **orta**dır (λ_ev + λ_dep = 2,95; KARARLAR K3). Düşük/yüksek skorlu profiller λ toplamı 2,75 / 3,44 ile koşulur.
- Yuvarlama nedeniyle galibiyet ve beraberlik yüzdeleri toplamı tam 100 olmayabilir.
- Sonuç oranları takım güç dengesi eşitlenmiş alt kümede ayrıca ölçülür.
- Takım güç farkı büyüdükçe favori galibiyet oranı artmalıdır; ancak zayıf takımın gol şansı sıfırlanmamalıdır.

### 6.3 Ek maç motoru hedefleri

| Metrik | Hedef | Kaynak |
|---|---:|---|
| Kırmızı kart | 0,03–0,20 / maç (başlangıç profili 0,07) | context.md; K7 |
| xG/şut | 0,10–0,11 (model ortalaması 0,105; kabul ±0,005, alarm ±0,01) | K1 |
| Gol ile xG farkı | ±0,20 gol/maç | context.md |
| Ev sahibi gol farkı avantajı | ≈ +0,3 gol/maç (h = 0,20); kabul ±0,10, alarm ±0,20 | K3 |
| Beraberlik oranı (tüm maçlar) | %18–28 | context.md |
| Eşit güç + ev avantajı (ΔE = 0, h = 0,20) | Ev ≈ %45, beraberlik ≈ %24, deplasman ≈ %30; bantlar ev 43–49, ber 18–28, dep 28–34 | K3 |
| Blok oranı (şut başına) | ≈ 0,26 | K2 |
| İsabetli/şut | ≈ 0,34 | K2 |
| Gol/isabetli şut | ≈ 0,30 penaltı dahil (ağaç 0,291; sabit −1,34); kaleci kurtarışı ≈ %70 | K2 |
| Gol dağılımı | Negatif binom (gamma-karışımlı Poisson, σ_m = 0,52, k ≈ 3,7; eski 0,30); isteğe bağlı Dixon–Coles ρ = −0,05 | K3 |
| Gol kalıbı alarmı | (a) tür payı ≥ %45 **veya** (b) bölge kalıbı payı ≥ %15 → alarm (tanım aşağıda) | K3 |
| Kaleci kurtarış ortalaması | Saha ve şut bağlamıyla tutarlı; sabit yüksek puan yok | — |

**Gol kalıbı alarmı — TEK tanım (KARARLAR K3; MAC_MOTORU §12.7 aynı metni kullanır):**

- Örneklem: lig tipi başına ≥ 10 000 maç (≈ 30 000 gol).
- **(a) Tür payı alarmı:** Her gol tam olarak bir *gol türü* bölmesine atanır: `acik_oyun` (açık oyun yerleşik hücum), `duran_top` (korner + serbest vuruş + taç sonrası), `kontra`, `penalti`, `uzaktan` (şut mesafesi d ≥ 18 m), `hava_topu` (kafa/hava teması ile bitiriş), `hizli_gecis` (top kazanımından ≤ 10 sn içinde bitiriş, kontra dışı). Herhangi bir bölmenin tüm goller içindeki payı **≥ %45** ise alarm.
- **(b) Bölge kalıbı alarmı:** Her gol için (zincirin başlangıç bölgesi → bitiriş bölgesi) çifti MAC_MOTORU §5.2 bölge ızgarasından kaydedilir. Tek bir çiftin tüm goller içindeki payı **≥ %15** ise alarm.
- (a) ve (b) **ayrı ölçütlerdir**; biri diğerinin yerine geçmez. Eski belgelerdeki "%45" (tür) ve "%15" (kalıp) sayıları bu iki ölçütün karışmasından doğmuştu.
- Alarm hedef değil regresyon alarmıdır: tetiklenirse CI uyarı verir, golden-seed kapısı (§22) birleştirmeyi durdurur ve değişiklik sahibi tür/kalıp histogramını rapora ekler.
- MAC_MOTORU §12.7'deki 11 ayrıntılı kategori (korner, serbest vuruş, kanat ortası vb.) raporlama için korunur; alarm hesabında yukarıdaki 7 bölmeye toplanır.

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
- Tek bir taktik tüm takım profillerinde baskın hale gelmemelidir (sayısal ölçüt: §6.7 T2).
- Her taktik talimatı alanının motor tarafından gerçekten tüketildiği, `docs/SOZLUK_ARAYUZ.md` B.1–B.3 tablolarındaki test adlarıyla (ör. `press_intensity_changes_press_rate`, `line_height_changes_defensive_x`, `cross_timing_changes_cross_location`) ayrı ayrı doğrulanır. Kural: alan, en düşük ve en yüksek değeri arasında, sabit seed kümesiyle (≥ 2 000 maç) ilgili ölçüyü beklenen yönde değiştirmelidir; etkisi istatistiksel olarak sıfırdan ayrılmayan (|fark| < 2 standart hata) V0.1 alanı "tüketilmiyor" sayılır ve arayüzden çıkarılır ya da V0.2'ye ertelenir.

### 6.6 Güç farkı → sonuç tablosu (KARARLAR K3 + K11) — TEK KAYNAK

**Bu tablo güç farkı → sonuç bantlarının tek kaynağıdır.** `MAC_MOTORU.md` §12.2 aynı tabloya bağlanır (§12.2 aynı sayıları taşır ve bu tabloya atıf verir). Eski "200 puan → %64–70" tablosu ve ΔE = 400 için eski gevşek alt-sınır/üst-sınır zayıf galibiyet eşikleri kaldırılmıştır; tek bant aşağıdadır (kabul %4–10, dışı alarm).

Model: ln(λ_güçlü/λ_zayıf) = 0,0045·ΔE + h; λ_güçlü + λ_zayıf = 2,95 (orta profil); gol sayısı negatif binom (gamma-karışımlı Poisson, maç-takım çarpanı σ_m = 0,52, şekil k ≈ 3,7; K3, Gurkan onayı 6 Ara 2026). ΔE: Elo puanı farkı (güçlü − zayıf), birimsiz Elo ölçeği; h: ev avantajı, lojit-oran birimi. **Tablo nötr sahadır (h = 0); ev avantajı hariçtir.** Ev varyantları (güçlü evde / zayıf evde, h = 0,20 ≈ +45 Elo) ayrıca koşulur ve ΔE ± 45 satırının enterpolasyonuyla karşılaştırılır. S = G + B/2 (beklenen skor); olasılıklar [0, 1], yüzde puan olarak raporlanır.

| ΔE (nötr, h = 0) | λ_güçlü / λ_zayıf | Güçlü G | Beraberlik | Zayıf G | S bandı (W/D/L'den türetilmiş, S = G + B/2) | K3'te yazılı S | Klasik Elo S | Kabul eşiği | Alarm eşiği |
|---:|---:|---:|---:|---:|---:|---:|---:|---|---|
| 0 | 1,48 / 1,48 | %38 | %25 | %38 | 0,50 | 0,50 | 0,50 | G/B/Z ±2,5 puan; \|G − Z\| ≤ 1,0 puan (simetri); S 0,48–0,52 | G/B/Z ±5 puan; \|G − Z\| > 2,0 puan; S < 0,46 veya > 0,54 |
| 100 | 1,80 / 1,15 | %50 | %24 | %27 | 0,62 | 0,62 | 0,64 | G/B/Z ±2,5 puan; S 0,60–0,64 | G/B/Z ±5 puan; S < 0,58 veya > 0,66 |
| 200 | 2,10 / 0,85 | %60–63 | %20–21 | %17–19 | 0,705–0,73 | 0,73–0,76 | 0,76 | G %57,5–65,5; B %17,5–23,5; Z %14,5–21,5; S 0,685–0,75 | G < %55 veya > %68; Z < %12 veya > %24; S < 0,665 veya > 0,77 |
| 400 | 2,53 / 0,42 | %78–82 | %13–15 | **%5–10 hedef kuyruk** (denemelerde %5–7) | 0,845–0,885 | 0,85–0,87 | 0,91 | G %75,5–84,5; B %10,5–17,5; **Z %4–10** (K11; genel ±2,5 kuralının yerine geçer); S 0,805–0,925 | G < %73 veya > %87; B < %8 veya > %20; **Z < %4 veya > %10** (tek bant: kabul dışı = alarm); S < 0,805 veya > 0,925 |

- **Örneklem:** her ΔE satırı ve her ev varyantı için 20 000 maç (oran standart hatası ≈ 0,35 puan; %5 civarındaki kuyrukta ≈ 0,15 puan; S standart hatası ≈ 0,003). Kabul bantları ≥ 7 standart hata genişliğindedir.
- **Tolerans kuralı:** G/B/Z hücrelerinde K3 kabul ±2,5 / alarm ±5 puan, aralık hücrelerinde aralık uçlarına uygulanır. **S eşiği için TEK KURAL (her satır):** (1) Satırın W/D/L deneme bantlarından toplamı %100 olan tüm (G, B, Z) üçlüleri alınır; (2) her biri için S = G + B/2 hesaplanır; (3) bunların [en küçük, en büyük] aralığı satırın **S bandı**dır; (4) kabul = S bandı ± 0,02, alarm = S bandı ± 0,04 dışı. S ayrı bir hedef değildir, W/D/L'nin türevidir; satır başına özel S istisnası yoktur (eski 0 satırı ±0,01, 200 satırı genişletilmiş bant ve 400 satırı "S ≥ 0,90" özel kuralları bu kurala indirgendi). Türetme: 0 → simetri gereği 0,50; 100 → 0,50 + 0,24/2 = **0,62**; 200 → W/D/L bantlarından S = W + D/2: 0,60 + 0,21/2 = 0,705, 0,63 + 0,20/2 = 0,73, yani **0,705–0,73**; K3'te yazan 0,73–0,76 aralığının üst ucu (%76) bu W/D/L bantlarından üretilemez; 0,76 bilgi notudur, eşik değildir ve uyum için karar sahibi incelemesi gerekir; 400 → 0,78 + 0,13/2 = 0,845 (alt), 0,82 + 0,13/2 = 0,885 (üst), yani **0,845–0,885**. ΔE = 400 zayıf galibiyet hücresi (%4–10) K11 özel kuralıdır (tabloda kalın); klasik Elo'ya yaklaşma (S ≈ 0,91) S kabul üst ucunun (0,925) dışında kalır ve aynı anda Z < %4 alarmını tetikler.
- **K11 güçlü-zayıf kuyruk ilkesi:** en güçlünün en zayıfa yenilmesi NADİR ama MÜMKÜN olmalıdır. ΔE = 400'de zayıf takım galibiyeti tasarım kuyruğu %5–10, otomatik kalibrasyon kabul bandı **%4–10**, denemelerde %5–7. %4'ün altı "sürpriz sıfırlanıyor" (aşırı deterministik), %10'un üstü "güç farkı etkisiz" (aşırı rastgele) alarmıdır. Güç farkıyla 4-0, 5-1 gibi skorlar normaldir (T12 raporu).
- **Klasik Elo'dan sapmanın gerekçesi (bilinçli kalibrasyon tercihi):** klasik Elo S = 1/(1 + 10^(−ΔE/400)) ikili sonuçlu ve beraberlik modellemeyen bir lojistik eğridir; futbolda sonuç düşük skorlu, beraberlikli ve aşırı dağılımlı bir gol sürecinden doğar. (1) **Düşük skor + beraberlik:** maç başına ≈ 3 gol olduğundan tek bir gol sonucu çevirir; beraberlik S'ye 0,5 katkı verdiği için B payı S'yi 0,5'e doğru çeker. (2) **Yüksek varyans (negatif binom σ_m = 0,30):** maç-takım gamma çarpanı aynı λ oranında bile dağılımı Poisson'dan geniş tutar; ΔE = 400'de λ oranı ≈ 6:1 (2,53 / 0,42) iken zayıf takım yine maçların yaklaşık üçte birinden fazlasında gol atar, güçlü takım ≈ %8–10'unda gol atamaz. Bu yüzden S, büyük farklarda klasik eğriden daha yavaş 1'e yaklaşır (doyum). (3) **Eğim seçimi:** 0,0045 katsayısı orta farklarda klasik eğriye yakın kalacak şekilde seçilmiştir — 100'de 0,62 (klasik 0,64), 200'de 0,705–0,73 (K3 yazılı 0,73–0,76; klasik 0,76) — sapma yalnız büyük farkta belirgindir: 400'de 0,845–0,885 (K3 yazılı 0,85–0,87; klasik 0,91). (4) **Nötr saha:** tablo ev avantajı içermez; ev avantajı h = 0,20 ayrıca eklenir, çift sayılmaz. Sonuç: oyun içi "Elo" ölçeği klasik Elo ile 0–200 arasında uyumlu, 400'de bilinçli olarak daha az belirleyicidir; K11 kuyruğu (%5–10) bu tercihin doğrudan sonucudur.
- **Neden 200'de K3 "0,73–0,76" yazar, eşik ise 0,705–0,73'tür:** K3’ün 200 S tahmini 0,73–0,76’dır; W/D/L bantlarından S=0,705–0,73 çıkar. 0,76 üst uç aynı bantlarla matematiksel olarak üretilemediği için K3 değeri bilgi notu kalır, kabul eşiği W/D/L’den türetilir. Negatif binom W/D/L bantlarıyla tutarlı S en fazla 0,73'tür; 0,76'yı üretmek için B %20–21 iken güçlü G ≥ %65,5 gerekir ki bu K3'ün %60–63 bandının dışındadır. Aynı nedenle 400'de K3'ün 0,85–0,87'si türetilmiş 0,845–0,885 bandının alt yarısıdır. Kural: **eşik her zaman W/D/L'den türetilmiş banttır**; K3'te yazılı S bilgi sütunudur ve kabul bandının içinde kalır (200: K3 bilgi aralığı 0,73–0,76 ile W/D/L türevi 0,705–0,73 uyuşmaz; kabul eşiği yalnız türetilmiş bant ±0,02). Fark KARARLAR sahibine bildirildi (DUZELTME_KAYDI_KALAN); K3 S değerlerinin türetilmiş bantla değiştirilmesi önerilir.
- Bağlı testler: §6.7 T5 (tablonun tamamı), T12 (K11 kuyruğu), T4 (nitelik farkının ΔE'ye dönüşümü bu tablonun model eğrisiyle tersine çevrilir).

### 6.7 Kalibrasyon ve denge test listesi (KARARLAR K10 — Ahmet)

Bu dokuz test, maç motorunun "taktik ve nitelik farkı anlamlı ama aşırı değil" ilkesini sayısallaştırır. Ölçek kuralı (tüm testlerde): oyuncu nitelikleri formüle **N(a) = (a − 1)/19** ile girer (a ∈ 1–20 → N ∈ [0, 1]); bağlam değişkenleri (Pressure, Blockers, Tehlike, HakemKatılığı, taktik kaydırıcıların motor değeri) **[0, 1]**; Elo farkı ΔE birimsiz Elo puanı; olasılıklar [0, 1].

| # | Test | Amaç | Girdi | Ölçü | Geçme eşiği | Aşama |
|---|---|---|---|---|---|---|
| T1 | Kaydırıcı ±%25 duyarlılık eğrileri | Her taktik kaydırıcısının sonucu monoton ve ölçülü değiştirdiğini göstermek | Eşit güçlü iki takım (ΔE = 0), varsayılan taktik; tek kaydırıcı motor değeri 0,50 → 0,375 / 0,625 (±%25), diğerleri sabit; her nokta 10 000 maç, sabit seed kümesi | Kaydırıcının doğrudan ölçüsü (ör. pres → PPDA ve yüksek top kazanımı; çizgi → savunma x; tempo → aksiyon/dk), gol farkı, beklenen puan (S), 90. dk kondisyon | (i) Doğrudan ölçü beklenen yönde ve monoton (3 noktada işaret değişmez); (ii) tek kaydırıcının ±%25 değişimi S'yi en çok **±0,04** (≈ ±33 Elo; ΔE = 0 civarında §6.6'ya göre 100 Elo ≈ 0,12 S) oynatır; S değişimi > 0,06 (≈ 50 Elo) ise "aşırı" alarmı; (iii) doğrudan ölçüdeki değişim 2 standart hatadan büyük (aksi hâlde "etkisiz" uyarısı) | 4 (taktik) parametre aralığı; 5 (maç) tam ölçüm |
| T2 | Hücum × savunma × kaydırıcı taraması | Baskın (dominant) taktik olmadığını ve uyum matrisinin ≈ sıfır toplamlı kaldığını göstermek | MAC_MOTORU §9.1 hücum planları × savunma planları × kaydırıcı üçlü değerleri (düşük/orta/yüksek); **her çift için 10 000 maç**, ΔE = 0 | Çift başına beklenen skor S ve gol farkı; matris satır/sütun ortalamaları; her plan için maximin (en kötü rakip planındaki S − 0,5); zayıf baskınlık (weak dominance) kontrolü | (i) Satır ve sütun ortalamaları \|S − 0,5\| ≤ 0,02; (ii) hiçbir plan başka bir planı tüm sütunlarda zayıf baskın etmez; (iii) en iyi planın maximin değeri ≤ +0,01 (≈ 0); (iv) matris hücre girdileri ±0,08 aralığında (K6); ölçülen tek çift \|S − 0,5\| > 0,10 ise çift inceleme listesine girer; rapor: maximin/dominans tablosu (Ahmet'in `dom.py` karşılaştırma betiğiyle aynı ölçüt) | 4 (matris değerleri), 5 (tam tarama), 9 (YZ karşı önlem testine girdi) |
| T3 | Çarpan yığılması | Bağlamsal çarpanların birleşik etkisinin 0,90–1,10 tavanını aşmadığını göstermek | Kimya/uyum, form, moral/mental (her biri 0,96–1,04), seyirci (±%2,5) çarpanlarının tüm uç kombinasyonları (2⁴ köşe + 10 000 rastgele kombinasyon); kondisyon ayrı (K5) | M_toplam = 1 + 0,10·tanh((ΠM_i − 1)/0,10) | Tüm kombinasyonlarda 0,90 ≤ M_toplam ≤ 1,10; ΠM_i'ye göre monoton artan; ev avantajı h ile seyirci çarpanının çift sayılmadığı birim testi (h'li ve seyirci çarpanlı maçta ev gol farkı ≈ +0,3, +0,4'ü aşmaz) | 4 (formül birim testi), 5 (maç içi) |
| T4 | Nitelik 8→16 ΔxG ve ΔElo | Tek oyuncu/tek nitelik farkının etkisini sınırlamak | Referans takım (tüm nitelikler 10); tek oyuncunun (a) tek bir niteliği 8→16, (b) tüm rol nitelikleri 8→16; her senaryo 20 000 maç, ΔE ölçümü S'den Elo'ya geri dönüşümle (klasik S = 1/(1+10^(−ΔE/400)) formülüyle DEĞİL; §6.6 model eğrisinin — ln(λ_güçlü/λ_zayıf) = 0,0045·ΔE, negatif binom σ_m = 0,30 — tersiyle; klasik formül S = 0,62'yi ≈ 85 Elo okuyacağı için küçük farkları ≈ %15 eksik ölçerdi) | ΔxG/maç, Δgol/maç, ΔElo | (a) Tek nitelik: ΔElo **≤ +25**; **uyarı eşiği +40**; hiçbir tek nitelik +100'e yaklaşmaz (hata). (b) Tüm rol nitelikleri: kaleci ≤ +50, diğer pozisyonlar ≤ +45. Kaleci kontrol noktası: N(kaleci_bileşik) 8→16'da kurtarış %67,1 → %71,1 (±0,7 puan), ≈ +0,20 gol/maç, ≈ +33 Elo (±10) | 3 (nitelik tanımı), 5 (ölçüm) |
| T5 | Elo 0/100/200/400 W/D/L tablosu | Güç farkı → sonuç eğrisinin K3 bandında olduğunu göstermek | §6.6 tablosu; her ΔE için 20 000 maç, nötr saha + ev varyantı | Güçlü G / B / zayıf G yüzdesi, S | §6.6 tablosundaki kabul/alarm eşikleri (G/B/Z ±2,5 kabul / ±5 alarm; S türetilmiş bant); ΔE = 400'de zayıf galibiyet **%4–10** kabul, dışı alarm (K11; tek bant); S eşiği §6.6 tek kuralıyla W/D/L'den türetilir | 5 |
| T6 | 1 000+ sezonluk hızlı model simülasyonu | Uzun örneklemde gol dağılımı, puan dağılımı ve şampiyon çeşitliliğinin sağlıklı olduğunu göstermek | §23'teki iki mod (A: sabit dünya × 1 000 maç seed'i; B: 1 000 dünya seed'i × 1 sezon) | Gol sayısı histogramı, puan dağılımı, şampiyon dağılımı | §23 eşikleri | 5 (ilk koşu ve referans dondurma), 10 (kapı) |
| T7 | Golden-seed + sürüm kapısı | Bilinçsiz davranış değişikliğinin birleştirilmesini engellemek | §22 golden kümesi | Olay dizisi hash'i, özet istatistikler | Parametre/motor değişmeden hash farkı = 0; parametre değişince golden yenilenmeden ve kapı raporu onaylanmadan birleştirme yok (§22) | 2'den itibaren her aşama |
| T8 | Baskı 0,1/0,3/0,5/0,7 duyarlılık tablosu | Baskı (Pressure) değişkeninin xG ve şut ağacını beklenen ölçüde değiştirdiğini göstermek | Penaltı noktası şutu (x = 11 m, y = 0, ayak, ilk vuruş değil), Blockers = 0,2; Pressure ∈ {0,1; 0,3; 0,5; 0,7} ([0,1] bağlam ölçeği); nitelikler ortalama (N = 0,5) | xG = σ(z_xG); P_block; P_isabet\|bloksuz | xG: 0,24 / 0,21 / 0,19 / 0,17 (her biri ±0,01); P_block: 0,23 / 0,24 / 0,26 / 0,28 (±0,01); P_isabet\|bloksuz Pressure ile kesin monoton azalan; tüm satırlar monoton | 5 (birim testi; MAC_MOTORU §7.8–7.9 formülleri sabitlenince) |
| T9 | Şut konumu dağılımı istatistik testi | Hızlı modelin ürettiği şut konumlarının K1 referans dağılımına uyduğunu göstermek | ≥ 100 000 şut (≈ 3 500 maç), orta profil, ΔE = 0 | x (kale çizgisine dik uzaklık, m), y (m), d = √(x²+y²), θ (açıklık açısı, rad), xG/şut | Ortalama d = 18,5 ± 0,5 m; ortalama θ = 0,41 ± 0,02 rad; x − 5,5 için Gamma(2,0; 5,5) referansına iki örneklem KS istatistiği **D ≤ 0,02** (n büyük olduğundan p değeri yerine D kullanılır); y'nin x dilimlerindeki standart sapması 6 + 0,15x'in ±%10'u; \|y\| > 30 m şut = 0; xG/şut = 0,105 ± 0,005 | 5 |

T8 referans değerleri: z_xG = a + 0,80·ln(max(θ, 0,08)) − 0,095·d − 0,75·Pressure − 0,35·Blockers + BodyPart + FirstTime + Situation, a = 0,40 (K1). Pressure her 0,2 artışta z_xG'yi 0,15 düşürür; σ(logit(0,21) ± 0,15) → 0,24 / 0,19, ±0,30 → 0,17. P_block = σ(−1,046 + 1,6·(Blockers − 0,23) + 0,5·(Pressure − 0,38)) (K2). Sayılar MAC_MOTORU §7.8 referans tablosuyla birebir aynı olmalıdır; fark çıkarsa iki belgeden biri hatalıdır ve test kırmızıdır.

### 6.8 K11 tasarım ilkesi testleri (Gurkan teyidi — taktik/yetenek etkisi, lig ortalaması, güçlü-zayıf kuyruğu)

KARARLAR K11 tasarım ilkesini üç ölçülebilir teste çevirir: (1) taktik ve oyuncu yetenekleri sonuca GERÇEKTEN etki eder; (2) lig ortalaması ≈ 3 gol/maç kalır, gol sayısı artırılarak oyun "kolaylaştırılmaz"; (3) güçlü takım zayıfa NADİREN yenilir. Ölçek kuralı §6.7 ile aynıdır: nitelikler N(a) = (a − 1)/19, bağlam ve taktik motor değerleri [0, 1], ΔE Elo puanı, gol farkı gol/maç.

| # | Test | Amaç | Girdi | Ölçü | Kabul eşiği | Alarm eşiği | Aşama |
|---|---|---|---|---|---|---|---|
| T10 | Taktik ve yetenek etkisi | Taktik uyumunun ve nitelik farkının sonuca ölçülebilir, simetrik ve ölçülü yansıdığını göstermek | **(a) Taktik:** eşit güçlü iki takım (ΔE = 0, nötr saha); referans = her iki takım varsayılan taktik. "İyi uyum" = taktik planı kadro profiline uygun (rol uygunluğu `role_fit` ≥ 75, plan rakip planına karşı TAKTIK §14.7 matrisinde lehte hücre); "kötü uyum" = aynı kadro, profile ters plan (`role_fit` ≤ 40, aleyhte hücre). Her senaryo 20 000 maç, sabit seed kümesi. **(b) Yetenek:** aynı taktik, takım gücü farkı ΔG = 10 G puanı (K3: 1 G ≈ 12 Elo → beklenen ΔE ≈ 120); 20 000 maç | (a) Referansa göre gol farkı Δ(GA − GY)/maç ve S; (b) ölçülen ΔE (§6.6 model eğrisinin tersi) | (a) İyi uyum **+0,15…+0,30** gol farkı/maç; kötü uyum **−0,15…−0,30**; simetri \|iyi + kötü\| ≤ 0,05; (b) ölçülen ΔE = 120 ± 24 (±%20) | (a) \|etki\| < 0,10 ("taktik etkisiz") veya > 0,40 ("taktik aşırı/baskın"); simetri farkı > 0,10; (b) ΔE 120 ± 42 (±%35) dışı | 4 (matris + rol uygunluğu birim testi), 5 (tam ölçüm), 9 (YZ karşı önlemi T2 ile birlikte) |
| T11 | Lig ortalaması gol 2,95–3,05 | Lig ortalamasının ≈ 3 gol/maç kaldığını ve parametre değişikliklerinin gol enflasyonu yaratmadığını göstermek | Orta profil (λ_ev + λ_dep = 2,95, h = 0,20), K8 lig formatı; §23 Mod A (264 000 maç) ve her PR'da 10 000 maçlık hızlı örneklem; düşük/yüksek profil 2,75 / 3,44 ayrıca | Gol/maç ortalaması; 29 şut × 0,105 xG/şut tutarlılığı (≈ 3,045) | Orta profil **2,95–3,05** (K11 varsayılan bandı); xG toplamı ile gol farkı ≤ 0,10/maç | < 2,75 veya > 3,25 (K3 alarm ±0,25); 2,75–2,95 ve 3,05–3,25 arası **uyarı**. Ortalamayı 3,05 üstüne taşıyan parametre değişikliği KARARLAR revizyonu olmadan birleştirilmez (K11: "gol artırarak kolaylaştırma yok") | 5, her PR (kısa örneklem), 10 (kapı) |
| T12 | Güçlü-zayıf kuyruğu | En güçlünün en zayıfa nadiren ama mümkün biçimde yenildiğini göstermek | ΔE = 400 ve ΔE = 200, nötr saha (h = 0) + iki ev varyantı; her biri 20 000 maç; ayrıca §23 Mod B'de sezon öncesi en yüksek ve en düşük G'li takım eşleşmeleri | ΔE = 400 zayıf galibiyet payı; ΔE = 200 güçlü galibiyet payı; güçlünün ≥ 3 farklı galibiyet payı (4-0, 5-1 vb.) | ΔE = 400: zayıf galibiyet **%4–10** (tasarım hedefi %5–10; denemelerde %5–7), S 0,805–0,925 (S bandı 0,845–0,885; kabul ±0,02, alarm ±0,04); ΔE = 200: güçlü galibiyet **%60–63** ± 2,5 puan | ΔE = 400: zayıf galibiyet **< %4 veya > %10**, S < 0,805 veya > 0,925; ΔE = 200: güçlü galibiyet ± 5 puan dışı. ≥ 3 farklı galibiyet payı yalnız raporlanır (eşik ilk tam koşudan sonra dondurulur; sıfır ise alarm) | 5 |

- T10, T2'yi tamamlar: T2 matrisin **dengesini** (baskın plan yok, maximin ≈ 0) ölçer; T10 iyi/kötü uyumun **büyüklüğünü** ölçer. İkisi birlikte "taktik önemli ama tek doğru taktik yok" ilkesini sayısallaştırır.
- T11 ile §6.2 / §23.2 gol/maç satırları arasında fark: §6.2 K3 toleransını (hedef 3,00 ± 0,10) verir; K11 orta profil için daha dar varsayılan bandı (2,95–3,05) bağlayıcı kabul bandı yapar. Çakışmada K11 bandı geçerlidir.
- T12, §6.6 tablosunun 200 ve 400 satırlarının K11 açısından ayrı raporlanan alt kümesidir; eşikler §6.6 ile aynıdır.

### 6.9 Kalibrasyon testleri durum tablosu (K10 + K11)

Durum alanı her test için şu değerlerden birini alır: **planlandı** (tanımlı, kod/koşu yok) → **çalıştırıldı** (en az bir tam koşu var, sonuç raporu bağlantısı eklendi, eşiklerden en az biri henüz sağlanmıyor veya onay bekliyor) → **geçti** (son `simVersion`'da tüm kabul eşikleri sağlandı, kalibrasyon özeti §22.1'e yazıldı). Kırmızıya dönen test "çalıştırıldı"ya geri alınır. Durum değişikliği yalnız kapı raporu (§22.2) ile yapılır.

| # | Test | Durum | Son çalıştırma (`simVersion`, tarih) | Sonuç raporu |
|---|---|---|---|---|
| T1 | Kaydırıcı ±%25 duyarlılık | planlandı | — | — |
| T2 | Hücum × savunma × kaydırıcı taraması | planlandı | — | — |
| T3 | Çarpan yığılması | planlandı | — | — |
| T4 | Nitelik 8→16 ΔxG / ΔElo | planlandı | — | — |
| T5 | Elo 0/100/200/400 W/D/L (§6.6) | planlandı | — | — |
| T6 | 1 000+ sezon hızlı model | planlandı | — | — |
| T7 | Golden-seed + sürüm kapısı | planlandı | — | — |
| T8 | Baskı 0,1/0,3/0,5/0,7 duyarlılığı | planlandı | — | — |
| T9 | Şut konumu dağılımı | planlandı | — | — |
| T10 | Taktik ve yetenek etkisi (K11) | planlandı | — | — |
| T11 | Lig ortalaması gol 2,95–3,05 (K11) | planlandı | — | — |
| T12 | Güçlü-zayıf kuyruğu (K11) | planlandı | — | — |

Not: Tasarım aşamasında (kod yok) hiçbir test çalıştırılmamıştır; tüm satırlar "planlandı"dır. KARARLAR'daki sayılar tek seferlik kalibrasyon denemelerinden (td-report/calib) gelir; bunlar bu tablodaki "çalıştırıldı" sayılmaz, çünkü oyun motoru üzerinde değil analitik model üzerinde yapılmıştır.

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
- Sürüm kapısında en az 100 seed × 20 sezon çalıştırılır (K8 senaryosu; telefon bütçesiyle seed başına ≤ 6 dk, dizüstü CI'da ≤ 2 dk → 100 seed 4 worker ile ≈ 50 dk). Erken aşamalarda (3–8) gece koşusu 20 seed × 5 sezon ile sınırlanabilir; 100 × 20 yalnız Aşama 10 ve sürüm kapısında zorunludur.
- Kısa CI koşusu 1 sezon ve 5 seed kullanır.
- Motor/lig formatı dağılımları için ayrıca §23'teki 1 000+ sezon koşusu yapılır.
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

Senaryo ve cihaz profili **tektir** (KARARLAR K8): 24 kulüp (12+12), tek etkin ülke, 22 lig haftası, ≈ 600 oyuncu kaydı; cihaz profili "orta sınıf telefon (≈ 2021 orta segment, 4 çekirdek) ve 2020 sonrası dizüstü tarayıcı". **Bağlayıcı bütçe telefon referans cihazındadır**; dizüstü değeri aynı profilin bilgi amaçlı ikinci ölçümüdür (beklenen ≈ telefon/3). Sayıların türetilişi `docs/PERFORMANS_KAYIT.md` §2'dedir; bu tablo onun kopyasıdır, farklılık çıkarsa PERFORMANS_KAYIT esastır.

| İşlem | Telefon p95 (bağlayıcı) | Dizüstü p95 (bilgi) |
|---|---:|---:|
| Bir hızlı model maçı (≈ 180 zincir, 29 şut) | ≤ 15 ms (p50 ≤ 6 ms) | ≤ 5 ms (p50 ≤ 2 ms) |
| Bir uzamsal model maçı, toplu hesap (54 000 adım × 22 oyuncu) | ≤ 1,5 sn | ≤ 0,5 sn |
| Bir maç sahası çizimi | ≤ 33,3 ms/kare (30 fps tabanı) | ≤ 16,7 ms/kare (60 fps) |
| Maçsız dünya günü | ≤ 25 ms | ≤ 8 ms |
| Lig maç günü (12 maç + günlük adım) | ≤ 250 ms | ≤ 80 ms |
| Bir takvim haftası | ≤ 400 ms | ≤ 130 ms |
| Bir sezon (287 maç + 322 gün + sezon geçişi) | ≤ 15 sn (tipik ≈ 6 sn) | ≤ 5 sn (tipik ≈ 2 sn) |
| 20 sezon toplu simülasyon | ≤ 6 dk | ≤ 2 dk |
| Kayıt yükleme (20 sezonluk kayıt) | ≤ 3 sn | ≤ 1 sn |
| Kayıt dışa aktarma (sıkıştırmalı, 20 sezon) | ≤ 5 sn | ≤ 2 sn |

- CI makinesi dizüstü sınıfında ölçer; telefon bütçesi her aşama kapısında gerçek referans telefonda (veya CI ölçümü × 3 dönüşüm katsayısıyla, katsayı her aşamada gerçek cihazla yeniden doğrulanarak) raporlanır. Tüm p95 testleri bu tek profilde koşar; başka cihaz sınıfı için ayrı bütçe yazılmaz.
- Ölçüm cihaz ve tarayıcı profiliyle kaydedilir.
- p50, p95 ve p99 raporlanır.
- Simülasyon, çizim ve kayıt yükü ayrı profillenir.
- UI iş parçacığında uzun hesaplama tespit edilirse performans hatası açılır.
- Maç simülasyonu render kare hızına bağlı değildir.
- Uzun simülasyon Worker'da çalışır.
- Typed array veya aktarılabilir veri maliyeti ayrıca ölçülür.

### 12.2 Bütçe aşımında CI hatası

- Performans bütçesi sürümlü bir tabloyla saklanır.
- 3 koşunun medyan p95'i mutlak bütçeyi (§12.1) aşarsa **veya** ana dalın aynı profildeki ölçümüne göre %20'den fazla yavaşlarsa CI hata verir; %10–20 yavaşlama uyarıdır (PERFORMANS_KAYIT §2 ile aynı kural).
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
| 5. Maç | Golden-seed, kalibrasyon, olay tekrarı, performans; §6.7 T1–T9 (T6 ilk referans koşusu), §6.8 T10–T12 (K11), §6.6 güç tablosu, gol kalıbı alarmı; durum §6.9 |
| 6. Transfer + scout | Teklif, bilgi aralığı, ihale, maaş ve kiralık |
| 7. Antrenman | Gelişim, yük, sakatlık, yaşlanma |
| 8. Finans | Defter, nakit, bütçe, borç, maaş tavanı |
| 9. YZ | Bot kişilikleri, bilgi sınırı, karar nedeni, hilesizlik |
| 10. Uzun sezon | 20 sezon, ekonomi, nüfus, rekabet, kayıt ve UI; §23 1 000+ sezon kapı koşusu |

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
- Golden-seed kapısı (§22) yeşil; golden yenilendiyse kapı raporu onaylı.
- 1 000+ sezon koşusu (§23) eşikler içinde; §6.7 T1–T9 ve §6.8 T10–T12 yeşil (§6.9 durum tablosunda "geçti").
- Telif çalıştırılabilir politikası (`docs/TELIF.md` §"Çalıştırılabilir politika") raporu imzalı.

## 22. Golden-seed ve sürüm kapısı

### 22.1 Golden kümesi

| Küme | Boyut | İçerik | Saklanan |
|---|---:|---|---|
| Modül golden | Modül başına ≥ 5 seed | Birim/özellik düzeyi deterministik senaryolar (fikstür, transfer, gelişim, isim üretimi) | Çıktı hash'i + okunur özet |
| Maç golden | ≥ 50 maç | Sabit 50 `MatchInput` (eşit güç, ΔE = 100/200/400, ev/deplasman, yağmur, kırmızı kart, yüksek pres × derin blok vb.) × sabit `seed` | Olay dizisi hash'i, skor, şut, xG, kart, ilk 20 olayın düz metni |
| Dünya golden | ≥ 20 dünya | K8 senaryosu (24 kulüp, ≈ 600 oyuncu) × 20 `world_seed` × 1 sezon (kapıda 20 sezon) | Sezon sonu durum özeti hash'i, lig tablosu, nüfus/ekonomi özet metrikleri |
| Kalibrasyon özeti | 1 dosya | §6.2 metrikleri (10 000 maç/lig tipi), §6.6 tablosu, §6.7 T4/T8/T9 sayıları | Sayısal değerler + kabul/alarm durumu |

- Golden dosyaları `tests/golden/<simVersion>/` altında, `simVersion` = motor sürümü + parametre dosyası özeti (hash) ile saklanır.
- Golden çıktısı yalnız aynı `simVersion`'da karşılaştırılır; PRNG algoritması (§3.1), parametre dosyası veya olay şeması değişirse `simVersion` artar.

### 22.2 Kapı kuralı

```text
if params_hash, engine_code_hash değişmedi:
    golden hash farkı > 0  → KIRMIZI (determinizm hatası; birleştirme yok)
else (bilinçli davranış değişikliği):
    1. simVersion artırılır
    2. golden yeniden üretilir (otomatik iş)
    3. kapı raporu üretilir: eski/yeni §6.2 metrikleri, §6.6 tablosu, T1–T12, gol kalıbı alarmı; §6.9 durum tablosu güncellenir
    4. tüm metrikler kabul bandında → SARI-YEŞİL: insan onayı (PR sahibi dışında bir gözden geçiren) ile birleşir
       herhangi biri alarm bandında   → KIRMIZI: birleştirme yok
```

- **Parametre değişince golden değişir, kapıdan geçmeden birleştirilmez** (KARARLAR K10). Golden yenilemesi ayrı commit'tir ve commit mesajı değişen parametreleri ve kapı raporu bağlantısını içerir.
- Kapı raporu en az şunları içerir: değişen parametreler (ESKİ → YENİ), her metrikte eski/yeni değer ve fark, kabul/alarm durumu, golden maçlardan değişen 5 örneğin olay farkı.
- Golden dışı denge değişikliği (ör. yalnız ekonomi parametresi) maç golden'ını değiştirmemelidir; değiştiriyorsa modül sınırı ihlali şüphesiyle S1 hatası açılır (maç motoru bağımsızlığı).
- Süre: maç golden 50 maç ≈ 0,1 sn, dünya golden 20 × 1 sezon ≈ 40 sn (dizüstü, PERFORMANS_KAYIT §2) → her PR'da koşar. 20 sezonluk dünya golden ve kalibrasyon özeti gece koşusunda.

## 23. 1 000+ sezonluk hızlı model simülasyonu

### 23.1 Amaç ve modlar

Amaç: tek sezonun gürültüsünü aşan örneklemle gol dağılımı, puan dağılımı ve şampiyon çeşitliliğini doğrulamak (KARARLAR K10). 20 sezonluk dünya testi (§11) uzun dönem dinamikleri (yaşlanma, ekonomi) ölçer; bu test ise **motor + lig formatı** dağılımlarını ölçer.

| Mod | Girdi | Maç sayısı | Ne ölçer |
|---|---|---:|---|
| A — Sabit dünya | K8 dünyası (tek `world_seed`), kadrolar sezon boyunca sabit (gelişim/transfer kapalı), 1 000 farklı maç seed kümesi; yalnız lig | 1 000 × 264 = 264 000 | Aynı güç dağılımında skor, puan ve sıralama varyansı |
| B — Çoklu dünya | 1 000 farklı `world_seed`, her biri 1 sezon (lig + kupa) | 1 000 × (264 + ≈ 23) ≈ 287 000 | Başlangıç güç dağılımı çeşitliliğinde şampiyon dağılımı |

Süre tahmini (PERFORMANS_KAYIT §2): hızlı model dizüstü p50 ≈ 2 ms/maç → A ≈ 264 000 × 2 ms ≈ 9 dk tek iş parçacığı; B ≈ 10 dk + dünya üretimi (≈ 0,3 sn × 1 000 ≈ 5 dk). 4 worker ile toplam ≈ 6 dk → **gece koşusu**; aşama kapısında zorunlu. Erken prototipte (Aşama 5 başı) 200 sezonluk azaltılmış örneklem kullanılabilir (yalnız alarm bandı uygulanır).

### 23.2 Ölçüler ve eşikler

| Ölçü | Tanım | Eşik |
|---|---|---|
| Gol/maç | Tüm maçların ortalaması | Orta profil kabul **2,95–3,05** (K11; §6.8 T11), uyarı 2,75–2,95 / 3,05–3,25, alarm < 2,75 veya > 3,25 (K3 ±0,25) |
| Gol sayısı dağılımı | Takım-maç başına gol histogramı (0, 1, …, 6+) | Negatif binom (σ_m = 0,52) beklenen frekanslarına göre her kutuda \|gözlenen − beklenen\| ≤ 1,0 puan; varyans/ortalama oranı 1,25–1,55 (σ_m 0,52'de beklenen ≈ 1,4; eski σ_m 0,30 bandı 1,05–1,25) (saf Poisson 1,0 alarm: aşırı dağılım kayboldu) |
| 0-0 ve ≥ 5 gollü maç payı | Toplam gol = 0; toplam gol ≥ 5 | Model beklentisinin ±1,5 puanı (rapor) |
| Beraberlik oranı | Tüm maçlar | %18–28 |
| Puan dağılımı (12 takım, 22 maç) | Şampiyon puanı, son sıra puanı, standart sapma | İlk tam koşuda (Aşama 5) referans değer **dondurulur**; sonraki sürümlerde medyan şampiyon puanı ±2, son sıra puanı ±2, takım puanı SS ±1,0 içinde kalmalı. Geçici sağduyu bandı: medyan şampiyon puanı 44–54, son sıra 12–22 (ortalama takım puanı = 22 × (3 − D)/2, D ≈ 0,24 beraberlik oranı → ≈ 30,4) |
| Şampiyon çeşitliliği (Mod B) | Sezon öncesi en yüksek G'li takımın şampiyonluk payı; ilk 3 G'li takımın payı | Favori payı %25–55; ilk 3 payı ≥ %65; "hiç şampiyon olamayan G sırası" yok (sezon öncesi 6. sıradaki takım bile ≥ %1 şampiyon) |
| Şampiyon çeşitliliği (Mod A) | 1 000 sezonu 10'luk ardışık pencerelere böl | Pencerelerin ≥ %90'ında ≥ 3 farklı şampiyon (kadrolar sabit olduğu için §11.2'deki "10 sezonda ≥ 4" hedefinden düşük; o hedef gelişimli 20 sezon testine aittir) |
| Gol kalıbı alarmı | §6.3 tanımı, tüm goller | Tür payı < %45, bölge kalıbı payı < %15 |

- Puan dağılımı ve favori payı, takım güç dağılımına (dünya üreteci) bağlıdır; bu yüzden geçici bandlar sağduyu kontrolüdür, bağlayıcı eşik ilk tam koşudan sonra dondurulan referanstır. Referans değerler kalibrasyon özeti dosyasına (§22.1) yazılır.
- Çıktı: gol histogramı, puan kutu grafiği verisi, şampiyon-G sırası tablosu, tüm eşiklerin durum tablosu; başarısızlıkta ilgili sezon seed'leri yeniden oynatılabilir biçimde listelenir.
