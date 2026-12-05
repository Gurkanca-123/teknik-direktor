# Taktik Sistemi

## 1. Amaç ve sınırlar

Taktik sistemi, teknik direktörün sahaya çıkardığı planı tanımlar. Maç motoru bu planı oyuncu nitelikleri, rakip planı, maç durumu ve rastlantısal maç koşullarıyla birlikte yorumlar. Bu belge maç olaylarının nasıl çözüleceğini değil, taktiğin hangi verileri sağlayacağını ve maç öncesi/sonrası arayüzünün ne göstereceğini tanımlar.

Taktik sistemi şu sonuçları üretmekten sorumludur:

- Sahadaki her oyuncunun topa sahipken ve topsuzken hedef konumunu belirlemek.
- Oyuncu rolü, görevi ve talimatlarından hareket davranışı profili oluşturmak.
- Takım talimatlarını maç motorunun okuyacağı sayısal parametrelere çevirmek.
- Duran top görevlerini, savunma eşleşmelerini ve rutinleri tanımlamak.
- Takımın planı ne ölçüde bildiğini ve oyuncuların rollere ne ölçüde uygun olduğunu ölçmek.
- Rakip analizine, maç içi değişikliklere ve maç sonrası açıklamalara yapılandırılmış veri sağlamak.

Bu modül; oyuncu özelliklerini, kadro seçimini, transfer kararlarını, kulüp finansını veya maç motorunun sonuç üretme yöntemini sahiplenmez. Oyuncu-taktik arayüzünde gereken nitelikleri okur, hesaplanan uygunlukları taktik çıktısına ekler ve maç motoruna açık parametreler verir.

## 2. Modül sınırı ve maç motoru arayüzü

Taktik planı, maç başlamadan önce sürümlenmiş ve doğrulanmış bir `TaktikPaketi` olarak hazırlanır. Maç motoru bu paketin etkin maçlık kopyasını alır. Motor maç sırasında taktik arayüzünü değiştirmez; teknik direktörün yaptığı değişiklikler yeni paket sürümü veya yeni etkin ayar olarak motora aktarılır.

### 2.1 Motorun okuyacağı girdiler

| Girdi | Kaynak | Taktik modülündeki anlamı |
|---|---|---|
| Hücum dizilişi | Taktik paketi | Takım topa sahipken hedeflenen başlangıç bölgeleri |
| Savunma dizilişi | Taktik paketi | Takım topsuzken hedeflenen başlangıç bölgeleri |
| Oyuncu rolü | Kadro/taktik eşlemesi | Oyuncunun konumdan bağımsız temel davranış profili |
| Oyuncu görevi | Kadro/taktik eşlemesi | Rolün risk, destek ve ileri çıkış seviyesi |
| Takım talimatları | Taktik paketi | Tempo, pas tercihi, genişlik, pres ve diğer takım ayarları |
| Oyuncu talimatları | Taktik paketi | Takım ayarına göre oyuncuya özgü davranış farkları |
| Markaj/eşleşme | Taktik paketi + rakip raporu | Oyuncu, alan veya rakip eşlemesi |
| Duran top düzenleri | Taktik paketi | Korner, serbest vuruş ve aut yerleşimleri |
| Taktik olgunluğu | Takım gelişim verisi | Planı uygulama alışkanlığı; 0–100 |
| Rol uygunluğu | Oyuncu nitelikleri + rol | Oyuncunun rol davranışını yerine getirme yeterliği; 0–100 |
| Pozisyon aşinalığı | Oyuncu verisi | Oyuncunun ilgili konumda oynama tecrübesi; 0–100 |
| Takım dengesi/akışkanlığı | Takım dizilişinden türetilir | Hatlar arası destek ve görev dağılımı göstergesi; 0–100 |
| Aktif maç durumu | Maç motoru | Skor, dakika, kart, kondisyon ve saha koşulları gibi bağlam |

### 2.2 Motorun geri bildirim alanları

Maç motoru, taktik arayüzüne en az şu olay etiketlerini döndürür:

- `zone_entry`: Topun hücum bölgesine hangi koridordan girdiği.
- `press_bypass`: Presin hangi hat veya koridorda aşıldığı.
- `line_break`: Savunma hattının hangi pas/koşuyla geçildiği.
- `chance_origin`: Şansın kanat, merkez, geçiş, duran top veya ikinci top üzerinden oluştuğu.
- `role_action`: Rolün beklenen davranışlarından hangisinin gerçekleştiği.
- `instruction_conflict`: Birbiriyle çelişen taktik ayarların etkili olduğu an.
- `set_piece_outcome`: Rutin, hedef oyuncu ve sonuç.
- `tactical_effect`: Bir talimatın beklenen davranıştan ne ölçüde sapma yarattığı.
- `explanation_confidence`: Olay etiketinin açıklama güvenirliği; 0–1.

Motor, taktik arayüzüne nihai gol olasılığını veya maç sonucunu tek bir “taktik puanı” olarak geri vermez. Maç sonrası açıklamalar olay kayıtlarından türetilir.

### 2.3 Sözleşme ve değer aralıkları

- Kaydırıcıların kullanıcı aralığı genel olarak 0–100’dür.
- Rol uygunluğu, pozisyon aşinalığı, taktik olgunluğu, denge ve uyum 0–100’dür.
- Motor parametreleri 0–1, -1–1 veya açıkça adlandırılmış kategorilerle aktarılır.
- Takım talimatı ham değeri ile motorun normalize edilmiş değeri birlikte kaydedilir.
- Parametre sürüm numarası maç kaydında tutulur. Eski maç, o maçta kullanılan taktik sürümüyle tekrar açıklanabilir.
- Eksik veya geçersiz talimat için güvenli varsayılan kullanılır; maçın başlaması engellenmeden kullanıcıya uyarı gösterilir.
- Uygunluğu düşük oyuncu otomatik olarak kadrodan çıkarılmaz. Taktik ekranı etkisini görünür kılar; son tercih teknik direktöre aittir.

## 3. Taktik paketi veri yapısı

Bir taktik paketi, tek takım için maç öncesi planın tamamıdır. Paket; iki ayrı diziliş, oyuncu eşlemeleri, takım talimatları, oyuncu talimatları, duran top rutinleri, rakip eşleşmeleri ve açıklayıcı metaveriyi içerir.

### 3.1 Önerilen alanlar

| Alan | Tip | Kısıt / açıklama |
|---|---|---|
| `package_id` | Benzersiz kimlik | Kulüp kaydında kalıcı |
| `name` | Metin | Oyuncunun verdiği plan adı |
| `version` | Tam sayı | Her kayıtta artar |
| `created_at` | Tarih | Yerel oyun zamanı |
| `last_used_at` | Tarih | En son kullanıldığı maç |
| `attacking_shape` | Konum listesi | 11 oyuncu yuvası; kaleci dahil |
| `defending_shape` | Konum listesi | 11 oyuncu yuvası; kaleci dahil |
| `slot_mapping` | Oyuncu kimliği listesi | Her maçta ilk 11 ile eşlenir |
| `role_assignments` | Rol/görev listesi | Her saha oyuncusu için ayrı |
| `team_instructions` | Ayar haritası | Her talimatın ham değeri ve modu |
| `player_instructions` | Oyuncu kimliğine bağlı liste | Oyuncu başına sıfır veya daha çok ayar |
| `marking_plan` | Eşleşme listesi | Alan, oyuncu veya karma |
| `set_pieces` | Rutin listesi | Hücum ve savunma varyantları |
| `substitution_rules` | Kural listesi | Otomatik değişiklik tetikleyicileri |
| `opponent_notes` | Yapılandırılmış rapor | Gözlem ve güven aralığı |
| `tactical_maturity_snapshot` | Sayısal değer | Maç başındaki olgunluk |
| `validation` | Uyarı listesi | Çakışma, eksik rol, uygunsuz eşleşme |
| `description` | Metin | Oyuncunun plan notu; motor kullanmaz |

### 3.2 İki ayrı diziliş

Diziliş ekranı tek bir geometrinin iki görünümü olarak ele alınmaz. Topa sahipken ve topsuzken her oyuncunun hedef konumu ayrı kaydedilir.

- **Hücum dizilişi:** top takımdayken pas açılarını, genişliği, geriden oyun kurulumunu ve ceza alanı doluluğunu şekillendirir.
- **Savunma dizilişi:** top rakipteyken hat yüksekliğini, blok genişliğini, oyuncuların eşleşmelerini ve baskı bölgelerini tanımlar.
- Aynı oyuncu iki dizilişte farklı yatay/dikey konumda bulunabilir.
- Her konum `x`, `y` ve `koridor` alanlarıyla tanımlanır. Koordinatlar sahanın normalize edilmiş 0–100 aralığında tutulur.
- `x=0` kendi kale çizgisi, `x=100` rakip kale çizgisidir. `y=0` sol kenar, `y=100` sağ kenardır. Ekran görünümünde yön ters çevrilebilir.
- Rol, oyuncunun hareket niyetini; konum, takımın başlangıç geometrisini tanımlar.
- Konum değişiklikleri rolü otomatik değiştirmez. Rol değişiklikleri açıkça onaylanır.
- 10 saha oyuncusu ve 1 kaleci dışında oyuncu yuvası kabul edilmez.
- Kaleci konumu iki dizilişte de bulunur; kaleciye saha oyuncusu rolü atanamaz.
- Yedek plan ve maç içi şekil değişikliği ayrı paket sürümleri olarak kaydedilebilir.

