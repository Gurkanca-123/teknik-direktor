# Maç Motoru — Matematiksel Model

> **Durum:** Tasarım belgesi. Sayısal parametreler ilk sürüm başlangıç değerleridir; kalibrasyonla ayarlanır. Model başka oyunların gizli kurallarını veya gerçek oyuncu verilerini kullanmaz. Bütün lig, kulüp ve oyuncu verileri kurgusaldır.

## 1. Amaç ve kapsam

Maç motoru, takımların kadro ve taktiklerinden başlayarak maçın olaylarını, skorunu, oyuncu performanslarını ve istatistiklerini üretir.

Motor:

- Bağımsız bir modüldür.
- Maçın dışında kalan kariyer, ekonomi, antrenman ve lig durumu hakkında varsayım yapmaz.
- Girdisini değiştirmez ve dış durumu okumaz veya yazmaz.
- Aynı girdi ve aynı seed ile aynı sonucu üretir.
- İki simülasyon biçimi sunar:
  - **Hızlı model:** olay zinciriyle maç üretir; bilgisayar kontrollü takımlar ve sezon simülasyonları için.
  - **Uzamsal model:** oyuncuları 2D sahada 10 Hz adımlarla hareket ettirir; izlenen kullanıcı maçları için.
- Her iki modelde de ortak olay, istatistik, kart, sakatlık, yorgunluk ve oyuncu notu tanımlarını kullanır.

İlk hedef, gerçekçi ve açıklanabilir maçlar üretmektir. Simülasyonun her sonucu tek bir “güç puanından” çıkmaz; oyuncu nitelikleri, rol, takım talimatı, taktik eşleşmesi, maç koşulları ve rastgelelik birlikte değerlendirilir.

## 2. Modül sözleşmesi

### 2.1 Girdi: `MatchInput`

| Alan | İçerik | Birim/ölçek |
|---|---|---:|
| `matchId` | Tekil maç kimliği | Dize/kimlik |
| `seed` | Maçın ana rastgelelik tohumu | 32 veya 64 bit tamsayı |
| `homeTeam` | Ev sahibi takım kadrosu ve taktiği | Aşağıdaki şema |
| `awayTeam` | Deplasman takımı kadrosu ve taktiği | Aşağıdaki şema |
| `environment` | Hava, saha, ev avantajı, seyirci ve maç önemi | Aşağıdaki şema |
| `modelMode` | Hızlı veya uzamsal model | Enum |
| `spatialCapture` | Konum örnekleri isteniyor mu? | Boolean |
| `duration` | Normal süre, uzatma ve devre arası ayarları | Dakika |

### 2.2 Takım girdisi

Bir takım girdisi ilk 11’i, yedekleri ve maç planını içerir.

| Alan | İçerik |
|---|---|
| `teamId` | Takım kimliği |
| `lineup[11]` | Başlangıç kadrosu; kaleci dahil 11 oyuncu |
| `substitutes[]` | Yedek oyuncular; başlangıç hedefi 9 yedek |
| `tactics` | Hücum/savunma formasyonu, roller, görevler, takım talimatları ve duran top düzeni |
| `teamState` | Takım uyumu, moral ve güven |
| `captainId` | Kaptan; liderlik aktarımı için |
| `benchPlan` | Otomatik değişiklik koşulları, varsa |
| `formationVersion` | Taktik paketinin sürümü |

Taktik paketinin ayrıntılı alanları `docs/TAKTIK.md` ile eşleşir. Bu modül taktik paketini yorumlar; taktik düzenleme arayüzünü veya saklama modelini tanımlamaz.

### 2.3 Oyuncu girdisi

| Alan | İçerik | Ölçek |
|---|---|---:|
| `playerId` | Tekil oyuncu kimliği | Kimlik |
| `attributes` | Teknik, zihinsel, fiziksel ve kaleci nitelikleri | Her biri 1–20 |
| `hiddenTraits` | Gizli karakter özellikleri | 1–20 |
| `form` | Son dönem maç formu | 1–20 |
| `condition` | Maç başı kondisyon | 0–100 |
| `sharpness` | Maç keskinliği | 0–100 |
| `morale` | Oyuncu morali | 0–100 |
| `positions` | Doğal/mevcut pozisyon yatkınlığı | 0–100 |
| `preferredFoot` | Sağ, sol veya iki ayak | Enum |
| `heightCm` | Hava topu hesabı için boy | cm |
| `weightKg` | İsteğe bağlı fiziksel profil | kg |
| `injuryState` | Aktif sakatlık veya kısıtlama | Yapı |
| `minutesRecent` | Son dönemde oynanan dakika | 0–yüksek |
| `relationshipVector` | Takım arkadaşlarıyla uyum | 0–100 |
| `disciplineState` | Kart ve faul eğilimi için durum | Yapı |

`condition`, önceki maçtan motorun dışında hesaplanmış maç öncesi değerdir. Maç motoru bunu girdi olarak alır ve maç sonu yorgunluk çıktısı üretir; kadro veritabanını güncellemez.

### 2.4 Çevre girdisi

| Alan | Örnek ölçek | Başlangıç yorumu |
|---|---:|---|
| `weather.temperatureC` | −5…40 | Aşırı sıcaklık yorgunluğu artırır |
| `weather.rain` | 0–1 | Kontrol ve pas hatası olasılığı |
| `weather.windMs` | 0–20 | Uzun pas ve orta sapması |
| `pitch.quality` | 0–100 | Kontrol, pas ve sakatlık etkisi |
| `pitch.wetness` | 0–1 | Kayma ve top hızı |
| `homeAdvantage` | 0–1 | Ev desteğinin maç etkisi |
| `crowdIntensity` | 0–1 | Baskı ve moral etkisi |
| `matchImportance` | 0–1 | Büyük maç karakteri ve risk davranışı |
| `referee.strictness` | 0–1 | Faul, avantaj ve kart eşiği |
| `referee.contactTolerance` | 0–1 | Temas faulü eşiği |

### 2.5 Çıktı: `MatchOutput`

| Alan | İçerik |
|---|---|
| `score` | Ev ve deplasman golü |
| `events[]` | Dakika ve olay sıralı maç akışı |
| `teamStats` | Topa sahip olma, şut, isabet, xG, korner, faul, kart vb. |
| `playerStats[]` | Oyuncu bazında pas, müdahale, şut, koşu, düello ve benzeri |
| `playerRatings[]` | Oyuncu notu ve not bileşenleri |
| `injuries[]` | Maçta oluşan sakatlık olayları ve şiddeti |
| `cards[]` | Sarı/kırmızı kartlar |
| `substitutions[]` | Değişiklikler ve değişiklik nedeni |
| `fatigue[]` | Oyuncu bazında maç sonu yorgunluğu |
| `tacticalFingerprint` | Maçta ölçülen takım davranış metrikleri |
| `positionFrames[]` | İsteğe bağlı konum kareleri |
| `replayLog` | Tohum, karar ve olay kayıtları; tekrar üretim için |

Maç olayları kronolojik olarak saklanır. Aynı dakikadaki olaylar `sequenceIndex` ile sıralanır. Olay kaydı, sunum metni değil, sunum katmanının yorumlayabileceği yapılandırılmış veri olmalıdır.

### 2.6 Saflık ve determinizm

Motorun davranışı şu eşitlikle tanımlanır:

\[
MatchOutput = Simulate(MatchInput)
\]

Aynı `MatchInput` aynı `MatchOutput` üretir. Saat, ağ, kullanıcı profili, dış dosya, küresel RNG veya değişebilir dünya durumu okunmaz. Motorun çağıranı sonuçları saklama ve maç sonrası oyuncu/takım durumlarını güncelleme sorumluluğunu taşır.

## 3. Ölçekler ve ortak matematik

### 3.1 Nitelik normalizasyonu

1–20 nitelikleri olasılık formüllerine doğrudan sokulmaz. Önce 0–1 aralığına taşınır:

\[
N(a)=\frac{a-1}{19}
\]

- 1 niteliği: \(N=0\)
- 10 niteliği: \(N \approx 0.474\)
- 20 niteliği: \(N=1\)

Başlangıçta niteliklerin doğrusal etkisi kullanılır. Kalibrasyon, belirli aksiyonlarda doğrusal olmayan eğri gerektirirse aşağıdaki biçim kullanılabilir:

\[
N_\gamma(a)=N(a)^\gamma
\]

\(\gamma=1\) doğrusal başlangıçtır. Yüksek niteliklerin daha seyrek ve değerli olmasını sağlamak için \(\gamma=1.15\) başlangıç denemesi olabilir; kalibrasyonla ayarlanır.

### 3.2 Sigmoid ve lojit

Başarı olasılıklarının çoğu lojistik fonksiyonla hesaplanır:

\[
\sigma(z)=\frac{1}{1+e^{-z}}
\]

İstenen olasılıktan lojit parametresine dönüşüm:

\[
logit(p)=\ln\left(\frac{p}{1-p}\right)
\]

Örnek: \(p=0.70\) için \(logit(p)\approx0.847\).

Bu biçim olasılığı 0–1 arasında tutar ve nitelik etkilerinin sınır dışına taşmasını önler.

### 3.3 Değişken ve katsayı gösterimi

- \(A\): topa sahip takım.
- \(D\): savunma yapan takım.
- \(i\): aksiyonu yapan oyuncu.
- \(j\): aksiyona karşı savunan oyuncu.
- \(z\): özelliklerin ağırlıklı toplamı.
- \(\epsilon\): seed’li rastgele gürültü.
- \(\operatorname{clamp}(x,a,b)\): \(x\)’i \([a,b]\) aralığında sınırlar.
- \(hız_i\): ayrı bir nitelik değildir; türetilmiş değerdir: \(hız_i=(hızlanma_i+üstHız_i)/2\) (1–20). Formüllerde \(N(hız_i)\) bu türetilmiş değerin normalizasyonudur.
- Gizli özellikler ve 0–1 olarak tanımlanmamış her nitelik formüle \(N(\cdot)\) ile girer; ham 1–20 değer doğrudan kullanılmaz.
- Bütün katsayılar **başlangıç değeri, kalibrasyonla ayarlanır**.

Rastgelelik, olasılığı karar sonucuna çevirirken kullanılır. Aksiyon olasılıklarını oyuncu niteliğiyle ilişkilendiren katsayılar maçlar arasında sabit kalır.

## 4. Oyuncu nitelikleri

### 4.1 Teknik nitelikler

