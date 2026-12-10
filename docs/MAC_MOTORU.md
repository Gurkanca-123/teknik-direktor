# Maç Motoru — Matematiksel Model

> **Durum (düzeltme turu 3, 6 Ara 2026):** Tasarım belgesi; kod yok. Model başka oyunların gizli kurallarını veya gerçek oyuncu verilerini kullanmaz; bütün lig, kulüp ve oyuncu verileri kurgusaldır. Bağlayıcı sayılar `docs/KARARLAR.md` K1–K11'dedir; bu belgedeki bir sayı onlarla çelişirse KARARLAR geçerlidir. Bu turda `DENETIM_2.md` Paket A işlendi: §12.1 orta profil hedefi 29 şut × 0.105 xG/şut ≈ **3.05 gol** (K1/K2); §12.2 Elo 0/100/200/400 sonuç bantları `TEST_PLANI.md` §6.6 ile aynı tek tablo (K3/K11); §12.5 toleranslar K3 kabul/alarm tablosu; §12.7 ve §15 gol kalıbı alarmı K3 tek tanımı; §15 uyum/form 0.96–1.04 (K4); §4.6 motor takma adı → `SOZLUK_ARAYUZ.md` kanonik anahtar eşlemesi. Metinde kalan 2.77 / 1.00 / θ = 0.22 / ayrı \(P_{save|isabet}\) / +120 Elo ifadeleri yalnız **ESKİ/GEÇERSİZ (tarihçe)** etiketiyle durur. Bu turun değişiklik listesi: `DUZELTME_KAYDI_MAC.md`.
>
> **Tasarım ilkesi (K11, sabit):** taktik ve nitelik farkı sonuca ölçülebilir biçimde yansır (iyi/kötü taktik uyumu ≈ ±0.15–0.30 gol farkı/maç; nitelik farkı §12.2 Elo köprüsüyle); lig ortalaması ≈ 3 gol/maç (2.75–3.44; varsayılan 2.95–3.05), gol artırarak oyun kolaylaştırılmaz; güçlü takım zayıfa nadiren yenilir (Elo farkı 400'de zayıf takım galibiyeti %5–10).
>
> - **Sabitlenmiş (kalibrasyon testleri bu değerlerle başlar, değiştirmek için sürüm kapısı gerekir):** şut konumu dağılımı ve xG lojiti (§7.8, a = 0.40), tek koşullu şut ağacı (§7.9), nitelik → Elo köprüsü ve skor dağılımı (§12.2), birleşik çarpan tavanı 0.90–1.10 (§8.13), tek ev avantajı parametresi h = 0.20 (§8.11), kondisyon etkisi ve drenaj katsayıları (§8.6, §10.1), sıfır toplamlı taktik matrisi (§9.1), tek tolerans tablosu (§12.5), gol kalıbı alarmı (§12.7).
> - **Hâlâ yalnız kalibrasyon tohumu (ölçülmüş değil; ilk 10 000 maçlık turda ayarlanır):** xG lojitinin (a, 0.80, 0.095) üçlüsü birlikte; ağaç sabitleri (−1.046, −0.163, −1.34 [K2, Gurkan onayı 6 Ara 2026; eski −0.806]) ve z̄; hızlı model olay profili (§11.1 tablosu: zincir/maç, şut/zincir, korner kaynak oranları, faul fırsatı sayısı); faul ve kart lojit sabitleri; sakatlık lojit sabiti (−8.15) ve yük katsayısı; drenaj katsayılarının birey çarpanı; ev avantajı kanal payları; pas/kontrol/dribling/müdahale lojitleri; xT tablosu; penaltı lojiti; aksiyon olasılık tavan/tabanları (§3.4).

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

### 3.4 Ölçek sözleşmesi ve aksiyon tavan/tabanları

Bütün lojitlerde girdiler iki sınıftan birindedir; formüllerin yanında hangisi olduğu yazılır:

| Sınıf | Ölçek | Örnek | Formüle girişi |
|---|---|---|---|
| Oyuncu niteliği, gizli özellik, form | 1–20 tamsayı | pas, refleks, kart eğilimi, tutarlılık | **N(a) = (a − 1)/19 ∈ [0,1]**; çoğu yeni formülde merkezli: N(a) − 0.5 |
| Bağlam değişkeni | **[0,1]** sürekli | Pressure, Blockers, LaneBlock, Tehlike, HakemKatılığı, Tempo, Press, Intensity | Doğrudan; gerekirse ortalamasıyla merkezlenir (ör. Pressure − 0.38) |
| İkili bayrak | {0,1} | AvantajOynandı, bire bir, tek vuruş | Doğrudan |
| Fiziksel birim | m, rad, s | d (m), θ (rad), Δt (s) | Yalnız yanında birimi yazılı katsayıyla |
| Kondisyon, moral, keskinlik | 0–100 | condition, morale | Formülde /100 ile ya da (x − 50)/50 ile |

Ham 1–20 değer hiçbir lojite doğrudan girmez; 20 × katsayı lojiti taşırır.

**Aşırı nitelik farkı için tavan/taban.** Lojistik fonksiyon olasılığı 0–1'de tutar ama makul futbol sınırı sağlamaz. Bu yüzden her aksiyon olasılığı ayrıca kırpılır (başlangıç, kalibrasyon tohumu):

| Aksiyon | Taban | Tavan | 1'lik vs 20'lik uç örnek (tavan/taban öncesi) |
|---|---:|---:|---|
| Pas (§7.2) | 0.05 | 0.98 | 10 m, Pressure 0.1, LaneBlock 0: tüm pas nitelikleri N=0 → z = 0.92 → %71; N=1 → z = 2.62 → %93 |
| Top kontrolü (§7.4) | 0.10 | 0.98 | — |
| Dribling (§7.5) | 0.08 | 0.85 | Pressure 0.3: 20'lik hücumcu vs 1'lik savunmacı z = +1.14 → %76; tersi z = −1.77 → %15 |
| Temiz müdahale (§7.6) | 0.05 | 0.90 | — |
| Hava topu (§7.7) | 0.10 | 0.90 | — |
| Blok (§7.9) | 0.02 | 0.75 | — |
| İsabet \| bloksuz (§7.9) | 0.10 | 0.85 | ortalama şut: teknik_şut 1 → z = −0.76 → %32; 20 → z = +0.44 → %61 |
| Gol \| isabet (§7.9) | 0.03 | 0.92 | — |
| Ham xG (§7.8) | 0.01 | 0.85 | penaltı ayrı (0.76) |
| Sarı \| faul (§7.11) | 0.02 | 0.80 | — |

Takım düzeyinde: hiçbir eşleşmede zayıf takımın galibiyet olasılığı **%2'nin altına** inmez, güçlü takımınki **%92'nin üstüne** çıkmaz (test eşiği; ΔE = 600 için). Bu sınır kırpma ile değil, aksiyon tavan/tabanları + maç varyansı (§12.2) ile sağlanır; sağlanmazsa kalibrasyon hatasıdır.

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
| Büyük maç oyuncusu | Önemli maçta performans düzeltmesi (merkezli; `OYUNCU_KARAKTERI.md` §4.2 ile aynı): \(b_m=0.06(N(trait)-0.5)\cdot importance\) (importance [0,1]); çarpan \(1+b_m\) olarak §8.13 birleşik tavanına girer |
| Tutarlılık | Maç içi performans gürültüsünü azaltır: **PerformansVaryansı** \(\sigma_\epsilon=TemelVaryans\cdot(1.25-0.50N(tutarlılık))\), **TemelVaryans = 0.08** → 0.10 (tutarlılık 1) … 0.06 (tutarlılık 20). Tanım: oyuncu-maç kayması \(\epsilon_i\sim Normal(0,\sigma_\epsilon)\), \(\pm2\sigma_\epsilon\)'da kırpılır ve oyuncunun rol etkin yeteneğine \((1+\epsilon_i)\) çarpanı olarak maç başında bir kez uygulanır. Ortalaması 0 olduğundan sapma değil gürültüdür; §8.13 birleşik tavanının dışındadır (tavan yalnız sistematik bağlam çarpanlarına uygulanır). Birimsiz oran (σ = 0.08 → yeteneğin ±%8'i, 1σ). |
| Sakatlık yatkınlığı | Yük kaynaklı sakatlık olasılığını artırır: lojitte \(+0.90N(trait)\) (bkz. 10.2; 1→20 arasında \(e^{0.90}\approx2.5\) kat) |
| Profesyonellik | Yorgunluk toparlanmasını ve efor disiplinini iyileştirir: \(+0.05N(trait)\) (bkz. 8.6 `Recovery` terimi) |
| Agresiflik | Temas girişimlerini artırır; kart/faule de ek risk taşır |
| Disiplin | Faul eşiğini yükseltir: 7.11’de lojitte \(-0.70N(disiplin)\) (`OYUNCU_KARAKTERI.md` §4.7) |
| Kart eğilimi | Hakem eşiğine karşı kart olasılığını artırır: lojitte \(+0.90(N(kartEğilimi)-0.5)\) (bkz. 7.11; §7.11'de de aynı N(·) biçimi) |
| Liderlik | Yakındaki oyuncuların pozisyon/karar koordinasyonuna küçük bonus |
| Kararlılık | Gerideyken çaba düşüşünü azaltır; yüksek eforu sürdürür |
| Sadakat | Maç içi doğrudan etki yoktur; maç motoru dışında sözleşme/psikoloji sistemine aittir |
| Hırslılık | Maç önemine bağlı efor ve risk artışı; yorgunluk maliyeti de artar |
| Soğukkanlılık eğilimi | Kritik şut/pas anında baskı cezasını azaltır |
| Takım oyunculuğu | Topu erken paylaşma ve takım taktiğine uyum olasılığını artırır |
| Kibir/özgüven aşırılığı | Bazı oyuncularda düşük faydalı bireysel aksiyona küçük eğilim; kontrollü uygulanmalı |
| Tecrübe | Maç sonu baskısında karar gürültüsünü azaltır |

Özelliğin çok küçük etkilerle uygulanması, aynı oyuncu karakterinin tek başına maçı belirlemesini önler. Gizli özellikler yeteneğin yerine geçmez.

### 4.6 Formül takma adı → sözlük anahtarı eşlemesi (tek tablo)

Formüllerde okunabilirlik için Türkçe takma adlar kullanılır; veri modeli ve `MatchInput` alanları **yalnız** `docs/SOZLUK_ARAYUZ.md` A.1–A.3 kanonik anahtarlarını taşır. Her takma ad tam olarak bir anahtara (veya tanımlı bir bileşiğe) bağlanır. Ölçek: 1–20 tamsayı alanlar formüle \(N(a)=(a-1)/19\in[0,1]\) ile girer; bağlam değişkenleri [0,1] (§3.4). Alt indis \(i\) = aksiyonu yapan, \(j\) = savunan, \(g\) = kaleci.

| Formüldeki takma ad | Sözlük anahtarı | Tür (sözlük bölümü) | Kullanıldığı bölüm |
|---|---|---|---|
| \(N(teknik\_şut_i)\) | \(d\le18\) m: `shooting`; \(d>18\) m: `long_shots` | görünür (A.1) | §3.4, §7.9 (2) |
| \(N(bitiricilik_i)\) | `finishing` | görünür (A.1) | §7.9 (3) |
| \(N(kaleci\_bileşik_g)\) | \(0.40\)·`reflexes` + \(0.33\)·`goalkeeper_positioning` + \(0.16\)·`goalkeeper_agility` + \(0.11\)·`one_on_ones` (bileşik; ayrı saklanmaz) | türetilmiş bileşik | §7.9 (3) |
| \(N(refleks_g)\), \(N(bireBir_g)\), \(N(kaleciPozisyonu)\), kaleci \(N(çeviklik)\) | `reflexes`, `one_on_ones`, `goalkeeper_positioning`, `goalkeeper_agility` | görünür (A.1, kaleci) | §7.9, §7.15 |
| \(N(pas_i)\), \(N(görüş_i)\), \(N(teknik_i)\) | `passing`, `vision`, `technique` | görünür (A.1) | §7.2 |
| \(N(ilkKontrol_i)\), \(N(denge_i)\) | `first_touch`, `balance` | görünür (A.1) | §7.4, §7.6 |
| \(N(dribling_i)\), saha \(N(çeviklik_i)\), \(N(hızlanma_i)\), \(N(yaratıcılık_i)\) | `dribbling`, `agility`, `acceleration`, `creativity` | görünür (A.1) | §7.5 |
| \(N(markaj_j)\), \(N(topKapma_j)\), \(N(kuvvet)\), \(N(öngörü)\) | `marking`, `tackling`, `strength`, `anticipation` | görünür (A.1) | §7.5, §7.6, §7.12, §8.2 |
| \(N(havaHâkimiyeti_i)\), \(N(sıçrama_i)\) | `aerial_ability` (kalecide `goalkeeper_aerial_ability`), `jumping` | görünür (A.1) | §7.7 |
| \(N(hız)\) | `speed` = (`acceleration` + `pace`)/2 | türetilmiş (A.3) | §3.3, §5.5, §7.7, §8.2 |
| \(N(orta_i)\), \(N(duranTop_{servis})\), \(N(penaltı_i)\) | `crossing`, `set_piece_taking`, `penalties` | görünür (A.1) | §7.13, §7.15 |
| \(N(karar_i)\), \(N(soğukkanlılık_i)\), \(N(pozisyon_j)\) | `decision_making`, `composure`, `positioning` | görünür (A.1) | §6.4, §6.5, §7.12, §7.15 |
| \(N(agresiflik)\) | `aggression` (yalnız görünür alan; ayrı gizli agresiflik YOK, D-07) | görünür (A.1) | §7.11, §8.2 |
| \(N(çalışkanlık)\), \(N(dayanıklılık)\), \(N(doğalKondisyon_i)\), \(N(sakatlanmaDayanıklılığı_i)\) | `work_rate`, `stamina`, `natural_fitness`, `injury_resistance` | görünür (A.1) | §8.2, §8.6, §10.2 |
| \(N(disiplin)\), \(N(tutarlılık)\), \(N(hırs_i)\), \(N(baskıDayanımı_i)\), \(N(profesyonellik_i)\), \(N(sakatlıkYatkınlığı_i)\) | `discipline`, `consistency`, `ambition`, `pressure_resilience`, `professionalism`, `injury_proneness` | gizli (A.2) | §4.5, §6.4, §7.11, §8.6, §10.2 |
| \(N(trait)\) — büyük maç | `big_match_temperament` | gizli (A.2) | §4.5, §8.13 |
| \(N(kartEğilimi)\) / K7'de \(N(kart\_eğilimi)\) | `card_tendency` (disiplin + mizaçtan türetilir; saklanmaz) | türetilmiş (A.3) | §4.5, §7.11 |
| \(N(form)\) | `MatchInput` alanı `form` (kalıcı `formHistory`'den türetilir, `VERI_MODELI.md` §9.5) | maç girdisi | §8.10 |

Not: `SOZLUK_ARAYUZ.md` A.1 sonundaki takma ad paragrafı kaleci bileşiğine `handling` ve `distribution` da yazıyor; motorun bağlayıcı ağırlıkları (K2: "belgedeki ağırlıkları koru") yukarıdaki dört bileşendir. `handling` kurtarış **sonrası** ikinci top/tutma olasılığına, `distribution` kalecinin pas/dağıtım aksiyonlarına (§4.4) girer; ikisi de gol olasılığına girmez. Sözlük bu tabloya göre hizalanmalıdır (Paket E).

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

Kale çizgisine dik uzaklık \(x\) (m) ve kale merkezinden yatay sapma \(y\) (m) ile:

- \(d=\sqrt{x^2+y^2}\): şut noktasından kale merkezine mesafe, **m**.
- \(\theta=\left|\operatorname{atan2}\left(7.32\,x,\ x^2+y^2-3.66^2\right)\right|\): kale açıklık açısı, **rad** (kale ağzı 7.32 m; direkler \(y=\pm3.66\)).
- Örnek: merkezden 16 m → \(\theta=\operatorname{atan2}(117.1,\ 242.6)\approx\mathbf{0.45}\) rad. (**ESKİ/GEÇERSİZ (tarihçe):** eski metinde ve eleştiride 16 m merkez için kullanılan θ = 0.22 rad YANLIŞTI; 0.22 rad yaklaşık 30 m merkez şutunun açısıdır. Güncel değer 0.45 rad, K1.)

**Şut konumu dağılımı** (hızlı model şut noktası örneklemesi ve kalibrasyon için; uzamsal modelde konum sahadan gelir ama aynı dağılıma yakınsaması test edilir):

| Değişken | Dağılım | Ortalama |
|---|---|---:|
| \(x\) (m) | \(5.5+\text{Gamma}(\text{şekil }2.0,\ \text{ölçek }5.5)\) | 16.5 |
| \(y\) (m) | \(\text{Normal}(0,\ 6+0.15x)\), \(|y|\le30\) | 0 (\(|y|\) ≈ 7) |
| \(d\) (m) | türetilmiş | ≈ 18.5 |
| \(\theta\) (rad) | türetilmiş | ≈ 0.41 |
| Pressure [0,1] | Beta(2, 3.2) | 0.38 |
| Blockers [0,1] | Beta(1.5, 5) | 0.23 |

Başlangıç xG lojiti (**bağlayıcı, K1**):

\[
z_{xG}=a+0.80\ln(\max(\theta,0.08))-0.095d-0.75\,Pressure-0.35\,Blockers+BodyPart+FirstTime+Situation,\qquad \mathbf{a=0.40}
\]

| Değişken | Ölçek |
|---|---|
| \(\theta\) | rad, alt sınır 0.08 |
| \(d\) | m |
| Pressure | [0,1] bağlam (§7.1) |
| Blockers | [0,1] bağlam: şut çizgisindeki savunmacı yoğunluğu |
| BodyPart, FirstTime, Situation | lojit birimi düzeltmeleri (aşağıdaki tablo) |

\[
xG_{ham}=\operatorname{clamp}(\sigma(z_{xG}),0.01,0.85)
\]

Bu dağılım üzerinde ortalama \(xG_{ham}\)/şut = **0.105**. Güncel sabit **a = 0.40** (K1). Sabit tarihçesi — **ESKİ/GEÇERSİZ (tarihçe), kullanılmaz:** a = 2.77 (ilk taslak; tipik şuta 0.3–0.44 veriyordu) → a = 1.00 (ara tohum; Ahmet'in denemesinde ≈ 5 gol/maç üretti) → **0.40** (nihai tohum; 29 şut × 0.105 ≈ 3.05 gol, §12.1).

**Referans noktalar** (Pressure 0.3, Blockers 0.2, ek düzeltme yok):

| Konum | \(d\) (m) | \(\theta\) (rad) | \(xG_{ham}\) |
|---|---:|---:|---:|
| 6 m merkez | 6 | ≈ 1.10 | 0.40 |
| 11 m merkez (penaltı noktası, açık oyun) | 11 | ≈ 0.64 | 0.21 |
| 16 m merkez | 16 | ≈ 0.45 | 0.11 |
| 16 m kanat (\(y=12\)) | 20 | ≈ 0.29 | 0.06 |
| 25 m merkez | 25 | ≈ 0.29 | 0.037 |
| 30 m merkez | 30 | ≈ 0.24 | 0.020 |

Sağlama (11 m): \(0.40+0.80\ln(0.643)-0.095(11)-0.75(0.3)-0.35(0.2)=0.40-0.354-1.045-0.225-0.070=-1.294\Rightarrow\sigma=0.215\).

**Baskı duyarlılığı** (Blockers 0.2; Pressure'ın her +0.2'si lojitte −0.15):

| Pressure | 11 m merkez | 16 m merkez |
|---:|---:|---:|
| 0.1 | 0.24 | 0.13 |
| 0.3 | 0.21 | 0.11 |
| 0.5 | 0.19 | 0.10 |
| 0.7 | 0.17 | 0.09 |

**Notlar.**

- Mesafe iki kanaldan cezalanır (\(-0.095d\) ve \(\ln\theta\)). Bu bilinçlidir; bu yüzden **(a, 0.80, 0.095) birlikte ayarlanır**, tek tek değil.
- xG şutun durumsal kalitesidir; şutçunun bitiricilik niteliğini ve kalecinin niteliğini içermez. Nitelikler yalnız §7.9 ağacında işler.
- Kalibrasyon dağılımında BodyPart/FirstTime/Situation ortalaması 0 varsayılır. Tam modelde kafa vuruşu (−0.20, şutların ≈ %20'si) ve zayıf ayak bu ortalamayı negatife çeker; bu durumda \(a\) aynı hedefe (0.105) göre yeniden ayarlanır.
- Penaltı şut ağacına girmez (§7.15). Penaltının bu ortalamaya katılıp katılmayacağı için bkz. §12.9 penaltı notu.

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
| Penaltı | ağaç dışı; sabit xG 0.76 (§7.15) |
| Kontra çıkışında savunma yerleşmemiş | +0.05 ila +0.15 |

### 7.9 Şut sonucu: tek koşullu şut ağacı (§7.9 + §7.10 birleşik)

**ESKİ/GEÇERSİZ (tarihçe):** eski taslaktaki iki ayrı formül (\(P_{goal}=xG\cdot FinishAdjustment\) ile "kalan olasılıktan" \(P_{save}\) ve \(P_{block}\); ayrıca §7.10'daki bağımsız \(P_{save|isabet}\) lojiti) farklı paydalara ait oldukları için **kaldırıldı**; motorda kullanılmaz. Yerine her şut için sırayla çözülen tek ağaç gelir (**bağlayıcı, K2**). Kaleci yalnız gol yolunda, tek yerde (3. düğüm) işler.

```
şut
├─ (1) blok?               P_block
│     └─ evet → BLOK (korner/ikinci top olabilir, §7.13)
└─ bloksuz (1 − P_block)
   ├─ (2) isabetli mi?     P_isabet|bloksuz
   │     └─ hayır → İSABETSİZ (bunun %4'ü DİREK: çerçeveye çarpıp dönen)
   └─ isabetli
      └─ (3) gol mü?       P_gol|isabet
            ├─ evet  → GOL
            └─ hayır → KURTARIŞ (tutma / çelme → korner / ikinci top)
```

Kategoriler birbirini dışlar ve toplamları kurgu gereği 1'dir:
\(P(\text{blok})=P_{block}\); \(P(\text{isabetsiz})=(1-P_{block})(1-P_{isabet})\); \(P(\text{kurtarış})=(1-P_{block})P_{isabet}(1-P_{gol|isabet})\); \(P(\text{gol})=(1-P_{block})P_{isabet}P_{gol|isabet}\).

**(1) Blok**

\[
P_{block}=\sigma\big(-1.046+1.6(Blockers-0.23)+0.5(Pressure-0.38)\big)\qquad \text{ort. }0.26
\]

**(2) İsabet | bloksuz**

\[
P_{isabet}=\sigma\big(-0.163+1.2(N(teknik\_şut_i)-0.5)-0.8(Pressure-0.38)+0.3(z_{xG}-\bar z)\big)\qquad \text{ort. }0.46
\]

Sözlük anahtarı: \(N(teknik\_şut_i)\) = `shooting` (\(d\le18\) m) / `long_shots` (\(d>18\) m) (§4.6).

**(3) Gol | isabet** (kaleci burada)

\[
P_{gol|isabet}=\sigma\big(-1.34+1.10(z_{xG}-\bar z)+0.60(N(bitiricilik_i)-0.5)-0.45(N(kaleci\_bileşik_g)-0.5)\big)\qquad \text{ort. }0.291\ (\text{K2; eski sabit }-0.806)
\]

Sözlük anahtarı: \(N(bitiricilik_i)\) = `finishing`; \(N(kaleci\_bileşik_g)\) = 0.40·`reflexes` + 0.33·`goalkeeper_positioning` + 0.16·`goalkeeper_agility` + 0.11·`one_on_ones` (§4.6). Kurtarış olasılığı ayrı formül değildir: \(P_{kurtarış|isabet}=1-P_{gol|isabet}\) (ort. 0.691).

| Değişken | Ölçek / tanım |
|---|---|
| Blockers, Pressure | [0,1] bağlam; merkezleme sabitleri 0.23 ve 0.38 = §7.8 dağılım ortalamaları |
| \(z_{xG}\) | §7.8 lojiti (lojit birimi) |
| \(\bar z\) | kalibrasyon şut dağılımındaki ortalama \(z_{xG}\); tohum **≈ −2.5** (ortalama noktanın lojiti −2.44; \(\ln\theta\)'nın dışbükeyliği nedeniyle ortalama biraz daha düşük). Kalibrasyonda ölçülüp sabitlenir |
| \(N(teknik\_şut_i)\) | N(şut) — \(d\le18\) m; N(uzun şut) — \(d>18\) m; 1–20 → [0,1] |
| \(N(bitiricilik_i)\) | 1–20 → [0,1] |
| \(N(kaleci\_bileşik_g)\) | \(0.40N(refleks)+0.33N(kaleciPozisyonu)+0.16N(çeviklik)+0.11N(bireBir)\) = `reflexes`, `goalkeeper_positioning`, `goalkeeper_agility`, `one_on_ones` (eski §7.10 ağırlıkları 0.85/0.70/0.35/0.25'in toplamı 1'e normalize edilmiş hâli); bire bir şutlarda bire bir ağırlığı 0.30'a çıkar, diğerleri orantılı azalır; kafa vuruşunda hava hâkimiyeti refleksin yarısının yerini alır |

**Soğukkanlılık** ağaçta ayrı terim değildir; şut anındaki etkisi karar sıcaklığı (§6.5) ve gizli "soğukkanlılık eğilimi"nin Pressure cezasını azaltması (§4.5) üzerinden gelir. Çift sayım olmaması için eski FinishAdjustment'taki 0.08 terimi kaldırıldı.

**Raporlanan xG.** Bir şutun istatistik ekranındaki xG'si, aynı şutun **ortalama bitirici ve ortalama kaleci** (iki N = 0.5) ile ağaçtan çıkan gol olasılığıdır:

\[
xG_{rapor}=(1-P_{block})\cdot P_{isabet}\big|_{N=0.5}\cdot P_{gol|isabet}\big|_{N=0.5}
\]

Tüm şutlarda ortalaması **0.105**'tir (= ortalama \(xG_{ham}\)). Gerçek gol olasılığı aynı ağaçta gerçek şutçu ve kaleci nitelikleriyle hesaplanır; "gol − xG" farkı bitirici/kaleci etkisini gösterir.

**Doğrulama (ortalama şut):** \(P(\text{bloksuz})=0.74\); isabet/şut \(=0.74\times0.46=0.34\); gol \| isabet = 0.30 penaltı dahil (ağaç 0.291; kurtarış ≈ %70); xG/şut = 0.105 (penaltı dahil); 29 şut → **3.05 gol**. Bu sağlama K1 şut DAĞILIMI üzerinde yapılır (K2, sabit −1.34); eski "ortalama şut" sağlaması (0.309, sabit −0.806) dağılım üzerinde ≈ 3.85 gol veriyordu.

**Kaleci etkisinin büyüklüğü:** kaleci bileşiği 8 → 16 (tüm bileşenler birlikte; ΔN = 0.421) → lojitte −0.19 → kurtarış %67.1 → %71.1 (+4.0 puan). Takım başına ≈ 4.95 isabetli şut ile ≈ −0.20 yenen gol/maç ≈ **+33 Elo** (K2; §12.2 köprüsü ile). **ESKİ/GEÇERSİZ (tarihçe):** eski taslakta aynı değişim ≈ +120 Elo veriyordu.

**Yıldız şutçu etkisinin büyüklüğü** (§8.14'teki rol bazlı ölçümün sağlaması): takım şutlarının %30'unu (≈ 4.35/maç) kullanan forvette bitiricilik 8 → 16: gol \| isabet 0.309 → 0.364 (+0.055; eski sabit −0.806 ile hesap, −1.34 ile oran benzer, mutlak değerler ≈ 0.06 düşük) → ≈ +0.08 gol/maç ≈ +12 Elo; şut 8 → 16: isabet 0.46 → 0.585 → +0.40 isabetli şut ≈ +0.12 gol/maç ≈ +18 Elo. Her ikisi de tek nitelik sınırı (+25 Elo) altında.

Uygulama notları: yerden/yakın şutlarda kaleci pozisyonu, çok yakın şutlarda refleks/çeviklik belirleyicidir (bileşik ağırlık durum tablosu kalibrasyonla); kaleci topu tutamazsa ikinci top pozisyonu oluşur; kurtarış sonrası korner payı §7.13'tedir.

### 7.10 Kaleci kurtarışı

Ayrı bir kurtarış formülü **yoktur**; kurtarış §7.9 ağacının 3. düğümünde "isabetli ama gol değil" sonucudur: \(P_{save|isabet}\equiv1-P_{gol|isabet}\) (tanım gereği; bağımsız lojit değildir — eski ayrı \(P_{save|isabet}\) formülü ESKİ/GEÇERSİZ). Raporlanan metrikler ve paydaları:

| Metrik | Tanım | Ortalama hedef |
|---|---|---:|
| İsabetli şut (SoT) | gol + kaleci kurtarışı (blok ve direk hariç) | 9.9/maç |
| İsabet oranı | SoT / toplam şut (bloklar paydada) | %34 |
| Kurtarış oranı | kurtarış / SoT | %69 |
| Blok oranı | blok / toplam şut | %26 |
| Direk | isabetsizlerin %4'ü; SoT'a girmez | ≈ 0.46/maç |

Toplam şut açık oyun + duran top şutları + penaltılardır (gerçek lig istatistikleriyle karşılaştırılabilirlik için); penaltı ağaçtan geçmez, §7.15 ile çözülür ama şut/SoT/gol sayımına girer. Kendi kalesine gol şut sayılmaz. Penaltının gol ortalamasına etkisi için bkz. §12.9.

### 7.11 Faul ve kart

Faul olasılığı, her **faul fırsatında** (başarısız müdahale, temaslı düello, geçilen oyuncunun geri müdahalesi) hesaplanır:

\[
P_{foul}=\sigma(-2.0
+0.75N(agresiflik_j)
+0.55\,MüdahaleSertliği
+0.40\,DriblingÜstünlüğü
-0.70N(disiplin_j)
-0.55\,HakemTemasToleransı)
\]

| Değişken | Ölçek / tanım |
|---|---|
| \(N(agresiflik_j)\) | zihinsel nitelik "agresiflik" 1–20 → [0,1]; sözlük anahtarı `aggression` (ayrı gizli agresiflik alanı yoktur, `SOZLUK_ARAYUZ.md` D-07) |
| MüdahaleSertliği | [0,1]; takım/oyuncu talimatı: yumuşak 0.2, normal 0.5, sert 0.85 |
| DriblingÜstünlüğü | [0,1]; o düelloda hücumcunun geçme olasılığı \(P_{beat}\) (§7.5); kontrol düellosunda \(1-P_{control}\) |
| \(N(disiplin_j)\) | gizli özellik 1–20 → [0,1]; sözlük anahtarı `discipline` |
| HakemTemasToleransı | [0,1] = `referee.contactTolerance` |

Ortalama değerlerle (\(N=0.474\), 0.5, 0.45, 0.474, 0.5): \(z=-2.0+0.356+0.275+0.180-0.332-0.275=-1.80\Rightarrow P_{foul}\approx0.142\). Hedef 23.5 faul/maç için maç başına ≈ **165 faul fırsatı** gerekir (hızlı modelde zincir başına ≈ 0.92 fırsat; tohum).

Faul olunca kart ayrı değerlendirilir (**K7 katsayıları; değişkenler merkezli**):

\[
P_{sarı|faul}=\sigma\big(-1.85
+1.20(Tehlike-\bar T)
+0.90(N(kartEğilimi_j)-0.5)
+0.70(N(agresiflik_j)-0.5)
+0.80(HakemKatılığı-0.5)
-0.60(AvantajOynandı-\bar A)\big)
\]

| Değişken | Ölçek / tanım |
|---|---|
| Tehlike | [0,1]; \(\max\big(V(\text{faul konumu})/0.70,\ \text{açıkGolŞansıKesildi}\big)\); \(V\) = §5.3 xT hücre değeri (en yüksek hücre 0.70), açık gol şansı bayrağı 0/1. Ortalama \(\bar T\approx0.20\) |
| \(N(kartEğilimi_j)\), \(N(agresiflik_j)\) | 1–20 → [0,1]; sözlük anahtarları `card_tendency` (A.3 türetilmiş) ve `aggression` |
| HakemKatılığı | [0,1] = `referee.strictness` |
| AvantajOynandı | {0,1}; ortalama \(\bar A\approx0.15\) |

**Neden merkezli:** KARARLAR K7'deki biçim merkezsiz yazılırsa ortalama faulde \(z=-1.85+0.24+0.43+0.33+0.40-0.09=-0.54\Rightarrow0.37\) sarı/faul ≈ 8.7 sarı/maç çıkar (hedef 3.5). Katsayılar aynen korunup değişkenler ortalamalarına göre merkezlenince ortalama faulde \(\sigma(-1.85)=0.136\); değişkenlerin dağılımı nedeniyle (σ bu bölgede dışbükey) maç ortalaması ≈ 0.14–0.15 → 23.5 × 0.149 ≈ **3.5 sarı/maç**. Uç örnek: tehlikeli (Tehlike 1), kart eğilimi 20, agresif 20, katı hakem (1), avantajsız faulde \(z=-1.85+0.96+0.45+0.35+0.40+0.09=+0.40\Rightarrow\%60\).

Kırmızı kart:

- İkinci sarı: oyuncunun ikinci sarı olayında kesin kırmızı.
- Direkt kırmızı: şiddet ve gol engelleme bağlamına göre.
- Kırmızı kart başlangıç profili: ≈ **0.07/maç** (ikinci sarı ≈ 0.03 + direkt kırmızı ≈ 0.04); kabul bandı 0.03–0.20/maç. Direkt kırmızı: \(P_{kırmızı|faul}=0.0010\) taban; açık gol şansı kesildiyse ×8, faul şiddeti > 0.85 ise ×6 (şiddet [0,1]); faul başına ortalama ≈ 0.0017 → 23.5 × 0.0017 ≈ 0.04/maç (tohum).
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

(\(Q_{corner}\in[0,1]\); girdiler 1–20 → N(·).)

Korner sonrası şut olasılığı, kutudaki hücumcu ve savunmacı sayısına, hava gücüne, servis kalitesine ve hücum rutinine bağlıdır. Başlangıçta korner başına şut olasılığı %25–35, gol olasılığı %2–4 aralığında kalibre edilir.

**Korner üretim profili (K7: ≈ 9.6/maç, korner/şut ≈ 0.33; tohum):**

| Kaynak | Olay sayısı/maç | Kornere dönüşme | Korner/maç |
|---|---:|---:|---:|
| Bloklanan şut | 7.5 | 0.45 | 3.4 |
| Kaleci kurtarışı (çelme) | 6.85 | 0.28 | 1.9 |
| İsabetsiz şut (sapmalı) | 11.6 | 0.05 | 0.6 |
| Şutsuz: orta/uzaklaştırma sapması | 180 zincir | 0.0205 | 3.7 |
| **Toplam** | | | **9.6** |

Korner sonrası şutlar (9.6 × ≈ 0.30 ≈ 2.9) 29 şutun içindedir.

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

(Tüm girdiler 1–20 → N(·).) Ortalama oyuncularla \(z=1.15+0.237+0.119-0.261-0.119=1.13\Rightarrow\%75.5\); bu başlangıç biçimi yaklaşık %72–82 gol aralığı hedefler. Penaltı xG başlangıç değeri 0.76'dır; penaltı §7.9 ağacından geçmez. Profil: ≈ 0.28 penaltı/maç → ≈ 0.21 gol/maç.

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

Her 10 dakikalık **saat süresi** dilimi için kondisyon değişimi (0–100 puan; **K5'e göre yeniden türetildi**):

\[
\Delta C_i=-(1.00+1.80\,Tempo+1.50\,Press+0.50\,RunLoad_i)\cdot Effort_i\cdot WeatherLoad\cdot K_i+Recovery_i
\]

\[
K_i=1-0.30\big(N(doğalKondisyon_i)-0.474\big)-0.10\big(N(dayanıklılık_i)-0.474\big)\quad(\approx0.79\ldots1.19;\ \text{ortalama oyuncu }1.00)
\]

\[
Recovery_i=0.08N(dayanıklılık_i)+0.05N(profesyonellik_i)\quad(\text{ortalama oyuncu }0.062/10\text{ dk})
\]

| Değişken | Ölçek |
|---|---|
| Tempo, Press | [0,1] takım talimatı (düşük 0.25, orta 0.5, yüksek 1.0) |
| RunLoad\(_i\) | [0,1] rol/konum koşu yükü (ortalama 0.5; kanat beki/box-to-box 0.7–0.8, stoper 0.3) |
| Effort\(_i\) | 0.8–1.2 oyuncu efor çarpanı (talimat + hırs + skor durumu); ortalama 1 |
| WeatherLoad | 0.9–1.3 sıcaklık/saha |
| \(K_i\) | birey çarpanı; doğal kondisyon ve dayanıklılık 1–20 → N(·) |

Daha kısa adımlarda (hızlı modelde zincir başına, uzamsal modelde 0.1 s) değer **gerçek geçen saat süresi** ile ölçeklenir: \(\Delta C_{adım}=\Delta C_{10}\cdot\Delta t/600\,\text{s}\). Zincir süresi değişken olduğundan sabit "zincir başına" pay kullanılmaz; duraklamalar da saat süresine dahildir (90 dk = 9 dilim).

**Türetme.** Hedef 90. dakika kondisyonu (ortalama oyuncu, RunLoad 0.5, Effort 1, WeatherLoad 1, \(K=1\), maça 100 ile başlar): düşük tempo/derin blok 80–82, orta 70–75, yüksek pres + yüksek tempo 58–62. Doğrusal üç bilinmeyen (taban, tempo, pres) bu üç hedefe oturtuldu:

| Profil | Tempo | Press | Brüt kayıp/10 dk | Net (− 0.062) | 90 dk kayıp | 90' kondisyon | Hedef | FatigueFactor 90' |
|---|---:|---:|---:|---:|---:|---:|---|---:|
| Düşük tempo / derin blok | 0.25 | 0.25 | 1.25+0.45+0.375 = 2.075 | 2.013 | 18.1 | **81.9** | 80–82 | 0.946 |
| Orta | 0.5 | 0.5 | 1.25+0.90+0.75 = 2.90 | 2.838 | 25.5 | **74.5** | 70–75 | 0.923 |
| Yüksek pres + tempo | 1.0 | 1.0 | 1.25+1.80+1.50 = 4.55 | 4.488 | 40.4 | **59.6** | 58–62 | 0.879 |

(Taban 1.25 = 1.00 + 0.50 × RunLoad 0.5.) Eski katsayılar (0.20/0.45/0.35/0.20) orta profilde 90 dakikada yalnız ≈ 6 puan, en yüksek profilde ≈ 10 puan düşürüyordu; gerçekçi değildi.

**Yüksek pres kazanım–bedel tablosu** (orta profile göre; "bedelsiz taktik" olmamalı):

| Kalem | Yüksek pres + tempo | Kaynak/ölçüm |
|---|---|---|
| Yüksekte (rakip yarı alanın son %40'ı) top kazanma | **+%30–40** | §8.1 PPDA 7–10 (orta 10–14) |
| Rakip yarı alanda başlayan şut zinciri | +%15–25 (tohum) | hızlı model ölçümü |
| 90' kondisyon farkı | **−14.9 puan** (59.6 vs 74.5); hedef 12–15 | yukarıdaki tablo |
| 60'tan sonra sprint/pres etkinliği | FatigueFactor 60' 0.919 → 90' 0.879: **−%8 … −%12** (60–90 ortalaması ≈ −%10); orta profilde −%5 … −%8 | §10.1 |
| İlk hat geçilince arkada boşluk | §8.3 \(P_{lineError}\) artışı | — |
| 4–6 haftalık yük birikimi → sakatlık riski | **+%20** | motor dışı (H sistemi); motor yalnız yük çıktısı verir (`fatigue[]`, Load10 toplamı) |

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
Chemistry=0.96+0.08\cdot\frac{\overline{relationship}}{100}
\]

(\(\overline{relationship}\): 0–100.) Aralık **0.96–1.04 (±%4, K4)**; eski 0.92–1.08 (±%8) **ESKİ/GEÇERSİZ**, kaldırıldı. Katsayı karar koordinasyonu, destek mesafesi ve pas alıcısı algısını etkiler; şut becerisini doğrudan artırmaz.

Moral ve takım güveni (moral, confidence: 0–100):

\[
MentalFactor=\operatorname{clamp}\left(1+0.024\frac{moral-50}{50}+0.016\frac{confidence-50}{50},\ 0.96,\ 1.04\right)
\]

Aralık **0.96–1.04 (±%4)**; eski 0.90–1.10 kaldırıldı. Bu faktör efor/karar istikrarına uygulanır, temel nitelikleri değiştirmez.

### 8.10 Form

Form 1–20 aralığında verilir:

\[
FormFactor=0.96+0.08N(form)
\]

Sonuç **0.96–1.04 (±%4)**; eski 0.94–1.06 (±%6; **ESKİ/GEÇERSİZ**) ve diğer belgelerdeki ±%3–5 bu tek değere indirildi. Form, maç içi uygulama ve karar gürültüsünü hafif etkiler; tek başına oyuncunun gerçek yeteneğinin yerine geçmez.

### 8.11 Ev avantajı ve seyirci

**Ev avantajının belgedeki TEK tanımı burasıdır** (§12.1, §12.2, §15 buraya atıf yapar). Tek parametre:

\[
h=0.20\quad(\text{beklenen gol oranında log-fark: }\ln(\lambda_{ev}/\lambda_{dep})\text{'ye eklenen terim})
\]

Nötr sahada eşit güçte \(h=0.20\) → \(\lambda_{ev}=2.95\cdot e^{0.2}/(1+e^{0.2})=1.62\), \(\lambda_{dep}=1.33\): **+0.29 ≈ +0.3 gol/maç ≈ +45 Elo** (\(0.20/0.0045\)). Sonuç bandı: ev ≈ %45, beraberlik ≈ %24, deplasman ≈ %30.

Maç bazında ölçek:

\[
h_{maç}=h\cdot s,\qquad s=\frac{homeAdvantage\cdot(0.8+0.4\,crowdIntensity)}{\overline{homeAdvantage\cdot(0.8+0.4\,crowdIntensity)}_{lig}}
\]

(`homeAdvantage`, `crowdIntensity` [0,1].) \(s\) lig ortalamasında 1'dir; nötr sahada (`homeAdvantage` = 0) 0'dır. `crowdIntensity` ve `matchImportance` **yalnız ölçekler**, ikinci bir bağımsız ev avantajı üretmez; `matchImportance` ev avantajına girmez (büyük maç karakteri §4.5'te işler).

**Kanal bütçesi.** Motor gol eklemez; \(h_{maç}\) aşağıdaki kanallara paylaştırılır ve tek bir ölçek katsayısı \(k_{ev}\) tüm kanalları birlikte çarpar; \(k_{ev}\), 10 000 nötr-güç maçında ev − deplasman gol farkı +0.30 ± 0.05 olacak şekilde kalibre edilir:

| Kanal | Pay (tohum) | Uygulama | Üst sınır |
|---|---:|---|---|
| Seyirci performans çarpanı | %50 | ev takımına \(M_{seyirci}=1+0.025\,s\), deplasmana \(1-0.010\,s\); §8.13 çarpımına girer | ±%2.5 (K4) |
| Deplasman baskısı | %25 | deplasman oyuncularının Pressure algısına +0.03·s | payın %60'ı |
| Hakem eşiği | %15 | ev lehine faul eşiği −0.05·s lojit | payın %60'ı |
| Tempo/başlangıç rahatlığı | %10 | ev takımı zincir başlangıç bölgesi ileri | payın %60'ı |

Seyirci çarpanı **h'nin parçasıdır**; ayrı bir "ev avantajı" olarak ikinci kez sayılmaz. Her kanalın ayrı katkısı kalibrasyon raporunda gösterilir (kanal kapatılarak ölçülür).

### 8.12 Hakem

Hakem özellikleri:

- Temas toleransı.
- Sarı kart eşiği.
- Avantaj oynatma olasılığı.
- Penaltı faulü değerlendirme eşiği.

Hakem, maçın sonucunu belirleyen gizli bir taraf olmamalıdır. Takım bazında hakem farkı, yüksek sayıda maç örnekleminde küçük kalmalıdır.

### 8.13 Birleşik çarpan tavanı (K4)

Bağlamsal çarpanlar tek aralıkta tanımlıdır ve **birlikte** sınırlanır:

| Çarpan | Aralık | Bölüm |
|---|---:|---|
| Kimya/uyum | 0.96–1.04 | §8.9 |
| Form | 0.96–1.04 | §8.10 |
| Moral/mental | 0.96–1.04 | §8.9 |
| Seyirci/ev (h'nin parçası) | 0.99–1.025 | §8.11 |
| Büyük maç (gizli) | \(1+0.06(N-0.5)\cdot importance\) → 0.97–1.03 | §4.5 |

\[
\Pi M=\prod_k M_k,\qquad M_{toplam}=1+0.10\cdot\tanh\left(\frac{\Pi M-1}{0.10}\right)\in(0.90,\ 1.10)
\]

Örnek (SISTEM_ILISKILERI §5 ile aynı; dört bağlam çarpanı T, kimya, form, moral her biri ±%4; seyirci çarpanı h içinde sayıldığı için ΠM'e girmez): tümü üst uçta \(\Pi M=1.04^4=1.1699\) → \(M_{toplam}=1+0.10\tanh(1.699)=1.0935\); tümü alt uçta \(\Pi M=0.96^4=0.8493\) → \(M_{toplam}=1-0.10\tanh(1.507)=0.9094\). [ESKİ/GEÇERSİZ: önceki 1.095/0.909 örneği \(1.04^3\cdot1.025\cdot1.03\) girdisiyle hesaplanmıştı; seyirci çarpanını çift sayıyordu.] Küçük değerlerde doğrusal kalır: \(\Pi M=1.03\Rightarrow1.029\). Eski taslakta çarpanların yığılması 0.759–1.291 aralığına çıkabiliyordu.

Kapsam dışı (ayrı uygulanır): FatigueFactor (§10.1), PerformansVaryansı \(\epsilon_i\) (§4.5, gürültü), taktik matris bonusu (§9.1, fayda ölçeğinde).

### 8.14 Yıldız oyuncunun etkisi (rol bazlı ölçüm)

Yıldız etkisi tek bir çarpanla verilmez; nitelikler kendi aksiyonlarında işler ve etkisi rol bazlı olaylarda ölçülür:

| Rol | Ölçülen olay metriği | Kanal |
|---|---|---|
| Forvet | şut/maç, xG/şut, gol − xG | §7.8–7.9 (bitiricilik, şut), topsuz alan → şut konumu |
| Oyun kurucu | pasla yaratılan şut, ΔxT/pas | §6.2, §7.2 |
| Ön libero/stoper | top kazanımı, rakip xG azaltımı | §7.6, §7.7 |
| Kaleci | kurtarış − beklenen kurtarış | §7.9 düğüm 3 |

Sınırlar (K3; test: §14.2): tek bir niteliğin 8 → 16 olması **≤ +25 Elo** (uyarı +40, hiçbir tek nitelik +100'e yaklaşmaz); bir oyuncunun tüm rol nitelikleri 8 → 16: saha oyuncusu **≤ +45 Elo**, kaleci **≤ +50 Elo**. Sağlama: §7.9'da forvet bitiricilik +12, şut +18, kaleci bileşiği +33 Elo. Bunu sağlamak için rol tanımında hiçbir niteliğin ağırlığı 0.55'i geçmez (§12.2 G formülüyle 40 × 0.55 × 0.0895 × 12 ≈ 24 Elo). Form/moral/kimya yıldızın etkisini ancak §8.13 tavanı içinde büyütür.

## 9. Rakibe karşı etkileşim

### 9.1 Taktik uyum matrisi

Aşağıdaki matris, belirli eşleşmelerin başlangıç yönünü gösterir. Etkiler küçük ve koşulludur; oyuncu niteliği ve maç uygulaması daha güçlü etmen olabilir.

**Yeni matris (K6: sıfır toplamlı, baskınlıksız; satır = hücum planı, sütun = rakibin savunma planı; hücum takımına fayda bonusu):**

| Hücum planı \ Rakip savunma planı | Yüksek pres | Derin blok | Üçlü savunma | Geniş oyun | Kontra | Satır toplamı | Satır min |
|---|---:|---:|---:|---:|---:|---:|---:|
| Kısa pasla çıkış | −0.07 | +0.05 | +0.02 | +0.01 | −0.01 | 0.00 | −0.07 |
| Uzun top | +0.05 | −0.03 | −0.04 | −0.01 | +0.03 | 0.00 | −0.04 |
| Kanat genişliği | −0.01 | +0.05 | +0.04 | −0.06 | −0.02 | 0.00 | −0.06 |
| Merkezden hücum | −0.03 | −0.04 | −0.02 | +0.05 | +0.04 | 0.00 | −0.04 |
| Savunma arkası pas | +0.07 | −0.06 | −0.01 | +0.02 | −0.02 | 0.00 | −0.06 |
| Yavaş yerleşik hücum | −0.05 | +0.05 | +0.01 | +0.01 | −0.02 | 0.00 | −0.05 |
| Hızlı geçiş | +0.04 | −0.02 | 0.00 | −0.02 | 0.00 | 0.00 | −0.02 |
| **Sütun toplamı** | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | | |
| **Sütun max (savunmacı için en kötü)** | +0.07 | +0.05 | +0.04 | +0.05 | +0.04 | | |

Futbol mantığı (satır özeti): kısa pasla çıkış yüksek prese yakalanır, derin bloğa karşı rahattır; uzun top ve savunma arkası pas yüksek hattın arkasını cezalandırır ama derin blok ve üçlü stoperin hava/derinlik üstünlüğüne takılır; kanat genişliği derin blok ve üçlü savunmanın kanat beki boşluğunu kullanır ama yatayda geniş yayılan savunmaya (−0.06) ve kontra planına (kanat beklerinin yukarıda yakalanması) bedel öder; merkezden hücum geniş yayılmış savunmanın ve orta alanı bırakan kontra planının merkezini kullanır, kalabalık merkezde (derin blok) zorlanır; yavaş yerleşik hücum derin bloğu sabırla açar ama prese ve kontraya açıktır; hızlı geçiş düşük varyanslı plandır (en kötü −0.02, en iyi +0.04).

**Doğrulama** (`/workspace/scratch-td-review/dom.py` mantığı, kafadan; satır/sütun toplamları ve min/max yukarıdaki tabloda tek tek toplandı):

| Ölçüt (dom.py'deki kontrol) | Eski matris | Yeni matris |
|---|---|---|
| Satır toplamları (hücum planının düzgün rakip karışımına karşı toplam bonusu) | −0.11 (Yavaş yerleşik) … +0.09 (Uzun top); Kanat genişliği +0.07 | hepsi **0.00** |
| Sütun toplamları (savunma planının hücumculara verdiği toplam bonus) | Derin blok **−0.13** (savunmacıya bedelsiz), Yüksek pres +0.05, Üçlü +0.05, Geniş +0.04, Kontra −0.03 | hepsi **0.00** |
| Hücre ortalaması | −0.0006 (yaklaşık sıfır ama satır/sütunda dengesiz) | 0.000 |
| Zayıf baskınlık (bir satır diğerinden her sütunda ≥ ve en az birinde >) | yok, fakat Uzun top/Kanat genişliği düzgün karışıma karşı +0.018/+0.014 beklenen bonusla "varsayılan doğru seçim"di | **imkânsız**: satır toplamları eşit olduğundan bir satır diğerini zayıf baskılarsa iki satır özdeş olmalıdır; özdeş satır yok. Sütunlar için aynı akıl yürütme (savunmacı tarafında baskınlık yok) |
| Maximin (en iyi planın en kötü rakip planına karşı bonusu) | −0.03 (Kanat genişliği) | **−0.02** (Hızlı geçiş) ≈ 0; hiçbir plan garanti pozitif bonus almaz |
| Savunmacı minimax (sütun max'larının en küçüğü) | — | +0.04 (Üçlü savunma, Kontra) |
| Hücre aralığı | ±0.08 | ±0.07 (sınır ±0.08 korunur) |

**Bonusun saha çıktısına bağlanması.** Hücre değerleri §6.2 fayda ölçeğindedir (ilgili aksiyon türlerine eklenir); softmax'ta olasılık oranı çarpanı \(e^{bonus/\tau}\): τ = 0.6'da +0.07 → ×1.12, −0.07 → ×0.89. Hedef (TEST: §14.4): dengeli kadrolarla en iyi eşleşme ortalama **+0.15 … +0.30 xG/maç**, en kötü eşleşme −0.15 … −0.30 xG/maç fark üretir; ölçüm hücum × savunma × kaydırıcı taramasında çift başına 10 000 maçla yapılır, maximin ve baskınlık raporu yeniden üretilir. Tek tek taktiğe gol bonusu eklenmez; etki aksiyon zincirlerinden gelir. Matris her oyuncu/rol konumu için otomatik galibiyet üretmez.

#### 9.1.1 Rakibe özel markaj (bedel ve YZ adaptasyonu, K6)

Rakibe özel markaj (bir oyuncuya bir markajcı atanır) kazanç ve bedeli sayısaldır:

| Etki | Değer | Uygulama |
|---|---:|---|
| Markaj yapılan yıldızın topla buluşması | **−%25 … −%35** | yıldıza giden pas adaylarının faydasına −(0.25…0.35) oranında olasılık düşüşü; markajcı N(markaj) yüksekse üst uç |
| Markajcının ek kondisyon kaybı | **−%8** (ek) | §8.6 \(\Delta C\)'ye ×1.08 |
| Markajcının kendi hücum katkısı | **−%10 … −%15** | markajcının ileri koşu/pas adayı faydasına ceza; rol konumu yıldıza bağlı kalır |
| Şekil boşluğu | markajcının bölgesinde Pressure'ı −0.05 | rakibin diğer oyuncularına alan |

**Rakip YZ adaptasyonu:** markaj uygulanan takım (YZ) 3–4 maç içinde karşı önlem alır: yıldızı kanada/farklı koridora kaydırma olasılığı **+%30**; kaydırma gerçekleşirse markajın topla buluşma kazancı yarıya iner (−%12 … −%18). Bu bir motor girdisidir (rakip `tactics` paketinde rol/konum değişikliği); motor YZ kararı vermez, yalnız sonucu hesaplar.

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

(condition 0–100.) Kondisyon %100 iken çarpan 1.00; %50 iken 0.85; %0 iken 0.70'tir. **Bu biçim bağlayıcıdır (K5);** eleştirinin önerdiği 0.55 + 0.45C/100 alınmadı, çünkü görünür etki eğimle değil yeniden türetilen drenajla (§8.6) sağlandı: tipik 90' kondisyon 60–82 aralığına indiğinde çarpan 0.88–0.95 olur.

Uygulama yeri: FatigueFactor hareket kapasitesine (hız §5.5, pres gücü §8.2, tekrar koşu) tam uygulanır; karar ve teknik uygulamaya (pas/kontrol/şut lojitleri) yarı ağırlıkla girer: \(1-0.5(1-FatigueFactor)\). Böylece 60 kondisyonlu oyuncu %12 yavaş, ama pasta yalnız ≈ %6 etkin yetenek kaybıyla oynar. FatigueFactor §8.13 birleşik tavanının içinde değil, ayrı uygulanır (K4: "kondisyon ayrı").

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

**Başlangıç olay profili (KARARLAR K7; maç başına iki takım toplamı; her satır kalibrasyon tohumudur, ölçülmüş değildir):**

| Ölçü | Başlangıç | Bağlantı |
|---|---:|---|
| Etkin oyun süresi (top oyunda) | 55 dk | — |
| Sahiplik zinciri | ≈ 180 (takım başına ≈ 90) | ort. 4.1 aksiyon/zincir |
| Şut/zincir | ≈ 0.16 → **29 şut** | §7.8 şut konumu, §7.9 ağaç → 29 × 0.105 ≈ 3.05 gol (§12.1) |
| Korner | ≈ 9.6 (korner/şut ≈ 0.33; blok ve isabetsizlerden) | §7.13 |
| Faul | ≈ 23.5 (≈ 165 faul fırsatı) | §7.11 |
| Sarı kart | ≈ 3.5 (0.149/faul) | §7.11 K7 lojiti |
| Kırmızı kart | ≈ 0.07 | §7.11 |
| Ofsayt | ≈ 3.8 | §7.12 |
| Penaltı | ≈ 0.28 | §7.15, §12.9 |
| Maç içi sakatlık | ≈ 0.06 / takım-maç | §10.2 |
| Değişiklik | ≈ 4.5 / takım | §10.4 |
| PerformansVaryansı | \(\sigma_\epsilon=0.08(1.25-0.50N(tutarlılık))\) → 0.10…0.06 | §4.5 |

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

Aşağıdaki hedefler iki takım toplamı ve 90 dakika içindir. Lig profili düşük, orta veya yüksek skorlu ayardan seçilir; V0.1 varsayılanı **orta**dır. Toleranslar §12.5 (K3 tek tablo).

| Lig profili | Gol/maç | Şut/maç | xG/şut | İsabetli şut | İsabet % | Korner | Faul | Sarı kart | Ev gal. | Beraberlik | Dep. gal. |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Düşük skorlu | 2.75 | 27.6 | ≈ 0.100 | 8.7 | %31.5 | 9.6 | 23.4 | 4.3 | %43 | %28 | %28 |
| **Orta (V0.1 varsayılanı)** | **≈ 3.05** (= 29 × 0.105) | **29.0** | **0.105** | 9.9 | %34.0 | 9.2–9.9 | 22–25 | 3.3–3.7 | %45–48 | %18–23 | %34 |
| Yüksek skorlu | 3.44 | 30.8 | ≈ 0.112 | 10.6 | %34.4 | 10.4 | 21.8 | 3.8 | %49 | %23 | %28 |

- **Orta profil türetimi (K1/K2/K7):** hızlı model 180 zincir × 0.16 şut/zincir ≈ **29 şut**; §7.9 ağacında K1 dağılımı üzerinde (K2 sabiti −1.34) penaltı dahil 0.105 xG/şut; \(29\times0.105=3.045\approx\) **3.05 gol/maç** (KARARLAR K2 yuvarlamasıyla 3.04). İsabetli şut \(29\times0.34\approx9.9\); kurtarış oranı ≈ %69. Gerçek dünya örneklemindeki 3.0 ve K3 skor modelindeki \(\lambda_{ev}+\lambda_{dep}=2.95\) bu hedefin kabul bandı (±0.10 → 2.95–3.15) içindedir; üçü aynı hedefi gösterir.
- Düşük/yüksek skorlu profillerin xG/şut değeri gol/şut oranından türetilmiş başlangıç değeridir (2.75/27.6 ≈ 0.100; 3.44/30.8 ≈ 0.112); bu profillere geçişte \(a\) (K1) aynı hedefe göre yeniden ayarlanır, şut ağacı sabitleri değişmez.
- **ESKİ/GEÇERSİZ (tarihçe):** önceki sürümde orta profil motor hedefi "3.00 gol/maç" idi ve K1/K2 ağacına bağlanmamıştı. `DENETIM_2.md`'nin andığı "0.34" değeri **isabet/şut** oranıdır, xG/şut değildir (0.34 xG/şut × 29 şut ≈ 9.9 gol ederdi); xG/şut hedefi yalnız 0.105'tir.

Ek hedefler:

| Ölçü | Hedef |
|---|---:|
| Ev sahibi gol farkı avantajı | ≈ +0.3 gol/maç (h = 0.20, §8.11) |
| Ortalama xG farkı ile gol farkı | ±0.2 gol/maç |
| Ortalama xG/şut (orta) | 0.105 (gerçek dünya bandı 0.10–0.11) |
| İsabet/şut; gol/isabetli şut; blok/şut | 0.34; 0.30 penaltı dahil, ağaç 0.291 (kurtarış ≈ %70); 0.26 (K2) |
| Kırmızı kart | 0.03–0.20 / maç (başlangıç profili 0.07, K7) |
| Beraberlik oranı | %18–28 |
| Gol dağılımı | negatif binom (gamma-karışımlı Poisson, σ_m = 0.52, k ≈ 3.7; eski 0.30); isteğe bağlı Dixon–Coles ρ = −0.05 (K3) |
| Güç farkıyla sonuç | §12.2 tek tablo (Elo 400'de zayıf takım galibiyeti %5–10; sıfır değil ama nadir) |

Bu değerler tek sezon/örneklem hedefidir; kesin evrensel futbol sabitleri değildir. K11 gereği gol ortalaması oyunu "kolaylaştırmak" için yükseltilmez.

### 12.2 Güç farkı hedefi

**Nitelik → Elo köprüsü (K3, bağlayıcı).** Takım gücü \(G=\sum_i w_i\cdot RolEtkinYetenek_i\) (11 oyuncu, pozisyon ağırlıkları toplamı 1; 0–100 ölçek; 1 nitelik puanı = 5 yetenek puanı; saha oyuncusunda \(RolEtkinYetenek=5\,[(1-\gamma)\sum_{rol} w_a a+\gamma\cdot \text{ort(GENEL)}]\), γ = 0.50, kalecide γ = 0; mevki ağırlıkları ve GENEL küme KARARLAR K3); **1 G puanı ≈ 12 Elo**. Elo farkı ΔE (güçlü − zayıf, birimsiz Elo puanı) beklenen gol oranına şöyle bağlanır:

\[
\ln(\lambda_{ev}/\lambda_{dep})=0.0045\,\Delta E+h,\qquad \lambda_{ev}+\lambda_{dep}=2.95\ (\text{orta; lige göre }2.75\text{–}3.44),\qquad h=0.20\ (§8.11)
\]

Gol sayısı negatif binomdur (maç-takım gamma çarpanı σ_m = 0.52, k ≈ 3.7 — K3, Gurkan onayı 6 Ara 2026; eski 0.30; isteğe bağlı Dixon–Coles ρ = −0.05). Bu köprü kalibrasyonun **hedef** modelidir: motor golü bu formülden çekmez; oyuncu ve taktik kalitesi şut sayısı ve §7.9 ağacı üzerinden sonuca yansır ve hızlı model zinciri bu dağılımı üretecek şekilde kalibre edilir. Sınırlar: tek niteliğin 8 → 16 olması ≤ +25 Elo (uyarı +40); bir oyuncunun tüm rol nitelikleri 8 → 16: saha ≤ +45, kaleci ≤ +50 Elo (§8.14).

**Güç farkı → sonuç tablosu (TEK tablo; `TEST_PLANI.md` §6.6 ile aynı; K3/K11).** Nötr saha (h = 0), orta profil, ΔE satırı başına 20 000 maç (oran standart hatası ≈ 0.35 puan).

| ΔE | Güçlü galibiyet | Beraberlik | Zayıf galibiyet | S bandı (W/D/L'den, S = G + B/2) | K3'te yazılı S | Klasik Elo S | Kabul (otomatik kalibrasyon) | Alarm (regresyon) |
|---:|---:|---:|---:|---:|---:|---:|---|---|
| 0 | %38 | %25 | %38 | 0.50 | 0.50 | 0.50 | her oran ±2.5 puan; S 0.48–0.52 | her oran ±5 puan dışı; S < 0.46 veya > 0.54 |
| 100 | %50 | %24 | %27 | **0.62** | 0.62 | 0.64 | her oran ±2.5 puan; S 0.60–0.64 | her oran ±5 puan dışı; S < 0.58 veya > 0.66 |
| 200 | **%60–63** | %20–21 | %17–19 | 0.705–0.73 | 0.73–0.76 (K3'te yazılı eski tahmin; bantlardan türetilemez, eşik 0.705–0.73) | 0.76 | aralık uçlarına ±2.5 puan; S 0.685–0.75 | aralık uçlarına ±5 puan dışı; S < 0.665 veya > 0.77 |
| 400 | %78–82 | %13–15 | **%5–10 hedef kuyruk** (denemelerde %5–7) | 0.845–0.885 | **0.85–0.87** | 0.91 | zayıf galibiyeti **%4–10**; güçlü/beraberlik ±2.5 puan; S 0.805–0.925 (W/D/L bandından türetilen S = W + D/2; ±0.02 kabul, ±0.04 alarm) | zayıf galibiyeti **< %4 veya > %10** (tek bant: kabul dışı = alarm); güçlü/beraberlik ±5 puan dışı; S < 0.805 veya > 0.925 |

- **400'de klasik Elo'dan (0.91) sapmanın gerekçesi (bilinçli kalibrasyon tercihi, K11):** futbolda gol az ve maç başına varyans yüksektir; tek maçta 1–2 golle sonuç değişir, beraberlik %13–15 düzeyinde kalır. Klasik Elo eğrisi (\(S=1/(1+10^{-\Delta E/400})\)) satranç gibi düşük varyanslı oyunlar için kalibre edilmiştir. Bizim skor modelimiz negatif binom (gamma-karışımlı Poisson) olduğundan güçlü takımın kötü günü (gamma çarpanı < 1) ve zayıf takımın iyi günü kuyruğu kalınlaştırır; bu yüzden aynı ΔE'de S klasik değerin altında kalır (400 → 0.85–0.87). Bu, "en güçlü en zayıfa nadiren yenilir" ilkesini korur: zayıf takım ≈ 10–20 maçta bir kazanır, hiçbir zaman sıfır değildir. 100'de S = 0.62 (klasik 0.64) de aynı nedenle hafif aşağıdadır.
- **Zayıf galibiyet sınırı (ΔE = 400, K11):** kabul %4–10, bunun dışı doğrudan alarmdır (tek bant; ayrı uyarı bölgesi yok). %4'ün altı "sürpriz sıfırlanıyor", %10'un üstü "güç farkı etkisiz" demektir. Eski gevşek alt/üst alarm sınırları kaldırıldı.
- **S eşiği tek kuralı (`TEST_PLANI.md` §6.6):** satırın W/D/L bantlarından toplamı %100 olan (G, B, Z) üçlüleri için S = G + B/2 hesaplanır; [en küçük, en büyük] = S bandı; kabul = bant ± 0.02, alarm = bant ± 0.04 dışı. 200: S = W + D/2 → 0.60 + 0.21/2 = 0.705, 0.63 + 0.20/2 = 0.73; 400: 0.78 + 0.13/2 = 0.845, 0.82 + 0.13/2 = 0.885. K3'te yazılı S (200: 0.73–0.76; 400: 0.85–0.87) bilgi sütunudur: 0.76 saf Poisson/klasik Elo değeridir ve negatif binom W/D/L bantlarıyla (G %60–63) üretilemez; eşik her zaman türetilmiş banttır. Klasik Elo'ya yaklaşma (400'de S ≈ 0.91) kabul üst ucunun (0.925) dışında kalır ve Z < %4 alarmıyla birlikte görünür.
- Eşit güç + ev avantajı (ΔE = 0, h = 0.20): ev ≈ %45, beraberlik ≈ %24, deplasman ≈ %30 (bantlar ev 43–49, ber 18–28, dep 28–34). Ev sahibi güçlü/zayıf varyantları aynı köprüyle (ΔE ± 45 Elo eşdeğeri) koşulur.
- **ESKİ/GEÇERSİZ (tarihçe):** önceki "200 puan → güçlü %64–70, beraberlik %17–23, zayıf %12–17" tablosu kaldırıldı; yerine yukarıdaki tablo geçer.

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

### 12.5 Kalibrasyon toleransları (KARARLAR K3 tek tablo)

İki düzey: **kabul** = otomatik kalibrasyonun (§12.4) parametre setini aday sayması için gereken bant (§12.4 Loss formülündeki \(Tolerance_k\)); **alarm** = birleştirilmiş sürümde regresyon alarmı. Kabul dışı/alarm içi → CI uyarısı; alarm dışı → hata. Bu tablo `TEST_PLANI.md` §6.1–§6.3 ile aynıdır; hedefler §12.1.

| Metrik | Kabul ± | Alarm ± | Kaynak |
|---|---:|---:|---|
| Gol/maç | 0.10 | 0.25 | K3 |
| Şut/maç | 1.5 | 3.0 | K3 |
| İsabet oranı | 1.5 puan | 3.0 puan | K3 |
| Korner | 0.7 | 1.5 | K3 |
| Faul | 1.5 | 3.0 | K3 |
| Sarı kart | 0.4 | 0.8 | K3 |
| Ev galibiyeti | 2.5 puan | 5.0 puan | K3 |
| Beraberlik, deplasman galibiyeti | 2.5 puan | 5.0 puan | K3 ev toleransı (üç oran bağlı; `TEST_PLANI.md` §6.2) |
| İsabetli şut | 0.7 | 1.4 | türetilmiş: şut ve isabet oranı toleranslarının karesel toplamı (`TEST_PLANI.md` §6.2) |
| xG/şut | 0.005 | 0.01 | K1 (`TEST_PLANI.md` §6.3) |
| Ev gol farkı | 0.10 gol | 0.20 gol | K3 (`TEST_PLANI.md` §6.3) |
| Güç farkı sonuçları (Elo 0/100/200/400) | §12.2 tablosu | §12.2 tablosu | K3/K11 |
| Gol kalıbı | — | §12.7 tek tanım | K3 |

Aralık olarak verilen hedeflerde (ör. korner 9.2–9.9) tolerans aralığın uçlarına uygulanır. **ESKİ/GEÇERSİZ (tarihçe):** önceki tek sütunlu tablo (şut ±1.0, isabetli şut ±0.5, isabet ±2 puan, korner ±0.6, sarı ±0.35, xG/şut ±0.01 kabul, Elo 200 ±4 puan) kaldırıldı.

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

Aynı kategori veya aynı bölge kalıbı aşırı sık tekrarlanıyorsa motorun çeşitlilik sorunu vardır.

**Gol kalıbı alarmı — TEK tanım (KARARLAR K3; `TEST_PLANI.md` §6.3 ile aynı metin).** Örneklem: lig tipi başına ≥ 10 000 maç (≈ 30 000 gol).

- **(a) Tür payı alarmı:** her gol tam olarak bir gol türü bölmesine atanır: `acik_oyun`, `duran_top` (korner + serbest vuruş + taç sonrası), `kontra`, `penalti`, `uzaktan` (d ≥ 18 m), `hava_topu`, `hizli_gecis` (top kazanımından ≤ 10 sn, kontra dışı). Herhangi bir bölmenin tüm goller içindeki payı **≥ %45** → alarm.
- **(b) Bölge kalıbı alarmı:** her gol için (zincir başlangıç bölgesi → bitiriş bölgesi) çifti §5.2 ızgarasından kaydedilir; tek bir çiftin tüm goller içindeki payı **≥ %15** → alarm.
- (a) ve (b) ayrı ölçütlerdir; biri diğerinin yerine geçmez. Yukarıdaki 11 ayrıntılı kategori raporlama için korunur, alarm hesabında 7 bölmeye toplanır.
- Alarm hedef değil regresyon alarmıdır: tetiklenirse CI uyarı verir, golden-seed kapısı birleştirmeyi durdurur.
- **ESKİ/GEÇERSİZ (tarihçe):** önceki "tek gol kategorisi tüm gollerin %45'inden fazlası" kuralı yalnız (a)'nın eksik biçimiydi.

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

### 12.9 Penaltının gol hedefindeki payı (AÇIK KONU — KARARLAR'a öneri)

§7.8 ve §7.10 bu bölüme atıf yapar. Penaltı şut ağacına girmez (sabit xG 0.76, §7.15) ama şut/isabetli şut/gol sayımına girer. K2'nin "29 şut → 3.04 gol" sağlaması 29 şutun tamamını ağaçtan geçirir. Penaltı ayrıca eklenirse: ağaç şutu \(28.72\times0.105\approx3.02\) + penaltı \(0.28\times0.76\approx0.21\) → **≈ 3.23 gol/maç**; bu, orta profil kabul bandının (3.05 ± 0.10) dışındadır.

Kalibrasyon kuralı (KARARLAR K2'de teyit edildi; Gurkan onayı 6 Ara 2026, 22:23): **toplam gol hedefi 3.05 ± 0.10 sabittir** (K11: gol artırılmaz). Penaltılar dahil raporlanan ortalama xG/şut 0.105 tutulur; bunun için penaltı dışı ağaç ortalaması \((3.05-0.21)/28.72\approx0.099\) olmalıdır. Ağaçta \(z_{xG}\) yalnız \(z_{xG}-\bar z\) olarak girdiğinden \(a\)'yı kaydırmak gol olasılığını değiştirmez; ayar **gol | isabet sabitinde** yapılır: \(0.74\times0.46\times p=0.099\Rightarrow p\approx0.291\), sabit −0.806 → ≈ −0.89 (bu "ortalama şut" aritmetiği dağılım üzerinde tutmadı: −0.89 ≈ 3.87 gol verir) → **nihai −1.34** (gerçek K1 dağılımında ölçüldü; penaltı dahil xG/şut 0.1053, 3.05 gol; kurtarış ≈ %70). \(a\) ise raporlanan xG'nin ağaçla tutarlı kalması için aynı turda yeniden ölçülür; nitelik katsayıları (1.2, 0.60, 0.45) değişmez. Nihai değer KARARLAR K2'ye işlendi.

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
| Ev avantajı | h = 0.20 (≈ +0.3 gol/maç ≈ +45 Elo) | Tek tanım §8.11 (K3) |
| Orta profil gol hedefi | 29 şut × 0.105 xG/şut ≈ **3.05 gol/maç** | §12.1 (K1/K2/K7); kabul ±0.10, alarm ±0.25 |
| xG lojiti sabiti | a = 0.40 | §7.8 (K1); (a, 0.80, 0.095) birlikte ayarlanır |
| Şut ağacı oranları | blok 0.26; isabet/şut 0.34; gol/isabet 0.30 (penaltı dahil; ağaç 0.291) | §7.9 (K2) |
| Penaltı xG | 0.76 | Başlangıç; gol hedefindeki payı §12.9 |
| Oyuncu uyum/kimya çarpanı | **0.96–1.04 (±%4)** | §8.9 (K4) |
| Moral/güven etkisi | **0.96–1.04 (±%4)** | §8.9 (K4) |
| Form etkisi | **0.96–1.04 (±%4)** | §8.10 (K4) |
| Birleşik bağlam çarpanı tavanı | 0.90–1.10 | §8.13 (K4) |
| Elo köprüsü | ln(λ_ev/λ_dep) = 0.0045·ΔE + h; λ toplamı 2.95; negatif binom σ_m = 0.52 (eski 0.30) | §12.2 (K3) |
| Elo 400 zayıf takım galibiyeti | %5–10 (kabul %4–10, dışı alarm; S bandı 0.845–0.885, K3 yazılı 0.85–0.87) | §12.2 tek tablo (K11) |
| Toleranslar | kabul/alarm iki düzey | §12.5 (K3 tek tablo) |
| Geç şut/aksiyon baskısı | 75. dakika sonrası | Maç durumuna bağlı |
| Kalibrasyon örneği | 50.000 maç/tur | Büyük örneklem hedefi |
| Gol kalıbı alarmı | (a) gol türü payı ≥ %45 **veya** (b) tek (başlangıç → bitiriş bölgesi) kalıbı ≥ %15 | §12.7 tek tanım (K3); lig tipi başına ≥ 10 000 maç |

**ESKİ/GEÇERSİZ (tarihçe):** bu tablonun önceki sürümündeki uyum 0.92–1.08 (±%8), moral 0.90–1.10, form 0.94–1.06 (±%6) ve "aynı gol türü alarmı >%45" satırları kaldırıldı.

## 16. Tasarım kararlarının gerekçesi

- **Lojistik olasılıklar** kullanılır; çünkü başarı olasılıklarını doğal olarak 0–1 aralığında tutar ve özellik etkilerini karşılaştırmayı kolaylaştırır.
- **xT, xG’den ayrıdır:** xT topun ilerleme değerini, xG ise şutun gol tehdidini ölçer. Böylece motor şut öncesi kararları da değerlendirebilir.
- **Aksiyon seçimi fayda ve riskle yapılır:** salt en yüksek başarı oranını seçmek pasif, salt en yüksek xT’yi seçmek aşırı riskli futbol üretir.
- **Gizli kişilik etkileri sınırlıdır:** oyuncu karakteri farklı davranış üretir fakat maçın sonucunu beceri ve taktikten koparmaz.
- **İki model aynı istatistik tanımlarını paylaşır:** hızlı model sezon hacmini, uzamsal model izlenebilir maç deneyimini sağlar; kalibrasyon aralarındaki farkı denetler.
- **İstatistikler hedef olarak zorlanmaz:** hedef tablo motoru kalibre etmek içindir. Her maçın sonucu şut, pozisyon, oyuncu ve maç durumu zincirinden doğar.
- **Parametreler başlangıç değeridir:** kalibrasyon seti, hedef lig profili ve oyun testleri daha sonra katsayıları güncelleyebilir.
# Canlı oturum/komut

`runFastMatch` zincir sınırlarında duraklar; `createFastSession` bu noktaları ilerletir, olayları ve skoru
okumaya açar. Komutlar aynı durak noktasında işlenir; `replayFastSession` kayıtlı komutları yeniden uygular.
Canlı komut API'si `FastCommand` ile sınırlıdır. Otomatik değişiklik planı manuel değişiklik modu seçilse de
aynı seed'li kurulum akışında üretilir.