### 3.3 Esnek formasyon editörü

Editörün amacı yalnızca hazır diziliş listesi sunmak değil, oyuncuya takımın alan kullanımını düzenleme imkânı vermektir.

**Düzenleme işlemleri**

- Oyuncu yuvasını sürükleyerek konumlandırma.
- Hücum ve savunma görünümü arasında geçiş.
- Oyuncu yuvasına rol ve görev atama.
- Şablon dizilişten başlama ve sonradan serbest düzenleme.
- Bir oyuncunun iki görünümdeki konumunu yan yana karşılaştırma.
- Oyuncuları yatay veya dikey eksende toplu kaydırma.
- Hat, koridor ve mesafe kılavuzlarını açıp kapatma.
- Planı alternatif paket olarak kaydetme.
- Oyuncu profiline göre rol uyumu uyarılarını görme.

**Doğrulama kuralları**

| Kontrol | Uyarı eşiği | Örnek mesaj |
|---|---:|---|
| Oyuncu sayısı | 11’den farklı | “Sahada 10 oyuncu görünüyor.” |
| Aynı konumda yığılma | 3 oyuncu, yarıçap 7 | “Üç oyuncu aynı dar alana yerleşiyor.” |
| Hatlar arası mesafe | 28 birimden fazla | “Savunma ile orta saha arasında büyük boşluk oluşabilir.” |
| Kanat koridoru boşluğu | 2 dış koridor da boş | “Topa sahipken genişlik sağlayacak oyuncu görünmüyor.” |
| Hücumda koruma | Geride 2’den az oyuncu | “Top kaybında geride kalan oyuncu sayısı düşük.” |
| Savunma alanı | Merkezde 1’den az saha oyuncusu | “Merkez koridorunda savunma desteği zayıf.” |
| Rol/konum çakışması | İleri koşu göreviyle çok derin konum | “Rolün ileri koşu davranışı başlangıç konumuyla çelişiyor.” |
| İki oyuncunun aynı görevi | Aynı dar koridorda 3+ benzer rol | “Aynı alana benzer koşular yığılabilir.” |

Uyarılar maçı başlatmayı kilitlemez. Kritik yapısal hata olarak işaretlenen durumlarda onay istenir; teknik direktör bilinçli olarak alışılmadık bir planı tercih edebilir.

## 4. Oyuncu rolü ve görev sistemi

Rol, oyuncunun top ve rakip hareketlerine göre hangi davranışları aradığını tanımlar. Görev, bu rolün ne kadar riskli, destekleyici veya koruyucu uygulanacağını belirtir.

### 4.1 Görev seviyeleri

| Görev | Hücum davranışı | Topsuz davranış | Tipik bedel |
|---|---|---|---|
| Koruma | Daha az ileri koşu, güvenli pas | Alanını terk etmez, geçişte geride kalır | Hücumda daha az oyuncu |
| Destek | Pas seçeneği olur, duruma göre ileri çıkar | Hatlar arasında bağlantı sağlar | Rol davranışı daha az keskinleşir |
| İleri | Daha sık koşu, riskli pas/şut tercihleri | Önde baskı veya hücum dönüşü | Arkada boşluk ve daha yüksek yük |

Kaleci görevleri “savunma”, “denge” ve “süpürücü” olarak adlandırılır. Bunlar saha oyuncusu görevleriyle aynı hareket profilini kullanmaz.

### 4.2 Rol kataloğu

Aşağıdaki adlar kurgusal ve jenerik tasarım etiketleridir. Temel futbol terimleri kullanılabilir; belirli bir oyunun rol adları birebir aktarılmaz. “Davranış kayması”, rolün varsayılan konuma ve takım talimatına göre hangi yönde farklı hareket aradığını belirtir.

| Rol adı | Pozisyon | Görev | Öncelikli nitelikler | Davranış kayması |
|---|---|---|---|---|
| Güvenli kaleci | K | Savunma | Refleks, tutuş, pozisyon alma, karar verme | Çizgiyi korur; kısa ve risksiz dağıtır |
| Başlatıcı kaleci | K | Denge | Pas, soğukkanlılık, görüş, karar verme | İlk pas için ceza alanı dışına yaklaşır |
| Süpürücü kaleci | K | İleri | Hız, öngörü, pas, bire bir | Derin toplara karşı çizgisinden çıkar |
| Sabit stoper | ST | Koruma | Markaj, kafa, pozisyon alma, güç | Merkez koridorunu ve ceza alanını tutar |
| Öne çıkan stoper | ST | Destek | Müdahale, hızlanma, karar verme, markaj | Rakip top alıcısına öne çıkar |
| Pasör stoper | ST | Destek | Pas, soğukkanlılık, görüş, ilk kontrol | Geriden oyun kurarken dikey pas arar |
| Taşıyıcı stoper | ST | Destek | Top sürme, hız, denge, pas | Önünde boşluk varsa topla öne çıkar |
| Geniş bek | B | Destek | Dayanıklılık, orta, hız, pozisyon alma | Dış koridorda çizgiye yakın kalır |
| İleri bek | B | İleri | Hız, orta, dayanıklılık, topsuz alan | Hücumda çizgi boyunca derin koşu yapar |
| İç bek | B | Destek | Pas, karar verme, pozisyon alma, ilk kontrol | Top takımdayken merkeze yaklaşır |
| Koruyucu bek | B | Koruma | Markaj, müdahale, pozisyon alma, dayanıklılık | Rakip kanat tehdidine karşı geride kalır |
| Çakışan bek | B | İleri | Hız, dayanıklılık, topsuz alan, orta | Kanat oyuncusunun dışından koşu atar |
| Kapanan bek | B | Destek | Pozisyon alma, pas, markaj, karar verme | Topsuzken stoper hattına yaklaşır |
| Alan tutucu orta saha | O | Koruma | Pozisyon alma, müdahale, dayanıklılık, karar verme | Merkezde savunma sigortası olarak kalır |
| Pas istasyonu | O | Destek | Pas, ilk kontrol, soğukkanlılık, görüş | Topu alıp güvenli bağlantı kurar |
| Derin kurucu | O | Destek | Pas, görüş, karar verme, duran top | Geriden yön değiştirir ve dikey pas dener |
| Baskı kırıcı | O | Destek | İlk kontrol, pas, çeviklik, soğukkanlılık | Baskı altında top alıp ilk presi aşar |
| Geçiş toplayıcı | O | Koruma | Pozisyon alma, müdahale, dayanıklılık, öngörü | Top kaybı sonrası merkezde ikinci top arar |
| İki yönlü orta saha | O | Destek | Dayanıklılık, topsuz alan, pas, müdahale | İki ceza alanı arasında gidip gelir |
| Ceza alanına koşucu | O | İleri | Topsuz alan, hızlanma, bitiricilik, dayanıklılık | Hücumda ikinci dalga ceza alanına girer |
| Bağlantı oyuncusu | O | Destek | İlk kontrol, pas, karar verme, takım oyunu | Orta saha ile hücum arasında boş alana gelir |
| Geniş oyun kurucu | K | Destek | Pas, görüş, orta, ilk kontrol | Kanatta top alıp iç koridora servis yapar |
| Çizgi kanatçısı | K | İleri | Hız, top sürme, orta, çeviklik | Çizgiye basar ve dışarıdan orta arar |
| İçe kat eden hücumcu | K | İleri | Top sürme, şut, hızlanma, ilk kontrol | Topu alıp iç koridora ve şut alanına yönelir |
| Kanat destekçisi | K | Destek | Dayanıklılık, pas, orta, topsuz alan | Bekle dönüşümlü konum alır, savunmaya yardım eder |
| Yaratıcı kanat | K | Destek | Görüş, pas, teknik, ilk kontrol | Dış koridor ile yarı alan arasında dolaşır |
| Ön alan avcısı | H | İleri | Hız, baskı, topsuz alan, dayanıklılık | İlk pas hattına yönelir, savunmayı rahatsız eder |
| Derin bağlantı forveti | H | Destek | İlk kontrol, pas, güç, karar verme | Topu almak için orta sahaya yaklaşır |
| Savunma arkası koşucusu | H | İleri | Hız, hızlanma, topsuz alan, bitiricilik | Savunma çizgisinin arkasına sık koşu atar |
| Hedef santrfor | H | Destek | Güç, kafa, sırtı dönük oyun, ilk kontrol | Uzun pası saklar ve çevresine indirir |
| Ceza alanı bitiricisi | H | İleri | Bitiricilik, soğukkanlılık, topsuz alan | Ceza alanında son vuruş pozisyonu arar |
| Hareketli santrfor | H | İleri | Hız, topsuz alan, çeviklik, bitiricilik | Merkezden kanada ve tekrar merkeze koşu yapar |
| İkinci forvet | H | Destek | Pas, bitiricilik, karar verme, teknik | Ana santrforun arkasında bağlantı ve şut tehdidi olur |
| Ön direk hücumcusu | H | İleri | Hızlanma, kafa, topsuz alan, cesaret | Ortalarda ön direğe erken koşu yapar |
| Geri dönüş kanadı | K | Koruma | Dayanıklılık, pozisyon alma, müdahale, hız | Top kaybında bekle aynı koridora geri döner |

