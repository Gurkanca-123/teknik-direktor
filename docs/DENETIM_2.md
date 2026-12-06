# Denetim 2 — KARARLAR K1–K10 uygulama durumu

**Durum: tarihsel denetim (tur 2 sonu); §3 eski sayı listesi tur 3’te giderildi.**

**Kapsam:** `td-report/calib/KARARLAR.md` bağlayıcı kaynaktır. Depodaki `docs/` belgelerinin güncel metinleri ve `git diff` incelendi. Aşağıdaki durum, kararın ilgili belgelere tutarlı biçimde işlendiğini ve eski değerlerin kaldırıldığını birlikte arar.

## 1. K1–K10 durum tablosu

- **K1 — Şut konumu ve xG: KISMEN**
  - **Uygulandı:** `MAC_MOTORU.md` §7.8’de `a = 0.40`, `x = 5.5 + Gamma(2.0, 5.5)`, θ hesabı, ortalama `d ≈ 18.5 m`, ortalama `θ ≈ 0.41 rad` ve referans xG değerleri var. `TEST_PLANI.md` §6.7 T8 ve §6.7 T9 da yeni sayıları kullanıyor.
  - **Yapılmadı:** `MAC_MOTORU.md` §12.1 ve §15’teki orta profil hedefi hâlâ **3.00 gol/maç** ve xG hedefi **0.34/şut**. K1/K2’nin `0.105 xG/şut` ve `29 şut → 3.04 gol` sonucu, bu eski profil tablosuyla bağlanmamış.
  - **Eski değerler:** `MAC_MOTORU_ELESTIRI.md` §1 ve §2 hâlâ 2.77, 1.00 ve `θ=0.22` örneklerini içeriyor. Bunlar eleştiri tarihi olarak kalabilir; fakat güncel kararlarla geçersiz oldukları her örnekte belirgin değil. `MAC_MOTORU.md` §7.8’de 2.77 → 1.00 → 0.40 tarihçesi ve yanlış 0.22 açıklaması var; tarihçe olarak açıkça etiketlenmiş.

- **K2 — Tek koşullu şut ağacı: KISMEN**
  - **Uygulandı:** `MAC_MOTORU.md` §7.9–§7.10’da blok → isabetsiz → isabetli → kurtarış/gol ağacı ve `P_gol|isabet` var. Kaleci etkisi §7.10’da yaklaşık +33 Elo olarak güncellenmiş. `TEST_PLANI.md` §6.7 T4/T8’de yeni oranlar ve testler var.
  - **Yapılmadı:** `MAC_MOTORU.md` §12.1/§15’teki eski xG/şut hedefi ve §15 profil hedefleri K2 ile uyuşmuyor. Eleştiri belgesi eski çift tanımı hâlâ içeriyor.
  - **Eski değerler:** `MAC_MOTORU_ELESTIRI.md` §3 ve §10’da `P_save|isabet` eleştiri konusu olarak sürüyor. Bu tarihsel metin; güncel motor formülü değil. `MAC_MOTORU.md` içinde K2’nin kaldırdığı eski ayrı olasılık bulunmuyor.

- **K3 — Nitelik→Elo, skor dağılımı, toleranslar: KISMEN**
  - **Uygulandı:** `TEST_PLANI.md` §6.2–§6.7’de tolerans tablosu, negatif binom, Elo 0/100/200/400 test tablosu ve nitelik testi var. `MAC_MOTORU.md` §12.2’de 200/400 Elo sonuç bantları ve +33 Elo kaleci etkisi güncellenmiş.
  - **Yapılmadı:** `MAC_MOTORU.md` §12.5 tolerans tablosu ve §15’teki profil tablosu eski değerler taşıyor. `MAC_MOTORU.md` §12.2’nin Elo sonuçları, `TEST_PLANI.md` ile aynı tek kaynak tablosuna bağlanmalı. “Tür payı ≥%45” kuralı motorun §12.7 dışında başka yerde eski tek başına kural olarak kalıyor.
  - **Gol kalıbı:** `TEST_PLANI.md` §6.3 ve §23’te %45 tür payı ile %15 bölge kalıbı ayrı ölçütler. `MAC_MOTORU.md` §12.7 güncellenmiş; §15 civarındaki “tek gol kategorisi >%45” satırı eski ve eksik.

