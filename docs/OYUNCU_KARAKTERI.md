# Oyuncu Karakteri, Moral ve Takım İlişkileri

## 1. Amaç ve kapsam

Oyuncu karakteri, aynı yetenek düzeyindeki futbolcuların maç, antrenman, takım hayatı ve kariyer kararlarında farklı davranmasını sağlar. Karakter değerleri oyuncuyu tek başına tanımlamaz; teknik, fiziksel ve zihinsel futbol niteliklerinin yerine geçmez.

Bu belge şu sistemleri tanımlar:

- Gizli karakter özellikleri.
- Özelliklerin maç, antrenman, moral, transfer, sözleşme ve soyunma odası etkileri.
- Kişilik arketipleri ve nüfus dağılımı.
- Moral ve mutsuzluk gelişimi.
- Oyuncular arasındaki ilişki ağı, uyum ve hiyerarşi.
- Kısa vadeli form.
- Karakterin oyuncu gelişimine katkısı.
- Yaşlanma, emeklilik ve yeni oyuncu üretimi.
- Başlangıç değeri aralıkları ve doğrudan motor arayüzü.

Maç motoru ayrı modüldür. Bu belge, motora girecek gizli özelliklerin ve arayüzde açıklanacak göstergelerin sınırlarını belirler; maç olayı veya gol çözüm algoritması tanımlamaz.

## 2. Ölçekler ve veri kuralları

### 2.1 Nitelik ve karakter ölçekleri

- Görünür futbol nitelikleri: 1–20 (kanonik 49 anahtar; `docs/SOZLUK_ARAYUZ.md` A.1).
- Gizli karakter özellikleri: 1–20 (kanonik **16** saklanan alan; `docs/SOZLUK_ARAYUZ.md` A.2). Formüllere yalnız `N(a)=(a−1)/19` ile [0,1] olarak girer; ham 1–20 değer formülde kullanılmaz.
- Moral, güven, ilişki, olgunluk ve takım uyumu: 0–100.
- Sakatlık yatkınlığı özellik olarak 1–20 tutulur; yüksek değer daha sık/kolay sakatlanma eğilimini ifade eder.
- Özelliklerin çoğunda yüksek değer olumlu davranışa işaret eder. Agresiflik, paragözlük, hassasiyet ve öfke gibi özellikler tek yönlü iyi/kötü sayılmaz.
- Oyuncunun karakteri gizlidir; kullanıcı scout gözlemi ve zaman içindeki davranışlardan tahmin öğrenir.
- Arayüz, belirsiz bilgiyi aralıkla gösterir. Örnek: “Profesyonellik tahmini 13–17, orta güven.”
- Tam gizli değerler kullanıcıya oyun ayarı veya editör seçeneği kapalıyken gösterilmez.
- Bütün rastgele üretimler kayıtlı bir tohumla tekrar üretilebilir; oyuncu kimliğine bağlı kararlı örüntü korunur.

### 2.2 Ortak katsayı dili

Formüllerde:

- `N`, 1–20 özelliğin normalize edilmiş karşılığıdır: `(değer-1)/19`.
- `S`, 0–100 göstergenin 0–1 karşılığıdır: `değer/100`.
- `clip(x, a, b)`, sonucu `a` ve `b` arasında sınırlar.
- `Δ`, ilgili özelliğin 10 üzerinden farkıdır.
- Bu belgedeki formüllerde özellik adı tek başına yazıldığında (ör. `Profesyonellik`) her zaman `N(Profesyonellik)` ∈ [0,1] kastedilir; maç önemi, baskı gibi bağlam değişkenleri [0,1]’dir.
- Maça giren bütün bağlam çarpanları (uyum, form, moral/mental, seyirci) `td-report/calib/KARARLAR.md` K4’e uyar: her biri en fazla ±%4 (seyirci ±%2,5), çarpımları birleşik tavandan geçer: `M_toplam = 1 + 0,10 × tanh((ΠM_i − 1) / 0,10)` → 0,90–1,10.
- Yüzdeler ve katsayılar tasarım başlangıçlarıdır; sezon simülasyonuyla dengelenir.
- Formül, oyuncu kaderini kesinleştirmez. Durum, rakip, rol, takım ve rastlantısal maç değişkenleri ayrıca etkilidir.
- Bir gizli özellik aynı sonucu her zaman üretmez; olasılık veya davranış tercihi değiştirir.
- Özellikler arası etkileşim sınırlı tutulur. Aksi halde sistem açıklanamaz ve ayarlanamaz hale gelir.

## 3. Gizli karakter özellikleri

Kanonik gizli karakter sözlüğü **16 saklanan alandır** (`docs/SOZLUK_ARAYUZ.md` A.2); V0.1’de **12’si etkin, 4’ü pasif**tir (pasif = üretilir ve saklanır, V0.1 formüllerinde nötr N = 0,5 kabul edilir). Aşağıdaki 20 satırlık tasarım listesinin 4 satırı (Liderlik, Agresiflik, Çok yönlülük, Takımcılık) ayrı gizli alan **değildir**; aynı adlı görünür nitelikleri (`leadership`, `aggression`, `versatility`, `teamwork`) kullanır, scout belirsizliği onlara da uygulanabilir. Sistem sonraki sürümlerde yeni özellik eklemeyi destekler; mevcut kayıtların eksik alanı güvenli varsayılanla (10) doldurulur.

### 3.1 Tam liste ve kısa tanımlar

| Özellik | Kanonik anahtar | Tür | V0.1 | Yüksek değer ne anlatır? | Düşük değer ne anlatır? |
|---|---|---|---|---|---|
| Baskı dayanımı | `pressure_resilience` | Gizli #1 | Etkin | Baskı altında karar kalitesini daha iyi korur | Hata ve acele karar ihtimali artabilir |
| Büyük maç dayanımı | `big_match_temperament` | Gizli #2 | Etkin | Önemli maçlarda normal düzeyini koruma eğilimi | Büyük maç stresinden daha çok etkilenebilir |
| Tutarlılık | `consistency` | Gizli #3 | Etkin | Haftadan haftaya performans dalgalanması daha küçüktür | İyi ve kötü performans serileri daha oynaktır |
| Sakatlık yatkınlığı | `injury_proneness` | Gizli #4 | Etkin | Sakatlanma riski daha yüksektir | Sağlık bakımından daha dayanıklıdır |
| Profesyonellik | `professionalism` | Gizli #5 | Etkin | Antrenman, dinlenme ve yaşam disiplini daha iyidir | Yük yönetimi ve devamlılık zorlaşabilir |
| Hırs | `ambition` | Gizli #6 | Etkin | Gelişim, forma ve hedefler için daha çok çaba gösterir | Mevcut durumla yetinme eğilimi artabilir |
| Sadakat | `loyalty` | Gizli #7 | Etkin (motor dışı) | Kulübe ve takım arkadaşlarına bağlılık daha yüksektir | Daha iyi fırsat için ayrılma ihtimali artabilir |
| Disiplin | `discipline` | Gizli #8 | Etkin | Talimatlara uyma ve duyguyu kontrol etme eğilimi yüksektir | Kart, tartışma veya talimat dışına çıkma riski artabilir |
| Öfke/mizaç | `temperament` | Gizli #9 | Etkin | Duygusal tepkiler daha hızlı ve yoğun olabilir | Tepkiler daha sakin ve sınırlıdır |
| Dışlanma hassasiyeti | `exclusion_sensitivity` | Gizli #10 | Etkin (motor dışı) | Yedek kalma, eleştiri ve grup dışı kalmaya daha duyarlıdır | Bu olaylardan daha az etkilenir |
| Öz güven istikrarı | `confidence_stability` | Gizli #11 | Etkin (motor dışı) | Başarısızlıktan sonra güveni daha kolay toparlar | Güven dalgalanması performansa daha kolay yansır |
| Öğrenme açıklığı | `openness_to_learning` | Gizli #12 | Etkin (motor dışı) | Geri bildirim ve yeni çalışma yöntemlerini daha hızlı benimser | Değişiklik ve düzeltmelere daha yavaş uyum sağlayabilir |
| Paragözlük | `greed` | Gizli #13 | Pasif (V0.2) | Maaş ve maddi koşullara daha yüksek ağırlık verir | Maddi koşul dışındaki hedefleri daha çok önemseyebilir |
| Adaptasyon | `adaptability` | Gizli #14 | Pasif (V0.2) | Yeni ülke, dil, rol ve taktik çevresine daha hızlı alışır | Değişim süreci daha uzun sürebilir |
| Rekabetçilik | `competitiveness` | Gizli #15 | Pasif (V0.2) | Forma rekabetinden ve zorlu görevlerden enerji alır | Rekabet ortamı daha çok baskı yaratabilir |
| Söz hassasiyeti | `promise_sensitivity` | Gizli #16 | Pasif (V0.2) | Verilen sözleri ve beklenti açıklamalarını yakından izler | Sözlerin tutulmaması daha sınırlı tepki doğurur |
| Liderlik | `leadership` | Görünür zihinsel nitelik | Etkin | Takım arkadaşlarına güven ve yön verme kapasitesi yüksektir | Grup davranışında etkisi sınırlıdır |
| Agresiflik | `aggression` | Görünür zihinsel nitelik | Etkin | İkili mücadeleye ve baskıya daha istekli girer | Teması ve sert mücadeleyi azaltabilir |
| Çok yönlülük | `versatility` | Görünür teknik nitelik | Etkin | Birden çok pozisyon ve rol arasında geçişi daha kolay yapar | En iyi olduğu rol dışındaki geçişlerde verim düşebilir |
| Takımcılık | `teamwork` (“Takım oyunu”) | Görünür zihinsel nitelik | Etkin | Kolektif görevi ve takım arkadaşına desteği önemser | Bireysel hedef ve eyleme daha çok yönelebilir |