| Nitelik | Maç motorundaki etkisi |
|---|---|
| Pas | Pasın hedefe erişmesi ve alıcıya uygun hızla gitmesi |
| İlk kontrol | Gelen pası baskı altında kontrol etme |
| Dribling | Topla taşıma ve bire bir geçme |
| Top sürme tekniği | Dar alanda topu koruma ve yön değiştirme |
| Şut | Şutun hedefe yönelme kalitesi; kaleciye gitmeyen şut oranı |
| Bitiricilik | xG sonrası isabet ve gol dönüşümüne küçük katkı |
| Uzun şut | Ceza sahası dışı şut kalitesi |
| Orta | Kanattan ceza alanına top gönderme kalitesi |
| Uzun pas | Mesafeli ve çapraz pas isabeti |
| Teknik | Zor pas, kontrol ve şut aksiyonlarının genel uygulaması |
| Markaj | Rakip hücumcunun top alma ve dönme alanını kısıtlama |
| Top kapma | Müdahale zamanlaması ve temiz top kazanma |
| Mücadele | Fiziksel temaslı düellolar |
| Hava hâkimiyeti | Hava topuna çıkış zamanlaması ve yönlendirme |
| Duran top | Serbest vuruş ve korner servis kalitesi |
| Penaltı | Penaltı vuruşunda yön ve güç kontrolü |
| Çok yönlülük | Doğal olmayan pozisyonda nitelik cezasının azaltılması |

### 4.2 Zihinsel nitelikler

| Nitelik | Maç motorundaki etkisi |
|---|---|
| Karar verme | Fayda hesabına göre doğru aksiyonu seçme |
| Görüş | Pas seçeneklerini ve ileri konumdaki oyuncuları algılama |
| Soğukkanlılık | Baskı ve şut anında karar/uygulama istikrarı |
| Öngörü | Rakip pas yönünü ve ikinci topu erken okuma |
| Topsuz alan | Topa sahip değilken uygun koşu ve boşluk bulma |
| Pozisyon alma | Savunma ve destek şeklinin doğru kurulması |
| Konsantrasyon | Maç boyunca hata olasılığının yavaş artması |
| Çalışkanlık | Pres, geri koşu ve topsuz destek eforu |
| Cesaret | Temaslı ve hava topu mücadelelerine katılma |
| Takım oyunu | Takım arkadaşına uygun aksiyon seçme ve rol uyumu |
| Liderlik | Kaptan/tecrübeli oyuncudan yakın çevreye düzen aktarımı |
| Kararlılık | Geri düşme ve maç sonu baskısında çalışma düzeyini koruma |
| Yaratıcılık | Standart dışı pas ve hücum çözümü üretme |
| Agresiflik | Temas ve müdahale sıklığı; faul/kart maliyetiyle birlikte işler |

### 4.3 Fiziksel nitelikler

| Nitelik | Maç motorundaki etkisi |
|---|---|
| Hızlanma | İlk 2–5 metrede boşluk kazanma |
| Üst hız | Uzun koşu ve geçiş hücumu hızı |
| Çeviklik | Dar alan yön değişimi ve pres kaçışı |
| Denge | Temas altında topu koruma ve ayakta kalma |
| Kuvvet | Omuz omuza mücadele, top koruma ve hava düellosu |
| Dayanıklılık | Yüksek tempoda efor ve yorgunluk eğrisi |
| Sıçrama | Hava topunda erişim yüksekliği |
| Doğal kondisyon | Maç öncesi kondisyonun eforla ne kadar hızlı düşeceği |
| Sakatlanma dayanıklılığı | Yük altında sakatlık olasılığı |

### 4.4 Kaleci nitelikleri

Kaleci nitelikleri de 1–20 ölçeğindedir. Kaleci dış saha oyuncusu nitelikleriyle de şut/pas ve oyun kurma aksiyonlarına katılır.

| Nitelik | Maç motorundaki etkisi |
|---|---|
| Refleks | Yakın mesafeli ve ani şutlara tepki |
| Kaleci pozisyonu | Şut hattını ve açıları önceden kapatma |
| Bire bir | Hücumcuyla karşı karşıya kalınca açı daraltma |
| Top tutma | Kurtarış sonrası topu elde tutma |
| Hava topu hâkimiyeti | Orta ve duran topu yakalama/yumruklama |
| Dağıtım | Elle veya ayakla başlatılan pasın kalitesi |
| Alan hâkimiyeti | Kalecinin kale alanından çıkma kararları |
| Karar verme | Çıkış, bekleme, yumruklama veya tutma seçimi |
| Çeviklik | Yana uzanma ve yerden şut kurtarma |

### 4.5 Gizli karakter özellikleri

Gizli özellikler, keşif/rapor sisteminin dışında maç motoruna girdi olarak verilir. Motor bunları göstermez; yalnız sonuçlara etkilerini hesaplar.

| Özellik | Etkisi ve başlangıç formülü |
|---|---|
| Baskı dayanımı | Baskı kaynaklı hata cezasını azaltır: \(b_p=0.12(1-N(trait))\) |
| Büyük maç oyuncusu | Önemli maçta performans düzeltmesi (merkezli; `OYUNCU_KARAKTERI.md` §4.2 ile aynı): \(b_m=0.06(N(trait)-0.5)\cdot importance\) |
| Tutarlılık | Maç içi performans gürültüsünü azaltır (`OYUNCU_KARAKTERI.md` §4.3/§9.1 biçimi, temel dalgalanma 0.08): \(\sigma_\epsilon=0.08(1.25-0.50N(trait))\) → 0.10…0.06 |
| Sakatlık yatkınlığı | Yük kaynaklı sakatlık olasılığını artırır: lojitte \(+0.90N(trait)\) (bkz. 10.2; 1→20 arasında yaklaşık 2.4 kat) |
| Profesyonellik | Yorgunluk toparlanmasını ve efor disiplinini iyileştirir: \(+0.05N(trait)\) (bkz. 8.6 `Recovery` terimi) |
| Agresiflik | Temas girişimlerini artırır; kart/faule de ek risk taşır |
| Disiplin | Faul eşiğini yükseltir: 7.11’de lojitte \(-0.70N(disiplin)\) (`OYUNCU_KARAKTERI.md` §4.7) |
| Kart eğilimi | Hakem eşiğine karşı kart olasılığını artırır: lojitte \(+0.90N(trait)\) (bkz. 7.11) |
| Liderlik | Yakındaki oyuncuların pozisyon/karar koordinasyonuna küçük bonus |
| Kararlılık | Gerideyken çaba düşüşünü azaltır; yüksek eforu sürdürür |
| Sadakat | Maç içi doğrudan etki yoktur; maç motoru dışında sözleşme/psikoloji sistemine aittir |
| Hırslılık | Maç önemine bağlı efor ve risk artışı; yorgunluk maliyeti de artar |
| Soğukkanlılık eğilimi | Kritik şut/pas anında baskı cezasını azaltır |
| Takım oyunculuğu | Topu erken paylaşma ve takım taktiğine uyum olasılığını artırır |
| Kibir/özgüven aşırılığı | Bazı oyuncularda düşük faydalı bireysel aksiyona küçük eğilim; kontrollü uygulanmalı |
| Tecrübe | Maç sonu baskısında karar gürültüsünü azaltır |

Özelliğin çok küçük etkilerle uygulanması, aynı oyuncu karakterinin tek başına maçı belirlemesini önler. Gizli özellikler yeteneğin yerine geçmez.

## 5. Alan ve konum modeli

### 5.1 Saha koordinatları

Saha boyutları:

- Uzunluk: **105 m**
- Genişlik: **68 m**
- Ev sahibi hücum yönü ilk yarı için \(+x\), ikinci yarı için yön değiştirir.
- Sol-sağ koridor için \(y \in [0,68]\).
- Kale merkezleri \(x=0\) ve \(x=105\), \(y=34\).
- Ceza alanı yaklaşık \(16.5 \times 40.3\) m; altıpas \(5.5 \times 18.3\) m.
- Merkez çizgisi \(x=52.5\).

Savunma ve hücum çizgilerini takımın hücum yönüne göre normalize etmek, devre değişiminde taktik kodunun değişmesini önler.

### 5.2 Bölge ızgarası

Başlangıç modeli 12 × 8 ızgara kullanır:

- x ekseni: 12 sütun, her biri \(8.75\) m.
- y ekseni: 8 sıra, her biri \(8.5\) m.
- Her hücrede top ve oyuncu yoğunluğu sayılır.
- Hücre değeri topa sahip takımın hücum yönüne göre hesaplanır.

Alternatif 14 × 10 ızgara daha fazla konum ayrıntısı verir; 12 × 8 ilk sürüm için maliyet ve okunabilirlik dengesidir.

### 5.3 xT-benzeri alan değeri

Hücum yönünde ilerledikçe hücre değeri artar; merkez ceza alanı ve yakın kale çevresi en yüksek değere sahiptir. Başlangıç tablosu aşağıda verilmiştir. Her hücre x konum sırasına göre soldan sağa gösterilir; satırlar üst kanattan alt kanada gider.

**Hücum yönüne göre normalize edilmiş başlangıç değerleri:**

| y \ x | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0 | .00 | .00 | .00 | .01 | .01 | .02 | .02 | .03 | .05 | .07 | .09 | .10 |
| 1 | .00 | .00 | .01 | .01 | .02 | .03 | .04 | .05 | .08 | .12 | .16 | .18 |
| 2 | .00 | .01 | .01 | .02 | .03 | .05 | .07 | .10 | .16 | .24 | .32 | .36 |
| 3 | .00 | .01 | .02 | .03 | .05 | .09 | .15 | .24 | .38 | .52 | .64 | .70 |
| 4 | .00 | .01 | .02 | .03 | .05 | .09 | .15 | .24 | .38 | .52 | .64 | .70 |
| 5 | .00 | .01 | .01 | .02 | .03 | .05 | .07 | .10 | .16 | .24 | .32 | .36 |
| 6 | .00 | .00 | .01 | .01 | .02 | .03 | .04 | .05 | .08 | .12 | .16 | .18 |
| 7 | .00 | .00 | .00 | .01 | .01 | .02 | .02 | .03 | .05 | .07 | .09 | .10 |

Tablo \(y=34\) çizgisine göre simetriktir: kale ağzı (\(y\approx30.3\ldots37.7\)) 3. ve 4. sıraların sınırına düştüğü için en yüksek değer bu iki sırada yer alır (satır \(k\) = satır \(7-k\)).