- **K4 — Çarpan yığılması, uyum ve form: KISMEN**
  - **Uygulandı:** `MAC_MOTORU.md` §8.9’da uyum ±%4; §8.10’da form ±%4; §8.13’te birleşik tavan 0.90–1.10; `OYUNCU_KARAKTERI.md` uyum/form bölümleri ve `TEST_PLANI.md` T3 güncel.
  - **Yapılmadı:** `MAC_MOTORU.md` §15 özet tablosu ve §8.9/§8.10 çevresinde bazı parametre adları ve formül gösterimleri sözlükteki son adlarla tam hizalı değil. `SISTEM_ILISKILERI.md` §5 etkin güç modeli hâlâ eski olgunluk/uyum çarpanlarıyla hesaplanıyor.
  - **Eski değerler:** `SOZLUK_ARAYUZ.md` D-21/D-22/D-23 satırları eski formülleri “eski” diye anıyor, fakat “MAC_MOTORU düzeltecek” işaretleri güncel motorun düzeltilmediğini doğruluyor. `TASARIM_KULUP.md` §5 `ai.counterCap = 0.06` K4 bağlam çarpanı değil, ayrı taktik karşı plan sınırı; K4 ile karıştırılmamalı.

- **K5 — Kondisyon ve pres/tempo bedeli: KISMEN**
  - **Uygulandı:** `MAC_MOTORU.md` §8.6–§8.7 ve §8.13’te drenaj katsayıları, kondisyon formülü, kondisyonun ayrı uygulanması ve yüksek pres etkisi ele alınıyor. `TAKTIK.md` §14.7’de yüksek pres/derin blok bedel-kazanç tablosu var.
  - **Yapılmadı:** `SISTEM_ILISKILERI.md` §5 yüksek pres satırı hâlâ “kondisyon tüketimi +%15” diye özetliyor; K5’in 90. dakika 58–62 hedefi ve 60. dakika sonrası sprint etkisiyle aynı nicel anlatıma çekilmeli. `TAKTIK.md` §14.7’deki yüksek pres kazanımı ve koşul maliyeti K5’in hedef aralıklarıyla tam eşleştirilmemiş.
  - **Kontrol:** `MAC_MOTORU.md` içinde 90. dakika kondisyon hedefleri ve katsayılar yazılı; simülasyonla doğrulandığını gösteren sonuç yok.

- **K6 — Taktik uyum matrisi: KISMEN**
  - **Uygulandı:** `TAKTIK.md` §14.7’de güncellenmiş karşı plan değerleri ve çift başına 10.000 maç kabul testi belirtilmiş. `TEST_PLANI.md` T2 tarama ve dominans ölçütlerini içeriyor.
  - **Yapılmadı:** Belgede matrisin satır/sütun ortalamalarının sıfıra yakın, maximin’in yaklaşık sıfır ve hiçbir planın zayıf baskın olmadığına dair **doğrulama sonucu** yok; yalnız kabul testi var. `SISTEM_ILISKILERI.md` bu matrise ve test tablosuna bağlanmıyor.
  - **Rakibe özel markaj:** `MAC_MOTORU.md` §8.12’de sayısal bedeller var; YZ adaptasyon olasılığının (+%30 yıldızı kanada kaydırma, 3–4 maç) test bağlantısı tamamlanmalı.

