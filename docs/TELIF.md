# Telif ve Ad Kuralları

Bu proje bir **bağımsız, kurgusal** futbol yönetim oyunudur. Hiçbir gerçek lig, kulüp, kupa, stadyum, oyuncu, teknik direktör veya marka adı kullanılmaz.

## Mutlak kurallar
1. **Lig, kulüp, kupa, stadyum, ülke, kıta turnuvası adları** hiçbir zaman gerçekle aynı veya "neredeyse aynı" olmaz (ör. "Premier" + "Lig" kombinasyonları, gerçek kulüp kısaltmaları, gerçek renk+şehir kalıpları).
2. **Oyuncu ve personel adları rastgele üretilir** (hece/fonem tabanlı üreteç + kültür kümeleri). Üretilen ad ünlü gerçek bir futbolcu/teknik direktör adıyla birebir eşleşmemelidir.
3. **Başka oyunların** (Football Manager, Championship Manager, Hattrick, Top Eleven, Anstoss/We Are Football, Soccer Manager vb.) **görselleri, ikonları, kodu, metinleri, arayüz birebir düzeni ve veri tabanları kopyalanmaz.** Mekanikler ve oyun hissi (ör. formasyon + rol + talimat, antrenman, scout, finans) serbesttir; çünkü bunlar fikirdir.
4. Gerçek kişi/kulüp verisi (kadro listeleri, istatistik veritabanları) içe aktarılmaz.
5. Logolar ve formalar oyun içinde **prosedürel** (renk + basit şekil) üretilir; gerçek armalara benzemesi denetlenir.
6. Üçüncü taraf font/ikon/ses kullanılırsa lisansı `docs/LISANSLAR.md`'ye yazılır (açık lisans: OFL, MIT, CC0).

## Denetim yaklaşımı (otomatik)
- `data/yasakli/` altında kategori başına bir yasaklı liste tutulur: gerçek kulüpler, ligler, kupalar, stadyumlar, ülke+lig kalıpları, ünlü oyuncu/teknik direktör soyadları (öncelikle tam ad eşleşmesi), marka adları.
- Eşleştirme normalleştirilmiş yapılır: küçük harf, Türkçe karakterleri sadeleştirme, boşluk/noktalama kaldırma, "FK/SK/Spor/United/City" gibi eklerin soyulması, **Levenshtein ≤ 1–2** yakınlık.
- Üretim zamanında çakışma bulunursa ad yeniden üretilir; testte on binlerce ad üretilip yasaklı listeyle karşılaştırılır (`vitest`: çakışma = 0).
- Yasaklı listeyi dağıtırken yeniden dağıtım sorunu olmasın diye listeler **sadece kısa ad dizeleri** içerir (olgusal adlar), açıklama/istatistik içermez.
- Kurgusal ad üretimi kendi içinde tekil olmalıdır (aynı kulüp adı iki kez çıkmaz).

## Gözden geçirme
Her sürümden önce bir "telif denetimi" maddesi çalıştırılır: yeni eklenen adlar, görseller ve metinler bu belgeyle kontrol edilir. Şüpheli durumda ad değiştirilir.

## Çalıştırılabilir politika

Bu bölüm yukarıdaki kuralları, CI'da çalışabilecek ve sonucu ölçülebilecek bir prosedüre çevirir. Ayrıntılı algoritma ve test sayıları `docs/DUNYA.md` §7.5 (tekilleştirme ve yakınlık), §7.6 (yasaklı liste kategorileri), §7.7 (otomatik çakışma testi) ile `docs/TEST_PLANI.md` §15 (ad listesi kontrolü, logo/forma incelemesi) bölümlerindedir; bu bölüm onların **işletme kuralıdır**, onları değiştirmez. Çelişki çıkarsa `docs/DUZELTME_KAYDI_TEST.md` kaydı esastır.

### P1. Yasaklı liste kaynağı ve sürümü

| Konu | Kural |
|---|---|
| Konum | Depo kökünde `data/yasakli/*.txt`; kategori başına bir dosya: `kulup.txt`, `kulup_kisa.txt`, `lig.txt`, `kupa.txt`, `stadyum.txt`, `ulke_kita.txt`, `kisi_tam_ad.txt`, `kisi_soyad.txt`, `takma_ad.txt`, `marka.txt`, `riskli_kalip.txt`, `onceden_reddedilen.txt` (DUNYA §7.6 kategorileri). Kod tarafı `src/data/prohibited/` (MIMARI §3.1) yalnız okur. |
| İçerik | Satır başına **bir kısa ad dizesi** (olgusal ad). Açıklama, istatistik, logo, bağlantı yok. Boş satır ve `#` ile başlayan yorum satırı serbest. Takma adlar `takma_ad.txt` içinde `takma ad => kategori` biçiminde, gerçek kimliğe atıf yapmadan tutulur. |
| Sürüm başlığı | Her dosyanın ilk satırları: `# liste: <kategori>`, `# surum: <YYYY.MM.DD-n>`, `# satir: <adet>`, `# sha256: <normalleştirilmiş içerik özeti>`, `# kaynak: <derleme yöntemi; ör. "elle derlendi + kamuya açık lig tablolarından ad dizeleri">`, `# gozden_geciren: <rol>`. |
| Toplu sürüm | `data/yasakli/SURUM` dosyası tüm listelerin birleşik sürümünü tutar; bu değer ülke kaydındaki `prohibitedCheckVersion` (VERI_MODELI §4) ve telif raporuna yazılır. |
| Güncelleme kuralı | (1) Liste değişikliği ayrı PR'dır ve yalnız `data/yasakli/` dosyalarını değiştirir. (2) `surum` ve `sha256` başlığı güncellenmeden CI liste doğrulamasını geçemez. (3) Satır silme gerekçe ister (PR açıklamasında). (4) Her içerik sürümünden (release) önce listeler gözden geçirilir; en az çeyrekte bir güncelleme kontrolü yapılır. (5) Liste güncellemesi mevcut kariyerlerdeki adları **sessizce değiştirmez** (TEST_PLANI §15.1); yeni çakışma bulunan ad yalnız yeni dünyalarda ve içerik paketinde düzeltilir, mevcut kayıt için kullanıcıya isteğe bağlı yeniden adlandırma önerilir. |