Bu tablo **başlangıç değeridir, kalibrasyonla ayarlanır**. Hücre değeri gol olasılığı değil, aksiyonun sonraki konumlara göre beklenen hücum tehdididir.

Bir aksiyonun beklenen alan değeri:

\[
xT_{gain}=V(pos_{sonraki})-V(pos_{şimdi})
\]

Kaybedilen topun tehlikesi ayrı risk teriminde yer alır; xT değeri tek başına pas tercihini belirlemez.

### 5.4 Formasyondan temel konum üretme

Taktik paketi oyuncu başına hücum ve savunma temel noktası sağlar:

\[
P_i^{base} =
\begin{cases}
P_i^{def}, & top rakipte\\
P_i^{att}, & top takımda
\end{cases}
\]

Taktik tanımlı açık nokta yoksa formasyon şeritleri kullanılır:

- Kaleci: \(x=5\)
- Defans hattı: \(x=18\ldots35\)
- Orta saha: \(x=30\ldots60\)
- Hücum hattı: \(x=50\ldots82\)

Noktalar takımın hücum yönüne göre aynalanır. Bu değerler oyuncu kimliğine göre deterministik küçük ofset alabilir; başlangıç ofseti ±1.5 m’dir.

### 5.5 Pozisyon kayması

Oyuncu \(i\)’nin hedef noktası:

\[
P_i^{target}=P_i^{base}
+w_bB_i+w_sS_i+w_rR_i+w_tT_i+w_hH_i
\]

Burada:

- \(B_i\): topa göre destek veya baskı vektörü.
- \(S_i\): takım arkadaşlarının boşalttığı alanı doldurma vektörü.
- \(R_i\): rol/görev vektörü.
- \(T_i\): takım talimatı vektörü.
- \(H_i\): maç durumuna (skor/dakika) göre ayar.
- \(w_b,w_s,w_r,w_t,w_h\): rol ve taktik katsayıları.

Örnek katsayı başlangıçları:

| Etki | Başlangıç ağırlığı |
|---|---:|
| Topa göre destek/baskı \(w_b\) | 0.35 |
| Takım şekli \(w_s\) | 0.20 |
| Rol \(w_r\) | 0.25 |
| Talimat \(w_t\) | 0.15 |
| Skor ve dakika \(w_h\) | 0.05 |

Konum adımında oyuncu hedefe anında ışınlanmaz. Hız sınırı ve yön değiştirme sınırı uygulanır:

\[
\Delta P_i=\operatorname{clampLength}(P_i^{target}-P_i,\ v_i\Delta t)
\]

\[
v_i=v_{max}\cdot(0.55+0.45N(hız_i))\cdot fatigueFactor
\]

### 5.6 Hat yüksekliği, genişlik ve kompaktlık

Savunma hattı yüksekliği \(L\), takımın normalize saha derinliğinde 0–1 arası bir değerdir:

\[
x_{line}=15+68L
\]

- \(L=0.25\): derin hat, yaklaşık \(x=32\) m.
- \(L=0.50\): orta hat, yaklaşık \(x=49\) m.
- \(L=0.75\): yüksek hat, yaklaşık \(x=66\) m.

Genişlik \(W\), takımın yatay oyuncu dağılımıdır. Genişlik arttıkça kanatlara erişim ve uzun pas seçenekleri artar; merkez koruması azalabilir.

Kompaktlık:

\[
C=1-\min\left(1,\frac{\text{oyuncu bulutunun etkin yarıçapı}}{R_{max}}\right)
\]

Yüksek kompaktlık dar pas kanallarını kapatır fakat geniş alan değiştirmelerine karşı zayıf kalabilir. Oyuncuların temel konumları, hat yüksekliği ve kompaktlık uygulanarak x-y yönlerinde ölçeklenir; sonra rol kaymaları eklenir.

## 6. Karar modeli: topa sahip oyuncu

### 6.1 Aksiyon seçenekleri

Topa sahip oyuncu, uygunluk koşullarını geçen şu aksiyonları değerlendirir:

1. Kısa pas
2. İleri pas
3. Uzun top
4. Çapraz pas
5. Dribling
6. Şut
7. Geri pas
8. Topu uzaklaştırma

Uygun olmayan aksiyonlar aday kümesinden çıkarılır. Örneğin oyuncu kendi yarı sahasında topu almamışsa şut seçeneği eklenmez.

### 6.2 Fayda

Her aksiyon \(a\) için:

\[
U(a)=w_x \Delta xT(a)
+w_p P_{success}(a)
-w_r Risk(a)
+B_{role}(a)+B_{instruction}(a)+B_{personality}(a)+B_{decision}(a)
\]

Başlangıç ağırlıkları:

| Terim | Başlangıç değeri |
|---|---:|
| \(w_x\): xT kazancı | 1.00 |
| \(w_p\): başarı olasılığı | 0.65 |
| \(w_r\): risk | 0.75 |
| Rol/talimat bonuslarının toplam sınırı | −0.35…+0.35 |
| Karar niteliği katkısı | −0.15…+0.15 |

Başarı olasılığı ve xT farklı ölçekte olduğu için katkılar eğitim/kalibrasyon maçlarında normalize edilir. Aksiyon türü başına bonusların sınırlandırılması, talimatların oyuncu becerisini tamamen bastırmasını önler.

### 6.3 Risk

\[
Risk(a)=P_{turnover}(a)\cdot
\left(0.5+V_{opp}(pos_{kaybı})\right)
+P_{counter}(a)\cdot C_{transition}
\]

Uzun pasın kaybı, rakibin geçiş konumu elverişliyse daha pahalıdır. Geri pasın başarısızlığı da kendi kalesine yakın konum nedeniyle yüksek risk taşıyabilir.

### 6.4 Karar ve karakter katkısı

\[
B_{decision}(a)=0.12(2N(karar_i)-1)\cdot Q(a)
\]

\(Q(a)\), aksiyon seçeneğinin bağlamda uygunluğudur. Görüş, pas seçeneklerini algılama bonusuna; yaratıcılık beklenmeyen ama yüksek değerli seçeneklere küçük bonus sağlar.

\[
B_{personality}(a)=
b_{risk}(a)\cdot N(hırs_i)
-b_{pressure}(a)\cdot(1-N(baskıDayanımı_i))
\]

(\(hırs\) ve \(baskıDayanımı\) 1–20 gizli özelliklerdir; 0–1’e \(N(\cdot)\) ile taşınır.)

Gizli özellik katkıları fayda ölçeğinde toplam ±0.15 ile sınırlandırılır.

### 6.5 Softmax ve seçim sıcaklığı

Aksiyon olasılığı:

\[
P(a)=\frac{\exp(U(a)/\tau)}{\sum_b\exp(U(b)/\tau)}
\]

Sıcaklık:

\[
\tau=\operatorname{clamp}(0.85
-0.25N(karar_i)-0.15N(soğukkanlılık_i)
+0.20Pressure,\ 0.35,\ 1.20)
\]

- Düşük \(\tau\): en yüksek fayda seçeneği daha sık seçilir.
- Yüksek \(\tau\): kararlar daha çeşitli ve kararsızdır.
- Baskı, sıcaklığı yükselterek tutarsız seçim olasılığını artırır.
- İyi karar verme ve soğukkanlılık, daha düşük sıcaklık sağlar.

Karar çeşitliliği korunması için çok düşük sıcaklıkta dahi en iyi adayın dışındaki olasılıklar sıfırlanmaz.

## 7. Aksiyon çözümleri

Bütün aksiyonlar önce bağlama uygun bir başlangıç olasılığı hesaplar, ardından seed’li bir çekilişle başarı/başarısızlık sonucuna dönüşür.

### 7.1 Baskı ölçümü

Oyuncu üzerindeki baskı:

\[
Pressure_i=\sum_{j\in opp} 
\exp\left(-\frac{d_{ij}}{r_p}\right)
\cdot P_j\cdot Mark_j
\]

- \(d_{ij}\): rakip ile top sahibi arasındaki metre.
- \(r_p\): etki yarıçapı; başlangıç 5.0 m.
- \(P_j\): rakibin pres/çalışkanlık katsayısı.
- \(Mark_j\): rol ve markaj yakınlığı.
- Sonuç 0–1 aralığına kırpılır.

### 7.2 Pas isabeti

Pas başarısı, mesafe, baskı, pas/görüş/teknik ve pas hattındaki rakiplere bağlıdır:

\[
z_{pass}=1.50
+1.05N(pas_i)+0.40N(görüş_i)+0.25N(teknik_i)
-0.050d
-0.85Pressure_i
-0.45LaneBlock
-WeatherPenalty
+FootFit
\]

\[
P_{pass}=\sigma(z_{pass})
\]

- \(d\): metre cinsinden mesafe.
- \(LaneBlock\): pas çizgisindeki rakip yoğunluğu, 0–1.
- Başlangıçta kısa pas (10 m, düşük baskı, ortalama oyuncu) başarı olasılığı yaklaşık %82–88 (sağlama: \(z\approx1.50+0.805-0.50-0.085=1.72\Rightarrow\%85\)).
- Uzun pas (35 m) olasılığı yaklaşık %45–65 (sağlama: \(z\approx0.47\Rightarrow\%62\)). Önceki katsayılar (1.25; −0.018d) 35 m’de %79 veriyor ve bu hedefle çelişiyordu.
- Sonuç aralığı: 0.05–0.98.

Pas başarılıysa hedefe küçük konum hatası eklenir. Hata büyüdükçe alıcının kontrol testi zorlaşır. Pas başarısızsa sonuç türü: rakip kesmesi, taç, boşa pas veya kaleciye giden top.

### 7.3 Pas hızı ve alıcıya uygunluk

Pasın yalnız alıcıya ulaşması yeterli değildir. Alıcının topu kontrol edebileceği hız belirlenir:

\[
v_{pass}=v_0+k_d d+k_{direct}Directness
\]

\[
ControlDifficulty=0.25+0.012v_{pass}+0.25Pressure_{receiver}
\]

Kontrol güçlüğü 0–1’e kırpılır. Sert pas, yüksek hızlı hücumda avantajlı; baskı altında ve dar alanda kontrol hatasına daha yatkındır.

### 7.4 Top kontrolü

\[
z_{control}=1.10
+0.85N(ilkKontrol_i)+0.25N(teknik_i)
-1.10Pressure_i
-0.70ControlDifficulty
-WeatherPenalty
+0.25N(denge_i)
\]