- **K7 — Hızlı model başlangıç profili: KISMEN**
  - **Uygulandı:** `MAC_MOTORU.md` §12.1’de olay profili ve §7’de şut ağacı var; `TEST_PLANI.md` kart lojiti, K1/K2 ölçümleri ve testleri kapsıyor.
  - **Yapılmadı:** Motor §12.1 orta profilinde şut/isabet/xG hedefleri K1/K2 ile aynı değil. Kart lojitinin tam parametreli formülü ile bütün ölçek tanımları tek bir yerde, tutarlı biçimde gösterilmeli.
  - **Hızlı model profili:** 180 zincir, 29 şut, 9.6 korner, 23.5 faul, 3.5 sarı gibi K7 değerleri `PERFORMANS_KAYIT.md` ve `TEST_PLANI.md` içinde kullanılıyor; olay üretiminin henüz ölçülmüş sonuçları yok.

- **K8 — V0.1 ölçeği: KISMEN**
  - **Uygulandı:** `PERFORMANS_KAYIT.md` §1 ve `VERI_MODELI.md` §18.2, 24 kulüp (12+12), tek ülke, 22 hafta, yaklaşık 600 kayıt ve 287 maç çerçevesini kullanıyor.
  - **Yapılmadı:** `YOL_HARITASI.md` XL/L iş paketleri bölünmemiş; V0.1’in daraltılmış dikey dilim kapsamı, bu ölçekle birlikte tek, bağlayıcı bir paket tablosu hâline gelmemiş. Diğer belgelerde 24 kulüp kararı tüm V0.1 özetlerine uygulanmamış.
  - **Eski değerler:** `TASARIM.md` §4.4 ve §7’deki sezon/lig anlatıları; `TASARIM_KULUP.md` lig formatı; `DUNYA.md` kadro kuralı ve `TASARIM.md`’deki yaklaşık 700 oyuncu iddiaları ayrıca düzeltilmeli (ayrıntı §2–§3).

- **K9 — Gelişim takvimi: KISMEN**
  - **Uygulandı:** `TASARIM.md` §1/§7 gelişim takvimi ve `OYUNCU_KARAKTERI.md` gelişim bölümü 46 hafta çerçevesi, 38 aktif hafta ve ×46/38 katsayısını yazıyor.
  - **Yapılmadı:** `TASARIM.md` takvimi ile `TASARIM_KULUP.md`, `DUNYA.md` ve `YOL_HARITASI.md` sezon/lig haftaları aynı tek takvim matrisinde birleştirilmemiş. 46 haftanın maç, kupa, transfer dönemi ve tatil dağılımı genel karar olarak sabit değil.
  - **Eski ifade araması:** İncelenen belgelerde “46 hafta” çoğunlukla doğru çerçeve olarak geçiyor; arama sonucu tek başına eski gelişim katsayısı kullanan aktif bir formül göstermedi. “46 haftalık gelişim” ifadesi geçen her satır ayrıca kontrol edilmeli.

- **K10 — Test listesi: KISMEN**
  - **Uygulandı:** `TEST_PLANI.md` §6.7 T1–T9, §22 golden/sürüm kapısı ve §23 1.000+ sezon testini içeriyor.
  - **Yapılmadı:** Testler plan olarak yazılmış; sonuç raporu, kalibrasyon özeti veya çalıştırılmış golden-seed kapısı yok. `YOL_HARITASI.md` ilgili XL/L işleri ölçülebilir ve bölünmüş iş paketlerine dönüşmemiş.

## 2. Belgeler arası kalan çelişkiler