**Pozisyon kısaltmaları:** K: kaleci; ST: stoper; B: bek; O: merkez/ön libero/10 numara dâhil orta saha; K (rol tablosunda): kanat; H: forvet. Rol seçiminde ekran, aynı kısaltmanın kaleci ve kanat anlamlarını bağlam etiketiyle ayırır.

### 4.3 Rol uygunluğu

Rol uygunluğu, oyuncunun rolün temel niteliklerini ne ölçüde taşıdığını gösteren 0–100 aralığında bir tahmindir. Maç motorunun çözüm formülü değildir; motora uygunluk katsayısı ve onu oluşturan bileşenler aktarılır.

**Tasarım formülü:**

`RolUygunluğu = 100 × (0,70 × AğırlıklıNitelikOrt. + 0,20 × PozisyonAşinalığı/100 + 0,10 × DavranışUyumu)`

- `AğırlıklıNitelikOrt.`: rol tablosundaki ilgili niteliklerin 1–20 değerlerinin ağırlıklı ortalaması, 0–1’e normalize edilmiş.
- Nitelik ağırlıklarının toplamı 1’dir. Rol başına en az dört temel nitelik bulunur.
- `PozisyonAşinalığı`: oyuncunun seçilen pozisyondaki 0–100 deneyimi.
- `DavranışUyumu`: rolün istediği hareketlerle oyuncu talimatlarının çelişme düzeyinden türetilen 0–1 puanı.
- 75 ve üstü “çok uygun”, 60–74 “uygun”, 45–59 “idare eder”, 45 altı “riskli” görünür.
- Ekrandaki etiket öneridir. Kötü uygunluk, oyuncunun her maç kötü oynayacağı anlamına gelmez.
- Nitelik raporu belirsizse uygunluk da aralıkla verilir; örneğin “62–76, orta güven”.

## 5. Takım talimatları ve motor eşlemesi

### 5.1 Kaydırıcı kuralı

- Kullanıcı kaydırıcıyı 0–100 arasında ayarlar.
- Orta nokta 50’dir; 50 her zaman “nötr” anlamına gelmeyebilir. Bazı seçeneklerde nötr ayrı seçenek olarak bulunur.
- Kaydırıcının değeri tek başına sonuç garantisi değildir. Uygulama, olgunluk, rakip planı ve oyuncu özellikleriyle birlikte değerlendirilir.
- Kategorik bir talimat için kaydırıcı yanında seçim düğmesi kullanılabilir; ham ve normalize edilmiş değer birlikte kaydedilir.
- Her kaydırıcıda en az üç görünür durak bulunur: düşük, orta, yüksek. Kullanıcı tam değeri de girebilir.
- Öneri aralığı, mevcut kadroya göre gösterilir; otomatik düzeltme yapılmaz.

### 5.2 Talimat kataloğu

Aşağıdaki motor alan adları önerilen sözleşme adlarıdır. Maç motoru belgesinde nihai adlandırma sabitlenir; alanların anlamı korunur.

| Talimat | UI ölçeği / seçenek | Motor parametresi | 0–100 dönüşümü ve muhtemel etki |
|---|---|---|---|
| Topa sahip olma anlayışı | 0: doğrudan; 50: dengeli; 100: sabırlı | `possession_patience` | 0–1; kısa pas, destek açısı ve risk tercihine girdi |
| Pas uzunluğu | 0: kısa; 50: karışık; 100: uzun | `pass_length_bias` | `(değer-50)/50`; hedef mesafe ve direktlik eğilimi |
| Tempo | 0: yavaş; 50: dengeli; 100: hızlı | `tempo_intent` | 0–1; karar süresi, top dolaşımı ve risk temposu |
| Hücum genişliği | 0: dar; 50: dengeli; 100: geniş | `attack_width` | 0–1; yatay oyuncu dağılımı ve kanat kullanım sıklığı |
| Pres yoğunluğu | 0: geri çekil; 50: ölçülü; 100: yoğun | `press_intensity` | 0–1; baskıya katılan oyuncu sayısı ve baskı eşiği |
| Savunma çizgisi | 0: derin; 50: dengeli; 100: önde | `defensive_line_height` | 0–1; savunma başlangıç x koordinatı |
| Karşı pres | Kapalı / ölçülü / yoğun | `counterpress_intent` | 0 / 0,5 / 1; top kaybı sonrası kısa süreli baskı niyeti |
| Hızlı geçiş | Kapalı / dengeli / açık | `transition_speed` | 0–1; top kazanımından sonra ileri hareket ve ilk pas önceliği |
| Yavaş geçiş | Kapalı / dengeli / açık | `transition_control` | 0–1; top kazanımında yerleşim ve güvenli pas tercihi |
| Kanat organizasyonları | Çizgi / dengeli / iç koridor | `wing_route_bias` | -1…1; genişlik ve dış/yarı alan pas yönü |
| Merkezden hücum | 0: düşük; 50: dengeli; 100: öncelikli | `central_attack_bias` | 0–1; merkezde bağlantı ve dikey pas arama eğilimi |
| Kontra atak | Kapalı / seçici / sık | `counterattack_intent` | 0 / 0,5 / 1; rakip yerleşmeden hızlı ileri yönelme |
| Ofsayt tuzağı | Kapalı / ölçülü / sık | `offside_trap_intent` | 0–1; savunma hattı eş zamanlı öne çıkma isteği |
| Zaman geçirme | 0: asgari; 50: duruma bağlı; 100: yüksek | `time_waste_intent` | 0–1; oyunun durduğu anlarda yeniden başlama gecikmesi |
| Markaj yaklaşımı | Bireysel / bölgesel / karma | `marking_scheme` | Kategori; savunma eşleşme mantığına girdi |
| Rakibe özel markaj | Kapalı veya eşleşme listesi | `opponent_marking` | Oyuncu kimliği, hedef rakip kimliği, öncelik ve takip sınırı |
| Hücum geçiş riski | 0: güvenli; 100: riskli | `transition_risk` | 0–1; top kazanıldığında denenen pas/koşu riski |
| Savunma blok yüksekliği | 0: derin; 100: önde | `block_height` | 0–1; orta saha ve savunma hattı arası temel derinlik |
| Savunma blok genişliği | 0: dar; 100: geniş | `block_width` | 0–1; merkez koruma ile kenar alanı arasındaki tercih |
| Baskı tetikleyicisi | Kaleci pası / geri pas / kenar çizgisi / zayıf ayak | `press_triggers[]` | Seçilen olay etiketleri; baskı kararına bağlam sağlar |
| Top kazanma riski | 0: pozisyon koru; 100: müdahaleye çık | `challenge_risk` | 0–1; müdahaleye çıkma niyeti ve alan koruma dengesi |
| Hücumda oyuncu sayısı | 0: az; 100: çok | `attacking_commitment` | 0–1; hücum fazında ileri katılma niyeti |
| Kale vuruşu dağıtımı | Kısa / karışık / uzun | `goal_kick_route` | Kategori; ilk pas hedef koridoru |
| Taç kullanımı | Hızlı / güvenli / ileri | `throw_in_intent` | Kategori; yeniden başlama temposu ve hedef bölge |
| Hücum faul çizgisi | Düşük / dengeli / sert | `challenge_intensity` | 0–1; faul ve kart riskini etkileyen niyet girdisi |

### 5.3 Çakışan talimatlar

Taktik arayüzü çakışmaları tespit eder ve açıklama gösterir; arka planda iki ayarı sessizce birleştirmez.

| Çakışma örneği | Kullanıcıya gösterilecek anlam |
|---|---|
| Çok önde çizgi + sık uzun top | “Savunma arkası alan büyüyebilir; hızlı stoper ihtiyacı artar.” |
| Çok dar hücum genişliği + çizgide kal kanat talimatı | “Takım ve oyuncu talimatları farklı genişlik istiyor.” |
| Çok yüksek pres + düşük tempo | “Top rakipteyken yüksek efor, top sizdeyken uzun bekleyiş planlanıyor.” |
| Sürekli ileri çık + geride 1 oyuncu | “Top kaybında güvenlik sayısı düşük olabilir.” |
| Yoğun karşı pres + düşük kondisyon | “Planın efor yükü yüksek; son bölümde etkinlik düşebilir.” |
| Ofsayt tuzağı + derin savunma çizgisi | “Öne çıkma çağrısı ile hedef hat konumu uyuşmuyor.” |
| Dar blok + rakip kanatları boş bırakma | “Kenar orta tehdidine karşı alan verilebilir.” |
| Her iki kanadı da oyuncu talimatıyla boşaltma | “Hücumda genişlik kaynağı görünmüyor.” |
| Sabırlı oyun + sık kontra | “Top sizdeyken bekleme, topu kazanınca hızlı çıkma hedefleniyor.” |
| Uzun pas + yalnız kısa boylu hedef | “İlk uzun paslarda hava topu kaybı ihtimali artabilir.” |