\[
P_{control}=\sigma(z_{control})
\]

Başarısız kontrolde:

- Rakip yakınsa top kapma düellosu başlar.
- Rakip yoksa top sekmesi veya kontrol gecikmesi oluşur.
- Ceza alanında kontrol hatası, şut penceresini kapatabilir.

### 7.5 Dribling düellosu

Hücumcunun geçme olasılığı:

\[
z_{dribble}= -0.15
+0.70N(dribling_i)+0.30N(çeviklik_i)+0.20N(hızlanma_i)
-0.65N(markaj_j)-0.45N(topKapma_j)
-0.35N(kuvvet_j)
-0.55Pressure_i
+0.25N(yaratıcılık_i)
\]

\[
P_{beat}=\sigma(z_{dribble})
\]

- Başarı: hücumcu rakibin yanından geçer; xT konumu güncellenir.
- Temiz savunma: savunmacı topu kazanır.
- Faullü müdahale: faul/kart çözümüne geçilir.
- Topun hücumcunun ayağında kalıp oyun dışına çıkması, taç veya korner üretebilir.

Başlangıç katsayıları, ortalama oyuncuya karşı dengeli bire birde geçiş oranını yaklaşık %40–48 hedefler.

### 7.6 Müdahale ve top çalma

Müdahale başarısı:

\[
z_{tackle}= -0.10
+0.75N(topKapma_j)+0.30N(markaj_j)+0.20N(öngörü_j)
+0.20N(kuvvet_j)
-0.70N(dribling_i)-0.30N(denge_i)
-0.25\max(0,closingSpeed-1)
\]

\[
P_{cleanTackle}=\sigma(z_{tackle})
\]

Top kazanma; temiz müdahale, kesme veya hücumcunun kontrol hatası üzerinden olur. Müdahale başarısızsa oyuncunun faul yapma olasılığı ayrıca hesaplanır; temiz müdahale olasılığıyla birleştirilmez.

### 7.7 Hava topu

Oyuncunun hava topu gücü:

\[
Aerial_i=0.45N(havaHâkimiyeti_i)
+0.25N(sıçrama_i)
+0.20N(kuvvet_i)
+0.10N(hız_i)
+HeightBonus_i
\]

\[
HeightBonus_i=\operatorname{clamp}\left(\frac{boy_i-175}{40},-0.20,0.25\right)
\]

Düello olasılığı:

\[
P_{win}=\sigma(4.0(Aerial_i-Aerial_j)+CrossQuality-Pressure)
\]

Başlangıçta orta kalitesi ve oyuncu özellikleri eşitken düello oranı yaklaşık %50 olmalıdır. Hava topu kazanımı topu temiz kontrol etmeyi garanti etmez; ikinci top için ayrı konum mücadelesi başlatılır.

### 7.8 Şut kararı ve şut kalitesi

Şut kararı, aksiyon faydası bölümünde verilir. Şut kalitesi önce **xG** olarak hesaplanır.

#### Mesafe ve açı

- \(d\): şut noktasından kale merkezine metre.
- \(\theta\): şut noktasından görülen kale açıklık açısı, radyan.
- Yakın ve merkezî konumlar daha yüksek xG üretir.

Başlangıç xG:

\[
z_{xG}=1.00
-0.095d
+0.80\ln(\max(\theta,0.08))
-0.75Pressure
-0.35Blockers
+BodyPart
+FirstTime
+Situation
\]

Not: xG şutun durumsal kalitesidir ve şutçunun bitiricilik niteliğini içermez (bitiricilik yalnız 7.9’daki `FinishAdjustment` ile işler). Önceki \(+0.25N(bitiricilik_i)\) terimi bu ilkeyle çelişip çift sayım yaptığı için çıkarıldı; ortalama oyuncu (\(N=0.474\)) için etkisi \(+0.12\) sabite eklendi. **Sabit katsayı güncellendi (2.77 → 1.00): bağımsız eleştiri (`MAC_MOTORU_ELESTIRI.md`, ilk KRİTİK bulgu) eski değerin tipik şutlara ~0.3–0.44 xG verdiğini, hedefin ise ~0.10–0.11 xG/şut olduğunu gösterdi. 1.00 yalnız kalibrasyon tohumudur; gerçek şut konumu dağılımıyla yeniden ayarlanacaktır.**

\[
xG=\operatorname{clamp}(\sigma(z_{xG}),0.01,0.85)
\]

Açı log terimi, kaleye yaklaşırken küçük açıların xG’yi düşürmesini sağlar. Katsayılar başlangıçtır ve hedef xG/şut değerine göre kalibre edilir.

#### Vücut parçası, tek vuruş ve durum

| Etki | Başlangıç |
|---|---:|
| Güçlü ayakla ayak şutu | +0.00 |
| Zayıf ayakla şut | −0.20 |
| Kafa vuruşu | −0.20; hava ve orta kalitesiyle dengelenir |
| Tek vuruş | −0.10 |
| Temiz kontrol sonrası şut | +0.05 |
| Dengesiz/geriye yaslanan şut | −0.30 |
| Savunmacı şut çizgisinde | −0.20 ila −0.60 |
| Bire bir | +0.15; kaleci konumu ayrıca işlenir |
| Serbest vuruş | şut mesafesi ve duvar etkisine göre |
| Penaltı | sabit başlangıç xG 0.76 |
| Kontra çıkışında savunma yerleşmemiş | +0.05 ila +0.15 |

### 7.9 Şut sonucu

Şut sonucu birbirini dışlayan ve toplamı 1 olan olasılık kategorilerine ayrılır:

1. Gol
2. Kaleci kurtarışı
3. Savunmacı blok
4. İsabetsiz
5. Direkten/üst direkten dönen (çerçeveye çarpan, gol olmayan)

Önce gol olasılığı:

\[
P_{goal}=xG\cdot FinishAdjustment
\]

\[
FinishAdjustment=\operatorname{clamp}
(1+0.24(N(bitiricilik_i)-0.474)+0.08(N(soğukkanlılık_i)-0.474),0.85,1.15)
\]

Ortalama oyuncuda (\(N=0.474\)) çarpan tam 1.00’dır; böylece lig genelinde gol ≈ xG hedefi korunur. (Önceki biçim ortalama oyuncuya 1.03 veriyor, alt sınır 0.82 ise formülün en küçük değeri 0.88 olduğu için hiç devreye girmiyordu.)

xG istatistiği, şutun kalitesi olarak `xG` değerini korur; gol dönüşüm ayarı ayrı raporlanır. Böylece yüksek bitiricilik xG’yi değiştirmek yerine oyuncunun beklenenin üzerinde bitirme etkisini gösterir.

Gol değilse kalan olasılık, kaleci ve blok olasılıklarına bölünür:

\[
P_{save}=(1-P_{goal})\cdot
\sigma(0.40+0.70KeeperPosition+0.55Reflex-0.30ShotPlacement)
\]

\[
P_{block}=(1-P_{goal}-P_{save})\cdot
\sigma(-0.50+1.1BlockerDensity)
\]

Kalan olasılık isabetsiz/direk olur. Direk payı başlangıçta isabetsizlerin %4’üdür; kalibrasyonla ayarlanır. Sonuç kategorileri toplamı 1 olmalıdır.

### 7.10 Kaleci kurtarışı

Şut kaleye isabet ettiğinde kurtarış olasılığı (koşullu olasılık; 7.9’daki kategori olasılığı \(P_{save}\) ile aynı sembol değildir):

\[
z_{save}= -0.15
+0.85N(refleks_g)
+0.70N(pozisyon_g)
+0.35N(çeviklik_g)
+0.25N(bireBir_g)
-1.55ShotDifficulty
-0.45ShotPlacement
-0.25ReboundPressure
\]

\[
P_{save|isabet}=\sigma(z_{save})
\]

- Yerden ve kaleciye yakın şutlarda pozisyon alma etkisi yüksektir.
- Çok yakın refleks şutlarında refleks/çeviklik ağırlığı artırılır.
- Hava topunda top tutma ve hava hâkimiyeti devreye girer.
- Kaleci topu tutamazsa ikinci top pozisyonu oluşabilir.

### 7.11 Faul ve kart

Faul olasılığı:

\[
P_{foul}=\sigma(-2.0
+0.75Aggression_j
+0.55TackleIntensity
+0.40DribblePressure
-0.70N(disiplin_j)
-0.55RefereeTolerance)
\]

Bileşenler 0–1 aralığındadır. Faul olunca kart ayrı değerlendirilir:

\[
P_{yellow|foul}=\sigma(-1.85
+1.20Danger
+0.90CardTendency_j
+0.70Aggression_j
+0.80RefereeStrictness
-0.60AdvantagePlayed)
\]

Kırmızı kart:

- İkinci sarı: oyuncunun ikinci sarı olayında kesin kırmızı.
- Direkt kırmızı: şiddet ve gol engelleme bağlamına göre.
- Direkt kırmızı başlangıç hedefi: maç başına 0.03–0.20 kırmızı kart bandı.
- Kart eğilimi ve hakem etkisi bu banda göre kalibre edilir.

Faulün şiddet seviyesi 0–1 aralığında hesaplanır. Şiddet yüksekse kart, düşükse yalnız serbest vuruş olasılığı artar.

### 7.12 Ofsayt

Hücumcunun pas çıkış anındaki konumu, top ve sondan ikinci savunmacıyla karşılaştırılır. Kendi yarı sahasında ofsayt uygulanmaz.

\[
OffsideMargin=x_{attacker}-\max(x_{ball},x_{2ndDefender})
\]

Ofsayt kararı:

- \(OffsideMargin > 0.2\) m ise başlangıçta ofsayt.
- Konum örneklemesi veya yuvarlama toleransı için ±0.2 m tampon kullanılır.
- Yüksek savunma hattı ofsayt fırsatını ve başarısız tuzak riskini birlikte artırır.
- Pas çıkış zamanı, alıcının topu aldığı zaman değil, topun ayaktan ayrıldığı andır.

Ofsayt tuzağı başarısı:

\[
P_{trap}=\sigma(-0.50+0.70N(pozisyon_j)+0.50N(öngörü_j)
+0.35LineCoord-0.75RunnerTiming)
\]

### 7.13 Korner

Korner şu durumlardan doğar:

- Savunmacı son dokunuşla topu kendi kale çizgisinden dışarı gönderir.
- Kaleci şutu kurtarıp topu kale çizgisi üzerinden dışarı çeler.
- Uygun orta/şut saptırması kale çizgisini geçer.

Korner servis kalitesi:

\[
Q_{corner}=0.50N(duranTop_{servis})+0.25N(orta_i)+0.25N(görüş_i)
\]

Korner sonrası şut olasılığı, kutudaki hücumcu ve savunmacı sayısına, hava gücüne, servis kalitesine ve hücum rutinine bağlıdır. Başlangıçta korner başına şut olasılığı %25–35, gol olasılığı %2–4 aralığında kalibre edilir.

### 7.14 Serbest vuruş

Doğrudan şut seçeneği yalnız şut mesafesi ve açı uygunsa aday olur:

- Başlangıç doğrudan şut mesafesi: 18–32 m.
- Duvar yüksekliği ve kaleci konumu şut kalitesine etki eder.
- Dolaylı vuruşta pas/orta ve hava topu zinciri başlar.
- Vuruş başarısı duran top, şut/orta ve baskı katsayılarından hesaplanır.

### 7.15 Penaltı

Penaltı kazanma, ceza alanındaki faul veya özel olayla oluşur. Vuruş sonucu:

\[
P_{penGoal}=\sigma(1.15+0.50N(penaltı_i)
+0.25N(soğukkanlılık_i)-0.55N(refleks_g)-0.25N(bireBir_g))
\]

Bu başlangıç biçimi yaklaşık %72–82 gol aralığı hedefler. Penaltı xG başlangıç değeri 0.76’dır; gol dönüşüm oranı kalibrasyon hedefiyle birlikte ayarlanır.

## 8. Takım düzeyinde etkiler

### 8.1 Pres ve PPDA

PPDA, pres bölgesinde yapılan savunma aksiyonu başına rakibe izin verilen pas sayısıdır:

\[
PPDA=\frac{\text{pres bölgesinde rakip pasları}}
{\max\left(1,\ \text{pres bölgesinde müdahale + top kapma + faul}\right)}
\]

(Payda en az 1 alınır; savunma aksiyonu olmayan kısa örneklemlerde sıfıra bölme oluşmaz.)

Daha düşük PPDA daha yoğun pres anlamına gelir. Pres yoğunluğu ayarı, takımın pres hedefini ve oyuncu eforunu belirler.

| Pres anlayışı | Başlangıç PPDA hedefi |
|---|---:|
| Düşük blok | 14–19 |
| Orta blok | 10–14 |
| Yüksek pres | 7–10 |
| Aşırı pres | 5–8; yüksek kondisyon bedeli |

Bu hedefler maç başına kesin değer değildir; 10–20 maçlık takım ortalaması olarak izlenir. Yoğun pres top kazanma ihtimalini artırırken rakip tarafından ilk pres hattı geçildiğinde boşluk riski yaratır.

### 8.2 Pres katkısı

Oyuncu baskı gücü:

\[
PressPower_i=(0.30N(çalışkanlık)+0.25N(hız)+0.20N(dayanıklılık)
+0.15N(öngörü)+0.10N(agresiflik))
\cdot Effort\cdot FatigueFactor
\]

Takım presi, yakın oyuncuların toplam katkısı ve pres tetikleyicileriyle hesaplanır. Tetikleyiciler: kötü kontrol, geriye pas, çizgiye sıkıştırma, kaleciye pas, belirlenen zayıf ayağa yönlendirme.

### 8.3 Savunma hattı ve ofsayt tuzağı

Hattın yüksekliği:

- Rakip kaleye yakın top kazanımını ve ikinci topu artırabilir.
- Arkaya atılan paslarda koşucuya geniş alan bırakabilir.
- Ofsayt tuzağı, savunma oyuncularının konum alma/öngörü/uyumuna bağlıdır.
- Kaleci süpürücü davranışı, kalecinin alan hâkimiyeti ve hızına göre ayarlanır.

Hata olasılığı:

\[
P_{lineError}=\sigma(-1.3+1.0ThroughBallThreat
+0.75HighLine-0.70Coordination-0.40KeeperSweep)
\]

### 8.4 Kompaktlık ve genişlik

Kompaktlık:

- Merkez paslarını ve ceza alanı önünü savunmayı kolaylaştırır.
- Kanat değişimine ve geniş hücuma karşı kayma mesafesini artırır.

Genişlik:

- Hücumda kanat ve çapraz pas seçeneklerini artırır.
- Oyuncular arasında destek mesafesi çok açılırsa pas başarısı ve ikinci top desteği azalır.
- Savunmada genişlik, merkez kapatmasını zayıflatabilir.

Savunma kompaktlığı ile hücum genişliği ayrı parametrelerdir; biri diğerinin otomatik tersi değildir.

### 8.5 Geçiş: kontra atak ve karşı pres

Top kazanımında takımın geçiş kararı:

\[
U_{transition}(a)=\Delta xT(a)+P_{success}(a)-Risk(a)
+CounterInstruction-ShapeReadiness
\]

- Kontra talimatı ileri koşu ve direkt pas faydasını artırır.
- Karşı pres, top kaybından sonra 5–8 saniyelik kısa yoğun pres penceresi açar.
- Bu pencere başlangıçta 6 saniyedir; başarısızsa oyuncular temel savunma şeklini alır.
- Kontra hücumunda takım genişliği ve öndeki oyuncuların topsuz alan niteliği belirleyicidir.

### 8.6 Tempo ve kondisyon maliyeti

Takım temposu oyuncu başına koşu ve karar süresini etkiler. Yüksek tempo daha fazla pas/atak denemesi, daha hızlı yorgunluk ve son bölümde hata artışı doğurur.

Her 10 dakikalık dilim için kondisyon kaybı:

\[
\Delta C_i=-(0.20+0.45Tempo+0.35Press+0.20RunLoad)
\cdot Effort_i\cdot WeatherLoad
+Recovery_i
\]

Sonuç, 10 dakikalık dilimdeki kondisyon değişimidir (0–100 ölçeğinde puan). Daha kısa adımlarda (ör. hızlı modelde zincir başına veya uzamsal modelde 0.1 s) değer \(\Delta t/600\,\text{s}\) oranıyla ölçeklenir. Bu katsayıların büyüklüğü için bkz. `MAC_MOTORU_ELESTIRI.md` (kondisyon etkisi bulgusu).

\[
Recovery_i=0.08N(dayanıklılık_i)+0.05N(profesyonellik_i)
\]

`WeatherLoad` sıcaklık ve saha koşuluyla 0.9–1.3 arasıdır. Koşu yükü, topa uzaklık ve rol hareketinden gelir.

### 8.7 Topa sahip olma anlayışı

Topa sahip olma, sadece pas sayısı değildir. Takımın pas yönü, baskı altında top kaybı, uzun top kullanımı ve kazanılan ikinci toplar sonucunda oluşur.

Pas tercih ağırlıkları:

- Kısa pas: güvenli alıcı ve yakın destek varsa fayda bonusu.
- İleri pas: xT artışı, savunma arkası koşusu ve alıcının açık olmasıyla değerlenir.
- Uzun top: pres altında güvenli çıkış veya savunma arkası koşusunda değer kazanır.
- Geri pas: baskıyı kırma ve yeniden kurulum faydası taşır.

Topa sahip olma yüzdesi simülasyon çıktısıdır; motor bunu hedefe zorlayarak ayarlamaz. Kalibrasyonda takım anlayışının ortaya çıkardığı dağılım ölçülür.

### 8.8 Duran top düzeni

Duran top paketinde rol ve rutin:

- Korner servisini yapan oyuncu.
- İlk ve ikinci hava tehdidi.
- Kısa korner opsiyonu.
- Geri dönüş/savunma oyuncuları.
- Serbest vuruş şutçusu veya pasörü.
- Penaltı kullanan oyuncu.
- Savunma eşleşmeleri: alan veya adam markajı.

Seçim faydası, oyuncunun ilgili niteliği, ayak uyumu, pozisyon ve rakip eşleşmesine göre hesaplanır. Rutin, oyuncu becerisini ortadan kaldıran sabit gol olasılığı değildir.

### 8.9 Takım uyumu, kimya, moral ve güven

Uyum katsayısı:

\[
Chemistry=0.92+0.16\cdot\frac{\overline{relationship}}{100}
\]

Aralığı başlangıçta 0.92–1.08’dir. Katsayı karar koordinasyonu, destek mesafesi ve pas alıcısı algısını etkiler; şut becerisini doğrudan %8 artırmaz.

Moral ve takım güveni:

\[
MentalFactor=1+0.06\left(\frac{moral-50}{50}\right)
+0.04\left(\frac{confidence-50}{50}\right)
\]

Aralık 0.90–1.10 ile sınırlanır. Bu faktör efor/karar istikrarına uygulanır, temel nitelikleri değiştirmez.

### 8.10 Form

Form 1–20 aralığında verilir:

\[
FormFactor=0.94+0.12N(form)
\]

Sonuç 0.94–1.06’dır. Form, maç içi uygulama ve karar gürültüsünü hafif etkiler; tek başına oyuncunun gerçek yeteneğinin yerine geçmez.

### 8.11 Ev avantajı ve seyirci

Ev avantajı şu kanallardan uygulanır:

- Ev takımının moral/özgüveninde küçük artış.
- Deplasman oyuncularında baskı faktöründe küçük artış.
- Hakemin faul eşiğinde çok küçük ev lehine yönelim; toplam etkisi sınırlı.
- Ev takımının oyun başlangıcı/tempo tercihi için küçük taktik rahatlığı.

Başlangıç toplam etkisi yaklaşık **+0.3 gol maç farkı** hedefidir. Bu değer doğrudan her maça sabit gol eklemez; çok sayıda maçta ortalama gol farkı olarak izlenir.

Seyirci yoğunluğu etkisi:

\[
CrowdEffect=homeAdvantage\cdot crowdIntensity\cdot matchImportance
\]

Küçük etki sınırı: takım performans faktöründe ±%2.5.

### 8.12 Hakem

Hakem özellikleri:

- Temas toleransı.
- Sarı kart eşiği.
- Avantaj oynatma olasılığı.
- Penaltı faulü değerlendirme eşiği.

Hakem, maçın sonucunu belirleyen gizli bir taraf olmamalıdır. Takım bazında hakem farkı, yüksek sayıda maç örnekleminde küçük kalmalıdır.

## 9. Rakibe karşı etkileşim

