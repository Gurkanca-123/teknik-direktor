# Maç Motoru Eleştirisi

> **Durum (6 Ara 2026): tarihsel eleştiri; sayısal örnekler geçersiz olabilir, güncel değerler `MAC_MOTORU.md` ve `KARARLAR.md`'dedir.** Bu belge `MAC_MOTORU.md`'nin ilk taslağına yazılmıştır; bulguların büyük kısmı KARARLAR K1–K11 ile uygulanmıştır. Aşağıdaki metin değiştirilmeden korunur; eski sayı içeren her örneğin yanına **[ESKİ — uygulandı: …]** etiketi ve çözüldüğü bölüm eklenmiştir. Etiketli bir sayı güncel tasarım değeri olarak alıntılanamaz.
>
> | Eski örnek (bu belgede) | Güncel değer | Nerede çözüldü |
> |---|---|---|
> | xG sabiti `+2.77` | a = **0.40** | `MAC_MOTORU.md` §7.8; K1 |
> | Önerilen ara sabit `1.00` | ≈ 5 gol/maç üretti → a = 0.40 | `MAC_MOTORU.md` §7.8 tarihçe; K1 |
> | 16 m merkez `θ = 0.22 rad` | θ ≈ **0.45 rad** (0.22 ≈ 30 m merkez) | `MAC_MOTORU.md` §7.8; K1 |
> | Ayrı `P_save` / `P_save\|isabet`, `P_goal = xG·F` | tek koşullu şut ağacı; P_save\|isabet ≡ 1 − P_gol\|isabet | `MAC_MOTORU.md` §7.9–§7.10; K2 |
> | Kaleci 8→16 ≈ **+120 Elo** (motorun ilk taslağındaki sonuç; bu belgede sayı olarak geçmez, "kaleci kurtarış değeri" eleştirisinin konusudur) | ≈ **+33 Elo** | `MAC_MOTORU.md` §7.9 "Kaleci etkisinin büyüklüğü"; K2 |
> | 200 Elo %64–70 / %17–23 / %12–17 | %60–63 / %20–21 / %17–19; 400'de zayıf %5–10 | `MAC_MOTORU.md` §12.2 tek tablo = `TEST_PLANI.md` §6.6; K3/K11 |

## Öncelik sırasına göre bulgular

### KRİTİK — xG başlangıç sabiti tipik şutlara aşırı yüksek olasılık veriyor

**Yer:** `MAC_MOTORU.md` §7.8, şut kalitesi

**[ESKİ — uygulandı: `MAC_MOTORU.md` §7.8 (K1). Sabit 2.77 kaldırıldı, a = 0.40; şut konumu dağılımı (x = 5.5 + Gamma(2, 5.5), y ~ Normal(0, 6 + 0.15x)) üzerinde ortalama xG/şut = 0.105. Ayrıca bu örnekteki θ = 0.22 rad YANLIŞTIR: 16 m merkez için θ ≈ 0.45 rad (0.22 ≈ 30 m merkez). Güncel formülle 16 m merkez (Pressure 0.3, Blockers 0.2) xG ≈ 0.11, 20 m ≈ 0.06–0.07. Aşağıdaki 0.44 / 0.30 sonuçları tarihseldir.]**

**Sorun:** Formüldeki `+2.77` sabiti, ceza sahası dışı ve baskı altındaki şutlarda bile xG’yi çok yükseltiyor. Örnek olarak 16 m mesafe, `θ=0.22 rad`, `Pressure=0.25`, `Blockers=0.2` alırsak:

\[
z=2.77-0.095(16)+0.80\ln(0.22)-0.75(0.25)-0.35(0.2)
\approx -0.26
\]

\[
xG=\sigma(-0.26)\approx0.44
\]

20 m’den, `θ=0.17 rad`, aynı baskı ve blok varsayımlarıyla:

\[
z\approx -0.85,\quad xG\approx0.30
\]

Bunlar hedeflenen **0.10–0.11 xG/şut** lig ortalamasının çok üzerinde. Ceza alanındaki şutlarda sorun daha da büyür. Gol/maç hedefi, xG ortalaması ve `P_goal = xG × FinishAdjustment` birlikte ele alındığında gol sayısı da muhtemelen hedefi aşar.

**Önerilen düzeltme:** Sabiti mevcut haliyle başlatmayın. Kalibrasyon setinde şut mesafesi ve açı dağılımı üzerinden kestirin. İlk denemede aşağıdaki başlangıç, yukarıdaki iki örneği yaklaşık 0.1–0.2 bandına indirir:

\[
z_{xG}=1.00-0.095d+0.80\ln(\max(\theta,0.08))
-0.75Pressure-0.35Blockers+\dots
\]