**Sayım (kesin, `SOZLUK_ARAYUZ.md` A.2 ile aynı):** 16 saklanan gizli özellik (V0.1’de 12 etkin + 4 pasif) + yukarıdaki 4 görünür nitelik (+ görünür `determination`, Kararlılık; karakter davranışında “gerideyken çaba” olarak kullanılır). Türetilmiş ve saklanmayan alanlar: **Kart eğilimi** `card_tendency = 1 + 19 × clip(0,60 × (1 − N(Disiplin)) + 0,40 × N(Öfke), 0, 1)` (1–20) ve **Tecrübe** `experience` (kariyer maç sayısından; V0.1 pasif). Eski “en az 16 / 20 öneri / 16 etkin” ifadeleri bu tabloyla değiştirildi. Oyuncu oluşturucu 16 gizli alanın hepsini üretir.

### 3.2 Kullanılan alanlar

| Özellik | Maç | Antrenman | Moral | Transfer | Sözleşme | Soyunma odası |
|---|---|---|---|---|---|---|
| Baskı dayanımı | Baskı altı karar ve hata olasılığı | Maç analizi geri bildirimine dayanma | Kritik hata sonrası güven kaybı | Büyük maç rolü beklentisi | Önemli maç primi ilgisi | Baskı altındaki takım arkadaşına destek |
| Büyük maç dayanımı | Yüksek önem katsayılı maçlarda istikrar | Maç hazırlığına tepki | Önemli maç sonucu moral değişimi | Prestijli kulübe/maça ilgi | Başarı primi tercihi | Kritik maç öncesi grup davranışı |
| Tutarlılık | Maç performans varyansı | Haftalık çalışma istikrarı | Form dalgalanmasını yumuşatma | Scout performans değerlendirmesi | Düzenli oynama beklentisi | Takımın istikrar algısı |
| Sakatlık yatkınlığı | Sakatlık olasılık girdisi | Yük sonrası sakatlık riski | Uzun sakatlıkta moral kaybı | Sağlık raporunda risk | Sözleşme süresi ve sağlık şartları | Uzun sakatlığın grup etkisi |
| Profesyonellik | Kondisyon koruma ve maç hazırlığı | Devamlılık, toparlanma, verim | Düşük moralle çalışma direnci | Kariyer ve kulüp tercihi | Prim ve görev kabulü | Örnek olma, antrenman standardı |
| Hırs | Mücadele/iyileşme davranışı | Ekstra gelişim ve hedefe bağlılık | Yedek kalınca huzursuzluk | Daha büyük kulüp arayışı | Maaş/forma/başarı pazarlığı | Forma rekabetini artırma |
| Sadakat | Takım arkadaşına bağlılık davranışı | Kulüpte uzun dönem planına katılım | Kulüp başarısına bağlılık | Ayrılma talebini yumuşatma | Yenileme ve kulüp tercihi | Grup içi bağları güçlendirme |
| Liderlik | Kritik anlarda takım tepkisi girdisi | Gençlere örnek olma | Grup moraline destek | Kulüp sorumluluğu çekiciliği | Kaptanlık ve liderlik rolü beklentisi | Grup uyumu ve hiyerarşi |
| Agresiflik | Mücadeleye girme, faul/kart eğilimi | Yüksek yoğunluklu çalışma isteği | Sert eleştiriye tepki | Fiziksel liglere/role uyum | Disiplin primi/ceza şartlarına duyarlılık | Sürtüşme veya mücadele kültürü |
| Disiplin | Kart ve talimat dışı hareket riski | Antrenman kurallarına uyma | Disiplin cezasının moral etkisi | Davranış raporları | Davranış hükümleri | Grup çatışmasını sınırlama |
| Adaptasyon | Yeni rol/planı uygulama hızı | Yeni antrenmana öğrenme hızı | Yeni çevreye uyum | Yabancı ülke ve kulüp tercihi | Dil/yerleşim desteği | Yeni gruba katılma |
| Çok yönlülük | Mevki değişiminde düşüşü azaltma | Farklı rol çalışabilme | Yedek rolünü kabul etme | Kadro ihtiyacına uygunluk | Esnek görev kabulü | Birlikte oynama esnekliği |
| Paragözlük | Maç talimatına doğrudan etkisi yok | Prim ve özel çalışma motivasyonu | Maaş adaletsizliğine duyarlılık | Maaş ve imza parası talebi | Pazarlık çıpası | Maaş kıyasını gündeme getirme |
| Dışlanma hassasiyeti | Takım içi güven/odak girdisi | Geri bildirim biçimine tepki | Yedeklik ve eleştiriden moral kaybı | Takım rolü araştırması | Rol vaadi ve süre beklentisi | Şikâyetlerin çevreye yayılması |
| Öfke/mizaç | Hakem, rakip ve provokasyona tepki | Sert eleştiriye tepki | Hızlı moral dalgalanması | Disiplin raporlarının değerlendirilmesi | Davranış cezasına tepki | Tartışma veya grup içi gerilim |
| Öğrenme açıklığı | Yeni görev/planı uygulama | Koçluk ve öğrenme verimi | Yapıcı geri bildirime tepki | Yeni futbol kültürüne ilgi | Gelişim planını kabul | Taktik paylaşımına katılma |
| Öz güven istikrarı | Hata sonrası karar kalitesi | Başarısız seanstan toparlanma | Moral ve güvenin kalıcılığı | Scout raporuna duygusal tepki | Form maddelerine bağlılık | Takım arkadaşını sakinleştirme |
| Takımcılık | Pas ve destek davranış tercihleri | Grup çalışmasına katılım | Takım sonucuna bağlı moral | Takım rolü ve kulüp projesi tercihi | Bireysel prim/takım primi dengesi | Paylaşım, mentorluk ve destek |
| Rekabetçilik | Forma mücadelesinde yoğunluk | Antrenman rekabetine tepki | Yedeklikte çaba veya huzursuzluk | Daha zorlu kadroya ilgi | İlk on bir beklentisi | Rekabeti sağlıklı veya gerilimli kılma |
| Söz hassasiyeti | Söz verilen rol/süreye uyum | Gelişim sözüne bağlı çalışma | Tutulmayan sözde güven kaybı | Kulübün vaat geçmişini değerlendirme | Söz ve madde koşulları | Yönetime ve teknik direktöre güven |

## 4. Etki formülleri

Formüller simülasyon bileşenleri için başlangıç değerleridir. Maç motoru, bu etkileri kendi eylem formüllerinde uygun ağırlıklarla kullanır. Karakter modülü ayrı ve doğrudan bir “gol/maç” katsayısı üretmez.

### 4.1 Baskı altındaki karar

Motor yalnız baskı dayanımını okur (`MAC_MOTORU.md` §4.5 ve §6.4):

`b_p = 0,12 × (1 − N(BaskıDayanımı))` → 0 (20 değer) … 0,12 (1 değer); baskı kaynaklı hata cezası ölçeği.
`B_personality` içinde: `− b_pressure(a) × (1 − N(BaskıDayanımı))` (fayda ölçeği; gizli özellik katkılarının toplamı ±0,15 ile sınırlı).

Değişkenler: `N(BaskıDayanımı)` ∈ [0,1]; rakip baskısı `Pressure` ∈ [0,1] motor içinde ayrıca hesaplanır. Eski bileşik formül (`0,60×BY + 0,25×ÖGİ + 0,15×BMD`) kaldırıldı: büyük maç dayanımı §4.2’de zaten sayılıyordu (çift sayım). Öz güven istikrarı motora doğrudan girmez; kötü performans sonrası `teamState.confidence` düşüşünü `× (1 − 0,5 × N(ÖzGüvenİstikrarı))` ile ölçekler ve oradan K4 mental çarpanına (±%4) yansır. Düşük değer hata olasılığını artırabilir; her baskılı pozisyonda hata yaptırmaz.

### 4.2 Büyük maç etkisi

`MaçÖnemi` = `environment.matchImportance` ∈ [0,1]
`b_m = 0,06 × (N(BüyükMaçDayanımı) − 0,5) × MaçÖnemi` → −0,03 … +0,03

Bu katkı oyuncunun mental/uygulama çarpanına eklenen merkezli bir düzeltmedir (`MAC_MOTORU.md` §4.5 ile aynı). En fazla ±%3’tür, K4 mental kanalının (±%4) içinde kalır ve birleşik tavandan (0,90–1,10) geçer. Ortalama oyuncu (N = 0,5) ve önemsiz maç (MaçÖnemi = 0) için etki tam sıfırdır.

### 4.3 Tutarlılık ve varyans

`σ_ε = 0,08 × (1,25 − 0,50 × N(Tutarlılık))` → 0,10 (tutarlılık 1) … 0,06 (tutarlılık 20)

`TemelVaryans = 0,08` (K7). `N(Tutarlılık)` ∈ [0,1]. Yüksek tutarlılık kötü formu silmez; maçtan maça rastlantısal sapmayı azaltır. Düşük tutarlılık oyuncunun iyi maç oynayamayacağı anlamına gelmez.

### 4.4 Antrenman verimi

`NetAntrenmanVerimi = TemelVerim × (0,75 + 0,50×N(Profesyonellik)) × (0,85 + 0,30×N(ÖğrenmeAçıklığı)) × Devamlılık`

(Çarpan aralıkları: profesyonellik 0,75–1,25; öğrenme açıklığı 0,85–1,15.)

- `Devamlılık`, katılım, dinlenme ve yükten hesaplanır; 0–1.
- Profesyonellik yüksek oyuncu aynı seans süresinden daha fazla kazanım alabilir.
- Öğrenme açıklığı antrenör geri bildiriminin ve yeni çalışmanın etkisini artırır.
- Sakatlık yatkınlığı doğrudan verimi azaltmaz; sakatlık yaşanması antrenman katılımını düşürür.
- Aşırı yük, yüksek profesyonellikte bile sakatlık ve yorgunluk riskini ortadan kaldırmaz.