### 5.4 Motor alanlarının davranış sözleşmesi

- `intent` alanları oyuncuya “niyet” verir, zorunlu eylem emretmez.
- Motor, niyeti oyuncunun karar verme, pas, hız, dayanıklılık, pozisyon alma ve diğer ilgili nitelikleriyle birlikte yorumlar.
- Bir talimatın etkisi rakip baskısı ve saha koşuluna göre değişebilir.
- Aynı talimat her maçta aynı sayıda pas, şut veya gol üretmez.
- Karşılıklı etkiler açıklama kaydına bağlanır: “genişlik artırıldı, rakip dar blok kurdu, kenar orta sayısı arttı”.
- Kaydırıcıyı 100 yapmak, parametrenin olumlu sonuç vereceği anlamına gelmez.
- Her talimat için motor girdisi, etkinlik payı ve olayla ilişkili güven değeri tutulur.
- Talimatın maçlık uygulanması beklenmediyse motor `instruction_conflict` veya `execution_shortfall` etiketi döndürür.

## 6. Oyuncu talimatları

Oyuncu talimatları, takım ayarını oyuncuya özel olarak daraltır veya değiştirir. Her talimat “varsayılan”, “daha az”, “daha çok” veya açık bir hedef konum seçeneğiyle sunulur.

| Talimat | Motor parametresi | Muhtemel etki |
|---|---|---|
| Daha dar/geniş konumlan | `player_width_override` | Oyuncunun yatay hedef koridorunu değiştirir |
| İleri çık/geride kal | `forward_commitment` | Hücum koşusu sıklığı ve geride kalma eğilimi |
| Çizgide kal/içe kat et | `lane_preference` | Dış koridor veya yarı alan hedefi |
| Topla ileri git | `carry_intent` | Top sürerek alan kat etme niyeti |
| Topu çabuk bırak | `release_speed` | Topu aldıktan sonra karar/aktarım önceliği |
| Riskli pas dene | `pass_risk` | İleri ve dar pas deneme eğilimi |
| Güvenli pas yap | `pass_safety` | Top kaybı riskini azaltan hedef seçimi |
| Şut ara/şutu ertele | `shooting_intent` | Şut kararı eşiği niyeti |
| Ceza alanına koş | `box_run_intent` | Hücumda ceza alanına katılma |
| Ceza alanı dışında kal | `box_positioning` | İkinci top ve geri pas alanında bekleme |
| Rakip savunma arkasına koş | `run_in_behind` | Savunma çizgisinin arkasına koşu |
| Top almaya yaklaş | `come_short` | Top ayağa gelsin diye derine yaklaşma |
| Rakip kaleciye baskı yap | `keeper_press` | Kaleciye pas geldiğinde baskı tetikleme |
| Presi tetikle | `press_trigger_override` | Seçili rakip veya alıcıya baskı başlatma |
| Markaj hedefi | `mark_target` | Rakip oyuncu kimliğiyle eşleşme |
| Alanı koru | `hold_zone` | Pozisyonunu bırakmama niyeti |
| Daha sert mücadele et | `challenge_intensity` | Müdahale yoğunluğu; faul/kart riski de taşır |
| Müdahaleden kaçın | `challenge_avoidance` | Temas riskini düşürme, alanı koruma |
| Ortayı erken aç | `cross_timing` | Daha derin veya erken orta denemesi |
| Ortayı çizgiye inince aç | `cross_timing` | Son çizgiye yaklaşınca orta deneme eğilimi |
| Orta hedefi | `cross_target_zone` | Ön direk, merkez, arka direk veya geriye çıkarma |
| Rakip ayağını kapat | `show_direction` | Savunma yaklaşma açısını değiştirir |
| Topu tut/çabuk dağıt | `keeper_release_speed` | Kaleci yeniden başlama temposu |
| Kısa/uzun dağıt | `keeper_distribution_length` | Kalecinin hedef mesafesi |
| Hücumda konumunu değiştir | `attacking_slot_override` | Hücum dizilişindeki ayrı hedef konum |
| Savunmada konumunu değiştir | `defending_slot_override` | Savunma dizilişindeki ayrı hedef konum |

**Talimat çakışma önceliği**

1. Açık oyuncu talimatı ilgili oyuncu için takım talimatını daraltır.
2. Rol ve görev, oyuncu talimatının hangi bağlamda uygulanacağını belirler.
3. Diziliş konumu başlangıç hedefidir; karar sırasındaki hareketi tek başına kilitlemez.
4. Kart, sakatlık veya yorgunluk gibi maç koşulları motorun eylem seçimini etkileyebilir.
5. Rakip özel markajı, aynı oyuncuya ait genel alan koruma tercihiyle çakışırsa eşleşme önceliği kullanıcıya gösterilir.
6. Taktik ekranı her çakışmayı küçük simgeyle işaretler; maç raporu etkili çakışmaları olayla ilişkilendirir.

## 7. Markaj ve rakibe özel plan

### 7.1 Markaj biçimleri

| Biçim | Tanım | Yarar | Risk |
|---|---|---|---|
| Bireysel | Savunmacı bir rakip oyuncuyla eşleşir | Tehlikeli oyuncunun top almasını zorlaştırabilir | Savunmacı alanını terk eder, eşleşme bozulabilir |
| Bölgesel | Oyuncu kendi bölgesini ve sorumluluk alanını korur | Hat yapısı daha kolay korunur | Rakip oyuncu iki alan arasında serbest kalabilir |
| Karma | Temel savunma bölgesel, seçili hedefler bireysel | Tehditlere özel cevap verirken blok korunur | Fazla eşleşme karmaşa ve boşluk yaratır |

### 7.2 Rakip eşleşme kaydı

Her eşleşme en az şu alanları taşır:

- Kendi oyuncu kimliği veya “en uygun oyuncuyu seç” kuralı.
- Rakip hedef kimliği.
- Eşleşme önceliği: düşük, orta, yüksek.
- Takip sınırı: kendi bölgesi, yarı saha, tüm saha.
- Top rakipteyken hedeflenen yaklaşma mesafesi.
- Rakip hedef yedeklenirse yeniden eşleşme kuralı.
- Eşleşmenin güven seviyesi ve rapor kaynağı.

Bir oyuncuyu maç boyunca tüm sahada takip etmek varsayılan değildir. Plan, “rakibi etkisizleştirme” kadar kendi takım yapısının bozulma riskini de göstermelidir.

## 8. Duran top organizasyonları

Duran top arayüzü hücum ve savunma için ayrı düzen tutar. Her rutin, belirli bir yeniden başlama türünde kullanılabilecek oyuncu görevlerini, hedef bölgesini ve uygulama sıklığını tanımlar.

### 8.1 Desteklenen yeniden başlama türleri

**Hücum**

- Sol ve sağ korner.
- Sol ve sağ geniş serbest vuruş.
- Merkezî serbest vuruş.
- Kısa pasla kullanılan serbest vuruş.
- Hücum autu: kendi yarı saha çıkışı, orta saha ve hücum üçte biri.
- Penaltı atıcısı ve yedek sırası.

**Savunma**

- Sol ve sağ korner.
- Merkezî ve geniş serbest vuruş.
- Kısa pasla başlayan serbest vuruş savunması.
- Kendi yarı sahasında ve hücum bölgesinde rakip autu.
- Kaleci dağıtımı ve savunma ikinci top yerleşimi.

### 8.2 Hücum rutinleri

Her tür için en fazla üç rutin tanımlanır. Rutinlerin kullanım yüzdeleri toplamı 100 olmalıdır; yeni rutin eklenince arayüz diğer yüzdeleri oransal olarak düzenlemeyi teklif eder.

| Rutin adı | Hedef | Temel hareket | Kullanılabilecek görev |
|---|---|---|---|
| Yakın direk koşusu | Ön direk | Bir oyuncu ilk alana koşar, ikinci oyuncu sektirmeyi arar | Ön direk hücumcusu, ceza alanı bitiricisi |
| Merkez yığılması | Ceza yayı/penaltı noktası | Hava tehdidi merkezde, bir oyuncu geri pas alanında | Hedef santrfor, ikinci forvet |
| Arka direk saldırısı | Arka direk | Başlangıçta gizlenen oyuncu uzak alana koşar | Hava tehdidi, ileri bek |
| Kısa korner | Köşe çevresi | İki oyuncu kısa pasla savunmayı dışarı çeker | Yaratıcı kanat, pas istasyonu |
| Geriye çıkarma | Ceza yayı | İlk hedefler savunmayı derine çeker, pas geri çıkarılır | Derin kurucu, ceza alanına koşucu |
| Doğrudan vuruş | Kaleyi hedefle | Serbest vuruşta doğrudan şut | Duran top kullanıcısı |
| Duvar üstü pası | Yarı alan | Kısa pasla duvarın çevresinden şut/pas | Teknik oyuncu, pasör stoper |
| Taçtan içeri servis | Ceza alanı kenarı | Uzun taç ikinci top hedefler | Hedef santrfor, hava tehdidi |