**[ESKİ — uygulandı: önerilen ara sabit 1.00, Ahmet'in şut konumu dağılımı denemesinde ≈ 5 gol/maç üretti (bu belgedeki 0.12/0.07 sağlamaları yanlış θ = 0.22/0.17 ile yapıldığı için iyimserdi); nihai değer a = 0.40, `MAC_MOTORU.md` §7.8 sabit tarihçesi ve K1.]**

Örneğin 16 m’lik örnekte `z≈−2.03`, `xG≈0.12`; 20 m’lik örnekte `z≈−2.62`, `xG≈0.07` çıkar. Bu, yalnız ilk kalibrasyon tohumu olarak görülmeli; gerçek şut konumu dağılımına göre sabit yeniden ayarlanmalı. Belgede K-1 notuna yapılan atıf, eleştiri belgesi henüz yoksa kaldırılmalı veya hedef belge eklendikten sonra doğrulanmalı.

---

### KRİTİK — Hızlı modelin beklenen maç istatistiklerini hesaplatacak başlangıç parametreleri belirtilmemiş

**Yer:** `MAC_MOTORU.md` §11.1, §12.1 ve §15

**Sorun:** Hızlı modelin “10–20 saniyelik karar aralıkları veya sahiplik zincirleri” kullandığı yazıyor; ancak zincir başlatma sıklığı, sahiplik başına ortalama aksiyon sayısı, şuta dönüşme oranı, şut başına isabet/gol oranı ve maç süresinin duraklamalarla nasıl ilerlediği tanımlanmıyor. Dolayısıyla hızlı model için varsayılan parametrelerle şut, xG, gol, korner veya faul beklentisi doğrudan hesaplanamıyor. Performans hedefi de bunu kapatmıyor.

**[ESKİ — uygulandı: `MAC_MOTORU.md` §11.1 ve §12.1 (K7): 55 dk etkin süre, ≈ 180 zincir/maç, 4.1 aksiyon/zincir, 0.16 şut/zincir → 29 şut, korner 9.6, faul 23.5, sarı 3.5, şut konumu dağılımı §7.8.]**

**Önerilen düzeltme:** Hızlı modelin başlangıç parametre tablosuna en az şu değerleri ekleyin: etkin oyun süresi, sahiplik zinciri/maç, zincir başına ortalama aksiyon, şut/aksiyon, isabet/şut, korner/maç, faul/maç, sarı/faul ve şut konumu dağılımı. Bunları kalibrasyona kadar açık bir ilk profil olarak verin. Ayrıca sezon simülasyonunda ölçülecek çıktıları bu parametrelerle ilişkilendiren bir hesap bölümü ekleyin.

---

### KRİTİK — Şut sonucu olasılıkları aynı evrende tanımlanmamış

**Yer:** `MAC_MOTORU.md` §7.9–7.10

**[ESKİ — uygulandı: `MAC_MOTORU.md` §7.9–§7.10 (K2). İki ayrı kurtarış olasılığı ve `P_goal = xG·FinishAdjustment` kaldırıldı; yerine tek koşullu ağaç: (1) blok P_block (ort. 0.26) → (2) isabet | bloksuz (ort. 0.46) → (3) gol | isabet (ort. 0.309; kaleci yalnız burada). Kurtarış ayrı lojit değildir: P_save|isabet ≡ 1 − P_gol|isabet (ort. ≈ 0.69). Aşağıda önerilen `P_onTarget = P_goal + (1−P_goal)·P_save|isabet` biçimi de UYGULANMADI.]**

**Sorun:** §7.9’da:

\[
P_{save}=(1-P_{goal})\cdot\sigma(\dots)
\]

formülü kurtarışı, gol olmayan tüm şutlar içinde tanımlıyor gibi görünüyor. Ardından `P_block` da `1-P_goal-P_save` üzerinden kalan olasılıktan hesaplanıyor; “isabetsiz/direk” de kalan olarak bırakılıyor. §7.10 ise `P_save|isabet` adlı ayrı, kaleye isabet eden şuta koşullu bir olasılık tanımlıyor. Bu iki kurtarış olasılığı farklı paydalara ait; hangi birinin olay kategorilerinde kullanıldığı belirsiz. Ayrıca `KeeperPosition`, `Reflex`, `ShotPlacement`, `ShotDifficulty`, `BlockerDensity` ve `P_save|isabet` değerlerinin ölçekleri açık değil.

**Önerilen düzeltme:** Önce şut sonucu kategorilerini koşullu bir ağaçla tanımlayın. Örneğin:

\[
P_{goal}=xG\cdot F
\]

\[
P_{onTarget}=P_{goal}+(1-P_{goal})\cdot P_{save|isabet}
\]

ve sonra kalan şutları blok, direk ve isabetsiz kategorilerine bölün. Alternatif olarak, kategori olasılıklarını doğrudan birlikte üretip toplamlarının 1 olduğunu garanti edin. `P_save` sembolünü iki farklı koşullu anlamda kullanmayın. İsabet yüzdesi, kaleci kurtarış yüzdesi ve blok yüzdesi ayrı metrikler olarak raporlansın.

---

### KRİTİK — Kart lojitinde normalizasyon sözleşmesi bozuluyor

**Yer:** `MAC_MOTORU.md` §4.5 ve §7.11

**Sorun:** Gizli kart eğiliminin etkisi §4.5’te `+0.90N(trait)` olarak belirtilmiş; §7.11’de ise `+0.90CardTendency` yazıyor. Faul ve kart formülleri “bileşenler 0–1 aralığında” diyor ama `Aggression`, `TackleIntensity`, `DribblePressure`, `Danger`, `RefereeTolerance`, `RefereeStrictness` ve `AdvantagePlayed` için dönüşüm/ölçek tanımı verilmemiş. Bunlardan biri ham 1–20 değer olarak girerse lojit taşar ve olasılık neredeyse kesin 0 veya 1 olur.

**[ESKİ — uygulandı: `MAC_MOTORU.md` §3.4 ölçek sözleşmesi ve §7.11 (K7): nitelikler N(a) = (a−1)/19, bağlam [0,1]; kart lojiti merkezli biçimde, Tehlike [0,1] türetilmiş değer; ortalama ≈ 0.149 sarı/faul → 3.5 sarı/maç.]**

**Önerilen düzeltme:** Tüm değişkenlerin aralığını formül yanında belirtin. Oyuncu 1–20 değerlerini açıkça `N(attribute)` ile kullanın; çevre ve aksiyon bağlamı değerlerini 0–1’de sınırlandırın. Örneğin:

\[
P_{yellow|foul}=\sigma(-1.85+1.20N(Danger_{1-20})
+0.90N(CardTendency)+0.70N(Aggression)
+0.80RefereeStrictness-0.60AdvantagePlayed)
\]

Eğer `Danger` zaten 0–1 türetilmiş bir değer ise sembol adında ve tanımında bunu ayırın.

---

### KRİTİK — 1–20 oyuncu ölçeği bütün formüllerde tutarlı değil

**Yer:** `MAC_MOTORU.md` §3, §7.11, §7.10, §7.15 ve oyuncu girdisi

**Sorun:** Belge “0–1 olarak tanımlanmamış her nitelik `N(·)` ile girer” diyor. Bu iyi bir genel kural; ancak bazı formüllerde ham nitelik gibi duran semboller var. Örnekler: kart formülündeki `Aggression`, `CardTendency`; kaleci formülündeki `KeeperPosition`, `Reflex`, `ShotPlacement`; penaltıda `penaltı_i`, `soğukkanlılık_i`, `refleks_g`, `bireBir_g`. Şut/kaleci/penaltı metni bu sembollerin normalize edilip edilmediğini netleştirmiyor.

**Önerilen düzeltme:** Her formülde sembolün altına ölçeğini yazın veya formül içinde normalize edin. `N(a)=(a−1)/19` tanımının oyuncu niteliklerine, gizli özelliklere ve 1–20 form değerine uygulanacağı; kondisyon/moral gibi alanların kendi ölçeklerinde kalacağı açıkça belirtilsin. Şut/kurtarışta 0–1 olmayan girdiler varsa lojit katsayıları buna göre yeniden kalibre edilsin.

---

### KRİTİK — Kafadan hesapla hedef istatistiklere ulaşılıp ulaşılamadığı belirlenemiyor

**Yer:** `MAC_MOTORU.md` §11.1, §12 ve §15

**Sorun:** Hedefler verilmiş, fakat hızlı modelin başlangıç olay sıklıkları yok. Bu nedenle “varsayılan parametrelerle” maç başı beklenen şut, isabet, xG, gol, korner, faul ve kart hesabı yapılamıyor. Şut sonucu formülündeki belirsizlik ve xG sabitinin yüksekliği de bu hesabı daha da güvensiz kılıyor.

**Önerilen düzeltme:** Aşağıdaki “Kafadan hesap” bölümündeki açıkça varsayımsal ilk profil gibi, her hedef metriğe ulaşan bir hesap ekleyin. Sayılar gerçek motor çıktısı gibi sunulmamalı; parametreler belirlenene kadar kalibrasyon başlangıç tahmini oldukları işaretlenmeli. Önerilen kalibrasyon başlangıç oranları:

- Şut: 29/maç.
- İsabet: 9.9/29 = %34.1.
- Ortalama xG/şut: yaklaşık 0.10–0.11.
- Toplam xG: 29 × 0.105 ≈ 3.05.
- Gol: FinishAdjustment ortalama 1 olacaksa yaklaşık 3.0. **[ESKİ — uygulandı: FinishAdjustment kaldırıldı (K2); güncel orta profil hedefi 29 × 0.105 ≈ 3.05 gol/maç, `MAC_MOTORU.md` §12.1; korner 9.6 (K7).]**
- Korner: yaklaşık 9.5/maç.
- Faul: yaklaşık 23.5/maç.
- Sarı kart: yaklaşık 3.5/maç; faul başına yaklaşık 0.149 sarı kart.

Bu, hedefe göre geriye dönük oran seçimi; var olan modelden türetilmiş tahmin değildir.

---

### ORTA — Nitelik farkı ile sonuç olasılığı arasında köprü yok

**Yer:** `MAC_MOTORU.md` §12.2

**Sorun:** Elo 200 için güçlü takım galibiyeti %64–70, beraberlik %17–23 ve zayıf takım galibiyeti %12–17 yazıyor. Bu, kullanıcının belirttiği zayıf takım galibiyeti %5–10 hedefinden daha yüksek. Ayrıca tabloda verilen aralıkların tüm kombinasyonları %100 etmiyor; örneğin güçlü %70, beraberlik %23, zayıf %17 toplamı %110. Aralıkların birlikte geçerli sonuç kümeleri olmadığı açık değil. 200 Elo beklentisi tek başına belirtilmiş; nitelik farkından Elo benzeri güce dönüşüm tanımlı değil.

**[ESKİ — uygulandı: `MAC_MOTORU.md` §12.2 (K3/K11): nitelik → Elo köprüsü (1 G puanı ≈ 12 Elo; ln(λ_ev/λ_dep) = 0.0045·ΔE + h; negatif binom σ_m = 0.30) ve 0/100/200/400 tek tablo (`TEST_PLANI.md` §6.6 ile aynı). 200 Elo: güçlü %60–63, beraberlik %20–21, zayıf %17–19 (eleştirinin önerdiği %67/%21/%12 merkezi DEĞİL); 400 Elo: zayıf %5–10 (kabul %4–10), S ≈ 0.85–0.87.]**

**Önerilen düzeltme:** Sonuç olasılıklarını toplamı 1 olan ortak bir tablo olarak verin. Örneğin 200 Elo için hedef merkez olarak güçlü galibiyet %67, beraberlik %21, zayıf galibiyet %12; en güçlü/en zayıf uç eşleşmesi için ayrı 400+ Elo senaryosunda zayıf galibiyet %5–10 hedefi. Daha temiz yaklaşım, Elo beklentisini önce beklenen puan olarak kalibre etmektir:

\[
E_{strong}=P(W)+0.5P(D)
\]

Sonra beraberlik oranı ve saha avantajı ile üç sonuç olasılığını birlikte çözüp toplamın 1 olduğunu denetleyin. 200 Elo için yaklaşık 0.75 beklenen puan, verilen bazı tablo kombinasyonlarının üst ucunda aşılabiliyor.

---

### ORTA — İstatistik tablosundaki isabet oranı tanımı belirsiz

**Yer:** `MAC_MOTORU.md` §12.1 ve §12.5

**Sorun:** “İsabet %” 8.7/27.6 = %31.5 ve 9.9/29 = %34.1 olduğundan, tabloda muhtemelen **isabetli şut / toplam şut** kastediliyor. Fakat §7.9–7.10’da “kaleye isabet”, “kurtarış”, “gol” ve “blok” kategorilerinin paydaları farklılaşabiliyor. Bloklanan şutların isabet yüzdesinin paydasına girip girmediği belirtilmiyor. Toleranslar da metrik tanımı çözülmeden anlamlı değil.

**[ESKİ — uygulandı: `MAC_MOTORU.md` §7.10 metrik tablosu (SoT = gol + kurtarış; bloklar paydada; direk SoT'a girmez; penaltı şut sayımına girer) ve §12.5 K3 tolerans tablosu.]**

**Önerilen düzeltme:** İsabeti açıkça tanımlayın:

\[
SOT = Gol + KaleciKurtarışı
\]

\[
İsabetOranı = SOT / ToplamŞut
\]

Bloklanan ve direğe çarpıp kaleye girmeyen şutları bu tanıma dahil etmeyin. Penaltı, duran top ve kendi kalesine gol gibi olayların şut toplamına dahil olup olmadığını da belirtin.

---

### ORTA — Ev avantajı farklı kanallarda tanımlı, toplam etkisi ölçülebilir değil

**Yer:** `MAC_MOTORU.md` §8.11

**Sorun:** Ev avantajı moral/özgüven, deplasman baskısı, hakem eşiği ve tempo tercihi üzerinden uygulanıyor; ayrıca `CrowdEffect=homeAdvantage × crowdIntensity × matchImportance` ve performans faktöründe ±%2.5 sınırı var. Aynı etki hem `homeAdvantage` hem seyirci/önem üzerinden uygulanırsa çift sayım olabilir. Üstelik +0.3 gol/maç hedefinin hangi kanal ve katsayılarla üretildiği hesaplanmıyor.

**[ESKİ — uygulandı: `MAC_MOTORU.md` §8.11 (K3/K4): tek parametre h = 0.20 (≈ +0.3 gol ≈ +45 Elo), kanal bütçesi tablosu, seyirci çarpanı h'nin parçası (±%2.5).]**

**Önerilen düzeltme:** Ev avantajı için tek bir kalibrasyon hedefi ve kanalların toplam bütçesini tanımlayın. Örneğin tüm kanalların birleşik sonucu nötr saha koşulunda +0.25 ila +0.35 beklenen gol farkı sağlayacak şekilde ölçülsün; her kanalın ayrı katkısı ve üst sınırı raporlansın. `homeAdvantage` sabitse seyirci ve maç önemi bu etkiyi ölçeklesin, ikinci bağımsız ev avantajı üretmesin.

---

### ORTA — Taktik matrisi puanları saha çıktısına ve gol farkına bağlanmamış

**Yer:** `MAC_MOTORU.md` §9.1; `TAKTIK.md` taktiklerin maç etkisi ve uyum bölümleri

**Sorun:** Matris hücreleri ±0.08 fayda ölçeği bonusu veriyor; ancak fayda ölçeğinin aksiyon seçiminde ne kadar değişiklik yarattığı ve bunun şut/xG/gol farkına etkisi tanımlı değil. Taktik tercihi kullanıcı açısından görünür sonuç doğurmalı. Mevcut değerlerden iyi taktiğin maç başına +0.15–0.3 gol farkı yaratıp yaratmadığı hesaplanamıyor.

**Önerilen düzeltme:** Her taktik için ara çıktı ve maç sonucu metriği tanımlayın. Örnek: yüksek pres → rakip PPDA düşüşü, top kazanım bölgesi yükselmesi, kontra şutları artışı; aynı anda geçiş savunması ve kondisyon maliyeti. Taktik uyum bonusunu maç simülasyonlarında xG farkına bağlayın ve dengeli takım/oyuncularla iyi uyum için ortalama +0.15–0.30 xG/gol farkı aralığını; kötü uyum için −0.15–−0.30 aralığını hedefleyin. Tek tek her taktiğe gol bonusu eklemeyin; etki aksiyon zincirlerinden gelsin.

---

### ORTA — Uzamsal model ile hızlı model kalibrasyonunda referans yanlılığı var

**Yer:** `MAC_MOTORU.md` §11.5

**Sorun:** Uzamsal model “daha ayrıntılı davranış referansı” kabul ediliyor. Ancak onun da aynı başlangıç varsayımlarına ve aynı formüllere dayanması muhtemel; dolayısıyla iki modelin uyuşması gerçekçilik kanıtı değil, ortak yanlılık olabilir. 10.000 maçtan sonra hızlı model katsayılarını yalnız iki model arasındaki hatayı azaltacak yönde ayarlamak, her iki modeli de gerçekçi lig hedeflerinden uzaklaştırabilir.

**Önerilen düzeltme:** Kalibrasyonu iki aşamaya ayırın:

1. Her model ayrı ayrı gerçekçi lig hedeflerine (gol, şut, isabet, xG, skor dağılımı, ev avantajı, güç farkı) yaklaşsın.
2. Sonra eşleşmiş takım/taktik/çevre setlerinde iki model arasındaki fark ölçülsün.

Karşılaştırılacak çıktılar: maç başı ortalama ve varyans; gol/şut/isabet/xG; skor çizgisi dağılımı; korner/faul/kart; topa sahip olma; takım gücü ve ev/deplasman alt grupları. Sadece ortalamaları değil dağılım kuyruklarını da karşılaştırın. Mevcut toleranslar tek metrik için var; iki model farkı toleransı ayrıca belirtilmeli. 10.000 eşleşmiş maç için ortalama fark toleransı örneğin gol ±0.10, şut ±1, xG ±0.10 olabilir; galibiyet oranlarında ±2.5 yüzde puanı kullanılabilir. Bu toleranslar örneklem büyüklüğüyle güven aralığına göre kontrol edilmeli.

---

### ORTA — Kondisyon katsayısı maç içinde yeterince etkili görünmüyor, zaman ölçekleme belirsiz

**Yer:** `MAC_MOTORU.md` §5.5, §8.6 ve §10.1

**Sorun:** `FatigueFactor=0.70+0.30×condition/100`, kondisyon sıfıra indiğinde bile hız/pres katkısını yalnız %30 azaltıyor. Ayrıca §8.6’daki kondisyon kaybı her 10 dakikada yaklaşık 0.2–1.2 puan ölçeğinde görünüyor; 90 dakikada yaklaşık 2–11 puan kayıp beklenebilir. Bu kayıp, §10.1’deki etki eğrisiyle birlikte oyuncu performansında küçük fark yaratır. `Δt/600 s` ölçeklemesi, her 10 dakikalık formül için uygun görünse de “zincir başına” kullanımda zincir süresi değişirse yükün doğru dağılıp dağılmadığı belirsiz.

**[ESKİ — kısmen uygulandı: `MAC_MOTORU.md` §8.6 ve §10.1 (K5). FatigueFactor = 0.70 + 0.30·C/100 KORUNDU (aşağıdaki 0.55 + 0.45·C/100 önerisi alınmadı); görünür etki drenajın yeniden türetilmesiyle sağlandı: 90. dakika kondisyon hedefi orta tempo 70–75, yüksek pres + tempo 58–62, derin blok 80–82 (yani düşüş ≈ 25–30 / 38–42 / 18–20 puan; aşağıdaki 8–15 / 18–28 önerisi yerine).]**

**Önerilen düzeltme:** Önce koşu yükü/efor dağılımından 90 dakikalık beklenen kondisyon kaybı tanımlayın. Başlangıç hedefi olarak normal tempoda 8–15 puan; yüksek pres ve yüksek tempoda 18–28 puanlık düşüş denenebilir. Etkiyi doğrusal olmayan ve gözle görülür hale getirmek için örneğin:

\[
FatigueFactor=0.55+0.45(C/100)
\]

Bu, %50 kondisyon için 0.775, sıfırda 0.55 verir. Formül aynı şekilde hız, pres ve karar kalitesinde mi kullanılacak yoksa yalnız hareket kapasitesinde mi, ayrı ayrı tanımlanmalı. Zaman adımı yerine gerçek yük ve elapsed time ile güncellenmeli.

---

### ORTA — Yıldız oyuncunun etkisi iki ayrı kanalda yetersiz/ölçülemez olabilir

**Yer:** `MAC_MOTORU.md` §7.9, §8.9–8.10; `OYUNCU_KARAKTERI.md` maç etkisi bölümleri

**[ESKİ — uygulandı: `MAC_MOTORU.md` §7.9 ve §8.14 (K2/K3/K4): gol dönüşüm çarpanı (FinishAdjustment, maks. 1.15) kaldırıldı; bitiricilik ağacın 3. düğümünde (8→16 ≈ +12 Elo), şut 2. düğümde (≈ +18 Elo), kaleci bileşiği ≈ +33 Elo (eski taslakta ≈ +120 Elo); tek nitelik ≤ +25 Elo; form/moral/kimya birleşik tavanı 0.90–1.10 (§8.13).]**

**Sorun:** Bitiricilik ve soğukkanlılık yalnız gol dönüşüm çarpanını etkiliyor; maksimum çarpan 1.15. Ortalama oyuncunun üstündeki büyük fark, yıldızın takımın toplam şut üretimi ve şut kalitesine nasıl katkı verdiğiyle birlikte ölçülmüyor. Öte yandan moral, form ve kimya çarpanları ayrı kanallarda aynı karar/uygulama üzerindeki etkileriyle çakışabilir. Bu nedenle yıldız oyuncu farkı aşırı da yetersiz de kalabilir.

**Önerilen düzeltme:** Yıldız etkisini tek bir çarpanla değil, rol bazlı olaylarda ölçün: şut başına xG ve dönüşüm, pasla yaratılan şut, top kazanımı, kaleci kurtarış değeri. 1–20’de 18–20 nitelik, ortalama 10–11 oyuncuya karşı ne kadar gol katkısı üretiyor raporlayın. Form/moral/kimya için aynı olaya uygulanabilecek toplam etkinin üst sınırını belirleyin; örneğin birleşik performans çarpanı 0.90–1.10 aralığında.

---

### ORTA — Sakatlık formülü yük birimi olmadan kullanılamaz; üstel doygunluk riski belirtilmiş

**Yer:** `MAC_MOTORU.md` §10.2

**Sorun:** `Load = RunDistance × (0.5+0.5Intensity)` ve logitte `+0.025Load` var. Mesafe metre ise 90 dakikalık koşu mesafesi binlerce metre olur; lojit çok büyük pozitif değere çıkar ve sakatlık olasılığı 1’e yaklaşır. Belgede bu risk zaten not edilmiş, fakat yükün normalize edileceği bir birim veya formül verilmemiş.

**Önerilen düzeltme:** Mesafeyi açıkça kilometreye veya maç içi normalize yük birimine çevirin. Örneğin `Load10` 0–10 aralığında normalize 10 dakikalık yük olsun; katsayıyı bu ölçekle tekrar kalibre edin. Ayrıca 10 dakikalık olasılıkları doğrudan toplamayın; 90 dakikalık toplam olasılığı:

\[
P_{match}=1-\prod_{k=1}^{9}(1-P_{injury,10,k})
\]

ile birleştirin. Maç başı sakatlık hedefi olmadan formülün uygunluğu değerlendirilemiyor.

---

### DÜŞÜK — Formül sembolleri ve iç bağlantılar için tutarlılık temizliği gerekli

**Yer:** `MAC_MOTORU.md` §5.3, §7.10, §10.5, §11 ve §12

**Sorun:** Birkaç küçük ama takip edilebilirlik sorunu var:

- §11 başlığı iki kez yinelenmiş.
- §7.10’da `P_save|isabet`, §7.9’da `P_save` ile karışıyor. **[ESKİ — uygulandı: `MAC_MOTORU.md` §7.9–§7.10 (K2): tek ağaç; P_save|isabet ≡ 1 − P_gol|isabet, ayrı sembol/formül yok.]**
- `KeeperPosition` ve §7.8’de geçen `θ` birimleri tanımlı olsa da bazı formüllerin diğer girdileri tanımsız ölçekli.
- Şut türü/pozisyon için 1–20 beceri normalizasyonu her yerde görünür değil.
- Skor durumu formülünde `s` takımın bakış açısından tanımlanmış, fakat `Urgency` işaretinin önde/gerideyken nasıl kullanılacağı örnekle gösterilmemiş.
- xT hücre değerleri 0–0.70 iken karar faydasında `P_success` 0–1; “normalize edilir” deniyor ama dönüşüm yöntemi yok.

**Önerilen düzeltme:** Bir formül sözlüğü ekleyip her değişken için birim/aralık ve koşullu payda tanımlayın. xT ve olasılık katkılarını karşılaştırılabilir fayda puanına dönüştüren sabit ölçeklemeyi verin; aksi halde `w_x=1.00`, `w_p=0.65`, `w_r=0.75` anlamlı biçimde yeniden üretilemez.

---

## Kafadan hesap

### 1. Hedef lig ortalaması için şut ve isabet

Bağlam belgesindeki orta profil:

- Toplam şut: 29/maç
- İsabetli şut: 9.9/maç
- İsabet oranı: 9.9 ÷ 29 = **%34.1**

Motor belgesi bu oranlarla hedef koyuyor, ancak hızlı modelde şut üretim sıklığı tanımlı değil. Bu yüzden 29 şut veya 9.9 isabet değeri mevcut formüllerden çıkarılamıyor.

### 2. xG ve gol

Hedeflenen xG/şut yaklaşık 0.10–0.11:

\[
29 \times 0.105 = 3.045 \text{ xG/maç}
\]

**[ESKİ — uygulandı: `FinishAdjustment=1.00` terimi kaldırıldı (K2); 0.44 / 0.30 örnekleri eski sabit 2.77 ve yanlış θ = 0.22 / 0.17 ile hesaplanmıştı. Güncel: a = 0.40 (K1), ağaç ortalaması 0.74 × 0.46 × 0.309 = 0.105 xG/şut, 29 şut ≈ 3.05 gol/maç (`MAC_MOTORU.md` §7.8, §7.9, §12.1); penaltının ek payı için §12.9.]**

Ortalama oyuncu için `FinishAdjustment=1.00` olduğundan hedeflenen gol yaklaşık **3.05/maç** olur. Bu, istenen 2.75–3.4 bandında. Fakat mevcut xG formülündeki örnekler 16 m’den yaklaşık 0.44 ve 20 m’den yaklaşık 0.30 üretiyor. Şut konumları ağırlıklı olarak bu bölgelerde olsa, xG toplamı 29 × 0.30–0.44 = **8.7–12.8** gibi gerçek dışı bir büyüklüğe çıkar. Gol dönüşümünde ayrıca bir telafi uygulanmadıkça hedefle uyuşmaz.

### 3. Korner, faul ve kart

Bunlar da hızlı modelde olay sıklıkları tanımlanmadığından formüllerden maç başına türetilemiyor. Hedeflere ulaşmak için ilk kalibrasyon oranları:

- Korner: **9.5/maç**
- Faul: **23.5/maç**
- Sarı kart: **3.5/maç**
- Sarı/faul oranı: 3.5 ÷ 23.5 = **%14.9**

Bu oranlar tahmini başlangıç hedefleridir; §7.11’deki lojit katsayılarından çıkan beklenen değer değildir. Kart formülü girdilerinin ölçeği netleşmeden kart sayısını önceden hesaplamak mümkün değil.

### 4. Ev galibiyeti ve ev avantajı

Hedef ev galibiyeti %43–49, beraberlik %18–28, deplasman galibiyeti kalan olasılık. `+0.3 gol/maç` ev gol farkı hedefi, formüllerde açık bir gol oranı artışına bağlanmamış; dolayısıyla ev galibiyet yüzdesi mevcut metinden hesaplanamaz. Ev etkisi dört kanala dağıtılmış olduğundan toplam etkinin +0.3 gol olup olmadığı da hesaplanamıyor.

### 5. Sonuç

**[ESKİ — uygulandı: §3–§4 ve bu sonuç K7 olay profili (`MAC_MOTORU.md` §11.1), K7 kart lojiti (§7.11; 0.149 sarı/faul) ve K3 ev avantajı h = 0.20 (§8.11; ev ≈ %45, ber ≈ %24, dep ≈ %30) ile artık kafadan hesaplanabilir; ölçülmüş motor çıktısı henüz yoktur.]**

Mevcut hızlı model başlangıçlarıyla hedeflere ulaşılıp ulaşılmadığı **hesaplanabilir değil**; olay frekansı varsayılanları eksik. xG formülünün örnek büyüklük sağlaması ise hedef xG/şutun çok üzerinde sonuç veriyor. Hedefe yaklaşmak için önce xG sabiti ciddi biçimde düşürülmeli; sonra hızlı modelin şut ve olay sıklıkları açıkça tanımlanıp maç başı istatistikler bu oranlardan hesaplanmalı.

## Güçlü-zayıf sıkıştırma ve uç durumlar

### ORTA — Aşırı nitelik farkı için tavan/taban tanımları yok

**Yer:** `MAC_MOTORU.md` §3.2, §7 aksiyon olasılıkları ve §12.2

Lojistik fonksiyon olasılığı matematiksel olarak 0–1’de tutar; ancak bu tek başına makul sonuç tavanı/tabanı sağlamaz. `P_pass` için 0.05–0.98 sınırı var, fakat tüm aksiyonlarda aynı tutarlılık yok. 1–20 nitelik farklarının lojit katsayılarıyla birleşince 20’lik oyuncunun 1’lik oyuncuya karşı başarı olasılığının ne olacağı gösterilmiyor. Güç farkının Elo’ya dönüşümü de tanımlı değil.

**[ESKİ — uygulandı: `MAC_MOTORU.md` §3.4 aksiyon tavan/taban tablosu ve ΔE = 600'de zayıf ≥ %2 / güçlü ≤ %92 eşiği; §12.2 0/100/200/400 tek tablo (200'de S ≈ 0.73–0.76, 400'de zayıf %5–10).]**

**Öneri:** Aksiyon olasılıklarına her biri için açık alt/üst sınır koyun ve 0/100 nitelik uçlarıyla monotonluk testi yapın. Takım seviyesi farkı için 0, 100, 200, 400 Elo örneklerinde sonuç olasılığı tablosu yayımlayın. 200 Elo farkında beklenen puan yaklaşık 0.75 hedeflenecekse sonuç tablosu bu toplamla tutarlı olmalı; en uç eşleşmede zayıf takım galibiyeti %5–10 bandına düşmeli, sıfırlanmamalı.

## Taktik ve oyuncu bağlantılı belgelerden ek bulgular

**Yer:** `TAKTIK.md` taktik paketi ve maç etkisi bölümleri; `OYUNCU_KARAKTERI.md` §14 ve maç etkisi hedefleri

Taktik belgesi geniş bir talimat yelpazesi tanımlıyor; maç motorunda ise çoğu etkinin fayda bonusu olarak uygulanması öngörülmüş. Taktik değişikliklerinin sonuçlara etkisi ölçülebilir birimle izlenmediğinden, kararın sahada hissedilip hissedilmediği bilinmiyor. Oyuncu karakteri belgesinde tek karakter özelliğinin maç etkisinin küçük kalması hedefi var; bu uygun, ancak moral/form/kimya ile aynı performans girdisine birden fazla düzeltme uygulanma ihtimali açıkça sınırlandırılmalı. Taktik ve karakter etkileri ayrı ara metriklerde tutulmalı ki maç sonucundaki farkın kaynağı açıklanabilsin.