- **Tolerans tablosu:** `TEST_PLANI.md` §6.2 güncel kabul/alarm toleranslarını içeriyor; `MAC_MOTORU.md` §12.5 ve §15’te eski toleranslar ve farklı hedefler sürüyor. Tek kaynak `TEST_PLANI.md` olmalı veya motor bölümü aynı tabloya açıkça bağlanmalı.
- **Nitelik/gizli özellik sayısı:** `VERI_MODELI.md` §9.3–§9.4 görünür 49, gizli 20 ve V0.1 etkin 7 derken §9.2 “yalnız etkin 6” diyor. `SOZLUK_ARAYUZ.md` etkin özellik listesi ve `card_tendency` türetmesini de kapsıyor: sayım 6/7 olarak tekleştirilmeli. “Card tendency” türetilmiş özellik olduğundan saklanan gizli özellik sayımına dahil olup olmadığı açıklanmalı.
- **Parametre adları:** `SOZLUK_ARAYUZ.md` motor takma adlarını kanonik anahtarlara eşliyor. `MAC_MOTORU.md` hâlâ Türkçe takma adlar (`N(teknik_şut)`, `N(bitiricilik)`, `N(kaleci_bileşik)`) ve bazı motor alanlarını kullanıyor; her formülde sözlük karşılığını ve giriş alanını göstermeli. Kalıcı `formHistory` ile MatchInput `form`, `injuryStatus` ile `injuryState` dönüşümü `VERI_MODELI.md` §9.5’te tanımlı; diğer dokümanlarda eski alan adları aranmalı.
- **V0.1 ölçeği:** K8’deki 24 kulüp/12+12, tek etkin ülke, 22 hafta, kadro 20–24 ve 540–640 toplam kayıt; `DUNYA.md`, `TASARIM.md`, `TASARIM_KULUP.md` ve `YOL_HARITASI.md` boyunca eksiksiz ve aynı rakamlarla uygulanmış değil.
- **Takvim:** 46 haftalık sezon çerçevesi ile 38 aktif gelişim haftası kararı var; lig formatları ve kupa/transfer takvimi farklı belgelerde uyuşmuyor. 12 takımlı çift devre 22 maç haftasıdır; 14 takımlı çift devre 26, 12 takımlı üç devre 33 haftadır.
- **Sürüm matrisi:** Sürüm/kapsam bilgisi tasarım belgeleri, yol haritası, mimari ve test planına dağılmış. Tek bir sürüm matrisi ve ona referans veren kapsam özetleri görünmüyor.
- **Etkin güç modeli:** `SISTEM_ILISKILERI.md` §5’teki Q/G tablosu ve örnek hesap, K4 birleşik tavanına bağlanmamış; eski ayrı uyum/form etkilerini kullanıyor.
- **T/N/O/S/scout karar testleri:** `SISTEM_ILISKILERI.md` §5 karar örnekleri ve etki payları mevcut; ancak T/N/O/S/scout değişkenlerini karar, sonuç ve ölçülebilir eşikle eşleyen tek karar testi tablosu yok.
- **Taktik matrisi:** `TAKTIK.md` §14.7 ve `TEST_PLANI.md` T2’de tarif var; `SISTEM_ILISKILERI.md` ilişki/karar testleriyle ilişkilendirilmemiş.
- **Kadro kuralı:** `DUNYA.md` V0.1 kadro alt sınırı 20–24 ve “toplam kayıt” hesabıyla tekleştirilmeli. K8’e göre kulüp başına 20–24; ortalama 22; ayrıca yaklaşık 60 serbest/akademi kaydı vardır. DUNYA’daki mevcut kadro satırı bu formülle uyuşmalı.

## 3. Eski sayıların kaldığı yerler

Arama, sayının herhangi bir bağlamda geçmesini listeler; bazıları tarihçe, örnek ya da ilgisiz yüzde olabilir. Bu nedenle aşağıdaki konumlar bağlamına göre sınıflandırılmalıdır.