### 8.3 Hücum görevleri

- Duran top kullanıcısı.
- İlk hedef.
- Ön direk koşucusu.
- Merkez hedefi.
- Arka direk hedefi.
- Kaleci önü perde alanı.
- Ceza yayı ikinci top oyuncusu.
- Geride kalan geçiş savunmacısı.
- Kısa pas seçeneği.
- Geri pas bağlantısı.

Görevler nitelik ve uygunluğa göre önerilir. Otomatik seçim, kullanıcının mevcut atamasını silmeden önce onay ister.

### 8.4 Savunma düzenleri

| Savunma seçeneği | Uygulama |
|---|---|
| Alan savunması | Belirlenen oyuncular koridorları ve hedef bölgeleri tutar |
| Adam paylaşımı | Oyuncular seçilen rakipleri takip eder |
| Karma savunma | En güçlü hava tehditleri bireysel, diğer alanlar bölgesel |
| Önde oyuncu bırak | Rakibin tüm oyuncularla yüklenmesini sınırlar, geride savunma sayısını azaltır |
| Tüm oyuncular geride | Ceza alanı savunmasını güçlendirir, hızlı çıkış oyuncusu bırakmaz |
| Kaleci alanı | Kalecinin çıkış alanı ve hava topu müdahale niyeti belirlenir |

Savunma görevleri:

- Ön direk koruyucusu.
- Arka direk koruyucusu.
- Merkez alan savunmacısı.
- Adam markajı hedefi.
- Kaleci önü oyuncusu.
- İkinci top toplayıcısı.
- Çıkış oyuncusu.
- Duvar oyuncusu.
- Serbest güvenlik oyuncusu.

### 8.5 Duran top uyumu

Duran top uygunluğu, düzenli antrenman ve oyuncunun ilgili nitelikleriyle artar. Önerilen hazırlık katsayıları:

`DuranTopHazırlığı = 0,50 × KullanıcıDüzeni + 0,30 × SorumluOyuncuYetkinliği + 0,20 × TaktikOlgunluğu`

Bu puan doğrudan gol olasılığı değildir. Motor; orta/vuruş becerisi, hava tehdidi, markaj, kalecilik ve maç anını ayrıca değerlendirir.

## 9. Maç içi yönetim

Maç içi ekran, teknik direktörün verdiği kararların ne zaman etkinleşeceğini ve hangi değişiklikle ilişkili olduğunu gösterir. Maç motoru, maç içinde oluşmuş olayları aynı anda ve gizlice yeniden hesaplamaz; yeni karar yürürlük zamanında uygulanır.

### 9.1 Beş değişiklik

- Bir maçta en fazla 5 oyuncu değişikliği yapılabilir.
- Olağan oyun akışında en fazla 3 değişiklik penceresi kullanılır.
- Devre arası değişikliği, oyun durduğu için pencere sayısını tüketmez.
- Turnuva kurallarında uzatma için ek değişiklik hakkı varsa yarışma tanımı bu hakkı açıkça sağlar.
- Değişiklik sayısı ve pencere sayısı yarışma kurallarından gelir; maç motoruna bu limitler maç başlamadan aktarılır.
- Oyuncu çıkışı, sakatlık veya kırmızı kart sonrası kadro sayısı ve kullanılabilir oyuncular yeniden doğrulanır.
- Kural dışı otomatik değişiklik çalıştırılmaz; arayüz “değişiklik hakkı yok” uyarısı verir.

### 9.2 Tetikleyici-kural sistemi

Kural, koşul, eylem, öncelik ve devre dışı kalma ölçütünü içerir.

| Koşul | Örnek | Eylem |
|---|---|---|
| Dakika aralığı | 65–75 arası | Hedef oyuncu yorgunsa değiştir |
| Skor farkı | 70. dakikada geride | Hücum görevi daha yüksek oyuncuyu al |
| Kondisyon | Oyuncu kondisyonu %45 altı | Önceden seçilmiş yedekle değiştir |
| Kart durumu | Savunmacı sarı kartlı, 55. dakika sonrası | Daha düşük agresiflikli oyuncuya geç |
| Sakatlık | Oyuncu maç içinde sakatlandı | Aynı mevki yedeğini kullan |
| Rol performansı | Belirli rolde uygunluk düşük, performans puanı eşiğin altında | Rolü değiştir veya oyuncuyu değiştir |
| Skor koruma | 80. dakika sonrası önde | Orta saha oyuncusunu savunma göreviyle al |
| Skor arama | 75. dakika sonrası beraberlik | Hücum genişliğini ve ileri çıkışı yükselt |
| Rakip değişikliği | Rakip belirli kanada oyuncu aldı | O kanat eşleşmesini güncelle |

Kurallar sıraya konur. Aynı dakikada birden fazla kural tetiklenirse:

1. Sakatlık ve sakatlık riski kuralları.
2. Kırmızı kart veya kadro uygunluğu.
3. Kullanıcı önceliği.
4. Skor/dakika koşulu.
5. Kondisyon veya performans koşulu.

Kural sistemi maçtan önce her değişikliği otomatikleştirebilir; teknik direktör “önce onay iste” seçeneğini kullanabilir. Otomatik kurallar, kullanıcının doğrudan maç içi kararını geçersiz kılmaz.

### 9.3 Canlı taktik değişikliği

Maç içinde değiştirilebilir alanlar:

- Takım talimatları.
- Bir veya daha fazla oyuncunun rolü/görevi.
- İki dizilişin hedef konumları.
- Markaj eşleşmeleri.
- Baskı tetikleyicileri.
- Duran top görevleri.
- Değişiklik kuralları.
- Tempo, genişlik, çizgi ve geçiş ayarları.

Her canlı değişiklikte arayüz şu bilgileri gösterir:

- Değişikliğin uygulanacağı ilk oyun durumu.
- Hangi parametrelerin değiştiği.
- Takım olgunluğunun yeni talimata ne ölçüde hazır olduğu.
- Tahmini rol uygunluğu ve hatlar arası denge değişimi.
- Efor veya açık alan riski.
- Önceki ayara dönme seçeneği.

Canlı değişiklik, taktik olgunluğunu anında artırmaz. Takımın yeni plana alışma maliyeti küçük de olsa kaydedilir; maç içi kısa vadeli uygulama gücü mevcut tecrübe ve oyuncu karar kalitesiyle sınırlıdır.

### 9.4 Devre arası konuşması ve kenar talimatları

Devre arası konuşması, grup veya oyuncu seçimine yöneliktir. Seçenekler sonuç garantisi vermez; oyuncu kişiliği, maç performansı ve teknik direktör ilişkisiyle birlikte değerlendirilir.

- Takıma sakin güven verme.
- Belirli bir standardı hatırlatma.
- İlk yarıdaki sorunu somut biçimde hedefleme.
- İyi performansı övme.
- Düşük mücadeleyi eleştirme.
- Bir oyuncuya bireysel güven verme.
- Düşük performanslı oyuncuyu uyarma.
- Konuşma yapmama.

Kenar talimatları kısa süreli oyun niyetini etkiler. Her talimatın etkin süresi varsayılan olarak 8–12 dakikadır; oyuncu talimatını veya maçlık planı kalıcı olarak değiştirmez.

Örnek kenar talimatları:

- Top kaybında ilk pas seçeneğini kapat.
- Topa sahipken sabırlı pas yap.
- Savunma çizgisini geri al.
- Rakip bek top aldığında baskıyı tetikle.
- Hücumda iki dış koridoru kullan.
- Şut fırsatı oluşunca gecikme.
- Uzun pas sonrası ikinci topa yaklaş.

Kenar talimatlarının başarısı maç sonrası olay etiketleriyle raporlanır.

## 10. Taktik uyum ve olgunluk

### 10.1 Pozisyon aşinalığı

Pozisyon aşinalığı her oyuncu ve pozisyon çifti için 0–100 aralığında ayrı tutulur. Kaleci, stoper, bek, merkez orta saha, kanat ve forvet gruplarının her biri kendi değerine sahiptir; tek bir genel “pozisyon uyumu” bütün alanların yerine geçmez.

- Maçta o pozisyonda oynamak aşinalığı artırır.
- O pozisyona yönelik bireysel ve takım antrenmanı artışı destekler.
- Oyuncunun doğal becerileri, aşinalığın ne hızda kazanılacağını belirler.
- Aynı maç içinde iki pozisyon arasında sık kaydırma kısa dönem uyum kaybı yaratabilir.
- Aşinalık, rol uygunluğundan ayrıdır. Oyuncu doğru pozisyona aşina olup rol için yetersiz olabilir.
- Yeni mevkideki belirsizlik UI’da “düşük/orta/yüksek” ve sayısal değerle gösterilir.

### 10.2 Taktik olgunluğu

Takımın taktik olgunluğu, belli bir planı uygulama alışkanlığıdır. 0–100 aralığındadır. Planın bütün ayarları için ortak bir temel değer ve alt bileşenler için uzmanlık tutulur:

- Diziliş ve mesafe alışkanlığı.
- Hücum çıkış düzeni.
- Savunma baskı davranışı.
- Geçiş tepkisi.
- Duran top organizasyonu.
- Planı uygulayan oyuncu grubuyla birliktelik.

**Haftalık artış taslağı:**

`Artış = AntrenmanDakikası × AntrenörUzmanlığı × Devamlılık × TakımUyumu × (1 - Olgunluk/120)`

Değerler son aşamada 0–100 arasında tutulur. Formül denge testleriyle kalibre edilir; tek haftada 2–5 puandan fazla artış olağan sayılmaz.

**Değişiklik maliyeti**

- Küçük talimat ayarı: 0–2 puanlık geçici uygulama sürtünmesi.
- Bir hat oyuncusunun rolünü değiştirme: ilgili hücum veya savunma alt bileşeninde 1–4 puanlık kısa süreli düşüş.
- Yeni dizilişe geçme: diziliş ve hat mesafesi alt bileşeninde 3–8 puanlık düşüş.
- Hücum ve savunma şekillerini birlikte değiştirme: iki bileşen için ayrı maliyet.
- Üç maç içinde tekrar tekrar plan değiştirme: devamlılık katsayısı düşer.
- Uzun süre kullanılan paket, değişiklikten sonra temel olgunluğunu tümden kaybetmez; eski plana dönmek kısmi geri kazanım sağlar.

### 10.3 Takım dengesi ve akışkanlığı

Takım dengesi; oyuncu görevleri, hat mesafeleri ve top kaybında geride kalan oyunculara bakar. Akışkanlık, oyuncuların birden fazla bölgede bağlantı kurabilme ve görev değişimlerini uygulama kabiliyetini özetler. İki gösterge birbirine eşit değildir.

**Denge bileşenleri**

| Bileşen | Ağırlık |
|---|---:|
| Hücum/savunma görev dağılımı | %25 |
| Hatlar arası yatay/dikey mesafe | %25 |
| Top kaybında kalan güvenlik oyuncusu | %20 |
| Merkez ve kanat koridorlarının kapsanması | %15 |
| Rol ve oyuncu talimatı uyumu | %15 |

Önerilen gösterim:

`TakımDengesi = 0,25×GörevDağılımı + 0,25×Mesafe + 0,20×Güvenlik + 0,15×KoridorKapsama + 0,15×TalimatUyumu`

Tüm alt değerler 0–100’dür.

**Akışkanlık göstergeleri**

- Takım çizgileri arasındaki destek mesafesi.
- Oyuncu rollerinin benzer davranışlara aşırı yığılmaması.
- Hücumda en az iki pas seçeneği sunan oyuncu sayısı.
- Rakip baskısına göre yer değiştirebilen oyuncu sayısı.
- Oyuncuların birbirlerinin alanını kapatma olasılığı.

Dengeli olmak her zaman en iyi seçim değildir. Düşük denge puanı kullanıcının planını kilitlemez; hangi bölgede hangi riski kabul ettiğini belirtir.

## 11. Rakip analizi ve karşı önlem

### 11.1 Rakip parmak izi raporu

Rakip raporu gözlem ve güven seviyesini ayrı gösterir. Az izlenmiş rakip için tek ve kesin sayı yerine aralık sunulur.

| Parmak izi alanı | Ölçülen bilgi |
|---|---|
| Pres | Başlangıç bölgesi, yoğunluk aralığı, tetikleyiciler |
| Savunma hattı | Derinlik aralığı, öne çıkma eğilimi |
| Genişlik | Dar/orta/geniş blok tercihi |
| Tempo | Hücum temposu ve yeniden başlama hızı |
| Ana saldırı yönü | Sol, merkez, sağ veya karma oranlar |
| Geçiş tercihi | Top kazanımından sonra hızlı çıkış sıklığı |
| Pas uzunluğu | Kısa/orta/uzun pas dağılımı |
| Markaj biçimi | Bölgesel, bireysel veya karma işaretleri |
| Duran top tehdidi | Kullanıcı, hedef bölgesi, ikinci top düzeni |
| Kadro esnekliği | Aynı oyuncuların farklı mevkilere kayması |

Her gözlem şu alanları taşır:

- Örneklem maç sayısı.
- Gözlem tarihleri.
- Rakiplerin güç aralığı.
- Güven düzeyi: düşük, orta, yüksek.
- Son gözlem yaşı.
- Tahmini değer aralığı.
- Rapora katkı sağlayan scout niteliği.

### 11.2 Rakibin bizim taktiğimizden iz çıkarması

Rakip teknik direktör, kullanıcının son maçlarından taktik parmak izi oluşturur. Her maçın katkısı rakibin izleme seviyesi ve maç tazeliğiyle ağırlıklandırılır.

Örnek basit çıkarım:

`Ağırlık_i = İzlemeGüveni_i × exp(-MaçYaşı_i / 8)`

`Parmakİzi = AğırlıklıOrtalama(SonN maç, Ağırlık_i)`

- Varsayılan `N=5`; teknik direktörün analiz yeteneği ve kulüp gözlem ağıyla 3–10 maç aralığında değişebilir.
- Son 5 maç içinde farklı planlar kullanılmışsa her paket ayrı kümeye alınır.
- Bir plan yalnızca 1 maçta görünmüşse rakip “yeni deneme olabilir” uyarısı alır.
- 3 veya daha fazla benzer maçta görülen davranış “muhtemel alışkanlık” sayılır.
- Planın değiştiği maçlarda rakip eski gözlemi tamamen silmez; gözlem yaşı ağırlığı düşürür.
- Yedek oyuncu ve maç içi ayarları rapor kalitesini artırır ancak kesin bilgi sağlamaz.
- Rakibin taktik zekâsı, kişiliği ve scout seviyesi modelin doğru çıkarım yapma olasılığını değiştirir.

### 11.3 Hata payı ve YZ teknik direktör profili

Rakip YZ her gözlemi kesin gerçek kabul etmez.

| YZ/izleme seviyesi | Taktik çıkarım doğruluğu | Tipik hata |
|---|---:|---|
| Zayıf | %45–60 | Tek maçtan aşırı genelleme, yanlış koridor seçimi |
| Orta | %60–75 | Genel planı bulur, oyuncu görevinde yanılabilir |
| İyi | %75–88 | Birkaç maçlık örüntüyü ve maç içi geçişleri ayırır |
| Seçkin | %85–94 | Rakip davranışını ve plan değişim koşullarını tahmin eder |

Bu değerler her karar için garanti oranı değildir; bot simülasyonunda denge hedefidir. YZ kişiliği seçimi etkiler:

- **Tedbirli:** güven seviyesi düşükse büyük plan değişikliği yapmaz.
- **Cesur:** tahminine göre radikal karşı önlem seçebilir; yanlış okumada daha çok zarar görebilir.
- **Uyarlamacı:** maç içinde erken kanıta göre ayarları değiştirebilir.
- **Gelenekçi:** kendi uzun dönem planına sadık kalır.
- **Analitik:** küçük ama hedefli ayarlara yönelir.
- **İnatçı:** başarılı sonuç alsa da başarısız sonuç alsa da planı daha az değiştirir.

### 11.4 Karşı önlem matrisi

| Rakip parmak izi | Olası karşı önlem | Beklenen yarar | Olası bedel |
|---|---|---|---|
| Yüksek ve önde pres | Daha uzun ilk pas, kaleciyi serbest bırak, üçüncü oyuncu bağlantısı | İlk baskı hattını aşma | Topun geri kazanılması zorlaşabilir |
| Yüksek savunma çizgisi | Savunma arkası koşu, erken dikey pas | Derin alanı kullanma | Ofsayt ve pas kaybı riski |
| Çok derin blok | Genişliği artır, sabırlı dolaş, ceza yayı desteği | Savunmayı yatay açma | Hızlı kontra fırsatları azalabilir |
| Dar savunma bloğu | Kanat değiştir, çizgi oyuncusu kullan | Dış koridorda boşluk bulma | Orta kalitesi ve ikinci top belirleyici olur |
| Sağ kanattan yoğun hücum | Sol tarafı koru, hücum çıkışını zayıf kanada yönlendir | Rakip ana silahını sınırla | Güçlü kanattaki baskı tamamen kesilmeyebilir |
| Uzun top ve hedef santrfor | Hava tehdidine uygun stoper, ikinci top orta sahası | İlk ve ikinci top savunmasını destekleme | Arkaya koşan oyunculara alan kalabilir |
| Sık kontra | Hücumda daha çok güvenlik oyuncusu bırak | Top kaybı sonrası koruma | Ceza alanına daha az oyuncu girer |
| Bireysel markaj | Oyuncu rotasyonu, konum değişimi, kısa duvar pası | Markaj eşleşmesini bozma | Pas uyumu ve alışkanlık gerektirir |
| Sık merkez hücumu | Dar merkez koruması, rakibi dış koridora yönlendirme | Şut alanını kapatma | Kanat ortaları için alan bırakılır |
| Sık kanat ortası | Geniş savunma eşleşmesi, arka direk koruyucusu | Orta hedefini karşılayabilme | Merkez koridoru boşalabilir |
| Sık karşı pres | Daha çabuk pas, ters kanada yön değişimi | İlk baskı yığılmasını aşma | Teknik hata ve top kaybı artabilir |
| Duran top ağırlıklı hücum | Hava savunması, kaleci alanı ve çıkış oyuncusu düzeni | Tehlikeli rutini sınırlama | Açık oyun savunması farklılaşmaz |