### 9.1 Taktik uyum matrisi

Aşağıdaki matris, belirli eşleşmelerin başlangıç yönünü gösterir. Etkiler küçük ve koşulludur; oyuncu niteliği ve maç uygulaması daha güçlü etmen olabilir.

| Hücum/takım planı | Yüksek pres | Derin blok | Üçlü savunma | Geniş oyun | Kontra |
|---|---:|---:|---:|---:|---:|
| Kısa pasla çıkış | −0.08 | +0.05 | 0.00 | 0.00 | −0.05 |
| Uzun top | +0.06 | −0.04 | +0.04 | 0.00 | +0.03 |
| Kanat genişliği | +0.02 | +0.05 | +0.03 | −0.03 | 0.00 |
| Merkezden hücum | −0.04 | −0.08 | −0.04 | +0.04 | +0.02 |
| Savunma arkası pas | +0.07 | −0.08 | +0.03 | 0.00 | +0.04 |
| Yavaş yerleşik hücum | −0.03 | −0.05 | −0.02 | +0.02 | −0.03 |
| Hızlı geçiş | +0.05 | +0.02 | +0.01 | +0.01 | −0.04 |

Hücre değerleri pas/pozisyon fayda ölçeğinde başlangıç bonusudur; ±0.08 üst sınırı uygulanır. Matris her oyuncu/rol konumu için otomatik galibiyet üretmez.

### 9.2 Taktik okunabilirlik

Rakip YZ, geçmiş maçlardan takımın davranış parmak izini çıkarabilir. Motorun taktik okunabilirlik göstergesi:

- Pas yönü dağılımı.
- Hücum genişliği.
- Şut mesafesi dağılımı.
- Pres tetikleyicileri.
- Hücum başlangıç bölgesi.
- Kanat/merkez atak oranı.
- Savunma hattı yüksekliği.
- Duran top rutinleri.
- Belirli oyuncuya giden pas payı.
- Geçiş sonrası ilk pas yönü.

Her metrik için örneklem sayısı ve güven düzeyi tutulur. 3 maçtan az örnekle stratejik değişiklik yapılmamalı; başlangıç güven eşiği **5 maç**tır.

### 9.3 Taktik parmak izi

| Metrik | Ölçüm |
|---|---|
| PPDA | Rakibin pası / pres savunma aksiyonu |
| Hücum yönü | Sol/merkez/sağ hücum payı |
| Pas direktliği | Pasların ortalama metre cinsinden mesafesi |
| İleri pas oranı | Rakip kaleye doğru ilerleyen pas payı |
| Kanat kullanımı | Kanat koridorunda başlayan hücum payı |
| Şut mesafesi | Şut mesafesi histogramı |
| Geçiş sıklığı | Top kazanımından sonra 10 saniye içinde hücum |
| Hedef oyuncu kullanımı | Belirli oyuncuların aldığı pas payı |
| Hat yüksekliği | Savunma oyuncularının ortalama x konumu |
| Genişlik | Oyuncu y konumlarının dağılımı |
| Duran top paterni | Korner/serbest vuruş rutin oranları |

## 10. Maç içi dinamikler

### 10.1 Yorgunluk

Kondisyon, dakika ilerledikçe eforla azalır. Etki yalnız oyuncu hızını değil, tekrar koşu sayısını, pres gücünü, karar istikrarını ve sakatlık riskini değiştirir.

\[
FatigueFactor=0.70+0.30\cdot\frac{condition}{100}
\]

Kondisyon %100 iken çarpan 1.00; %50 iken 0.85; %0 iken 0.70’dir. Aşırı kötü durumlarda daha ağır ceza için alt sınır kalibrasyonla değiştirilebilir.

Maç sonu yorgunluk çıktısı, girdi kondisyonundan çıkarılan net düşüştür. Kondisyon 0’ın altına inemez.

### 10.2 Sakatlık olasılığı

Her 10 dakikalık dilimde oyuncu yükü:

\[
Load_i=RunDistance_i\cdot(0.5+0.5Intensity_i)
\]

Sakatlık olasılığı:

\[
P_{injury,10}=\sigma(-7.0
+0.025Load_i
+0.90InjuryProneness_i
+0.65Fatigue
+0.40ContactRisk
-0.75Durability_i)
\]

Burada \(Fatigue=1-condition/100\) (0–1); \(InjuryProneness_i=N(sakatlıkYatkınlığı_i)\), \(Durability_i=N(sakatlanmaDayanıklılığı_i)\). Yük birimleri, simülasyon içi normalize değerlerdir (birim seçimi için bkz. `MAC_MOTORU_ELESTIRI.md`; metre cinsinden mesafe ile 0.025 katsayısı olasılığı 1’e doyurur). Başlangıç hedefi maç başına sakatlık oranının makul düşük düzeyde kalmasıdır; gerçek hedef sayısı lig verisiyle kalibrasyonda belirlenecektir. Her sakatlığın şiddeti hafif/orta/ağır dağılımından seçilir; maç motoru iyileşme süresi hesaplamaz, yalnız tür ve şiddet üretir.

### 10.3 Kırmızı kart sonrası şekil

Kırmızı kart alan takım, kadrodan bir oyuncu eksilir. Temel yeniden şekillenme:

1. Önce en ileri hücum rolü veya en düşük uyumlu pozisyon düşürülür.
2. Rol ve pozisyonlar yeniden atanır.
3. Savunma kompaktlığı artar.
4. Topa sahip olma kararları daha temkinli olabilir.
5. Bir oyuncu değişikliği hakkı varsa kaleci/defans dengesi yönetim planına göre yeniden kurulur.
6. Oyuncu değişikliği yoksa 10 oyuncu ile oynanır; motor yeni oyuncu yaratmaz.

Başlangıç davranışı takım taktiğine bağlıdır; her kırmızı kart otomatik olarak aynı formasyona dönüştürülmez.

### 10.4 Değişiklikler

Değişiklik koşulları `benchPlan` içinden okunur. Plan verilmemişse motor sonuç zorunluluğu olan bir oyuncu değişikliği yapmaz. Kullanıcı maçlarında oyuncu değişikliği kararı dış arayüzden gelebilir.

Otomatik değişiklik örnek tetikleyicileri:

- Kondisyon < %25.
- Sakatlık nedeniyle hareket kabiliyeti < %50.
- İkinci sarı/kırmızı kart.
- Rolde belirgin performans düşüşü ve uygun yedek.
- Skor durumuna göre taktik rol değişikliği.

Her değişiklik olayında dakika, çıkan/giren oyuncu, neden ve oluşan şekil kaydedilir.

### 10.5 Skor durumuna göre davranış

Skor farkı \(s\), takımın bakış açısından pozitifte önde, negatifte geride olsun. Dakika \(t\) ve maç süresi \(T\):

\[
Urgency=clamp\left(\frac{t}{T}\cdot\frac{-s}{1+|s|},-0.5,0.5\right)
\]

- Öndeyken: pas faydası ve topu koruma değeri artar; gereksiz risk azalır.
- Gerideyken: ileri pas, şut ve hücum koşusu faydası yükselir.
- Beraberlikte: maç önemi ve takım talimatı belirleyicidir.
- Farklı takım kültürü/teknik direktör stratejisi bu otomatik eğilimi değiştirebilir.

Skor durumu takım davranışını etkiler ama oyuncu kararlarını tamamen dikte etmez.

### 10.6 Maç sonu baskısı

75. dakikadan sonra skor eşitse veya fark 1 ise baskı ağırlığı kademeli yükselir:

\[
LatePressure=\operatorname{clamp}\left(\frac{t-75}{15},0,1\right)\cdot MatchImportance
\]

Bu değer:

- Riskli karar olasılığını,
- Yorgunluk katsayısını,
- Oyuncu soğukkanlılığının değerini,
- Seyirci etkisini

sınırlı biçimde artırır. Son dakikada otomatik gol üretmez.

### 10.7 Oyuncu notu

Oyuncu notu 6.0’dan başlar, aksiyon bileşenleriyle değişir ve 1–10 aralığında kırpılır:

\[
Rating_i=6.0
+0.30G
+0.08A
+0.025K
+0.025T
+0.020I
+0.015D
-0.35E
-0.25M
-0.50Error
\]

- \(G\): gol, 1 gol başına başlangıç 0.30.
- \(A\): asist, 1 asist başına 0.08.
- \(K\): başarılı pas/anahtar pas katkısı; normalize.
- \(T\): top kapma/müdahale.
- \(I\): şut/tehlikeli aksiyon katkısı.
- \(D\): savunma hareketi.
- \(E\): büyük hata.
- \(M\): kaçan kritik fırsat.
- Değer 1.0–10.0 arasında kırpılır.

Not bileşenleri rol beklentisine göre normalize edilir. Stoper için başarılı müdahale ağırlığı, forvetten farklıdır. Yalnız gol/asist temelli not verilmez; topa sahip olmayan oyuncuların etkisi de sayılır.

## 11. İki simülasyon katmanı

### 11.1 Hızlı olay modeli

Hızlı model, 90 dakikayı 10–20 saniyelik karar aralıklarına veya sahiplik zincirlerine ayırır. Her zincir:

1. Topa sahip olan tarafı ve başlangıç bölgesini belirler.
2. Baskı ve takım şeklini hesaplar.
3. Oyuncu/rol seçeneklerini değerlendirir.
4. Pas, dribling, şut, faul veya top kaybı üretir.
5. Yeni bölge ve sahipliği günceller.
6. İstatistikleri ve olay günlüğünü işler.
7. Dakika ve yorgunluğu ilerletir.

Model zamanın her fizik adımını hesaplamaz. Konumlar bölge/rol merkezleri ve gürültüyle temsil edilir. Kullanıcı maçı izlemiyorsa yeterli ayrıntıda olay akışı üretir.

**Performans hedefi:** bir maç için **<2 ms** hedefi; hedef donanımda, sıcak derleme/ısınma sonrası p50. p95 hedefi <5 ms. Bu hedef ölçümle doğrulanır ve cihaz sınıfına göre raporlanır.

### 11.2 Uzamsal model

Uzamsal model:

- Sahayı 105 × 68 m koordinatlarında işler.
- Simülasyonu sabit **10 Hz** adımla ilerletir.
- Her 0.1 saniyede oyuncu hedef konumu, hız, top hareketi ve yakın etkileşimleri günceller.
- Her saniyede karar tetikleyicisi çalıştırır veya olay anında karar açar.
- Çizim yenileme hızı simülasyon adımını değiştirmez.
- 22 oyuncu, top ve hakem/yardımcı görselleştirmeleri için veri saklayabilir; ilk sürümde hakem fiziksel oyuncu ajanı olmak zorunda değildir.