### 4.5 Moral değişimi

`ΔMoral = OlayAğırlığı × Hassasiyet × ZamanAzaltımı × Güven`

`Hassasiyet = 0,70 + 0,60 × N(DışlanmaHassasiyeti)` → 0,70–1,30

- `OlayAğırlığı` olay türüne göre örneğin -8…+8.
- `ZamanAzaltımı`, eski olayların etkisini haftalık olarak küçültür.
- `Güven`, olay bilgisinin kesinliğini 0–1 aralığında taşır.
- Öz güven istikrarı, kısa dönem performans dalgasından moralin ne kadar etkilendiğini azaltır.
- Moral 0–100 aralığında tutulur; bir olayda olağan değişim 1–8 puandır. Ağır olaylar için istisna vardır.

### 4.6 Maaş ve transfer tercihleri

Oyuncu bir teklifin değerini tek bir maaş rakamına göre değerlendirmez.

`TeklifÇekiciliği = 0,30×MaaşUyumu + 0,20×Kulüpİtibarı + 0,15×RolUyumu + 0,12×TakımProjesi + 0,10×SadakatUyumu + 0,08×Yaşanabilirlik + 0,05×TeknikDirektörİlişkisi`

`MaaşUyumu = clip(1 - |TeklifMaaşı - Beklenti| / max(Beklenti, 1), 0, 1)`

- Paragözlük, maaş ve imza parasının ağırlığını 0,30’dan en fazla 0,45’e çıkarabilir: `w_maaş = 0,30 + 0,15 × N(Paragözlük)` (diğer ağırlıklar oransal küçülür). **V0.1’de paragözlük pasif: `w_maaş = 0,30` sabit.**
- `SadakatUyumu` (0–1) mevcut kulüp için `N(Sadakat)`, başka kulüp için `1 − 0,5 × N(Sadakat)` alınır (V0.1 etkin).
- Sadakat, mevcut kulüpte kalma değerini yükseltebilir.
- Hırs ve büyük maç dayanımı, üst seviye rekabet ve kupa hedeflerine ağırlık verir.
- Adaptasyon, yabancı dil ve farklı futbol kültürüne geçiş maliyetini azaltır.
- Formül tek başına kabul/ret kararı vermez; kulübün mali gücü, teklif şartları ve rakip teklifler de kullanılır.

### 4.7 Disiplin ve kart riski

Karakter modülünün önerdiği davranış girdisi:

Karakter modülü motora üç girdi verir; her biri ayrı terimdir (çift sayım yok):

| Girdi | Ölçek | Motor kullanımı |
|---|---|---|
| `N(Agresiflik)` (görünür nitelik) | [0,1] | Faul lojiti `+0,75 × Aggression`, kart lojiti `+0,70 × N(agresiflik)` (`MAC_MOTORU.md` §7.11, K7) |
| `N(Disiplin)` | [0,1] | Faul lojiti `−0,70 × N(disiplin)` |
| `KartEğilimi` (türetilmiş, saklanmaz) | 1–20 | `card_tendency = 1 + 19 × clip(0,60 × (1 − N(Disiplin)) + 0,40 × N(Öfke), 0, 1)`; kart lojitinde `+0,90 × N(kart_eğilimi)` (K7: `P_sarı|faul = σ(−1,85 + 1,20·Tehlike + 0,90·N(kart_eğilimi) + 0,70·N(agresiflik) + 0,80·HakemKatılığı − 0,60·AvantajOynandı)`, Tehlike ve Hakem [0,1]) |

Ortalama oyuncu (disiplin 11, öfke 9) için kart eğilimi ≈ 9,6. Eski `DisiplinRiski = 0,45×Agresiflik + 0,35×(1−Disiplin) + 0,20×Öfke` kaldırıldı: agresiflik K7 lojitinde ayrıca bulunduğu için iki kez sayılıyordu. Bu girdiler doğrudan kart olasılığı değildir; hakem, mücadele türü ve maç durumu motorda hesaba katılır. Yüksek agresiflik başarılı top kazanma davranışını da artırabilir.

### 4.8 Sakatlık riski girdisi

Karakter modülü yalnız toplamsal lojit terimini sağlar; sakatlık olasılığının biçimi `MAC_MOTORU.md` §10.2’dir:

`P_sakatlık,10dk = σ(−7,0 + 0,025·Yük + 0,90·N(SakatlıkYatkınlığı) + 0,65·Yorgunluk + 0,40·TemasRiski − 0,75·N(SakatlanmaDayanıklılığı))`