### P2. Normalleştirme

Normalleştirme her ad için ve her liste satırı için **aynı** fonksiyonla yapılır; sıra sabittir:

1. Unicode NFKD; birleşik aksan işaretlerini at.
2. Küçük harfe çevir (Türkçe yerel ayarıyla: `I → ı`, `İ → i`; ardından 3. adım).
3. Türkçe ve yaygın Latin karakter sadeleştirmesi: `ç→c, ğ→g, ı→i, ö→o, ş→s, ü→u, â→a, î→i, û→u, ß→ss, æ→ae, ø→o, å→a, ł→l`.
4. Noktalama, kısa çizgi, kesme ve ayraçları boşluğa çevir; birden çok boşluğu teke indir (boşluk bu aşamada **korunur**, çünkü ek soyma kelime sınırı ister).
5. **Ek soyma** (yalnız baş/son kelime, kelime sınırında; kategoriye özgü liste): `fk, sk, spor, sport, kulubu, club, cf, fc, ac, as, sc, united, utd, city, athletic, atletico, real, sporting, olympic, ss, calcio, kv, if, bk` ve kuruluş yılı biçimli 4 haneli sayılar (1850–2099). Liste `data/yasakli/ekler.txt` içinde sürümlü tutulur ve P1 kurallarına tabidir. Kök tamamen silinmez: soyma sonucu boş kalırsa soyulmamış hâl kullanılır (DUNYA §7.5).
6. Boşlukları kaldır → **anahtar** (`key`). Ayrıca boşluklu hâl kelime parçası kontrolü için saklanır (`tokens`).

Örnek (kurgusal): `"Sk Velmora-Kıyı 1921"` → `velmora kiyi` → key `velmorakiyi`, tokens `[velmora, kiyi]`.

### P3. Eşleşme kontrolleri

Her aday ad için, aynı kategori listesi **ve** çapraz kategori (kulüp ↔ lig ↔ kupa ↔ stadyum) listeleriyle sırayla:

| # | Kontrol | Kural | Sonuç |
|---|---|---|---|
| E1 | Tam ad | `key` liste anahtarlarında var | Ret (`TAM`) |
| E2 | Takma ad / kısa ad | `key` veya herhangi bir `token`, `takma_ad.txt` ya da `kulup_kisa.txt` anahtarlarında var (yalnız ≥ 3 harfli token) | Ret (`TAKMA`) |
| E3 | Kelime parçası | Aday `tokens` içinde, `kisi_soyad.txt` veya `kulup.txt`'deki ≥ 5 harfli bir anahtarın birebir geçmesi | Ret (`PARCA`) |
| E4 | Fonetik anahtar | `fon(key)` = `fon(liste anahtarı)` | Ret (`FONETIK`) |
| E5 | Levenshtein | `lev(key, liste) ≤ 1` her uzunlukta; `len(key) > 8` ise `≤ 2` (DUNYA §7.5) | Ret (`YAKIN`) |
| E6 | Kısa ad | `len(key) ≤ 4` ise E5 yerine yalnız E1 + E4 + E2 uygulanır (kısa adlarda uzaklık 1 çok fazla yanlış pozitif verir); `len(key) ≤ 2` ad üretilmez | Ret / kabul |
| E7 | İç tekillik | Aynı dünya ve kategoride aynı `key` | Ret (`TEKIL`) |

**Basit Türkçe sadeleştirilmiş fonetik anahtar `fon(s)`** (girdi P2 anahtarı):

```text
fon(s):
  s = s.replace("ph","f").replace("th","t").replace("ch","c").replace("sh","s")
       .replace("ck","k").replace("qu","k").replace("q","k").replace("w","v")
       .replace("x","ks").replace("y","i").replace("j","c").replace("z","s")
  s = s.replace("gh","g")
  ünlüleri sınıfla: a,e,i,o,u → ilk harf ünlüyse "A" olarak tut, sonrakileri sil
  ünsüzleri grupla: (b,p)→B  (c,ç,s,ş)→S  (d,t)→D  (g,k)→K  (v,f)→F  (l,r)→L  (m,n)→M  h→sil
  ardışık aynı sembolleri teke indir
  return ilk 6 sembol
```