Karşı önlemler öneri olarak görünür. Teknik direktör tek bir ayarı uygulayabilir veya öneriyi tamamen reddedebilir. YZ’nin de bütün önerileri uygulaması zorunlu değildir.

## 12. Taktik antrenman bağlantısı

Haftalık antrenman planı, taktik olgunluğunun ilgili alt bileşenlerine katkı verir. Antrenman yükü, oyuncu kondisyonu ve sakatlık sistemi ayrı belgelerde tanımlanır; taktik modülü yalnızca gerçekleşen antrenman dakikalarını ve uzmanlık katsayısını okur.

| Çalışma türü | Artırdığı olgunluk bileşeni | İkincil kazanç |
|---|---|---|
| Diziliş yerleşimi | Hat mesafesi, pozisyon alışkanlığı | Denge |
| Pas açıları | Hücum çıkışı, destek konumu | Kısa pas uyumu |
| Pres koordinasyonu | Pres tetikleyicisi, hat birlikteliği | Karşı pres |
| Geçiş oyunu | Top kazanımı/kaybı tepkisi | Hızlı çıkış veya geri yerleşme |
| Kanat hücumu | Dış koridor koşusu ve orta bağlantısı | Genişlik uyumu |
| Merkez kombinasyonu | Üçgen ve ara pas desteği | Merkezden hücum |
| Savunma hattı | Hat eş zamanlılığı | Ofsayt tuzağı uygulama |
| Duran top hücumu | Belirli rutinler ve görev eşleşmesi | Kullanıcı-rol uyumu |
| Duran top savunması | Alan/markaj paylaşımı | Kaleciyle savunma koordinasyonu |
| Maç planı provası | Seçilen paketin genel olgunluğu | Maç öncesi hazırlık |
| Rakip planı provası | Rakip raporuna karşı karşı önlem | Plan esnekliği |
| Görüntü/olay inceleme | Hata örüntüsü farkındalığı | Oyuncu talimatı uyumu |

**Antrenman katkı kuralları**

- Bir haftada 5 taktik seansı önerilen üst sınırdır; fazlası kondisyon, teknik veya dinlenme süresini azaltır.
- Tek taktik başlığına ayrılan zaman o başlığın kazanımını artırır; farklı başlıklara çok az süre dağıtmak geniş ama yavaş ilerleme sağlar.
- Antrenörün taktik uzmanlığı `AntrenörUzmanlığı=0,5–1,2` katsayısıyla artışı etkiler.
- Kadro değişimi, sakatlık ve rol değişikliği takım uyumunu etkiler; olgunluğu sıfırlamaz.
- Oyuncu, antrenmanda bulunmadıysa o seansın bireysel kazanımını alamaz.
- Yedek ve genç oyuncular da taktik çalışabilir; ilk on birde yer almamak öğrenmeyi durdurmaz.
- Duran top rutinleri ayrı alt olgunluk değeri tutar.
- Antrenman ekranı “bu hafta +3,6 puan” gibi tahmin gösterir; kesin sonuç katılım ve yük hesaplandıktan sonra verilir.

## 13. Taktik bilgisi ve maç sonrası açıklama

Maç sonrası “Neden böyle oldu?” raporu, sonuçtan geriye doğru uydurulmuş tek neden sunmaz. Maç motorunun olay etiketlerini, taktik paketi sürümünü ve açıklama güvenirliğini kullanır.

### 13.1 Rapor başlıkları

- **Gol yenen koridor:** Sol, merkez, sağ veya duran top.
- **Pres kırıldı mı?:** Kaç kez denendi, kaç kez rakip bir sonraki hatta geçti.
- **Savunma arkası:** Rakip kaç kez savunma çizgisinin arkasına koşu buldu.
- **Hücum çıkışı:** Takım ilk baskı hattını hangi pas veya taşıma yöntemiyle geçti.
- **Şans kaynağı:** Kanat ortası, merkez pası, geçiş, duran top, ikinci top.
- **Rol performansı:** Rol davranışları ne sıklıkla gerçekleşti; bunu yapan oyuncu kimdi.
- **Talimat uygulaması:** Takım niyeti ile maçtaki uygulama arasındaki fark.
- **Maç içi değişikliğin etkisi:** Değişiklikten önce ve sonra ilgili olayların değişimi.
- **Rakip uyarlaması:** Rakibin hangi planının etkili olduğu ve kanıt düzeyi.
- **Kondisyon/taktik uyumu:** Yüksek eforlu talimatın hangi dakikalarda aksadığı.

### 13.2 Örnek açıklama kartları

| Başlık | Örnek metin | Kanıt |
|---|---|---|
| Pres | “Rakip 4 kez ilk baskı hattınızı geçti; 3 geçiş de merkezden oldu.” | 8 pres sekansı, orta güven |
| Kanat savunması | “Yedi orta girişinin beşi sağ koridordan geldi. Sağ bek, hücumda ileri çıktığında arkasında boşluk kaldı.” | 7 hücum, yüksek güven |
| Hücum genişliği | “Genişliği artırdınız; sol kanattan 6 giriş oldu. Ancak merkezde yalnızca 1 oyuncu ceza alanına girdi.” | 9 hücum sekansı, orta güven |
| Geçiş | “Hızlı çıkış talimatı 5 top kazanımında devreye girdi. İkisinde ilk pas ileri ulaştı.” | 5 top kazanımı, orta güven |
| Duran top | “Köşe vuruşlarında arka direğe 4 servis yapıldı, hedef oyuncu 2 kez topa dokundu.” | 4 korner, orta güven |

Açıklama güveni düşükse dil “olmuş olabilir” veya “sınırlı örneklem” şeklinde temkinli olur. Az sayıda olaydan kesin hüküm çıkarılmaz.

### 13.3 Maçtan maça kıyas

- Kullanıcı son 5 maçta aynı rapor başlıklarını izleyebilir.
- Her başlıkta olay sayısı, olay başına başarı oranı ve güven aralığı görünür.
- Taktik değiştirilen maçlar grafikte işaretlenir.
- Oyuncu değişikliği ve kırmızı kart gibi bağlamlar filtreden çıkarılabilir.
- Bir maçtaki tek sonuç, taktiğin iyi veya kötü olduğu kanıtı olarak sunulmaz.
- Maç raporu taktik önerisi sunabilir; “bu ayarı değiştir” düğmesi kullanıcı kararıyla çalışır.

## 14. Altı taktik şablonu

Şablonlar başlangıç noktasıdır. Her biri hücum/savunma dizilişi, rol dağılımı ve takım talimatlarıyla gelir. Kullanıcı kadro ve rakibe göre değişiklik yapar.

### 14.1 Yüksek pres

| Alan | Önerilen başlangıç |
|---|---|
| Hücum şekli | 4-3-3’e yakın, iki geniş hücumcu |
| Savunma şekli | 4-1-4-1’e yakın, ön hat önde |
| Tempo | 65–80 |
| Pas uzunluğu | 35–50 |
| Pres yoğunluğu | 75–90 |
| Savunma çizgisi | 70–85 |
| Karşı pres | Yoğun |
| Hücum genişliği | 55–75 |
| Gereken profil | Dayanıklılığı, hızlanması ve karar kalitesi yüksek ön hat; hızlı stoper; alan kaplayan orta saha |
| Güçlü yön | Rakip ilk pasını zorlar, hata ve yakın top kazanımı yaratabilir |
| Zayıf yön | Savunma arkasında alan bırakır; yüksek efor yorgunluk ve kart riskini artırır |
| Dikkat | Yavaş stoper ve düşük kondisyonlu kanat oyuncusuyla çizgi derinliği gözden geçirilmeli |

### 14.2 Kontra atak

| Alan | Önerilen başlangıç |
|---|---|
| Hücum şekli | 4-4-1-1 veya 4-2-3-1’e yakın |
| Savunma şekli | Orta/derin blok |
| Tempo | Top kazanımında 75–90 |
| Pas uzunluğu | 55–75 |
| Pres yoğunluğu | 35–55 |
| Savunma çizgisi | 25–45 |
| Hızlı geçiş | Açık |
| Kontra atak | Sık |
| Gereken profil | Hızlı forvet, ilk pası atabilen orta saha, alan savunabilen stoperler |
| Güçlü yön | Rakibin öne çıkan oyuncularının arkasındaki alanı kullanabilir |
| Zayıf yön | Top rakipte uzun süre kalabilir; önde yalnız kalan santrfor bağlantısız kalabilir |
| Dikkat | Topu kazanan oyuncunun ilk pas kalitesi ve ileri koşu zamanlaması kritik |