90 dakikalık normal süre: yaklaşık **54.000 adım**. Devre arası, uzatma ve duraklamalar etkin simülasyon adımı dışında tutulabilir.

### 11.3 Neden iki katman?

| İhtiyaç | Hızlı model | Uzamsal model |
|---|---|---|
| YZ-YZ sezon simülasyonu | Çok yüksek hacim | Gereksiz pahalı |
| Anlık 2D maç izleme | Olay akışı verir | Koşu ve konumları üretir |
| Taktik istatistiği | Toplu sonuç | Nedensel konum verisi |
| Performans | Çok düşük maliyet | Daha yüksek CPU maliyeti |
| Tekrar üretilebilirlik | Seed ve olaylar | Seed ve her adım/olay |
| Kullanıcı kontrolü | Maç anlatısı/özet | Görsel konum ve aksiyon |

Aynı simülasyon modelini tüm maçlarda kullanmak ya sezon simülasyonunu gereksiz pahalılaştırır ya da izlenen maçlarda sahadaki koşu ve alan kararlarını açıklamaya yetmez.

### 11.4 Maliyet hesabı

Başlangıç tahmini, 22 oyuncu ve top için:

- Hızlı model: maç başına 1.000–4.000 olay/karar; olay başı yaklaşık 10–30 mikro işlem grubu.
- Uzamsal model: 54.000 adım × 22 oyuncu = yaklaşık **1.188.000 oyuncu-adım**.
- Çizim kareleri motorun hesap maliyetine dahil değildir.
- 100 maçlık lig simülasyonu hızlı modelde 200 ms altı toplam hedefe yaklaşabilir.
- 100 maçlık lig simülasyonu uzamsal modelde yüz milyon oyuncu-adım üretir; toplu simülasyon için uygun değildir.

Bunlar kaba kapasite hedefleridir, ölçüm sonucu değildir. Gerçek performans hedef cihazlarda profiler ile doğrulanmalıdır.

### 11.5 İstatistiksel tutarlılık ve kalibrasyon

Uzamsal model, üretilecek maçın daha ayrıntılı davranış referansıdır. Hızlı modelin parametreleri, uzamsal modelden elde edilen toplu dağılımlara çevrimdışı ayarlanır:

1. Aynı takım gücü, taktik, hava ve rastgelelik koşulu kümesini iki modelde üret.
2. En az 10.000 maçlık karşılaştırma seti oluştur.
3. Gol, şut, isabet, korner, faul, kart, xG, topa sahip olma ve skor dağılımını karşılaştır.
4. Hızlı model katsayılarını iki model arasındaki hata azalacak biçimde ayarla.
5. Eğitim seti dışındaki seed ve takım kombinasyonlarında kontrol et.
6. Toleransları aşan metriğe özel regresyon testi ekle.

Tutarlılık, iki modelin tek tek aynı maç olaylarını üretmesi anlamına gelmez. Aynı girdi dağılımında benzer toplu istatistik ve skor dağılımları üretmeleri anlamına gelir.

## 12. Kalibrasyon

### 12.1 Hedef tablo

Aşağıdaki hedefler iki takım toplamı ve 90 dakika içindir. Lig profili düşük, orta veya yüksek skorlu ayardan seçilir.

| Lig profili | Gol/maç | Şut/maç | İsabetli şut | İsabet % | Korner | Faul | Sarı kart | Ev gal. | Beraberlik | Dep. gal. |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Düşük skorlu | 2.75 | 27.6 | 8.7 | %31.5 | 9.6 | 23.4 | 4.3 | %43 | %28 | %28 |
| Orta | 3.00 | 29.0 | 9.9 | %34.0 | 9.2–9.9 | 22–25 | 3.3–3.7 | %45–48 | %18–23 | %34 |
| Yüksek skorlu | 3.44 | 30.8 | 10.6 | %34.4 | 10.4 | 21.8 | 3.8 | %49 | %23 | %28 |

Ek hedefler:

| Ölçü | Hedef |
|---|---:|
| Ev sahibi gol farkı avantajı | yaklaşık +0.3 gol/maç |
| Ortalama xG farkı ile gol farkı | ±0.2 |
| Ortalama xG/şut | 0.10–0.11 |
| Kırmızı kart | 0.03–0.20 / maç |
| Beraberlik oranı | %18–28 |
| Gol dağılımı | Poisson’a yakın, hafif aşırı dağılım |
| Çok düşük güçlü takımın galibiyet payı | sıfır değil; güç farkına rağmen anlamlı sürpriz payı |

Bu değerler tek sezon/örneklem hedefidir; kesin evrensel futbol sabitleri değildir.

### 12.2 Güç farkı hedefi

Takım gücü farkı Elo ölçeğinde ölçülür. 200 puan fark için başlangıç beklentisi:

| Sonuç | Yaklaşık olasılık |
|---|---:|
| Güçlü takım galibiyeti | %64–70 |
| Beraberlik | %17–23 |
| Zayıf takım galibiyeti | %12–17 |

Deplasman/ev etkisi ayrıca uygulanır. Elo farkı, gol farkına doğrudan eşitlenmez; oyuncu ve taktik kalitesi şut kalitesi/şans sayısı üzerinden sonuca yansır.

### 12.3 Kalibre edilecek parametre grupları

| Parametre grubu | Etkilenen hedef |
|---|---|
| Pozisyon başına aksiyon sıklığı | Şut ve pas sayısı |
| xT alan tablosu | Hücum yönü ve şut konumu |
| Aksiyon fayda ağırlıkları | Şut/pas/dribling tercihleri |
| Pas ve kontrol katsayıları | Top kaybı ve topa sahip olma |
| xG mesafe/açı katsayıları | xG/şut, toplam gol |
| Şut sonucu katsayıları | İsabet, kurtarış, blok, gol |
| Kaleci katsayıları | Kurtarış yüzdesi, gol dönüşümü |
| Faul/kart katsayıları | Faul ve kart ortalaması |
| Korner üretim katsayıları | Korner/maç |
| Ev avantajı katsayısı | Ev galibiyeti ve gol farkı |
| Takım güç etkisi | Elo farkı sonucu |
| Tempo/yorgunluk | İkinci yarı aksiyon ve isabet |
| Hakem parametreleri | Kart/penaltı dağılımı |
| Sakatlık katsayıları | Sakatlık sıklığı ve yük bağı |

### 12.4 Otomatik kalibrasyon prosedürü

Her kalibrasyon turu:

1. Bir lig profili ve takım güç dağılımı tanımla.
2. En az **50.000 maç** üret; ilk prototipte daha küçük örnek kullanılabilir.
3. Seed setini eğitim ve doğrulama kümelerine ayır.
4. Ortalama, varyans, yüzdelik ve sonuç oranlarını hesapla.
5. Hedef farklarını normalize edilmiş hata olarak puanla.
6. Tek parametre gruplarını küçük adımlarla güncelle.
7. Aynı turda gol ve şut doğruluğu gibi ilişkili metrikleri birlikte izle.
8. Eğitim hedeflerine yakınlaşınca doğrulama kümesinde regresyon kontrolü yap.
9. Toleranslar 3 ardışık tur sağlanınca aday parametre seti olarak kaydet.

Hata fonksiyonu:

\[
Loss=\sum_k w_k
\left(\frac{Observed_k-Target_k}{Tolerance_k}\right)^2
+\lambda ComplexityPenalty
\]

Karmaşıklık cezası \(\lambda\), tek bir metriği iyileştirmek için uç parametreler kullanmayı engeller. Parametre arama yöntemi koordinat inişi veya sınırlı rastgele arama olabilir; bu bir motor kodu şartı değildir.

### 12.5 Başlangıç toleransları

| Metrik | Tolerans |
|---|---:|
| Gol/maç | ±0.10 |
| Şut/maç | ±1.0 |
| İsabetli şut | ±0.5 |
| İsabet oranı | ±2 yüzde puanı |
| Korner | ±0.6 |
| Faul | ±1.5 |
| Sarı kart | ±0.35 |
| Ev galibiyeti | ±2.5 yüzde puanı |
| Beraberlik | ±2.5 yüzde puanı |
| Deplasman galibiyeti | ±2.5 yüzde puanı |
| xG/şut | ±0.01 |
| Elo 200 güçlü takım galibiyeti | ±4 yüzde puanı |
| Ev gol farkı | ±0.10 gol |

### 12.6 Regresyon testleri

Parametre seti değişince sabit seed setiyle:

- Aynı maç girdisinin aynı sonucu üretmesi.
- Toplam gollerin hedef aralıkta kalması.
- Kırmızı kart ve penaltı oranının sınırda kalması.
- Güçlü takımın beklenen galibiyet oranının korunması.
- Hızlı/uzamsal model farkının tolerans içinde kalması.
- Hava, kondisyon ve hakem etkisinin beklenen yönde olması.
- Özellik ve gol kalıbı çeşitliliğinin gerilememesi.

Bir regresyon testi tek maç skorunun aynı kalmasını beklemez; parametre/sürüm sabitken seed ve girdi aynı olduğunda deterministik çıktıyı bekler.

### 12.7 Tekrarlayan gol kalıbı ölçümü

Goller aşağıdaki kategorilere ayrılır:

- Açık oyun yerleşik hücumu.
- Kontra/transition.
- Korner.
- Serbest vuruş.
- Penaltı.
- Kendi kalesine.
- İkinci top/sekme.
- Kanat ortası.
- Merkez arası pası.
- Uzaktan şut.
- Bire bir veya savunma arkası koşusu.

Şut mesafesi histogramı:

| Mesafe aralığı | Başlangıç izleme |
|---|---|
| 0–6 m | Kale alanı |
| 6–12 m | Yakın ceza alanı |
| 12–18 m | Merkez ceza alanı |
| 18–24 m | Ceza alanı dışı |
| 24 m+ | Uzak şut |

Aynı kategori aşırı sık tekrarlanıyorsa motorun çeşitlilik sorunu vardır. Başlangıç uyarı kuralı: 10.000 maçlık örneklemde tek gol kategorisi tüm gollerin %45’inden fazlasını oluşturursa inceleme başlatılır. Bu eşik hedef değil, regresyon alarmıdır.