Örnek (kurgusal): `velmorakiyi` → `F L M L K` → `FLMLK`; `belmoragi` → `B L M L K` → `BLMLK` (farklı, geçer). Bu kodlama bilinçli olarak kaba tutulmuştur; amaç yanlış negatifleri azaltmaktır, yanlış pozitif oranı TEST_PLANI §15.1 raporunda izlenir (hedef: üretilen adların ≤ %3'ü reddedilir; > %10 ise kural daraltılır).

### P4. İhlalde ne olur

| Aşama | Davranış |
|---|---|
| Dünya üretimi (oyun içi) | Reddedilen aday **yeniden üretilir** (aynı RNG akışından sonraki çekiliş; determinizm korunur). Bir ad için en fazla 20 deneme; 20'de başarısızsa yedek kalıp (ör. kurgusal yer adı + jenerik ek) kullanılır ve olay günlüğüne `NAME_FALLBACK` yazılır. Havuz tükenmesi sonsuz döngü üretmez (TEST_PLANI §5.1). |
| İçerik paketi (elle yazılmış adlar: ülke, örnek kulüpler, kupa adları, DUNYA §2–3, §7.4) | Tek bir ret → CI kırmızı; ad değiştirilmeden birleştirme yok. |
| Toplu çakışma testi (≥ 50 000 kişi + ≥ 10 000 dünya adı; DUNYA §7.7) | Kabul edilmiş ihlal > 0 → CI kırmızı. |
| Release | Telif raporu (P5) imzalı değilse veya açık `FONETIK`/`YAKIN` şüphesi çözülmemişse **release engellenir** (TEST_PLANI §21 sürüm kapısı). |
| Yayın sonrası bulunan çakışma | S1 hatası; sonraki yamada ad değiştirilir, ad `onceden_reddedilen.txt`'ye eklenir. |

### P5. İnsan inceleme raporu

Otomatik kontrol yalnız liste kapsamı kadar güçlüdür (DENETIM §4.1); bu yüzden her release'te insan incelemesi zorunludur.

| Alan | İçerik |
|---|---|
| Kim | İnceleyen rolü (proje sahibi veya atanmış gözden geçiren); üretim kodunu yazan kişi tek başına imzalayamaz |
| Ne zaman | Tarih, release etiketi, `data/yasakli/SURUM` değeri, oyun/motor sürümü |
| Hangi çıktı | İncelenen dünya seed'leri (en az 3), elle yazılmış tüm adlar, otomatik testin `FONETIK`/`YAKIN`/`PARCA` sınırına en yakın 50 kabul edilmiş ad (en küçük uzaklık sırasıyla), prosedürel logo galerisi (en az 60 arma, TEST_PLANI §15.2), forma renk dizilimleri, rol adları ve UI metinlerinden örnek |
| Karar | Her şüpheli satır için `kabul` / `değiştir` + kısa gerekçe |
| Saklama | `docs/telif-raporlari/<release>.md`; rapor sürüm notundan bağlanır |

### P6. Hangi test hangi aşamada koşar

| Test | Ne zaman | Aşama (YOL_HARITASI) | Eşik |
|---|---|---|---|
| Liste doğrulama (başlık, `sha256`, satır sayısı, normalleştirme sonrası yineleme) | Her PR'da `data/yasakli/` değişince | 2'den itibaren | Hata 0 |
| Normalleştirme ve `fon()` birim testleri (kurgusal örnek çiftleri) | Her PR | 2 | %100 |
| Üreteç entegrasyonu (1 000 ad, ret/yeniden üretme, determinizm) | Her PR | 2 | Aynı seed → aynı adlar; sonsuz döngü 0 |
| Toplu çakışma testi (50 000 + 10 000 ad) | Gece koşusu + içerik değişikliği | 2'den itibaren; 10'da kapı | Kabul edilmiş ihlal 0 (DUNYA §7.7) |
| Elle yazılmış içerik taraması | Her PR | 1 (DUNYA örnek adları), 2 | Ret 0 |
| Logo/forma benzerlik taraması + galeri | Gece + release öncesi | 2 (üreteç), 10 | TEST_PLANI §15.2 |
| İnsan inceleme raporu (P5) | Her release öncesi | Her oynanabilir sürüm | İmzalı rapor var |

### P7. Bilinen sınırlar

- Liste kapsamı eksik olabilir; fonetik anahtar ve Levenshtein yalnız yazım/ses benzerliğini yakalar, anlamsal benzerliği (ör. çeviri ad, aynı renk + şehir kalıbı) yakalamaz. Bunlar `riskli_kalip.txt` ve P5 insan incelemesiyle ele alınır.
- Bu politika hukuki danışmanlık değildir.

> Bu belge hukuki danışmanlık değildir; amaç riski en aza indiren sağduyulu bir çalışma kuralı koymaktır.