### 14.3 Topa sahip olma

| Alan | Önerilen başlangıç |
|---|---|
| Hücum şekli | 4-3-3 veya 3-2-4-1’e dönüşen esnek yapı |
| Savunma şekli | 4-1-4-1 veya 4-4-2 blok |
| Tempo | 35–55 |
| Pas uzunluğu | 20–40 |
| Hücum genişliği | 55–75 |
| Topa sahip olma anlayışı | Sabırlı |
| Pres yoğunluğu | 50–70 |
| Gereken profil | Pas, ilk kontrol, görüş ve soğukkanlılığı yüksek oyuncular; pozisyon disiplinli savunma |
| Güçlü yön | Oyunun temposunu ve topun nerede dolaştığını kontrol etmeye yardım eder |
| Zayıf yön | Derin blok karşısında üretim yavaşlayabilir; top kaybında karşı pres veya güvenlik gerekir |
| Dikkat | Yalnızca yüksek topa sahip olma hedefi, kaliteli şans üretme garantisi değildir |

### 14.4 Kanat odaklı hücum

| Alan | Önerilen başlangıç |
|---|---|
| Hücum şekli | 4-4-2 veya iki geniş hücumcu içeren 4-3-3 |
| Savunma şekli | 4-4-2 |
| Hücum genişliği | 75–95 |
| Kanat organizasyonu | Çizgi veya çakışan bek |
| Pas uzunluğu | 45–60 |
| Tempo | 55–70 |
| Gereken profil | Orta kalitesi, dayanıklılığı ve hızlanması yüksek kanat; hava tehdidi olan forvet |
| Güçlü yön | Rakibi yatay açabilir, ceza alanına servis ve ikinci top üretebilir |
| Zayıf yön | Merkez daralabilir; rakibin arka direk savunması ve hava hâkimiyeti bu planı sınırlar |
| Dikkat | Her iki bek ileri çıkıyorsa top kaybında geride kalan oyuncu sayısı kontrol edilmeli |

### 14.5 Derin blok

| Alan | Önerilen başlangıç |
|---|---|
| Hücum şekli | 4-4-1-1 veya 5-4-1’e yakın |
| Savunma şekli | Derin ve kompakt blok |
| Savunma çizgisi | 15–35 |
| Blok genişliği | 30–50 |
| Pres yoğunluğu | 20–45 |
| Geçiş | Seçici hızlı çıkış |
| Zaman geçirme | Skora/dakikaya bağlı |
| Gereken profil | Pozisyon alma, markaj ve dayanıklılığı iyi savunma; hızlı çıkış oyuncusu |
| Güçlü yön | Merkez alanı ve savunma arkası mesafesini koruyabilir |
| Zayıf yön | Uzun süre baskı altında kalabilir; ceza alanı çevresinde şut ve orta sayısı artabilir |
| Dikkat | Blok çok dar ise rakip dış koridorlardan rahat orta bulabilir |

### 14.6 Uzun top

| Alan | Önerilen başlangıç |
|---|---|
| Hücum şekli | 4-4-2 veya 4-2-3-1 |
| Savunma şekli | Orta blok |
| Pas uzunluğu | 75–95 |
| Tempo | 55–75 |
| Topa sahip olma anlayışı | Direkt |
| İkinci top desteği | Merkez orta saha ve ikinci forvet yakın |
| Gereken profil | Hava topu ve top saklama becerisi olan hedef santrfor; ikinci topu toplayan orta saha; uzun pas kalitesi |
| Güçlü yön | Baskıdan doğrudan çıkabilir, rakip savunmayı hızla geriye koşturabilir |
| Zayıf yön | İlk top kaybında top rakibe dönebilir; tek hedef oyuncu izole kalabilir |
| Dikkat | Pas uzunluğu değeri tüm pasların uzun olacağı anlamına gelmez; motor seçimi oyuncu ve konuma göre değişir |

## 15. Kullanıcı arayüzü ilkeleri

- Ana taktik ekranında hücum ve savunma dizilişleri arasında tek hareketle geçiş yapılır.
- Takım talimatları, ana görünüm ve ayrıntılı görünüm olarak katmanlanır.
- Her talimatın yanında etkilediği motor parametresi insan dilinde açıklanır.
- Rol uygunluğu, pozisyon aşinalığı ve taktik olgunluğu aynı göstergede birleştirilmez.
- Uyarılar planı iptal etmez; riskin hangi oyuncu veya koridorda toplandığını söyler.
- Maç ekranında 2D/izometrik saha, taktik hedef konumlarını ve gerçekleşen hareketleri ayırt edilebilir biçimde gösterir.
- Kullanıcı olay kaydından taktik ekranına geri dönebilir: “Bu golde hangi rol/ayar etkiliydi?”
- Arayüz hem başlangıç oyuncusuna kısa açıklama hem deneyimli kullanıcıya ham değer sağlar.
- Otomatik öneri değişikliği uygulamaz; kullanıcı onayı ister.
- Kayıtlı paketler ad, son kullanım, rol uyumu, taktik olgunluğu ve son 5 maç performans özetiyle listelenir.
- Taktik paketi değişikliği her maç kaydına sürüm numarasıyla eklenir.
- Sık kullanılan planı kopyalama ve geri alma işlemleri tek adımda yapılır.

## 16. Ölçüm ve denge hedefleri

Bu bölüm, ürün testi sırasında kullanılacak tasarım hedeflerini verir; belirli maç sonucunu garanti etmez.

| Ölçüm | Başlangıç hedefi |
|---|---:|
| Başlangıç ekranında taktik kurulum süresi | 5 dakikanın altında |
| Taktik hatası uyarılarının açıklanabilirliği | Test kullanıcılarının en az %80’i uyarının ne dediğini açıklayabilmeli |
| Rol uygunluğu görünürlüğü | İlk 11’in 11 oyuncusu için tek ekranda erişilebilir |
| Maç sonrası taktik raporu | Maç bitiminden sonra 10 saniyede özet görünmeli |
| Yanlış kesinlik | Düşük güvenli örneklemde kesin neden dili kullanılmamalı |
| Taktik değişikliğinin izlenebilirliği | Her maç içi değişiklik zaman damgası ve parametre farkıyla kaydedilmeli |
| Kayıtlı plan kapasitesi | Kulüp başına en az 20 plan |
| Otomatik değişiklik kuralları | En az 10 kural tanımı; maç başına kural öncelik sırası belirgin |
| Duran top rutinleri | Yeniden başlama türü başına en az 3 hücum rutini |
| Talimat parametre kapsamı | Bu belgedeki bütün takım ve oyuncu talimatları alan sözleşmesinde bulunmalı |

## 17. Başka sistemlerle veri ilişkileri

| Sistem | Taktik modülünün okuduğu | Taktik modülünün verdiği |
|---|---|---|
| Oyuncu/kadro | Nitelikler, pozisyonlar, kondisyon, kart, sakatlık | Rol ve pozisyon uyumu, kadro uyarıları |
| Karakter/moral | Baskı ve istikrar eğilimleri, motivasyon, takım ilişkileri | Seçim ve rolün moral beklentisiyle çakıştığına dair arayüz uyarısı |
| Antrenman | Katılım, antrenör uzmanlığı, yük ve süre | Taktik başına olgunluk kazanımı |
| Rakip YZ | Son maçlar, gözlem güveni, teknik direktör özellikleri | Rakip parmak izi ve karşı önlem önerisi |
| Maç motoru | Taktik paketi ve normalize edilmiş parametreler | Olay etiketleri, parametre uygulaması, açıklama güveni |
| Lig/turnuva | Maç ve değişiklik kuralları | Geçerli kadro/oyuncu değişikliği doğrulaması |
| Scout | Rakip oyuncu raporları | Markaj hedefi ve eşleşme bilgisi |
| Medya | Maç sonucu, taktik tercihleri ve açıklama verisi | Basın için kısa, ölçülebilir taktik özeti |

## 18. Açık kararlar ve kalibrasyon alanları

Aşağıdaki değerler tasarım başlangıçlarıdır; maç motoru simülasyonları ve kullanıcı testleriyle kesinleşir:

- Rol nitelik ağırlıkları ve uygunluk etiket eşikleri.
- Takım talimatlarının normalize edilmiş dönüşüm eğrileri.
- Taktik olgunluğunun maç olaylarına katkı katsayısı.
- Yeni taktik ve rol değişikliğinin uygulama maliyeti.
- Pres ve çizgi arasındaki etkileşim.
- Duran top rutinlerinin maç başına tekrar sıklığı.
- Rakip YZ’nin parmak izi çıkarım hata oranları.
- Maç sonrası açıklamanın güven eşiği.
- Maç içi talimat değişikliğinin etkinleşme gecikmesi.
- Düşük kondisyon ve yüksek pres birleşiminin davranış etkisi.

Bu değerler ayrı simülasyon kalibrasyon raporunda izlenir. Taktik tasarımında amaç, en yüksek kaydırıcı değerlerini tercih etmeyi ödüllendirmek değil, kadro ve rakip bağlamına uygun kararları anlamlı kılmaktır.