- `N(SakatlıkYatkınlığı)` ∈ [0,1] (gizli #4); `N(SakatlanmaDayanıklılığı)` ∈ [0,1] (görünür fiziksel `injury_resistance`); `Yorgunluk = 1 − kondisyon/100` ∈ [0,1]; `TemasRiski` ∈ [0,1]; `Yük` motor içi normalize birim.
- Yatkınlık 1 → 20: oran ≈ e^0,90 ≈ ×2,46 (düşük olasılık bölgesinde risk ≈ 2,4 kat).
- Antrenman sakatlığı aynı toplamsal yapıyı kullanır (antrenman yükü ve antrenman temas riskiyle); eski çarpımsal `SY × Yük × Yorgunluk × Temas` biçimi kaldırıldı.
- Yüksek pres + yüksek tempo planı 4–6 hafta sürdürülürse sakatlık riski +%20 (K5; `TAKTIK.md` §14.0).
- Formül risk girdisidir; sakatlık kesinliği değildir.
- Profesyonellik toparlanma davranışını iyileştirebilir, yatkınlığı silmez.
- Tekrarlanan sakatlığın yatkınlığı kalıcı artırıp artırmayacağı ayrı sakatlık sistemi ayarıdır; başlangıç önerisi olarak en fazla küçük ve geçici doku riski eklenir.

## 5. Kişilik arketipleri ve oyuncu üretimi

Arketipler, oyuncu üretimini çeşitlendirmek için kullanılan ağırlık merkezleridir. Oyuncu arketip etiketi kullanıcıya gizli değer olarak gösterilmez. Özellikler arketip dağılımından sapabilir; aynı arketipteki oyuncular birbirinin kopyası olmaz.

### 5.1 Arketip kataloğu

| Arketip | Özellik eğilimi | Muhtemel davranış |
|---|---|---|
| Düzenli profesyonel | Profesyonellik, disiplin, tutarlılık yüksek | Antrenman ve maç hazırlığı dengeli |
| Büyük gün oyuncusu | Büyük maç dayanımı, baskı dayanımı yüksek | Önemli maçta performansını koruma |
| Hırslı yükselen | Hırs, rekabetçilik yüksek; sabır düşük olabilir | Süre ve gelişim fırsatı ister |
| Sadık kulüp insanı | Sadakat, takımcılık ve söz hassasiyeti yüksek | Kulüp projesine uzun süre bağlı kalabilir |
| Soyunma odası lideri | Liderlik, takımcılık, profesyonellik yüksek | Grup uyumuna olumlu katkı sunabilir |
| Ateşli mücadeleci | Agresiflik ve öfke yüksek, disiplin değişken | Sert oynar; kart ve tartışma riski taşır |
| Sessiz uyum sağlayan | Adaptasyon ve öğrenme açıklığı yüksek | Yeni rol ve çevreye daha hızlı alışır |
| Maddi hedefli yıldız | Paragözlük ve hırs yüksek | Maaş, prim ve rol koşullarını yakından izler |
| Hassas yaratıcı | Dışlanma hassasiyeti ve öz güven dalgalı | Güven ve düzenli rol ile iyi; yedeklikte kırılgan |
| Çok yönlü takım oyuncusu | Çok yönlülük, takımcılık ve tutarlılık yüksek | Birden çok rolü kabul eder, rotasyona uyum sağlar |

### 5.2 Üretim dağılımı

Başlangıç oyuncu havuzunda arketip ağırlıkları:

| Arketip | Üretim payı |
|---|---:|
| Düzenli profesyonel | %15 |
| Büyük gün oyuncusu | %8 |
| Hırslı yükselen | %14 |
| Sadık kulüp insanı | %10 |
| Soyunma odası lideri | %9 |
| Ateşli mücadeleci | %9 |
| Sessiz uyum sağlayan | %10 |
| Maddi hedefli yıldız | %8 |
| Hassas yaratıcı | %8 |
| Çok yönlü takım oyuncusu | %9 |
| **Toplam** | **%100** |

Bu dağılım dünya çapında ortalamadır; ülke futbol kültürü, yaş grubu, oyuncu seviyesi ve kulüp yetiştirme tarzı arketip olasılıklarını küçük ölçüde değiştirir. Hiçbir ülke veya kulüp tek bir kişilik kalıbına sahip olmaz.

### 5.3 Arketipten sayısal değere üretim

- Her özellik önce arketip ortalaması ve standart sapmasıyla örneklenir.
- Üretim sonucu 1–20 aralığına sıkıştırılır.
- Arketip dışı çeşitlilik için özelliklerin en az %30’u bağımsız sapma alır.
- İlişkili özellikler birlikte üretilebilir; örneğin profesyonellik ile disiplin arasında zayıf pozitif ilişki.
- Tüm oyuncuların “iyi kişilik” olması engellenir; düşük ve yüksek değerler her arketipte görülebilir.
- Bir özellik için başlangıç standart sapması 2,5 puandır.
- Genç oyuncularda deneyimle gelişebilen özellikler daha geniş dağılım gösterir.
- Özellikler oyuncunun futbol rolünü doğrudan belirlemez; saha rolü ayrı uygunluk hesabıdır.

## 6. Aynı CA, farklı kararlar: üç senaryo

CA, oyuncunun futbol niteliklerinden türetilen mevcut yetenek toplamıdır. Karakter özellikleri aynı CA’yı artırıp azaltmaz; aynı yetenek seviyesinde farklı davranış sonuçları yaratır.

### Senaryo 1: Derbide baskı altında son pas

İki 24 yaşındaki orta saha oyuncusunun CA değeri 145, pası 15 ve kararı 14 olsun.

| Özellik | Oyuncu A: Sakin düzenleyici | Oyuncu B: Hırslı ama kırılgan |
|---|---:|---:|
| Baskı dayanımı | 17 | 8 |
| Büyük maç dayanımı | 15 | 10 |
| Öz güven istikrarı | 16 | 7 |
| Hırs | 12 | 18 |
| Moral | 72 | 61 |

- Dakika 82, skor 1–1; rakip orta saha yoğun baskı yapıyor.
- Oyuncu A topu alırken çevresini tarar, pas başarısını koruma eğilimi gösterir.
- Oyuncu B daha dikine ve etkili pası daha erken deneyebilir.
- B’nin denemesi başarılı olursa takımın hızlı hücum şansı doğar; başarısız olursa kontra yeme riski artar.
- Tasarım hedefi: Aynı CA nedeniyle ikisi de oyuna katkı sunabilir; biri daha istikrarlı, diğeri daha yüksek risk ve ödül profili taşır.
- Bu karakter profili tek pozisyonda B’nin mutlaka hata yapacağı veya A’nın mutlaka doğru pası vereceği anlamına gelmez.

### Senaryo 2: Yedek kalan yıldızın tepkisi

İki 27 yaşındaki kanat oyuncusunun CA değeri 150, hızı 17 ve top sürmesi 16 olsun. İkisi de son 6 maçın 4’ünde yedektir.

| Özellik | Oyuncu C: Takımcı profesyonel | Oyuncu D: Hassas rekabetçi |
|---|---:|---:|
| Profesyonellik | 17 | 11 |
| Hırs | 12 | 18 |
| Dışlanma hassasiyeti | 5 | 17 |
| Takımcılık | 16 | 9 |
| Söz hassasiyeti | 8 | 16 |
| Süre beklentisi | Rotasyon | Önemli oyuncu |

- C, süre beklentisi ile fiilî rol arasındaki farkı fark eder ama antrenman katılımını büyük ölçüde sürdürür.
- D, teknik direktörün “daha fazla süre” sözünü tutmadığını düşünürse moral kaybı daha hızlı büyür.
- D’nin ilk tepkisi özel görüşmede şikâyet olabilir; C takım arkadaşlarıyla durumu paylaşmadan çözüm arayabilir.
- Her iki oyuncuya da 20 dakika süre vermek, beklentiler farklı olduğu için aynı morali üretmez.
- Transfer talebi, tek maçta yedek kalmanın otomatik sonucu değildir; süre beklentisi, sözler, itibar ve grup etkisi eşiklerini takip eder.

### Senaryo 3: Genç oyuncunun gelişim farkı

İki 18 yaşındaki orta saha oyuncusunun CA değeri 95 ve PA değeri 150 olsun. Antrenman tesisi ve seans kalitesi eşittir.

| Özellik | Oyuncu E: Disiplinli öğrenci | Oyuncu F: Yeteneğine güvenen |
|---|---:|---:|
| Profesyonellik | 18 | 8 |
| Öğrenme açıklığı | 16 | 10 |
| Hırs | 15 | 13 |
| Devamlılık | %94 | %78 |
| Aylık antrenman verimi çarpanı (§4.4, N ölçekli) | 1,22 | 0,72 |

- E aynı dönemde daha fazla verimli antrenman dakikası tamamlar.
- F daha düşük verim gösterse de maç tecrübesi ve doğru bireysel planla gelişebilir.
- İki oyuncunun 12 ay sonraki CA farkı tasarım simülasyonunda 3–7 puan aralığında kalmalıdır; tek başına profesyonellik 20 puanlık sıçrama yaratmamalıdır.
- PA, potansiyel tavanıdır; otomatik gelişim vaadi değildir.
- Sakatlık, antrenör niteliği, maç süresi ve pozisyon değişimi sonucu etkiler.

## 7. Moral ve mutluluk modeli

Moral, oyuncunun kısa/orta vadeli ruh hâlini temsil eder. Kulübe bağlılık, sözleşme memnuniyeti ve takım uyumu ayrı göstergelerdir. Oyuncu iyi moralde olup kulüpteki geleceğinden şüphe edebilir; mutsuz olup takım arkadaşlarıyla iyi ilişki sürdürebilir.

### 7.1 Moral bileşenleri

| Bileşen | Ağırlık | Örnek gözlem |
|---|---:|---|
| Oynama süresi beklentisi | %25 | Beklenen rol ile son 5 maç süresi |
| Takım başarısı | %20 | Sonuçlar, hedefe yakınlık, takımın gidişatı |
| Maaş adaleti | %15 | Benzer roldeki takım arkadaşlarına göre ücret |
| Tutulan sözler | %15 | Forma, transfer, gelişim veya rol vaadi |
| Kulüp itibarı/projesi | %10 | Kulübün hedefi ve oyuncunun kariyer beklentisi |
| Teknik direktör ilişkisi | %15 | Güven, adil seçim algısı, görüşme geçmişi |
| **Toplam** | **%100** | |

Moral görünürlük göstergesi 0–100’dür. Bileşenlerin ham değerleri iç sistemde tutulur; kullanıcıya yeterli açıklama ve güven aralığı sağlanır.

`Moral = 0,25×SüreMemnuniyeti + 0,20×TakımBaşarısı + 0,15×MaaşAdaleti + 0,15×SözGüveni + 0,10×KulüpProjesi + 0,15×TDİlişkisi`

Her bileşen 0–100’e çevrilir. Olaylar bu temel puanın üstüne zamanla azalan değişim uygular. Moral bir haftada 0’dan 100’e sıçramaz.

### 7.2 Oynama süresi beklentisi

Süre memnuniyeti, oyuncunun beklediği rol ve gerçekleşen süre arasındaki farka göre hesaplanır.

- Son 5 maç ağırlığı: %60.
- Son 10 maç ağırlığı: %30.
- Sezon geneli: %10.
- Sakatlık ve cezalı maçlar beklenti hesabında oynanabilir maç sayısından düşürülür.
- Rotasyon oyuncusu için eşik ilk on bir oyuncusundan daha düşüktür.
- Genç oyuncunun “gelişim için kiralık/rotasyon” rolü ayrı beklenti olarak tanımlanır.
- Teknik direktörün verdiği söz, rol beklentisini geçici olarak yükseltebilir.

Örnek süre karşılama:

`SüreKarşılama = clip(GerçekleşenDakika / BeklenenDakika, 0, 1) × 100`

Beklenen süre sıfıra yakınsa oyuncunun kayıtlı kadro rolü temel alınır.

### 7.3 Maaş adaleti

Maaş adaleti mutlak maaş değil, benzer rol, nitelik ve takım statüsündeki oyunculara göre değerlendirilir.

- Rol grubu ve kadro statüsü dikkate alınır.
- Yeni sözleşme ve enflasyon nedeniyle farkların bir anda şikâyete dönüşmesi engellenir.
- Oyuncular takım arkadaşlarının tam maaşını otomatik bilmez; görünür bilgi, menajer ağı ve basın söylentisiyle belirsizlik taşır.
- Paragözlük ve söz hassasiyeti, eşitsizliğe verilen tepkiyi artırabilir.
- Kulübün mali zorluğu oyuncunun beklentisini kendiliğinden silmez; yönetim açıklaması ve sözleşme görüşmesi etki edebilir.

### 7.4 Yedek kalan yıldız: eşikler ve süreç

Yıldız ve ilk on bir oyuncusu için huzursuzluk bir maçta başlamaz. Süre açığı, oyuncu kişiliği ve verilen sözler birlikte izlenir.

| Seviye | Başlangıç koşulu | Tipik tepki |
|---|---|---|
| 0: Memnun | Son 5 maçta beklenen sürenin %80’i veya fazlası | Olağan moral |
| 1: Hayal kırıklığı | 5 maçta süre beklentisinin %60–79’u | Görüşme isteği, moralde -2…-5 |
| 2: Huzursuz | 5 maçta %40–59 veya tutulmamış süre sözü | Menajer/teknik direktör görüşmesi, moralde -4…-8 |
| 3: Şikâyet | 8 maçta %40 altı veya iki kez tutulan sözün bozulması | Soyunma odası liderlerine açılma, basın sorusu ihtimali |
| 4: Transfer isteği | Huzursuzluk 4+ hafta sürer veya ilişki çok düşer | Transfer talebi, sözleşme görüşmesini reddetme |
| 5: Grup bölünmesi | Birden çok etkili oyuncu şikâyeti destekler | Aynı gruptaki moral ve güven etkilenir |

Aşağıdaki koşullar eşikleri yumuşatabilir veya ağırlaştırabilir:

- Takım başarısı ve oyuncunun forma rekabeti.
- Sakatlıktan yeni dönmüş olması.
- Teknik direktörün açıklaması ve söz geçmişi.
- Oyuncunun profesyonellik, hırs, hassasiyet ve sadakati.
- Takım kaptanlarının arabulucu rolü.
- Takımda gerçekçi bir pozisyon rekabeti bulunup bulunmaması.
- Kulübün lig/kupa yoğunluğu ve rotasyon ihtiyacı.

**Sonuç zinciri**

1. Oyuncu süre açığı algılar.
2. Kişilik ve beklentiye göre rahatsızlık birikir.
3. Oyuncu özel görüşme isteyebilir.
4. Görüşme sonuçsuz kalırsa şikâyet açık hâle gelir.
5. Basın sorusu veya söylenti oluşabilir; kesin haber olarak sunulması için güvenilir kaynak gerekir.
6. Transfer talebi veya sözleşme görüşmesini durdurma gündeme gelebilir.
7. Liderler ve arkadaş grupları taraf tutarsa soyunma odası bölünmesi oluşabilir.
8. Teknik direktörün verdiği tutarlı süre veya açık rol, zinciri azaltabilir; tek olumlu konuşma her sorunu silmez.

### 7.5 Söz verme ve güven

Söz türleri:

- Daha fazla süre verme.
- Belirli rolde oynatma.
- Oyuncuyu belirli tarihe kadar satma veya satmama.
- Sözleşme görüşmesi başlatma.
- Takımı belirli hedefe taşıma.
- Gelişim planı ve antrenman fırsatı sağlama.

Her söz kaydı hedef, tarih, ölçüm kuralı ve güven etkisi taşır.

- Gerçekçi ve ölçülebilir söz verilebilir.
- Belirsiz söz, oyuncu beklentisini yükseltebilir ve yerine getirilmesi zor olabilir.
- Tutulan söz güveni küçük ölçüde artırır.
- Tutulmayan söz, söz hassasiyeti ve teknik direktör ilişkisine göre daha fazla düşüş yaratır.
- Aynı konuda tekrarlanan söz ihlali etkisi birikir.
- Oyuncunun sakat veya cezalı olduğu süre, süre sözünün değerlendirmesinde adil biçimde ele alınır.

## 8. Kimya ve takım içi ilişkiler

### 8.1 Oyuncu-oyuncu ilişki grafı

Takım içi ilişki, oyuncu düğümleri ve ilişki kenarlarından oluşan ağırlıklı graf olarak tutulur.

`OyuncuDüğümü = {oyuncu_id, liderlik, kadro_statüsü, dil_grubu, kültür_grubu, yaş, rol}`

`İlişkiKenarI = {oyuncu_a, oyuncu_b, yakınlık, rekabet, güven, mentorluk, güncelleme_tarihi}`

İlişki değerleri -100 ile +100 arasında tutulabilir:

- -100: ağır çatışma.
- -50: belirgin gerginlik.
- 0: nötr/bilinmiyor.
- +50: iyi uyum.
- +100: güçlü güven ve yakınlık.

### 8.2 İlişki türleri

| Tür | Olumlu/olumsuz kaynağı | Takım davranışına olası etkisi |
|---|---|---|
| Dostluk | Birlikte geçirilen süre, ortak geçmiş, benzer ilgi | Güven ve iletişim |
| Rekabet | Aynı mevki ve forma yarışması | Çaba artışı veya gerilim |
| Dil grubu | Ortak dil ve iletişim kolaylığı | Antrenman ve saha içi iletişim |
| Kültür grubu | Ortak yaşam/ülke deneyimi | İlk uyumu hızlandırma |
| Mentorluk | Deneyimli oyuncu ile genç oyuncu | Öğrenme, güven ve gelişim |
| Güven ilişkisi | Saha içi ortak hareket ve başarılı paslaşma | Birlikte oyun kararlarında istikrar |
| Çatışma | Geçmiş tartışma, haksızlık algısı | Destek ve iletişim azalması |
| Profesyonel saygı | Kişisel yakınlık olmasa da yetkinliğe saygı | Çatışmanın saha etkisini sınırlama |

Dil/kültür grubu otomatik olarak dostluk anlamına gelmez. Gruplar sadece iletişim ve ilk uyum için küçük bir kolaylık sağlar; her oyuncunun bireysel ilişkisi ayrı kalır.

### 8.3 Uyum puanı

Takım uyumu 0–100 arasında, takım içi önemli ilişkilerin ve birlikte oynama alışkanlığının ağırlıklı göstergesidir.

`Uyum = 0,35×BirlikteOynama + 0,25×İlişkiKalitesi + 0,15×Dilİletişimi + 0,15×RolUyumu + 0,10×GrupGüveni`

- `BirlikteOynama`: aynı veya ilişkili pozisyonlarda maç/antrenman tecrübesi.
- `İlişkiKalitesi`: ilk on bir ve yedekler arasındaki ilişkilerin ağırlıklı ortalaması.
- `Dilİletişimi`: ortak dil veya takım dilini bilme düzeyi.
- `RolUyumu`: saha içi görevlerin çakışmama ve birbirine destek verme oranı.
- `GrupGüveni`: soyunma odası liderlerinin ve küçük grupların güven seviyesi.

Puan tek başına takım kalitesini belirlemez. Yüksek uyum düşük nitelikleri telafi etmez; iletişim hatası ve rol çakışması ihtimalini küçük ölçüde etkiler.

### 8.4 Maç içi uyum etkileri

Motorun okuyacağı uyum girdileri:

- Pas bağlantısı güven katsayısı.
- Ortak hareket/koşu zamanlaması katsayısı.
- Pozisyon çakışması uyarı katsayısı.
- İletişim hatası riski.
- Hata sonrası takım arkadaşına destek davranışı.
- Birlikte uygulanan taktik alt olgunluğu.

Uyum çarpanı (K4, ±%4):

`Chemistry = 0,96 + 0,08 × S(Uyum)`  →  0,96 (Uyum 0) … 1,00 (Uyum 50) … 1,04 (Uyum 100)

- `S(Uyum) = Uyum/100` ∈ [0,1]; `Uyum` = §8.3 takım uyumu, motora `teamState.cohesion` (0–100) olarak gider.
- Motor ilişki girdisi `relationshipVector` 0–100’dür; §8.1’in −100…+100 ilişki değeri `(r + 100)/2` ile dönüştürülür.
- Eski motor aralığı 0,92–1,08 idi; K4 ile 0,96–1,04’e indirildi (`MAC_MOTORU.md` §8.9 düzeltmesi `SOZLUK_ARAYUZ.md` D-21’de işaretli).

| Uyum aralığı | Chemistry (pas bağlantısı / koordinasyon) | Pozisyon çakışması riski |
|---|---:|---:|
| 0–24 | 0,960–0,979 (−%4,0…−%2,1) | +%4,0…+%2,1 |
| 25–49 | 0,980–0,999 (−%2,0…−%0,1) | +%2,0…+%0,1 |
| 50–74 | 1,000–1,019 (0…+%1,9) | 0…−%1,9 |
| 75–100 | 1,020–1,040 (+%2,0…+%4,0) | −%2,0…−%4,0 |

Bunlar pasın veya şutun kesin sonucuna uygulanmaz; uyum karar koordinasyonu, destek mesafesi ve pas alıcısı algısında kullanılır. Uyum, form ve moral çarpanlarının çarpımı birleşik tavandan geçer (`M_toplam` 0,90–1,10; §2.2).

### 8.5 Liderlik, hiyerarşi ve gruplar

Hiyerarşi kadro statüsü, yaş, süre, liderlik ve takım içi güven üzerinden oluşur:

- Takım kaptanı.
- Etkili lider.
- Kıdemli oyuncu.
- Önemli oyuncu.
- İlk on bir oyuncusu.
- Rotasyon oyuncusu.
- Gelişim oyuncusu.

Liderler takım toplantısında ve huzursuzluk yayılımında daha etkili olabilir. Kaptanlık etiketi, liderlik özelliğinin yerine geçmez.

**Grup kümeleri**

- Soyunma odası kümeleri dil, ortak geçmiş, yaş, kadro rolü veya ilişkiden çıkabilir.
- Bir oyuncu birden çok kümeye ait olabilir.
- Kümeler en az 3 oyuncu olduğunda grup olarak raporlanır.
- Grup moralini tek bir oyuncunun tepkisi otomatik belirlemez; liderlik ve yakınlık ağırlıkları gerekir.
- Takımın %25’inden fazlası aynı şikâyeti paylaşırsa “yayılma riski” arayüzde gösterilir.
- Grup oluşumu ayrımcılığı veya gerçek ülke stereotiplerini modellemez; kurgusal kültür/dil değerleri nötr ve değiştirilebilir veridir.

## 9. Form modeli

Form, oyuncunun yakın geçmiş performansını özetler. Gizli karakter özelliği değildir; mevcut oyuncu durumudur. Form, nitelikleri kalıcı olarak değiştirmez.

### 9.1 Kısa vade çan eğrisi

Bir maçlık performans, oyuncunun olağan düzeyi etrafında dağılım gösterir:

`MaçSapması ~ Normal(0, σ)`

`σ = 0,08 × (1,25 − 0,50 × N(Tutarlılık))` → 0,10…0,06 (K7; `MAC_MOTORU.md` §4.5 ile aynı)

- Ortalama sapma 0’dır; iyi ve kötü gün olasılığı dengelidir.
- Eski `MaçBağlamı` çarpanı kaldırıldı (= 1): büyük maç dayanımı yalnız §4.2 `b_m` ortalama kaymasıyla etki eder; varyansı ayrıca küçültmez (çift sayım önlendi).
- Baskı yönetimi, baskı altındaki olayları etkiler; tüm performans puanını sabit artırmaz.
- Sonuç ve takım puanı formun tek kaynağı değildir. Oynanan pozisyon, rakip zorluğu, rol ve olay kalitesi dikkate alınır.
- Maç puanı karakter özelliklerinin tamamını ölçmez; savunma işi yapan oyuncu şut katkısı az diye otomatik düşük form almaz.

### 9.2 On maçlık form grafiği

Grafikte son 10 maça ait performans, dakika ve bağlam bilgisi gösterilir.

| Alan | Gösterim |
|---|---|
| Maç performansı | 0–100 veya 1–10 ölçeğinde maç bazlı puan |
| Süre | Oynanan dakika |
| Rol | Maçta oynanan pozisyon ve görev |
| Sonuç | Galibiyet, beraberlik, yenilgi |
| Rakip seviyesi | Düşük/orta/yüksek veya aralık |
| Güven | Dakika ve olay sayısına göre düşük/orta/yüksek |
| Form eğilimi | Son 3 maç ile önceki 7 maç kıyası |

Form özeti:

`Form10 = 0,25×M1 + 0,18×M2 + 0,15×M3 + …`

En yeni maç daha yüksek ağırlık alır; toplam ağırlık 1’e normalize edilir. Sakatlık veya çok kısa süreli maçlar düşük ağırlıkla hesaba katılır. `Form10` 0–100 ölçeğindedir (maç puanları 0–100’e çevrilerek); motora giden `form` (1–20) = `1 + 19 × Form10/100`. Kalıcı kayıt `formHistory`, motor girdisi `form` adını taşır (`SOZLUK_ARAYUZ.md` C.3).

### 9.3 Formun etkileri

- Formun maç performansına etkisi sınırlı ve geçici olmalıdır.
- Üst sınır (K4, bağlayıcı): `FormFactor = 0,96 + 0,08 × N(form)` → 0,96–1,04 (±%4); `N(form)` = (form − 1)/19 ∈ [0,1]. Eski “±%3–5” ve motorun eski 0,94–1,06 aralığı yerine geçer; uyum ve moral çarpanlarıyla birlikte birleşik tavandan geçer.
- Form antrenman gelişimini doğrudan artırmaz.
- Yüksek tutarlılık form çan eğrisini daraltır.
- Öz güven istikrarı, kötü formun güveni ne kadar düşürdüğünü etkiler.
- İyi form, oyuncunun maaş veya transfer değerini başka sistemlerin hesaplamasına veri sağlayabilir.
- Arayüz formu “iyi/kötü oyuncu” etiketi olarak sunmaz; son dönem eğilimini gösterir.

## 10. Gelişim ve karakter bağlantısı

### 10.1 CA ve PA

- **CA (mevcut yetenek):** oyuncunun o anki futbol niteliklerinden türetilen toplam kapasite.
- **PA (potansiyel yetenek):** gelişebileceği üst sınır veya üst sınıra yakın aralık.
- CA ve PA karakter özelliği değildir.
- PA genç oyuncuda aralık olarak belirsiz olabilir; scout bilgisi arttıkça daralır.
- PA sabit tavan olarak başlar. Ağır sakatlık veya olağanüstü gelişimle küçük oynama tasarlanabilir, ancak bu nadir olmalıdır.
- Nitelikler arası CA payları yaş ve pozisyona göre değişir.
- Tek nitelikteki artış, CA artışıyla aynı hızda gerçekleşmeyebilir.

### 10.2 Profesyonellik ve antrenman

Profesyonellik, eğitim ve toparlanma süreçlerine devamlılık verir. Etkisi sınırsız değildir.

`EtkinGelişim = AntrenmanKalitesi × AntrenörKalitesi × Devamlılık × KarakterKatsayısı × PotansiyelPayı`

`KarakterKatsayısı = 0,75 + 0,50×N(Profesyonellik)` → 0,75–1,25
`PotansiyelPayı = clip((PA-CA)/25, 0,15, 1)`

**Gelişim takvimi (K9, bağlayıcı):** sezon 46 haftalık çerçevedir, fakat antrenman gelişimi yalnız **1–38. haftalarda (38 aktif hafta)** işler; 39–46 tatildir ve gelişim üretmez. Yıllık gelişim hedefleri (yaş eğrisi, CA artışı) **aynen korunur**; bu yüzden haftalık katsayılar **× 46/38 = × 1,21** yukarı ölçeklenir. Formül: `HaftalıkKatsayı_yeni = HaftalıkKatsayı_eski × 46/38`, `Yıllık = HaftalıkKatsayı_yeni × 38 = HaftalıkKatsayı_eski × 46` (değişmez). “Sezonluk (~46 hafta)” ifadeleri “38 aktif hafta” olarak okunur.

Yeniden hesaplanmış örnek tablo (haftalık CA artışı; kaynak örnekler `TASARIM.md` G.3 iyi koşul tablosu, temel katsayı 0,08 → 0,08 × 1,21 ≈ 0,097):

| Oyuncu | Eski haftalık ΔCA (46 h) | Yeni haftalık ΔCA (×1,21) | Yıllık ΔCA (yeni × 38) | Eski yıllık (eski × 46) |
|---|---:|---:|---:|---:|
| 17 yaş, CA 55, PA 80, A takımda %30 süre | 0,154 | 0,186 | ≈ +7,1 | ≈ +7,1 |
| 19 yaş, ikinci ligde kiralık, %70 süre | 0,146 | 0,177 | ≈ +6,7 | ≈ +6,7 |
| 19 yaş, birinci ligde %10 süre | 0,099 | 0,120 | ≈ +4,6 | ≈ +4,6 |
| 23 yaş, CA 66, PA 72 (PA payı 0,3) | 0,034 | 0,041 | ≈ +1,6 | ≈ +1,6 |
| 28 yaş, potansiyelinde | ≈ 0 | ≈ 0 | 0 … −0,5 | 0 … −0,5 |

Senaryo 3’teki “12 ay sonraki CA farkı 3–7 puan” yıllık hedeftir ve değişmez. Aylık gösterimde aktif ay ≈ 8,8 (38 hafta / 4,33); tatil haftalarında “aylık verim” gösterilmez.

- PA’ya yaklaştıkça artış yavaşlar.
- Profesyonellik yüksek oyuncunun potansiyeli aşma imkânı yaratmaz.
- Öğrenme açıklığı yeni rol ve teknik çalışmalara daha hızlı uyum sağlar.
- Hırs, hedefe bağlılığı destekler; aşırı yükü ve sakatlık riskini otomatik düşürmez.
- Maç dakikası, özellikle yetişkin oyuncuda gelişim girdisidir.
- Genç oyuncuda kaliteli antrenman ve uygun maç seviyesi daha belirleyici olur.
- Sakatlık, devamlılık ve maç tecrübesini azaltır.

### 10.3 Yaş eğrisi: nitelik grupları

Aşağıdaki yaş eğrileri, özellik başına beklenen gelişim katsayısı taslağıdır. Mutlak nitelik artışı antrenman, CA/PA ve oyuncu niteliğiyle ayrıca sınırlanır.

| Yaş | Teknik | Zihinsel | Fiziksel | Kalecilik |
|---:|---:|---:|---:|---:|
| 15–17 | 1,15 | 0,85 | 1,20 | 0,95 |
| 18–20 | 1,10 | 0,95 | 1,15 | 1,00 |
| 21–23 | 1,00 | 1,00 | 1,00 | 1,05 |
| 24–26 | 0,88 | 1,02 | 0,92 | 1,10 |
| 27–29 | 0,72 | 1,00 | 0,80 | 1,05 |
| 30–32 | 0,55 | 0,92 | 0,62 | 0,95 |
| 33–35 | 0,35 | 0,80 | 0,42 | 0,82 |
| 36+ | 0,20 | 0,65 | 0,25 | 0,65 |

- Hız, hızlanma ve çeviklik gibi fiziksel nitelikler daha erken düşüşe girer.
- Pozisyon alma ve karar verme gibi zihinsel nitelikler geç gelişebilir ve daha geç gerileyebilir.
- Teknik niteliklerin korunması beceriye bağlıdır; çeviklik ve top sürme teknik grubu içinde olsa bile daha erken düşebilir.
- Kaleci refleksi ve pozisyon alma eğrisi saha oyuncularından daha geç düşer.
- Yaş grubu katsayısı, kişisel gelişim ve sakatlık geçmişini geçersiz kılmaz.
- Her yaşta gerçek bireysel değişkenlik korunur.

### 10.4 Patlama ve duraklama olayları

Oyuncu gelişiminde nadir olaylar kullanılabilir:

| Olay | Koşul örneği | Etki |
|---|---|---|
| Gelişim patlaması | 17–21 yaş, yüksek antrenman devamlılığı, yeterli maç dakikası | Seçili niteliklerde kısa dönem ek ilerleme |
| Rolü kavrama | Aynı rolde düzenli çalışma ve maç | Pozisyon/rol aşinalığı daha hızlı artar |
| Gelişim duraklaması | PA’ya yakınlık, düşük antrenman kalitesi veya az süre | Birkaç ay nitelik artışı yavaşlar |
| Güven kaybı | Uzun yedeklik, sakatlık, başarısız rol denemesi | Performans ve gelişim katılımı sınırlanabilir |
| Yeniden ivme | Yeni rol, kiralık tecrübe, antrenman kalitesi artışı | Durağan gelişim yeniden başlayabilir |
| Erken fizik düşüşü | Tekrarlayan ciddi sakatlık veya yüksek yük | Fiziksel niteliklerde daha erken gerileme |

Bu olaylar görünür veya gizli “rastgele şans” değildir. Olay günlüğü, temel neden ve güven düzeyiyle açıklanabilir. Bir patlama oyuncuyu PA’nın çok üzerine taşımaz.

## 11. Yaşlanma, emeklilik ve yeni nesil

### 11.1 Yaşlanma ve kariyer sonu

Oyuncunun emeklilik kararı şu girdilere dayanır:

- Yaş.
- Mevcut CA ve son dönem düşüş hızı.
- Sakatlık geçmişi ve iyileşme.
- Teklif ve rol bulunabilirliği.
- Kişilik, özellikle hırs ve profesyonellik.
- Finansal güvence ve aile/yaşam tercihi için kurgusal soyut tercih.
- Milli takım veya kulüp kariyer hedefleri, varsa.
- Oyuncunun antrenörlük veya başka personel rolüne geçiş ihtimali.

Örnek yıllık emeklilik olasılığı aralıkları başlangıç hedefi:

| Yaş | Yıllık emeklilik olasılığı |
|---:|---:|
| 30 ve altı | %0,1–0,5 |
| 31–33 | %0,5–2 |
| 34–35 | %2–8 |
| 36–37 | %8–20 |
| 38+ | %20–55 |

Bu oranlar kesin yaş kapısı değildir. Düşük seviyede düzenli oynayan 38 yaşındaki oyuncu devam edebilir; yüksek seviyede sakatlık yaşayan 34 yaşındaki oyuncu bırakabilir.

### 11.2 Yeni oyuncu üretimi

Genç oyuncuların üretimi, lig/kulüp düzeyindeki nüfus ihtiyacına göre yapılır. Gerçek oyuncu veya gerçek isim verisi kullanılmaz.

Üretim girdileri:

- Kurgusal ülke nüfusu ve futbol katılım katsayısı.
- Lig ve kulüp sayısı.
- Akademi kapasitesi.
- Kulübün gençlik tesisi ve antrenör kalitesi.
- Bölgesel kültür ve isim üretim kuralları.
- Yaş grubu başına kadro ihtiyacı.
- Dünya çapındaki oyuncu sayısı hedefi.

### 11.3 Genç üretim dağılımı

| Yaş | Üretilen yeni oyuncu payı | Not |
|---|---:|---|
| 15 | %18 | Akademiye yeni katılım |
| 16 | %22 | Geniş yetenek dağılımı |
| 17 | %23 | İlk gelişim gözlemi |
| 18 | %20 | Profesyonel havuza geçiş |
| 19 | %12 | Geç gelişen oyuncular |
| 20 | %5 | Akademi dışı geç giriş |
| **Toplam** | **%100** | |

Nüfus üretiminde:

- Oyuncuların çoğu düşük/orta CA aralığında doğar.
- Üst düzey PA nadir tutulur.
- PA dağılımı lig gücüne göre yumuşak biçimde farklılaşır.
- Her sezon aynı ülkede aynı sayıda yıldız üretilmez.
- Oyuncu isimleri, kurgusal kültür kümeleri ve TELİF kurallarına uygun üreteçle oluşturulur.
- Ad çakışması ve yasaklı isim kontrolü ayrı ad üretim katmanında yapılır.

### 11.4 15–20 sezonluk nüfus dengesi

Dünya simülasyonunun her sezon başında şu denge hesabını çalıştırması önerilir:

`HedefOyuncuSayısı = KulüpKadrosuHedefi + SerbestOyuncuHedefi + AkademiHedefi`

`YeniÜretim = EmekliOlan + KalıcıAyrılan + HedefeGöreEksikOyuncu`

- Her kulübün hedef profesyonel kadro büyüklüğü V0.1’de 20–24 oyuncudur (ort. 22; K8). Daha büyük kadrolar (23–28) sonraki sürümlerde çok yarışmalı ligler için açılabilir.
- Akademi oyuncuları ve sözleşmesiz oyuncular profesyonel toplamdan ayrı izlenir.
- Yaş grubu başına nüfus, 15–20 sezon simülasyonunda gözlemlenir.
- Oyuncu üretimi, emeklilikleri birebir aynı sezonda kopyalamaz; 2–3 sezonluk hareketli ortalama kullanır.
- Dünya toplam oyuncu sayısının hedef çevresinde ±%5–8 aralığında kalması amaçlanır.
- Aşırı büyüme varsa yeni üretim azaltılır; yetersiz büyüme varsa akademi ve serbest oyuncu üretimi artırılır.
- Kulüp kapanması, lig genişlemesi ve yeni kulüp açılması nüfus hedefini günceller.
- Yaş dağılımı yalnız toplam nüfusa bakılarak dengelenmez; 15–20, 21–25, 26–30, 31+ grupları ayrı izlenir.
- 20 sezon sonunda gençlerin üst seviyeye erişebilmesi ve yıldızların yaşlanıp emekli olması düzenli olarak doğrulanır.
- YZ kulüpler de oyuncu geliştirir, satabilir, sözleşme yenileyebilir ve kadro daraltabilir.

## 12. Başlangıç değeri tabloları

### 12.1 Genel nüfus dağılımı

Başlangıç veri üretiminde karakter değerleri 1–20 arasındadır. Aşağıdaki dağılım, pozisyon ve lig seviyesine göre hafif uyarlanır.

| Dilim | Değer aralığı | Oyuncu payı |
|---|---:|---:|
| Çok düşük | 1–4 | %6 |
| Düşük | 5–8 | %18 |
| Ortalama altı | 9–11 | %28 |
| Ortalama üstü | 12–14 | %28 |
| Yüksek | 15–17 | %16 |
| Nadir uç | 18–20 | %4 |
| **Toplam** |  | **%100** |

Dağılım bütün özellikler için aynı olmak zorunda değildir. Örneğin sakatlık yatkınlığının yüksek olması olumlu özellik üretimi sayılmadığından, oyuncuların %4’ünün 18–20 aralığında bulunması “iyi kişilik” oranı olarak yorumlanmaz.

### 12.2 Özellik başlangıç ortalamaları

| Özellik | Ortalama | Standart sapma | Üretim notu |
|---|---:|---:|---|
| Baskı dayanımı | 10,5 | 3,0 | Büyük maç deneyimiyle zaman içinde gelişebilir |
| Büyük maç dayanımı | 10,0 | 3,0 | Deneyim ve bireysel fark geniş |
| Tutarlılık | 11,0 | 2,8 | Orta değer çevresinde dar dağılım |
| Sakatlık yatkınlığı | 10,0 | 3,0 | Yüksek değer risk anlamına gelir |
| Profesyonellik | 11,0 | 3,0 | Yaşla yavaş değişebilir |
| Hırs | 11,5 | 3,0 | Gençlerde varyans daha geniş |
| Sadakat | 10,0 | 3,2 | Kulüp ilişkisi ve kariyer koşullarıyla etkileşir |
| Liderlik | 9,0 | 3,2 | Nadir yüksek liderler takımda dağıtılır |
| Agresiflik | 10,0 | 3,0 | Ülke kültürü etkisi küçük tutulur |
| Disiplin | 11,0 | 3,0 | Agresiflikle tam ters korelasyon kurulmaz |
| Adaptasyon | 10,5 | 3,0 | Kültür ve dil bağlamında görünür etkisi olur |
| Çok yönlülük | 9,5 | 3,0 | Rol ve pozisyon geçmişine göre artabilir |
| Paragözlük | 10,0 | 3,0 | Kulüp itibarı ve maaş taleplerinde kullanılır |
| Dışlanma hassasiyeti | 10,0 | 3,2 | Rol ve süre beklentileriyle birlikte değerlendirilir |
| Öfke/mizaç | 9,0 | 3,0 | Yüksek değer otomatik kötü oyuncu yapmaz |
| Öğrenme açıklığı | 10,5 | 3,0 | Eğitim ve geri bildirim hızına katkı verir |
| Öz güven istikrarı | 10,0 | 3,0 | Kısa dönem form dalgalanmasını düzenler |
| Takımcılık | 11,0 | 2,8 | Uyum hesaplarında kullanılır |
| Rekabetçilik | 10,5 | 3,0 | Forma yarışına farklı tepki sağlar |
| Söz hassasiyeti | 10,0 | 3,0 | Teknik direktör güveniyle etkileşir |

### 12.3 Pozisyona göre başlangıç eğilimleri

Aşağıdaki farklar ülke veya kulüp sabiti değildir; rol dağılımı için hafif üretim eğilimidir.

| Pozisyon grubu | Görece yüksek üretilebilen özellikler | Dikkat |
|---|---|---|
| Kaleci | Baskı dayanımı, tutarlılık, profesyonellik | Liderlik olasılığı hafif artabilir |
| Stoper | Disiplin, profesyonellik, tutarlılık | Agresiflik ve öfke birbirinden bağımsız |
| Bek | Hırs, dayanıklılığa çalışma isteği, adaptasyon | Çok yönlülük rol geçmişine bağlı |
| Merkez orta saha | Öğrenme açıklığı, takımcılık, tutarlılık | Liderlik pozisyon nedeniyle otomatik yüksek olmaz |
| Kanat | Hırs, rekabetçilik, öz güven dalgalanması | Paragözlük ve hassasiyet sabitlenmez |
| Forvet | Hırs, baskı dayanımı çeşitliliği, rekabetçilik | Yüksek skorcu olmak yüksek öfke anlamına gelmez |

Pozisyon üretim eğilimi özelliğe en fazla ±0,5 ortalama puan ekler; karakter dağılımını tek tipe dönüştürmez.

### 12.4 Yaşa göre başlangıç özellikleri

| Yaş grubu | Değişebilecek özellikler | Başlangıç kuralı |
|---|---|---|
| 15–17 | Öğrenme açıklığı, disiplin, öz güven istikrarı | Daha geniş dağılım; gelişim için alan |
| 18–20 | Hırs, rekabetçilik, profesyonellik | Deneyim ve çevre etkisi belirgin |
| 21–25 | Profesyonellik, tutarlılık, adaptasyon | Kariyer alışkanlıkları oturmaya başlar |
| 26–30 | Sadakat, liderlik, disiplin | Uzun dönem davranış gözlemi daha güvenilir |
| 31+ | Liderlik, profesyonellik, tutarlılık | Küçük deneyim etkileri; kişilik sabitliğine yakın |

Karakter özellikleri her sezon baştan üretilmez. Yıllık değişim çoğunlukla 0–1 puanla sınırlıdır; ağır kariyer olayı veya uzun dönem davranış eğilimi varsa özel güncelleme uygulanabilir.

## 13. Scout bilgisi ve karakter görünürlüğü

Gizli karakter özellikleri kullanıcının anlamlı karar verebilmesi için davranış raporlarıyla kısmen görünür olur.

| Bilgi düzeyi | Gösterim |
|---|---|
| Bilinmiyor | Özellik sayısal gösterilmez; yalnızca gözlem eksikliği belirtilir |
| Düşük | “Baskı altında aceleci görünebilir” gibi tek davranış gözlemi |
| Orta | Özellik aralığı ve güven seviyesi |
| Yüksek | Dar aralık ve birden fazla örnek |
| Uzun dönem gözlem | Eğilim, örnek olay ve tarihli scout notu |

Görünürlük kaynakları:

- Scout gözlemi.
- Antrenman ve maç davranışı.
- Oyuncu görüşmeleri.
- Basın ve takım arkadaşı söylentileri.
- Mentorluk ilişkisinden gelen rapor.
- Kulüpte uzun süreli gözlem.

Rapor “oyuncunun karakteri kesin böyledir” diliyle verilmez. Örnek: “Son 8 maçın 3’ünde baskı altında aceleci karar verdi; güven orta.”

## 14. Karakterin diğer sistemlere veri aktarımı

| Sistem | Okuyacağı karakter verisi | Üreteceği sonuç |
|---|---|---|
| Maç motoru | `hiddenTraits` (V0.1 etkin olanlar): baskı dayanımı, büyük maç dayanımı, tutarlılık, sakatlık yatkınlığı, profesyonellik, hırs, disiplin, türetilmiş kart eğilimi (disiplin + öfke); görünür nitelik olarak agresiflik, liderlik, kararlılık, takım oyunu. Öz güven istikrarı motora doğrudan değil `teamState.confidence` üzerinden girer | Davranış olasılığı ve karar girdileri (`MAC_MOTORU.md` §4.5 ölçekli formüller) |
| Antrenman | Profesyonellik, hırs, öğrenme açıklığı, disiplin, sakatlık yatkınlığı | Katılım, verim ve yük toleransı |
| Moral | Süre beklentisi, dışlanma hassasiyeti, öz güven, söz hassasiyeti | Olay sonrası moral değişim katsayısı |
| Transfer | Hırs, sadakat, adaptasyon, paragözlük, büyük maç dayanımı | Teklif tercih ağırlıkları |
| Sözleşme | Paragözlük, söz hassasiyeti, hırs, sadakat | Maaş/prim/rol pazarlığı tepkisi |
| Soyunma odası | Liderlik, takımcılık, sadakat, öfke, disiplin, hassasiyet | Grup etkisi ve çatışma yayılımı |
| Gelişim | Profesyonellik, öğrenme açıklığı, hırs, çok yönlülük | Gelişim katılımı ve rol öğrenme hızı |
| Sakatlık sistemi | Sakatlık yatkınlığı, profesyonellik, yük yönetimi | Risk girdisi; nihai sakatlık çözümü ayrı modülde |
| Basın sistemi | Öfke/mizaç, söz hassasiyeti, liderlik, dışlanma hassasiyeti | Röportaj ve açıklama tepkisi |
| Teknik direktör ilişkisi | Söz hassasiyeti, sadakat, disiplin, hırs | Güven ve görüşme tepkisi |

Karakter sistemi bu sonuçları diğer sistemler adına karara bağlamaz. Örneğin paragözlük sözleşmede maaş talebi ağırlığı üretir; kulüp bütçesinin yeterli olup olmadığını finans sistemi belirler.

## 15. Uzun dönem denge ve tasarım sınırları

- Tek bir karakter özelliği maç kazandırmamalı veya kaybettirmemelidir.
- Gizli değer kullanıcıya davranış örnekleriyle anlamlı biçimde çıkarılabilmelidir.
- Yüksek karakter puanı, düşük futbol niteliğini ortadan kaldırmamalıdır.
- Düşük profesyonellik oyuncunun hiç gelişemeyeceği anlamına gelmemelidir.
- Sakatlık yatkınlığı oyuncunun kesin sakatlanacağı anlamına gelmemelidir.
- Yedek kalan yıldızın her biri otomatik olarak transfer istememelidir.
- Takım uyumu, kötü kadro kurulumunu sihirli biçimde telafi etmemelidir.
- Dil ve kültür grupları küçük uyum girdisi olmalı, zorunlu arkadaşlık yaratmamalıdır.
- Hiyerarşi, kaptanlık simgesiyle sınırlı kalmamalı; grup etkisi ölçülebilir olmalıdır.
- 15–20 sezon simülasyonunda karakter dağılımı çökmeden korunmalıdır.
- Emeklilik ve genç üretimi, nüfus ve yaş dağılımı hedefleriyle birlikte izlenmelidir.
- Arketip oranları gerçek dünya milliyet veya stereotip kalıplarına dayandırılmamalıdır.
- Kurgusal isim ve kültür üretimi `docs/TELIF.md` kurallarını izlemelidir.

## 16. Ölçülecek sistem hedefleri

| Ölçüm | Tasarım hedefi |
|---|---:|
| Karakter özelliklerinin maçta tek başına oluşturduğu beklenen performans farkı | CA eşit oyuncular arasında çoğu maçta küçük; ±0,3–0,7 maç puanı bandı |
| Karakter kaynaklı tek eylem düzeltmesi | Gizli özellik fayda katkıları toplamı ±0,15 (motor §6.4); çarpan kanalında büyük maç ±%3, form/uyum/moral her biri ±%4, birleşik tavan 0,90–1,10 (K4) |
| Moral değişimi | Olağan olay başına 1–8 puan |
| Huzursuzluk gelişimi | Tek bir yedek maçla transfer talebi oluşmamalı |
| İlişki grafı güncellemesi | Maç/antrenman/olay sonrası kademeli; günlük ani sıçrama yok |
| Yaşlı oyuncu emekliliği | 15–20 sezon simülasyonunda yaş gruplarıyla uyumlu |
| Dünya oyuncu nüfusu | Hedef toplamın ±%5–8 bandında |
| PA’yı aşan gelişim | Olağan koşullarda oluşmamalı |
| Taktik uyum etkisi | Pas ve pozisyon çakışmasına sınırlı, açıklanabilir düzeltme |
| Kişilik görünürlük doğruluğu | Scout güven seviyesi arttıkça rapor aralığı daralmalı |

## 17. İlk sürüm kapsamı ve genişleme

İlk oynanabilir sürümde:

- 16 gizli karakter özelliğinin tamamı üretilir ve saklanır; bunlardan **12’si etkin** (baskı dayanımı, büyük maç dayanımı, tutarlılık, sakatlık yatkınlığı, profesyonellik, hırs, sadakat, disiplin, öfke/mizaç, dışlanma hassasiyeti, öz güven istikrarı, öğrenme açıklığı), **4’ü pasif** (paragözlük, adaptasyon, rekabetçilik, söz hassasiyeti; V0.1 formüllerinde N = 0,5). Liderlik, agresiflik, çok yönlülük, takım oyunu ve kararlılık görünür nitelik olarak etkindir. Her etkin özelliğin yönlü testi `SOZLUK_ARAYUZ.md` A.2’de adlandırılmıştır.
- Moral bileşenleri, süre beklentisi ve teknik direktör ilişkisi çalışır.
- Yedek kalma huzursuzluğu görüşme, şikâyet ve transfer isteği basamaklarını destekler.
- Oyuncu ilişkileri için dostluk, rekabet, mentorluk ve liderlik kenarları bulunur.
- Form grafiği son 10 maçı gösterir.
- Profesyonellik antrenman verimini sınırları içinde etkiler.
- CA/PA, yaş eğrisi ve emeklilik simülasyonu temel seviyede çalışır.
- Genç üretimi, 2 lig ve 20–30 kulüplük ilk dünya nüfusuna göre dengelenir.
- Gizli özellikler doğrudan gösterilmez; rapor aralığı ve davranış gözlemi sunulur.

Sonraki genişleme:

- Daha derin menajer ve medya etkileşimleri.
- Mentorluk programları ve uzun dönem kişisel gelişim planları.
- Oyuncu gruplarının toplantı ve kaptanlık tepkileri.
- Dil öğrenme ve ülkeye uyum aşamaları.
- Genç oyuncu aile/akademi desteğinin soyut etkisi.
- Emeklilik sonrası antrenörlük veya kulüp görevi.
- Lig kültürü, kulüp tarihi ve taraftar baskısının karakter tercihleriyle etkileşimi.

## 18. Açık kalibrasyon kararları

Aşağıdaki değerler simülasyonla kesinleştirilmelidir:

- Gizli özelliklerin dağılımı ve özellikler arası korelasyon.
- Karakter özelliklerinin maç motoruna gireceği kesin etki aralıkları.
- Moral bileşen ağırlıkları ve süre eşiği.
- Liderlerin şikâyet yayılımına katkısı.
- İlişki grafının maç başına güncellenme miktarı.
- Aynı oyuncularla oynama alışkanlığının uyuma katkısı.
- Form çan eğrisinin standart sapması ve rakip düzeltmesi.
- Yaş grupları için nitelik bazında gelişim/gerileme eğrileri.
- Emeklilik olasılığı ve 15–20 sezon nüfus kontrolü.
- Genç oyuncu PA dağılımı.
- Profesyonellik ve öğrenme açıklığının gelişime toplam etkisi.
- Oyuncu kişiliğinin gizlilik düzeyi ve scout raporunun hata payı.

Bu kararlar futbolcu üretiminden maç motoruna kadar açık veri sözleşmeleriyle taşınmalı; oyuncu karakteri tek bir merkezi puana indirgenmemelidir.