- **xG sabiti 2.77 / 1.00:** `MAC_MOTORU_ELESTIRI.md` §1–§2’de eski örnek; `MAC_MOTORU.md` §7.8’de sabit tarihçesi olarak geçiyor. Tarihçe dışındaki güncel formül sabiti `0.40`. [tur 3'te giderildi]
- **θ=0.22:** `MAC_MOTORU_ELESTIRI.md` §1’de eski örnek. `MAC_MOTORU.md` §7.8’de açıkça yanlış değer olarak işaretlenmiş. Güncel 16 m merkez değeri yaklaşık 0.45 rad. [tur 3'te giderildi]
- **`P_save|isabet`:** `MAC_MOTORU_ELESTIRI.md` §3/§10’da eski belirsizlik olarak duruyor. Güncel motor ağacında `P_gol|isabet` ve `P_save|isabet = 1 − P_gol|isabet` ilişkisi açıkça teklenmeli; eleştiri tarihsel not olarak işaretlenmeli. [tur 3'te giderildi]
- **`0.0095` vs:** İncelenen mevcut `docs/` arama çıktısında `0.0095` bulunmadı. Bu sayının nerede kaldığını kesinleştirmek için tüm depo genelinde arama gerekir; bu incelemede `docs/` kapsamı dışına çıkılmadı. [tur 3'te giderildi]
- **±%8 uyum:** `OYUNCU_KARAKTERI.md` uyum bölümünde ve `MAC_MOTORU.md` §8.9’da eski aralık “eski” diye anılıyor; güncel aralık 0.96–1.04. `MAC_MOTORU.md` §15 özet tablosunda eski 0.92–1.08 hâlâ aktif görünüyor. [tur 3'te giderildi]
- **±%6 form:** `MAC_MOTORU.md` §8.10’da eski aralık olarak açıklanmış; §15 özet tablosunda 0.94–1.06 hâlâ aktif görünüyor. Güncel karar ±%4. [tur 3'te giderildi]
- **“46 hafta” gelişim:** Güncel K9 açıklamalarında 46 hafta takvim çerçevesi, 38 hafta aktif gelişim ve ×1.21 düzeltme biçiminde geçiyor. Eski anlamı çağrıştıran aktif kullanım tespit edilmedi; bütün sezonluk gelişim katsayılarının bu dönüşümü kullandığı ayrıca denetlenmeli. [tur 3'te giderildi]
- **26 kulüp / 700 oyuncu / 14+12:** `DENETIM.md` §2.1 ve eski önerilerinde; `TASARIM.md` §4.4 ve §7; `TASARIM_KULUP.md` lig formatı ve V0.1 kapsamı. K8’e göre 24 kulüp, 12+12 ve toplam 540–640 kayıtla değiştirilmeli. `DUNYA.md` kadro tablosu da kontrol edilmeli. [tur 3'te giderildi]
- **Gol kalıbı %45/%15:** Doğru ayrım `TEST_PLANI.md` §6.3’te. `MAC_MOTORU.md` §12.7 doğru tanımı taşırken §15 çevresindeki tek başına “kategori >%45” satırları güncellenmeli. Eleştiri/denetim belgelerindeki eski ifadeler tarihsel olarak etiketlenmeli. [tur 3'te giderildi]
- **120 Elo:** `MAC_MOTORU_ELESTIRI.md` eleştiri metninde eski değer olabilir; güncel motor §7.10 yaklaşık +33 Elo diyor. Tüm depo aramasında tam konumları ayrıca listelemek gerekir; burada belge içi aramada motorun güncel değeriyle çelişen aktif sayı saptanmadı. [tur 3'te giderildi]

## 4. K1–K3 sayılarının iç tutarlılık kontrolü

- `29 × 0.105 = 3.045`; iki takımın toplam şut sayısı 29 ve her şutun ortalama raporlanan xG’si 0.105 ise beklenen toplam gol yaklaşık **3.05** olur. KARARLAR’daki **3.04** yuvarlama/örneklem farkıyla uyumludur. [tur 3'te giderildi]
- Şut ağacında blok dışı olasılık 0.74 ve isabet olasılığı blok dışı şutta 0.46 ise `0.74 × 0.46 = 0.3404`. Bu, **SoT/şut ≈ 34%** ile uyumlu. [tur 3'te giderildi]
- `0.74 × 0.46 × 0.309 = 0.1051`. Dolayısıyla **gol|SoT = 0.309**, ortalama xG/şut 0.105 ve şut başına ağaç olasılığı matematiksel olarak birbirini doğrular. [tur 3'te giderildi]
- Kaleci kurtarış oranı 67.1% → 71.1% değişimi **4.0 yüzde puanıdır**. Yaklaşık 4.95 isabetli şutta `4.95 × 0.04 ≈ 0.20` gol/maç farkı çıkar. Bunun +33 Elo’ya dönüşmesi oyun modelinin kalibrasyonuna bağlıdır; KARARLAR sayısı aritmetik açıdan makuldür. [tur 3'te giderildi]
- ΔE için verilen Elo beklentisi, klasik `S = 1/(1+10^(−ΔE/400))` ile kıyaslanınca: [tur 3'te giderildi]
  - **200 Elo:** klasik beklenti ≈ 0.760. KARARLAR’ın 0.73–0.76 bandı uyumlu.
  - **400 Elo:** klasik beklenti ≈ 0.909. KARARLAR’ın 0.85–0.87 bandı klasik Elo beklentisiyle **uyumlu değil**; belge bunu yüksek futbol varyansı nedeniyle bilinçli sapma olarak kabul ediyor. Bunun ΔE→gol oranı formülüyle aynı modelden türetilmesi ve testte açık sapma kabul ölçütü olması gerekir.
- **Ek sayı uyuşmazlığı:** `TEST_PLANI.md` §6.6’da 100 Elo için `S=0.62` yazıyor; klasik beklenti 0.640. Burada da aynı varyans/beraberlik modeli açıklanmalı. 400 Elo’da “zayıf takım galibiyeti >%3” eşiği, KARARLAR’ın %5–7 bandıyla çelişmiyor; fakat eşik karar bandından daha gevşek. [tur 3'te giderildi]

## 5. Claude iş paketleri — kesin düzeltme listesi

Her paket tek dosya ya da ilişkili dosya grubu olmalı; tamamlanma koşulları sayısal ve denetlenebilir olmalı.

- **Paket A — `docs/MAC_MOTORU.md`** [tur 3'te giderildi]
  - §12.1, §12.5 ve §15’i K1–K3’e göre güncelle; eski 3.00 gol/maç ve 0.34 xG/şut profilini 29 × 0.105 ≈ 3.05 ile aynı hedefe getir.
  - §15’te toleransları K3 tablosuna bağla; uyum/form için 0.96–1.04, birleşik tavan için 0.90–1.10 yaz.
  - §12.7 ve §15 gol kalıbı alarmını aynı tek tanımla ver: tür ≥%45, bölge çifti ≥%15.
  - Kabul: `rg` ile §15’te aktif 0.92–1.08, 0.94–1.06, eski tolerans veya yalnız %45 tanımı kalmamalı; 29 × 0.105 hedefi 3.045–3.05 olarak görünmeli.

- **Paket B — `docs/TASARIM.md`, `docs/TASARIM_KULUP.md`, `docs/DUNYA.md`** [tur 3'te giderildi]
  - Tüm V0.1 lig/kulüp/kadro/takvim özetlerini K8’e göre 24 kulüp (12+12), 22 lig haftası, kadro 20–24 (ortalama 22), 480–576 kulüp oyuncusu + yaklaşık 60 serbest/akademi = 540–640 toplam kayıt olarak düzelt.
  - `DUNYA.md` kadro üretim kuralını bu sayıların kaynağı yap.
  - 46 haftalık çerçeve ile lig/kupa/transfer/tatil haftalarını tek takvim tablosunda açıkla.
  - Kabul: üç dosyada V0.1 için “26 kulüp”, “14+12”, “700 oyuncu” aktif kapsam değeri olarak sıfır kez; K8’in tüm bileşenleri aynı biçimde yer almalı.

- **Paket C — `docs/YOL_HARITASI.md`** [tur 3'te giderildi]
  - XL/L paketlerini tek kişinin tamamlayabileceği küçük işlere böl; V0.1’i dikey dilim olarak, uçtan uca çalışan dar kapsamla tanımla.
  - Tek sürüm matrisi ekle: sürüm, oynanabilir kapsam, dışarıda kalan sistem, giriş/çıkış kapısı ve bağlı test.
  - Kabul: her paket tek modül/çıktı ve açık kabul eşiğine sahip; V0.1 matrisi K8 ölçeğiyle aynı; her XL/L satırı bölünmüş paketlere bağlanmış.

- **Paket D — `docs/SISTEM_ILISKILERI.md`** [tur 3'te giderildi]
  - §5 etkin güç modelini K4 birleşik çarpan tavanına göre yeniden hesapla; eski ayrı uyum/form etkilerini kaldır.
  - T/N/O/S/scout kararlarını girdi → karar → saha/dünya sonucu → ölçülebilir test biçiminde tabloya ekle.
  - Taktik uyum matrisi ve rakibe özel markajı `TAKTIK.md` §14.7 ve `TEST_PLANI.md` T2’ye bağla.
  - Kabul: §5 örnek hesapta tüm bağlam çarpanlarının toplamı `0.90–1.10` aralığında; her karar satırında metrik ve eşik mevcut.

- **Paket E — `docs/VERI_MODELI.md`, `docs/SOZLUK_ARAYUZ.md`** [tur 3'te giderildi]
  - 49 görünür ve 20 saklanan gizli özellik sayısını; V0.1’de etkin 6/7 sayımını tekleştir. `card_tendency` türetilmiş özellikse ayrı saklanan anahtar gibi sayılmadığını açıkça belirt.
  - Motor parametre adlarını kanonik sözlük anahtarları ve MatchInput alanlarıyla eşle.
  - Kabul: `VERI_MODELI.md` §9.2 ve §9.3–§9.5’te etkin özellik adedi aynı; her motor takma adı tek kanonik anahtara bağlanıyor.

- **Paket F — `docs/MAC_MOTORU_ELESTIRI.md`, `docs/DENETIM.md`** [tur 3'te giderildi]
  - Eski sayısal örnekleri tarihsel/uygulanmayan olarak etiketle; yeni K1–K10 kararlarından ayrıştır.
  - `DENETIM.md` içindeki önceki kulüp/kadro/takvim önerilerini güncel K8 kararına göre yenile veya açıkça “önceki denetim, geçersiz” diye işaretle.
  - Kabul: iki belgede K1–K10 ile çelişen aktif öneri kalmamalı; tarihsel sayıların her biri “eski/yanlış” etiketi taşımalı.

- **Paket G — `docs/TEST_PLANI.md`** [tur 3'te giderildi]
  - 100 Elo ve 400 Elo sonuç bantlarını ΔE→gol oranı modeli, beraberlik ve varyans varsayımlarıyla açıklığa kavuştur; 200/400 sonucu ile klasik Elo farkının bilinçli kalibrasyon tercihi olduğunu tek tabloda göster.
  - K10 testlerinin sonuç durumunu (planlandı/çalıştırıldı/geçti) raporlayacak alan ekle.
  - Kabul: 0/100/200/400 için tek tablo; her satırda W/D/L, beklenen skor, kabul/alarm eşiği; 400 klasik beklentiden sapma gerekçesi ve sayısal bandı belirtilmiş.

- **Paket H — `docs/YOL_HARITASI.md`, `docs/TEST_PLANI.md`** [tur 3'te giderildi]
  - Sayısal kapıları ilgili iş paketlerine bağla: K1 baskı 0.1/0.3/0.5/0.7; K3 toleranslar; K6 her çift için 10.000 maç; K10 1.000+ sezon, golden seed ve sürüm kapısı.
  - Kabul: her test için belge bölümü, paket sahibi/çıktısı, örneklem büyüklüğü ve geçme eşiği mevcut; çalıştırılmamış testler açıkça “planlandı” durumunda.