### 12.8 Çeşitlilik metrikleri

- Gol türü entropisi.
- Şut mesafesi entropisi.
- Şut sonrası sonuç entropisi.
- Pas yönü dağılımı.
- Skor çizgisi frekansı.
- Son 10 dakikada gol oranı.
- Aynı takım/seed koşulunda sonuç varyansı.
- Oyuncular arası not dağılımı.
- Gol dakikası dağılımı.

Entropi:

\[
H(X)=-\sum_i p_i\log(p_i)
\]

Aşırı çeşitlilik de sorun olabilir: her sonuç eşit dağılıyorsa futbol mantığı kaybolur. Metrikler yalnız tek başına optimize edilmez; gerçekçilik hedefleriyle birlikte yorumlanır.

## 13. Performans bütçesi ve veri yapıları

### 13.1 Veri düzeni

Yüksek hacimli simülasyonda nesne başına değişken alanlar yerine sabit diziler kullanılabilir:

| Veri | Önerilen saklama biçimi |
|---|---|
| Oyuncu nitelikleri | `Uint8Array` benzeri 1–20 değer dizisi |
| Konum x/y | `Float32Array` |
| Hız x/y | `Float32Array` |
| Kondisyon/yorgunluk | `Float32Array` |
| Oyuncu rol/pozisyon kodu | `Uint8Array` |
| Olay dakikası | `Uint16Array` |
| Olay türü | `Uint8Array` |
| Olay oyuncu kimlikleri | `Uint16Array` veya uygun kimlik genişliği |
| Takım istatistikleri | `Float32Array`/tamsayı sayaçları |
| RNG durumu | Sabit boyutlu tamsayı dizisi |

Gerçek oyuncu adları ve sunum metinleri simülasyon sıcak yolunda tutulmak zorunda değildir; kimlikler üzerinden bağlanabilir.

### 13.2 RNG akışı

- Maç başına ana seed `MatchInput.seed` alanından gelir.
- Alt akışlar maç alt-seed’inden türetilir:
  - Karar seçimi.
  - Pas/kontrol.
  - Şut.
  - Faul/kart.
  - Sakatlık.
  - Kozmetik/konum gürültüsü.
- Alt akışlar birbirinden ayrılır; örneğin bir şut hesabına yeni RNG çekilişi eklemek, kart akışını bütünüyle kaydırmaz.
- Tekrar oynatma için ana seed, alt akış kimlikleri ve olay günlüğü saklanır.
- Olay günlüğü, her çekilişin tüm iç durumunu kaydetmek zorunda değildir; fakat kritik olayın girdi/sonuç özeti ve sürüm numarası tutulmalıdır.

### 13.3 Kayıt sürümü

`engineVersion`, `rulesetVersion` ve `calibrationProfileId` çıktıda bulunur. Böylece eski maç tekrarının farklı motor sürümünde niçin değiştiği anlaşılır.

## 14. Doğrulama ve test planı

### 14.1 Determinizm testleri

- Aynı girdi/seed 100 kez çalıştırılır; çıktı hash’i aynı olmalıdır.
- Aynı seed, farklı model çağrı sırasıyla farklı sonuç üretmemelidir.
- Bir maçın RNG akışı başka maçın sonucunu etkilememelidir.
- Uzamsal adım sabit 10 Hz olmalı; çizim kare hızı sonucu değiştirmemelidir.
- Olay kayıtlarından maç sonucu ve istatistikler yeniden kurulabilmelidir.

### 14.2 Monoton testler

Test, çok sayıda sabit seed üzerinde ortalama sonuç farkını karşılaştırır; tek maçta her zaman daha iyi sonuç şartı aranmaz.

| Değişiklik | Beklenen yön |
|---|---|
| Şut niteliği artar | Şut isabeti/gol dönüşümü artar |
| Pas niteliği artar | Pas başarı oranı artar |
| İlk kontrol artar | Kontrol kaybı azalır |
| Dribling artar | Bire bir geçiş oranı artar |
| Markaj/top kapma artar | Rakip aksiyon başarısı azalır |
| Kaleci refleksi artar | Kurtarış oranı artar |
| Dayanıklılık artar | İkinci yarı performans düşüşü azalır |
| Sakatlık yatkınlığı artar | Sakatlık oranı artar |
| Kart eğilimi artar | Kart olasılığı artar |
| Görüş artar | Uygun ileri pas seçimi artar |
| Hız artar | Açık alanda koşu kazanımı artar |
| Baskı dayanımı artar | Baskı kaynaklı hata azalır |

### 14.3 Özellik tabanlı testler

- Her olayın geçerli oyuncu/takım kimliğine bağlı olması.
- Skorun atılan gol olayları toplamına eşit olması.
- Şutların gol, kurtarış, blok, isabetsiz veya direk kategorilerinden tam birine girmesi.
- İsabetli şut sayısının şut sayısını aşmaması.
- Sarı/kırmızı kartların dakika ve oyuncu bakımından tutarlı olması.
- İkinci sarıdan sonra aynı oyuncunun oyunda kalmaması.
- Sakatlık/değişiklik olaylarında oyuncu sayısının geçerli kalması.
- Kondisyonun 0–100, niteliklerin 1–20 aralığında kalması.
- Sahadaki oyuncu sayısının kırmızı kart/değişikliklerle tutarlı olması.
- Topun saha sınırını geçtiğinde taç/korner/serbest vuruş olayının oluşması.
- Ofsayt kararının pas çıkış anındaki konumla değerlendirilmesi.
- Uzamsal modelde oyuncu ve topun koordinatlarının saha sınırlarını aşmaması; saha dışı top hariç.
- xG toplamının şut xG değerlerinin toplamına eşit olması.
- Topa sahip olma süresinin toplam etkin süreye eşit olması.

### 14.4 Taktik bütünlüğü testleri

- Yüksek pres, ortalama olarak düşük PPDA üretmelidir.
- Derin blok, savunma hattı ortalamasını geriye çekmelidir.
- Geniş hücum şekli takım oyuncularının yatay dağılımını artırmalıdır.
- Uzun pas talimatı pas mesafesini artırmalı; başarıyı otomatik artırmamalıdır.
- Karşı pres top kaybı sonrası kısa süreli pres aksiyonlarını artırmalıdır.
- Kontra talimatı top kazanımından sonraki ileri pas/koşu oranını artırmalıdır.
- Oyuncu rolü konum kaymasını etkileyip aynı takımın bütün oyuncularını aynı noktaya toplamamalıdır.
- Duran top görevleri servis eden, hava tehdidi ve geri güvenlik rollerini geçerli oyunculara atamalıdır.
- Hücum ve savunma formasyonları ayrı uygulanmalıdır.

### 14.5 İstatistiksel testler

- 10.000+ maçlık örneklemlerde hedef tablo toleransları.
- Güç farkı 0, 100, 200 ve 400 Elo için sonuç olasılıkları.
- Ev/deplasman etkisi ve taraf değişiminin ölçümü.
- Hızlı ve uzamsal model metrik farkı.
- Gol ve şut dağılımlarında varyans, kuyruk ve skor çizgisi testi.
- Kırmızı kart/sakatlık oranı için güven aralığı.
- Aynı gol kalıbı ve şut mesafesi histogramı regresyonu.
- Oyuncu notlarının pozisyon ve rol bazında yanlılığı.
- Bütün parametre aralıklarında NaN, sonsuz değer veya geçersiz olasılık oluşmaması.

## 15. Başlangıç parametre özeti

| Parametre | Başlangıç | Not |
|---|---:|---|
| Saha | 105 × 68 m | Sabit ilk değer |
| Bölge ızgarası | 12 × 8 | Alternatif 14 × 10 |
| Uzamsal adım | 10 Hz | Sabit simülasyon adımı |
| Hızlı model hedefi | <2 ms/maç | Ölçümle doğrulanır |
| xT tablo aralığı | 0.00–0.70 | Hücre bazında kalibre edilir |
| Pas baskı yarıçapı | 5.0 m | Başlangıç |
| Kısa pas başarısı | %82–88 | Ortalama oyuncu/düşük baskı |
| Uzun pas başarısı | %45–65 | Duruma göre |
| PPDA düşük blok | 14–19 | Takım ortalaması |
| PPDA orta blok | 10–14 | Takım ortalaması |
| PPDA yüksek pres | 7–10 | Takım ortalaması |
| Karşı pres penceresi | 6 saniye | 5–8 saniye denenebilir |
| Ev avantajı | +0.3 gol/maç | Toplu sonuç hedefi |
| Penaltı xG | 0.76 | Başlangıç |
| Oyuncu uyum çarpanı | 0.92–1.08 | Sınırlı etki |
| Moral/güven etkisi | 0.90–1.10 | Sınırlı etki |
| Form etkisi | 0.94–1.06 | Sınırlı etki |
| Geç şut/aksiyon baskısı | 75. dakika sonrası | Maç durumuna bağlı |
| Kalibrasyon örneği | 50.000 maç/tur | Büyük örneklem hedefi |
| Aynı gol türü alarmı | >%45 | 10.000 maçlık örneklem |

## 16. Tasarım kararlarının gerekçesi

- **Lojistik olasılıklar** kullanılır; çünkü başarı olasılıklarını doğal olarak 0–1 aralığında tutar ve özellik etkilerini karşılaştırmayı kolaylaştırır.
- **xT, xG’den ayrıdır:** xT topun ilerleme değerini, xG ise şutun gol tehdidini ölçer. Böylece motor şut öncesi kararları da değerlendirebilir.
- **Aksiyon seçimi fayda ve riskle yapılır:** salt en yüksek başarı oranını seçmek pasif, salt en yüksek xT’yi seçmek aşırı riskli futbol üretir.
- **Gizli kişilik etkileri sınırlıdır:** oyuncu karakteri farklı davranış üretir fakat maçın sonucunu beceri ve taktikten koparmaz.
- **İki model aynı istatistik tanımlarını paylaşır:** hızlı model sezon hacmini, uzamsal model izlenebilir maç deneyimini sağlar; kalibrasyon aralarındaki farkı denetler.
- **İstatistikler hedef olarak zorlanmaz:** hedef tablo motoru kalibre etmek içindir. Her maçın sonucu şut, pozisyon, oyuncu ve maç durumu zincirinden doğar.
- **Parametreler başlangıç değeridir:** kalibrasyon seti, hedef lig profili ve oyun testleri daha sonra katsayıları güncelleyebilir.
