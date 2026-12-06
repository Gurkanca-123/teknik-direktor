# Dünya Tasarımı

## 1. Tasarım ilkeleri

- Dünya tamamen kurgusaldır: ülke, lig, kulüp, kupa, stadyum, oyuncu ve personel adları gerçek dünyadan alınmaz.
- Her ülkenin futbol kültürü ve lig kuralları farklıdır; farklar maç davranışına, kadro kurulumuna ve kulüp ekonomisine yansır.
- Dünya, oyuncu kariyerini duraklatsa bile simülasyonda ilerler.
- İsim, dünya ve sezon üretimi bir başlangıç tohumu (`seed`) ile tekrarlanabilir olmalıdır.
- Aynı girdi ve aynı seed, aynı dünyayı ve aynı maç sonucunu üretir.
- Üretilen veriler oyuncunun kararlarını etkiler; arka plan bilgisi olarak kalmaz.
- Gerçek takım veya lig taklidi çağrıştıran isim, renk, logo ve tarih kombinasyonlarından kaçınılır.

## 2. Örnek ülkeler

Aşağıdaki sekiz ülke onay için örnektir. Adlar, gerçek ülke adlarının ses veya yazım biçimini taklit etmez. **V0.1'de tek etkin ülke Veyruna'dır** (KARARLAR K8); diğer yedi ülke V0.2+ şablonudur. Tablolardaki takım sayıları tam dünya yapısıdır; V0.1 küçültülmüş değerleri yalnız Veyruna satırında ve §3'te verilir. Sürüm numaralarının kanonik kaynağı `YOL_HARITASI.md` §4'tür.

| Ülke | Kültür özeti | Futbol kültürü ve oyun stili |
|---|---|---|
| Veyruna | Kıyı şehirleri, lonca pazarları, çok dilli liman kasabaları | Teknik pas, kanat rotasyonu, sabırlı hücum |
| Oskelith | Dağ vadileri, küçük yerleşimler, güçlü yerel meclisler | Fiziksel mücadele, uzun top, yüksek hava topu kullanımı |
| Namaruq | Kurak platolar, göç yolları, kalabalık pazar kentleri | Yüksek tempo, hızlı geçiş, dayanıklılık |
| Eltavren | Orman şehirleri, zanaat birlikleri, eğitim kurumları | Taktik disiplin, bölgesel pres, genç oyuncu gelişimi |
| Qorvassa | Ada toplulukları, denizcilik, komşu mahalle bağları | Dar alanda teknik oyun, sert derbiler, yoğun tribün |
| Ildemora | Geniş tarım ovaları, küçük sanayi merkezleri | Dengeli oyun, iyi duran top, düşük bütçeli kulüpler |
| Tazhiren | Yüksek yaylalar, mevsimlik göç, güçlü aile ağları | Fizik, mücadele, rakip sahada baskı |
| Ulveth | Nehir deltaları, üniversite kentleri, amatör sanat çevreleri | Yaratıcı orta saha, kısa pas, genç teknik direktörler |

Oyuncu ad üretimi ülke-kültür eşlemesini `src/data/cultures/cultures.ts` içinde sabitler: Veyruna–arel, Oskelith–vorn, Namaruq–maruq, Eltavren–teyra, Qorvassa–qalun, Ildemora–odrin, Tazhiren–eshai, Ulveth–yulvek. Bunlar kurgusal ses kümeleridir; uyruğun kalıcı kısa kodları sırasıyla VEY, OSK, NAM, ELT, QOR, ILD, TAZ ve ULV'dir.

### 2.1 Veyruna

| Alan | Kural |
|---|---|
| En üst lig | Veyruna Birlik Ligi, 16 takım (tam dünya yapısı; **V0.1 küçültülmüş sürümde 12 takım**) |
| Alt lig | Veyruna Kıyı Ligi, 16 takım (tam yapı; **V0.1'de 12 takım**) |
| Yükselme/düşme | Son 2 takım düşer; alt ligin ilk 2 takımı çıkar |
| Lig biçimi ve takvim | Çift devre; **V0.1: 12 takım → 22 lig haftası**; hafta dağılımı `TASARIM.md` §4.4 (kanonik takvim) |
| Kupa | Tam yapı: 64 takımlı tek maç eleme (V0.2+ amatör kura takımlarıyla); yarı final ve final tarafsız sahada. **V0.1: 24 takım → 32'lik tablo, 8 bay, 8+8+4+2+1 = 23 maç** (`TASARIM_KULUP.md` L6) |
| Maaş tavanı | Yok; lüks vergisi bütçe yükü yaratır |
| Genç oyuncu kuralı | Maç kadrosunda 21 yaş altı en az 2 oyuncu |
| Yayın geliri | %50 eşit, %30 lig sırası, %20 izlenme |
| Tribün | Ayakta kale arkaları, mahalle kortejleri |
| Rekabet | Liman kentleri arası uzun süreli derbiler |
| Oyun stili | Teknik, kısa paslı, genişlik kullanan |

### 2.2 Oskelith

| Alan | Kural |
|---|---|
| En üst lig | Oskelith Zirve Ligi, 14 takım |
| Alt lig | Oskelith Vadiler Ligi, 14 takım |
| Yükselme/düşme | Son 1 takım doğrudan düşer; 13. takım baraj oynar |
| Kupa | 28 takım, iki ayaklı ilk turlar; final tek maç |
| Maaş tavanı | Kulüp gelirinin %65'i; aşıldığında transfer kaydı kapanır |
| Genç oyuncu kuralı | İlk 11'de yerli yetişmiş en az 1 oyuncu |
| Yayın geliri | %60 eşit, %25 sıra, %15 altyapı yatırımı havuzu |
| Tribün | Kapalı tribünler, davul ve bölgesel ezgiler |
| Rekabet | Vadiler arası rekabet, kış derbileri |
| Oyun stili | Fiziksel, hava topu ve duran top ağırlıklı |

### 2.3 Namaruq

| Alan | Kural |
|---|---|
| En üst lig | Namaruq Güneş Ligi, 18 takım |
| Alt lig | Namaruq Açık Düzlük Ligi, 18 takım |
| Yükselme/düşme | Son 3 takım düşer; alt ligin ilk 3 takımı çıkar |
| Kupa | 36 takım; grup aşaması ardından tek maç eleme |
| Maaş tavanı | Yok; borçlanma faizi yüksek |
| Genç oyuncu kuralı | 23 yaş altı oyuncular için kadro yeri zorunlu |
| Yayın geliri | %35 eşit, %35 başarı, %30 maç günü erişimi |
| Tribün | Maç öncesi uzun pazar buluşmaları, sıcak hava takvimi |
| Rekabet | Aynı şehirde üçlü rekabetler |
| Oyun stili | Yüksek tempo, hızlı geçiş, geniş saha kullanımı |

### 2.4 Eltavren

| Alan | Kural |
|---|---|
| En üst lig | Eltavren Birleşik Şampiyonası, 16 takım |
| Alt lig | Eltavren Bölge Ligi, 16 takım |
| Yükselme/düşme | Son 2 düşer; 15. takım alt lig ikincisiyle baraj oynar |
| Kupa | 32 takım; ilk iki tur çift maç, sonrası tek maç |
| Maaş tavanı | Takım başına yıllık sabit tavan; her sezon enflasyona göre güncellenir |
| Genç oyuncu kuralı | 20 yaş altı oyunculara toplam 900 dakika |
| Yayın geliri | %45 eşit, %25 sıra, %20 altyapı, %10 taraftar erişimi |
| Tribün | Aile bölümleri ve kulüp üyeliği yaygın |
| Rekabet | Eğitim şehirleri ve eski sanayi kentleri |
| Oyun stili | Disiplinli pres, pozisyonel oyun, gelişim odaklı |

### 2.5 Qorvassa

| Alan | Kural |
|---|---|
| En üst lig | Qorvassa Ada Ligi, 12 takım |
| Lig biçimi | **V0.2+ şablonu:** üç devreli lig (12 takım → 33 lig haftası); sonrasında ilk 4 şampiyonluk grubu, kalanlar koruma grubu. V0.1'de etkin değil |
| Yükselme/düşme | Koruma grubunun son takımı düşer; alt ligin şampiyonu çıkar |
| Kupa | 24 takım; tek maç; final dönüşümlü iki adada |
| Maaş tavanı | Yok; yabancı oyuncu ücretine ek dayanışma payı |
| Genç oyuncu kuralı | Kadroda ada akademilerinden 4 oyuncu |
| Yayın geliri | %50 eşit, %25 performans, %25 ada nüfusu |
| Tribün | Küçük ve gürültülü tribünler; maçlar topluluk etkinliği |
| Rekabet | Ada ve mahalle kimliğine dayalı |
| Oyun stili | Dar alan tekniği, sert ikili mücadele, duygusal maçlar |

### 2.6 Ildemora

| Alan | Kural |
|---|---|
| En üst lig | Ildemora Ovalar Ligi, 16 takım |
| Alt lig | Ildemora İlçe Ligi, 16 takım |
| Yükselme/düşme | Son 2 düşer; 14. takım baraj oynar |
| Kupa | 32 takım; ilk turlar tek maç, final çift maç |
| Maaş tavanı | Kulüp gelirinin %70'i |
| Genç oyuncu kuralı | Maç kadrosunda 2 akademi oyuncusu |
| Yayın geliri | %65 eşit, %20 sıra, %15 kupa performansı |
| Tribün | Yerel üretici pazarlarıyla ortak maç günü |
| Rekabet | Tarım bölgeleri ve küçük sanayi kentleri |
| Oyun stili | Dengeli, duran top ve kanat ortaları etkili |

### 2.7 Tazhiren

| Alan | Kural |
|---|---|
| En üst lig | Tazhiren Yayla Ligi, 14 takım |
| Alt lig | Tazhiren Geçit Ligi, 14 takım |
| Yükselme/düşme | Son 2 düşer; ilk 2 çıkar |
| Kupa | 28 takım; yüksek rakımlı sahalarda tarafsız final |
| Maaş tavanı | Sabit maaş tavanı ve kadro başına azami 25 oyuncu |
| Genç oyuncu kuralı | 21 yaş altı yerel oyuncuya en az 1.200 dakika |
| Yayın geliri | %50 eşit, %30 dayanıklılık/altyapı teşviki, %20 sıra |
| Tribün | Açık hava tribünleri; seyahat eden taraftar kültürü |
| Rekabet | Geçit kentleri, uzak deplasmanlar |
| Oyun stili | Fiziksel, yüksek pres, uzun mesafeli koşular |

### 2.8 Ulveth

| Alan | Kural |
|---|---|
| En üst lig | Ulveth Nehir Ligi, 16 takım |
| Alt lig | Ulveth Deltalar Ligi, 16 takım |
| Yükselme/düşme | Son 2 düşer; alt ligin ilk 2 takımı çıkar |
| Kupa | 32 takım; grup aşaması ardından tek maç eleme |
| Maaş tavanı | Yok; gelir paylaşımında borç sorumluluğu kesintisi |
| Genç oyuncu kuralı | 22 yaş altı oyuncu kadroda 3 kişi |
| Yayın geliri | %40 eşit, %30 sıra, %20 akademi, %10 taraftar oyu |
| Tribün | Üniversite koroları ve öğrenci tribünleri |
| Rekabet | Nehir yakası ve üniversite kentleri |
| Oyun stili | Yaratıcı, kısa paslı, teknik orta saha |

### 2.9 Lig gol profili ve güç dağılımı (KARARLAR K3, K11)

Ülke kültürü maç sonucunu **lig ortalaması parametresi** (λ_ev + λ_dep, K3) ve taktik eğilimleri üzerinden etkiler; gol sayısı oyunu kolaylaştırmak için yükseltilmez (K11). Tüm ülkelerin değerleri **2.75–3.44 gol/maç** bandındadır; varsayılan 2.95–3.05.

| Ülke | Lig ort. gol/maç (başlangıç) | Lig tipi (düşük 2.75 / orta ≈ 3.0 / yüksek 3.44; `MAC_MOTORU.md` §12.1) | Gerekçe |
|---|---:|---|---|
| Veyruna (V0.1) | 2.95 | Orta | Sabırlı, teknik oyun; K3 varsayılanı |
| Oskelith | 2.75 | Düşük skorlu | Fiziksel, duran top ağırlıklı, kapalı maçlar |
| Namaruq | 3.30 | Yüksek skorlu | Yüksek tempo, hızlı geçiş |
| Eltavren | 2.85 | Düşük–orta | Disiplinli pres, pozisyonel oyun |
| Qorvassa | 3.10 | Orta–yüksek | Dar alan, duygusal maçlar |
| Ildemora | 2.80 | Düşük–orta | Dengeli, duran top etkili |
| Tazhiren | 3.00 | Orta | Yüksek pres, fiziksel |
| Ulveth | 3.44 | Yüksek skorlu | Yaratıcı, hücum odaklı |

- Değerler başlangıçtır; lig kalibrasyon testi ±0.10 kabul / ±0.25 alarm toleransıyla ölçer (K3, `TEST_PLANI.md` §6.2). Hiçbir ülke bandın dışına ayarlanmaz.
- **Güç farkı ve sürpriz (K3/K11):** Güçlü takım zayıfa **nadiren** yenilir. Nötr sahada Elo farkı 200'de güçlü takım %60–63 kazanır; 400'de %78–82 kazanır, zayıfın galibiyeti **%5–10** (kalibrasyon kabul bandı %4–10). Güç farkıyla 4-0, 5-1 gibi skorlar normaldir. Bu bantlar ülkeye göre değişmez; ülke yalnız gol ortalamasını ve taktik eğilimi değiştirir.
- **Taktik ve yetenek etkisi (K11):** İyi taktik/uyum ≈ +0.15–0.30 gol farkı/maç; nitelik farkı K3 Elo dönüşümüyle (1 G puanı ≈ 12 Elo) sonuca yansır. Ülke kültürü bu etkileri silmez.
- Başlangıç güç yayılımı (§5.3): üst ligde en güçlü ile en zayıf kulüp arasındaki fark başlangıç hedefi olarak **≈ 350–450 Elo** (kalibrasyonla ayarlanır); böylece "en güçlü en zayıfa nadiren yenilir" ilkesi lig içinde gözlenebilir.

## 3. İlk sürüm için lig seçimi

**Öneri: Veyruna'nın iki kademesiyle başlamak.**

| Seçenek | Güçlü yanı | Zayıf yanı |
|---|---|---|
| İki farklı ülkeden birer lig | Farklı kültürler erken görünür | Yükselme/düşme, para ve oyuncu havuzu bağları ilk sürümde az test edilir |
| Aynı ülkeden iki kademe | Kulüp hareketliliği ve uzun sezon döngüsü tam test edilir | İlk sürümde ülke çeşitliliği sınırlı kalır |

V0.1, Veyruna Birlik Ligi ve Veyruna Kıyı Ligi ile kurulmalıdır. İki ligde toplam 24 kulüp (12+12) yer alır. Bu sayı 20–30 kulüp hedefinin içindedir; iki sezonluk yükselme/düşme ve kupa düzenini test etmeye yeterlidir.

**V0.1 ölçeği (KARARLAR K8; bu belge kadro üretim kuralının kaynağıdır):**

| Bileşen | Değer |
|---|---|
| Etkin ülke | 1 (Veyruna) |
| Kulüp | 24 (Birlik 12 + Kıyı 12) |
| Lig haftası | 22 (12 takım × çift devre); hafta dağılımı `TASARIM.md` §4.4 |
| Kadro kuralı (tek ifade) | **V0.1: kulüp başına 20–24 oyuncu (ort. 22); V0.3+: 23–28** (sürüm numarası `YOL_HARITASI.md` §4'e tabidir) |
| Kulüp oyuncusu | 24 × 20–24 = 480–576 (tipik 24 × 22 = 528) |
| Serbest/akademi havuzu | ≈ 60 (akademi oyuncuları A takım kaydına girmez, `TASARIM_KULUP.md` P) |
| **Toplam oyuncu kaydı** | **≈ 600 (540–640 aralığı)** |
| Sezonda maç | Lig 24 × 22 / 2 = 264 + kupa ≈ 23 + hazırlık |

- Veyruna kupa havuzuna alt ligden kulüpler de alınır (24 takım, 32'lik tablo, 8 bay).
- Diğer yedi ülke isim üretimi ve dünya şablonları olarak belgelenir; V0.1 simülasyonunda etkinleşmez.
- V0.2'de Oskelith eklenerek maaş tavanı ve baraj sistemi sınanır (`YOL_HARITASI.md` §4 V0.2 ile aynı).

## 4. Kıta turnuvası ve dünya genişlemesi

### 4.1 Kıta yapısı

Dünya, 4 kurgusal kıtaya bölünür. Kıta adları isim üreteciyle oluşturulur; gerçek coğrafi adlar veya çağrışımları kullanılmaz.

> **Kanonik sürüm matrisi `YOL_HARITASI.md` §4'tür.** Bu tablo yalnız dünya genişlemesinin (ülke/lig/kulüp sayısı) ayrıntısıdır; sürüm numarası çelişirse `YOL_HARITASI.md` §4 geçerlidir. Çelişen satırlar **[SÜRÜM ÇELİŞKİSİ]** ile işaretlidir.

| Aşama | İçerik | Hedef sürüm |
|---|---|---|
| V0.1 | Tek etkin ülke, iki lig (12+12), ulusal kupa | 2 lig, 24 kulüp, 22 lig haftası, ≈ 600 oyuncu kaydı (K8) |
| V0.2 | İkinci ülke (Oskelith) ve ülke kupası | 4 lig, 48–56 kulüp |
| V0.3 | İlk kıta kupası | 2 ülke, 1 kıta turnuvası |
| V0.4 | Üçüncü ve dördüncü ülke | 6–8 lig, 80–120 kulüp |
| V0.5 **[SÜRÜM ÇELİŞKİSİ]** | Kıtalar arası dünya kupası | Kıta şampiyonları ve davetli takımlar. `YOL_HARITASI.md` §4'te dünya kupası **V0.8**'dir; V0.5 orada sponsorluk/tesis/yönetim kurulu sürümüdür. Uzlaştırılana kadar YOL_HARITASI geçerli |
| V1.0 **[SÜRÜM ÇELİŞKİSİ]** | Sekiz ülke, kıta elemeleri, dünya kupası | 16–24 lig, 250–400 kulüp. `YOL_HARITASI.md` §4'te V0.7 "dört ülkenin tamamı", V1.0 "onaylı dünya"dır; sekiz ülkenin hangi sürümde etkinleşeceği orada kesinleşir |

### 4.2 Kıta turnuvası

- Kıta kupasına her ülkenin lig şampiyonu ve kupa şampiyonu katılır.
- Çakışma varsa lig ikincisi kontenjanı alır.
- İlk tur iki maç üzerinden oynanır.
- Son 8 takım tek merkezî sahada eleme oynar.
- Ödül havuzu %40 katılım, %35 tur ilerlemesi, %25 şampiyonluk payıdır.
- Kulüplerin seyahat maliyeti ve takvim yükü hesaplanır.
- Küçük lig şampiyonlarına en az bir ön eleme hakkı verilir.
- Dünya kupası, kıta şampiyonlarını ve ev sahibi ülkenin kupa şampiyonunu içerir.
- Turnuva erişimi yayın ve sponsor gelirlerine etki eder; küçük ülkelerin gelirini tek seferde uçurmaz.

## 5. Dünya üretim algoritması

### 5.1 Üretim sırası

Dünya üretimi bağımlılık sırasına göre yapılır:

1. Seed ve dünya sürümü alınır.
2. Kıta ve ülke kimlikleri oluşturulur.
3. Lig yapıları, takvimler ve kurallar belirlenir (takvim şablonu: `TASARIM.md` §4.4 — 46 haftalık çerçeve, 38 aktif hafta + 8 tatil haftası, V0.1 lig 6–30. haftalarda 22 maç günü; `TASARIM_KULUP.md` L aynı takvime atıf yapar).
4. Şehirler ve bölgesel kültür kümeleri atanır.
5. Kulüpler, itibar ve bütçe dağılımıyla oluşturulur.
6. Kulüp tarihçesi, rakipler, taraftar ve stadyum kurulur.
7. Oyuncular ve personel üretilir.
8. İlk sezon takvimi ve başlangıç fikstürü oluşturulur.
9. Tüm isimler ve grafik kimlikler çakışma denetiminden geçirilir.
10. Üretilmiş dünya özeti seed ile birlikte kaydedilir.

### 5.2 Seed ve tekrarlanabilirlik

- Dünya seed'i, maç seed'inden ayrıdır.
- Maç seed'i, dünya seed'i + sezon + fikstür kimliği + maç sıra numarasından türetilir.
- Transfer ve sezon simülasyonu için ayrı PRNG akışları kullanılır.
- Bir sistemin rastgele çağrı sayısının değişmesi başka sistemin sonuçlarını değiştirmemelidir.
- Kayıtta `world_seed`, `simulation_version`, `generator_version` ve kural seti sürümü tutulur.
- Hata raporunda seed, maç kimliği ve simülasyon sürümü paylaşılabilir.
- Aynı seed, aynı sürüm ve aynı parametrelerle aynı çıktıyı verir.
- Üreteç değişirse eski dünyalar doğrudan yeniden üretilmez; kayıtlı dünya verisi kullanılır.

Pseudo-code:

```text
world_rng = RNG(hash(seed, "world"))
club_rng  = RNG(hash(seed, "clubs"))
player_rng = RNG(hash(seed, "players"))
match_rng = RNG(hash(seed, season, fixture_id, "match"))
```

### 5.3 Kulüp itibarı ve bütçe dağılımı

- Lig itibarı 0–100 ölçeğinde tutulur.
- Kulüp itibarı tarih, tesis, taraftar, başarı ve pazar büyüklüğü bileşimidir.
- Her ligde kulüp gücü Pareto/Zipf benzeri dağılımla kurulur.
- Başlangıçta en güçlü 20% kulüp, toplam bütçenin yaklaşık 45–55% aralığında bulunur.
- En zengin kulübün bütçesi medyan kulüp bütçesinin 3–6 katı aralığında sınırlandırılır.
- Tek kulübün bütçesi lig toplamının 18% üstüne çıkarsa başlangıçta yumuşak sınırlama uygulanır.
- Üst lige çıkmak itibar ve yayın payını artırır; kalıcı ayrıcalık vermez.
- Küçük kulüpler için altyapı, oyuncu satışı ve kupada ilerleme gelir yolları açık kalır.
- Bütçe dağılımından türeyen başlangıç kadro gücü yayılımı §2.9 hedefine (üst ligde en güçlü–en zayıf ≈ 350–450 Elo) göre kontrol edilir.

Basit bütçe örneği:

```text
club_weight[i] = 1 / (rank[i] ^ alpha)
budget[i] = league_budget * club_weight[i] / sum(club_weight)
```

`alpha` için başlangıç aralığı 0,75–1,05'tir. Kalibrasyon testleri ligdeki bütçe farkına göre değeri seçer.

### 5.4 Kulüp tarihçesi

Her kulübe şu kayıtlar üretilir:

- Kuruluş yılı: ligin kuruluşundan 4–90 yıl önce veya sonra.
- Eski ad değişikliği: %0–20 olasılıkla, yalnızca kurgusal isim havuzundan.
- Lig şampiyonluğu: itibar ve kuruluş yaşına göre geçmiş 30 sezon için 0–12 arası.
- Kupa başarısı: şampiyonlukla ilişkilendirilir; her yıl kazanma eğilimi oluşmaz.
- Derbi rakipleri: şehir, bölge veya tarih bağlantısına göre 1–3 rakip.
- Efsane oyuncular: kulüp tarihine 2–8 eski oyuncu eklenir.
- Tarih kayıtları: sezon, olay türü, kısa kurgusal açıklama.
- Başarılar mevcut güçle tutarlı olmalıdır; yeni kurulmuş küçük kulüp 10 kez kıta şampiyonu olamaz.

Tarih üretim kontrolü:

- Bir sezonda lig şampiyonu tek kulüptür.
- Kupa şampiyonu tek kulüptür.
- Kayıtlı başarılar kulübün kuruluş tarihinden önce olamaz.
- Derbi rakibi aynı kulüp olamaz.
- Aynı kulüp için aynı unvan aynı sezonda iki kez üretilmez.

### 5.5 Taraftar kitlesi

- Taraftar sayısı şehir nüfusu, kulüp itibarı, saha kapasitesi ve başarıyla belirlenir.
- Taraftar sadakati 0–100 ölçeğindedir.
- Taraftar beklentisi kulübün itibarına göre hedef oluşturur.
- Başarı, bilet talebini ve ürün satışını artırır.
- Yüksek bilet fiyatı kısa vadeli geliri artırabilir; doluluk ve taraftar güvenini düşürebilir.
- Derbi, kupa ve küme düşme tehdidi maç günü talebini değiştirir.
- Tribün kültürü ülkeye göre tezahürat, üyelik, deplasman ve aile bölümü tercihlerine yansır.
- Taraftar grupları gerçek örgüt veya topluluk adlarını kullanmaz.

### 5.6 Stadyum

- Kapasite: 2.000–70.000.
- Üst lig başlangıç kapasitesi: 8.000–32.000.
- Alt lig başlangıç kapasitesi: 2.000–18.000.
- Koltuk, ayakta alan, aile bölümü ve erişilebilirlik yüzdeleri ülke kültürüne bağlıdır.
- Stadyum adı şu yapıların bileşiminden üretilir: bölgesel soyut isim + coğrafi terim + tesis eki.
- Gerçek kişi adları kullanılmaz.
- Tesis seviyesi 1–10; bakım maliyeti kapasite ve seviyeye bağlıdır.
- Genişletme kararı kısa vadeli borç ve uzun vadeli kapasite geliri yaratır.
- Doluluk, taraftar talebiyle sınırlandırılır; kapasite kadar bilet satışı otomatik değildir.

### 5.7 Kulüp kimliği ve oyun felsefesi

Her kulüp için:

- 2 ana renk ve 1 yardımcı renk,
- 1 temel oyun felsefesi,
- 1 ikincil eğilim,
- 1 altyapı önceliği,
- 1 transfer politikası,
- 1 taraftar beklentisi,
- 1 kulüp kişiliği,
- 1 tarihi rekabet başlığı üretilir.

Oyun felsefeleri: pas oyunu, geçiş oyunu, yüksek pres, savunma disiplini, kanat hücumu, genç oyuncu geliştirme, duran top verimliliği.

Kimlikler kararları etkiler. Örneğin gençlik kulübü, eşdeğer iki adaydan genç ve gelişme alanı olan oyuncuyu seçmeye daha yatkındır.

## 6. Oyuncu üretimi

### 6.1 Yaş dağılımı

V0.1 oyuncu kaydı `nationality` (ana ülke kodu) ve isteğe bağlı `secondNationality` taşır. Kalıcı kodlar VEY/Oskelith vb. biçiminde `src/data/cultures/cultures.ts` içinde tanımlıdır; her ülkenin renk çifti yalnız arayüz rozeti içindir, bayrak veya arma değildir. Kültür eşlemesi Veyruna–arel, Oskelith–vorn, Namaruq–maruq, Eltavren–teyra, Qorvassa–qalun, Ildemora–odrin, Tazhiren–eshai, Ulveth–yulvek olarak belirlenmiştir. Bu eşlemeler mevcut fonem kümelerinin makul V0.1 atamasıdır.

| Yaş | Kadro içindeki hedef pay |
|---|---:|
| 15–17 | %8–12 |
| 18–21 | %18–24 |
| 22–26 | %25–32 |
| 27–30 | %20–26 |
| 31–35 | %10–16 |
| 36+ | %0–3 |

- Yaş dağılımı her sezon kontrol edilir.
- Emeklilik ve akademi alımı nüfusu dengeler.
- 15 yaş altı oyuncular A takım pazarında görünmez.
- Reşit olmayan oyuncular için sözleşme ve transfer kuralları ülkeye göre sınırlandırılır.
- Kadro büyüklüğü (tek kural, §3): **V0.1: kulüp başına 20–24 oyuncu (ort. 22); V0.3+: 23–28.** Aralık içindeki değer lig ve kulüp bütçesine göre seçilir; akademi oyuncuları bu sayıya girmez (≈ 60 kişilik serbest/akademi havuzu). A kadro kayıt tavanı (V0.1: 25, `TASARIM.md` B.3.5) üretim üst sınırının üstündedir.

### 6.2 CA ve PA

- CA (mevcut yetenek) ve PA (potansiyel yetenek) ayrı değerlerdir.
- Her ikisi de 1–100 aralığında tutulur.
- CA, PA'yı aşmaz; istisna yalnızca veri geçişi hatası olarak yakalanır.
- Lig oyuncularının CA ortalaması lig itibarına göre belirlenir.
- En üst lig medyan CA'sı alt lig medyanından 8–18 puan yüksek başlatılır.
- Oyuncu rolüne özgü özellikler genel CA'dan türetilmez; ayrı üretilir.
- PA dağılımı çoğunlukla CA'nın 0–20 üstünde kalır.
- Nadir dünya yıldızlarının PA'sı en üst dilimde bulunur; her sezon yıldız üretimi garanti edilmez.

| Potansiyel farkı `PA-CA` | Hedef pay |
|---|---:|
| 0–3 | %15 |
| 4–8 | %30 |
| 9–14 | %32 |
| 15–20 | %18 |
| 21+ | %5 |

### 6.3 Özellikler ve karakter

Özellik grupları:

- Teknik: pas, ilk kontrol, top sürme, şut, müdahale, hava topu.
- Fiziksel: hız, dayanıklılık, güç, çeviklik, sıçrama.
- Zihinsel: karar, konsantrasyon, cesaret, takım oyunu, soğukkanlılık.
- Kaleci: refleks, pozisyon alma, hava topu, dağıtım.
- Gizli karakter: baskı hatası, büyük maç performansı, tutarlılık, sakatlık yatkınlığı, profesyonellik, sadakat, hırs, liderlik.

Karakter değerleri 1–20 aralığındadır (`VERI_MODELI.md` `HiddenTrait1to20`; eski 1–100 ifadesi geçersiz); formüllere N(a) = (a − 1)/19 ile [0, 1] olarak girer; oyuncuya doğrudan gösterilmez. Scout raporu tekrarlandıkça tahmin aralığı daralır.

### 6.4 Oyuncu adı, rol ve kişilik

- İsim kültür kümesinden gelir.
- Oyuncu pozisyonu ülke futbol kültürüne göre ağırlıklandırılır.
- Oyuncu kişiliği özellikleri performansa ve kariyer kararlarına etki eder.
- Aynı CA ve pozisyondaki iki oyuncu farklı karar profiline sahip olabilir.
- Kişilik, tek bir olumlu/olumsuz etikete indirgenmez.
- Her oyuncu için bir “tercih edilen rol” ve bir “geliştirilebilir rol” tanımlanabilir.

## 7. İsim üretimi

### 7.1 Kültür kümeleri

En az sekiz isim kümesi bulunur. Bunlar gerçek dilleri veya ülkeleri taklit etmez; oyun içi fonetik setlerdir.

| Küme | Ses karakteri | Hece örüntüsü |
|---|---|---|
| Arel | Açık ünlüler, yumuşak ünsüzler | CV-CV, CVC-CV |
| Vorn | Sert bitişler, kısa kökler | CVC, CVCC-CV |
| Eshai | Ş, h ve ikili ünlüler | CV-shV, V-CVC |
| Qalun | Q, k, u ve uzun ünlüler | QV-CVC, CVC-V |
| Teyra | Akıcı r/l, uzun adlar | CV-rV-CV |
| Odrin | d, g, n, kapalı heceler | CVC-CVC, CV-CVC |
| Yulvek | y, v, k birleşimleri | CV-yVC, CVC-kV |
| Maruq | m, q, u, a sesleri | CV-CVQ, CVC-V |

C = ünsüz, V = ünlü. Kümeler fonetik esin havuzudur; gerçek dildeki adları kopyalamaz.

### 7.2 Üretim kuralları

- Kişi adları 1–3 hece, soyadları 1–4 hece arasında tutulur.
- Aynı oyuncuda ad ve soyad farklı kümeden gelebilir; kültür tutarlılığı için eşleşme olasılığı %80'dir.
- Lig ve kulüp adları kişi adlarından ayrı havuz kullanır.
- Üretilen her ad için normalleştirilmiş biçim saklanır.
- Tüm adlar kendi kategori havuzunda tekil olmalıdır.
- Tohum tekrarlandığında üretim sırası ve sonuç aynı olmalıdır.
- Tükenen ad havuzunda sınırsız rastgele ekleme yapılmaz; yeni gramer varyasyonu veya sayısal olmayan ek ad parçaları devreye alınır.
- Son ekler ad tekilleştirme amacıyla üst üste eklenmez.

### 7.3 Kulüp, lig, kupa ve stadyum kalıpları

**Kulüp adı şablonları**

- `[soyut ad] + [şehir eki]`
- `[bölgesel terim] + [kulüp topluluk adı]`
- `[iki heceli kurgu adı] + [kulüp eki]`
- `[doğa imgesi] + [birlik/atölye/dernek karşılığı]`

“United”, “City”, “Sporting”, “Real”, “Athletic”, “FC”, “FK” gibi gerçek dünyada yaygın kalıplar kullanılmaz.

**Lig adı şablonları**

- `[ülke adı] + [özgün lig terimi]`
- `[coğrafi imge] + [rekabet terimi]`
- `[kurgusal topluluk adı] + [sezon terimi]`

**Kupa adı şablonları**

- `[soyut değer] + [kupa karşılığı]`
- `[bölgesel simge] + [eleme turnuvası karşılığı]`
- `[kurgusal tarihî olay] + [kupa karşılığı]`

**Stadyum adı şablonları**

- `[kurgu yer adı] + [saha terimi]`
- `[doğa unsuru] + [arena karşılığı]`
- `[kulüp renk çağrışımı olmayan soyut terim] + [stadyum karşılığı]`

### 7.4 Örnek 30 kulüp adı

Bu adlar yalnız örnek havuzudur; dağıtımdan önce yasaklı listeye ve otomatik çakışma denetimine tabi tutulur.

| # | Kulüp adı | # | Kulüp adı |
|---:|---|---:|---|
| 1 | Veyruna Selyat | 16 | Eshkai Mavrun |
| 2 | Arelith Torven | 17 | Ulvek Darsel |
| 3 | Qavren Oltai | 18 | Teyra Vosk |
| 4 | Maruq Velshen | 19 | Orveth Nalim |
| 5 | Yulvek Arqen | 20 | Qorvassa Helun |
| 6 | Tazhiren Dovral | 21 | Namaruq Elvash |
| 7 | Oskelith Varnu | 22 | Ildemora Qesin |
| 8 | Ulveth Teyran | 23 | Veyruna Odravel |
| 9 | Eltavren Qorul | 24 | Oskelith Tavar |
| 10 | Namaruq Yelvor | 25 | Eltavren Marqel |
| 11 | Ildemora Kethai | 26 | Qorvassa Yureth |
| 12 | Qorvassa Ordel | 27 | Tazhiren Avelq |
| 13 | Darsun Velqir | 28 | Ulveth Qalven |
| 14 | Teyra Oskavel | 29 | Eshai Vornel |
| 15 | Vorneth Qalun | 30 | Arel Odrim |

### 7.5 Tekilleştirme ve yakınlık algoritması

Normalleştirme sırası (`TELIF.md` P2 ile aynı fonksiyon ve aynı sıra; ad ve yasaklı liste satırı aynı yoldan geçer):

1. Unicode NFKD normalizasyonu; birleşik aksan işaretleri atılır.
2. Küçük harfe çevirme (Türkçe yerel ayarıyla: `I → ı`, `İ → i`).
3. Türkçe ve yaygın Latin karakterleri tanımlı eşdeğerlerine dönüştürme (`ç→c, ğ→g, ı→i, ö→o, ş→s, ü→u` …; tam tablo TELIF P2).
4. Noktalama, kısa çizgi, kesme ve ayraçları **boşluğa çevirme**; birden fazla boşluğu tek boşluğa indirme. **Boşluk bu aşamada korunur**, çünkü ek soyma kelime sınırı ister.
5. Kategoriye özgü genel ekleri ayıklama (yalnız baş/son kelime, kelime sınırında; liste `data/yasakli/ekler.txt`). Kök tamamen silinmez: soyma sonucu boş kalırsa soyulmamış hâl kullanılır.
6. Ek soyma bittikten sonra **boşlukları kaldırma** → normalleştirilmiş anahtar (`key`); boşluklu hâl kelime parçası kontrolü için ayrıca saklanır (`tokens`).

Yakınlık denetimi (kontrol kodları `TELIF.md` P3 E1–E7):

- Aynı kategoride birebir anahtar eşleşmesi kabul edilmez (E1, E7).
- Levenshtein uzaklığı 1 olan eşleşme reddedilir (E5).
- 8 karakterden uzun adlarda uzaklık 2 de reddedilir (E5).
- Kulüp, lig, kupa ve stadyum çapraz kategorilerinde birebir eşleşme reddedilir.
- Takma ad/kısa ad ve kelime parçası kontrolü her uzunlukta çalışır (E2, E3).
- **Kısa adlar** (`len(key) ≤ 4`): Levenshtein yerine yalnız tam ad (E1) + fonetik anahtar `fon()` (E4) + takma ad (E2) uygulanır; `len(key) ≤ 2` ad üretilmez (TELIF P3 **E6**; `fon()` tanımı TELIF P3).
- Yaygın ekler çıkarılırken kökün tamamı silinmez.
- **Ret sonrası davranış (TELIF P4):**
  - *Oyun içi üretim:* reddedilen aday aynı RNG akışından **yeniden üretilir** (determinizm korunur); bir ad için **en fazla 20 deneme**, sonra yedek kalıp (kurgusal yer adı + jenerik ek) kullanılır ve olay günlüğüne `NAME_FALLBACK` yazılır. Üretim durmaz, sonsuz döngü oluşmaz.
  - *Elle yazılmış içerik* (ülke adları, §2–§3, §7.4 örnek kulüpler, kupa adları): tek bir ret → **CI durur** (kırmızı); ad değiştirilmeden birleştirme yapılmaz.
  - Reddedilen adlar kategori ve neden koduyla denetim raporuna yazılır (`TEST_PLANI.md` §15.1).

Pseudo-code:

```text
for attempt in 1..20:
    name = generate(rng_stream)          # aynı akıştan sonraki çekiliş
    key, tokens = normalize(name)        # TELIF P2
    if passes_E1_to_E7(key, tokens):     # TELIF P3 (len(key) ≤ 4 → E6 yolu)
        accept(name); return
fallback = template_fallback(rng_stream) # yedek kalıp
log("NAME_FALLBACK"); accept(fallback)
```

### 7.6 Yasaklı liste kategorileri

`data/yasakli/` altında kategori başına kısa ad dizeleri tutulur:

- Gerçek ülke, kıta, lig ve kupa adları.
- Gerçek kulüp adları ve bilinen kısa adları.
- Gerçek stadyum adları.
- Tanınmış futbolcu ve teknik direktör tam adları.
- Marka ve ürün adları.
- Yaygın gerçek kulüp ekleriyle birlikte riskli ad kalıpları.
- Gerçek arma ve forma renk dizilimleriyle karışabilecek kombinasyonlar.
- Projenin önceki sürümlerinde çakışma nedeniyle reddedilmiş adlar.

### 7.7 Otomatik çakışma testi

- Testte en az 50.000 kişi adı üretilir.
- Testte en az 10.000 kulüp, lig, kupa ve stadyum adı üretimi yapılır.
- Yasaklı listeyle tam eşleşme sayısı: 0.
- Yakınlık eşiğini aşan kabul edilmiş ad sayısı: 0.
- Aynı kategori içi tekilleştirme ihlali: 0.
- Aynı seed tekrarında farklı ad sayısı: 0.
- Gerçek arma benzerliği: prosedürel görsel eşik ve insan incelemesiyle denetlenir.
- Test raporu reddedilen adları ve neden kodunu kaydeder.

## 8. Logo ve forma üretimi

### 8.1 Logo

- Logo, geometrik şekiller, çizgiler ve kurgusal sembollerden üretilir.
- Gerçek armalara benzeyen kalkan, taç, hayvan veya harf birleşimleri aynen taklit edilmez.
- 3–5 şekil katmanı kullanılır.
- Renk paleti kulüp kimliği için seçilir; gerçek kulübün renk dizilimiyle eşleşme denetlenir.
- Logo içindeki metin en fazla 3 harfli kurgusal kısaltma olabilir.
- Şekil, kompozisyon ve renk ayrı seed alt akışlarıyla seçilir.
- Bir kulübün logosu sürümler arasında sabit kalır; kullanıcı değişikliği ayrıca kaydedilir.

### 8.2 Forma

- Ev, deplasman ve üçüncü forma renkleri üretilir.
- Ev/deplasman formaları arasında yeterli kontrast aranır.
- Dikey çizgi, yatay blok, tek renk, diyagonal bant ve geometrik panel gibi desen aileleri vardır.
- Gerçek forma şablonlarının özgün tasarımları kopyalanmaz.
- Logo yerleşimi ve numara alanı okunabilirlik sınırları içinde kalır.
- Aynı maçta iki takımın forma kontrastı renk uzaklığıyla kontrol edilir.
- Sponsor alanı ilk sürümde metin yerine kurgusal geometrik işaret olabilir.

## 9. YZ kulüpler

### 9.1 Ortak ilke

- YZ kulüpleri, oyuncuyla aynı bilgiye ve oyun kurallarına tabidir.
- YZ, gizli PA'yı görmez; yalnız kendi scout bilgisi kadar değerlendirme yapar.
- YZ'ye gizli bütçe, sakatlık veya oyuncu niyeti bilgisi verilmez.
- YZ sonuçları maç motorundan veya transfer motorundan ayrıcalık almaz.
- Otomatik kararlar günlük değil, olay ve plan takvimi üzerinden işlenir.
- Her kararın nedeni kaydedilir: ör. “sol stoper ihtiyacı”, “maaş tavanı”, “teklif reddedildi”.
- Karar sıklığı işlem bütçesiyle sınırlandırılır; dünya simülasyonu gecikmemelidir.

### 9.2 Karar sıklıkları

| Karar | Sıklık | Tetikleyici |
|---|---|---|
| Kadro ihtiyaç analizi | Haftalık | Sakatlık, forma, sözleşme veya transfer değişikliği |
| Hedef listesi yenileme | Haftalık | Eksik pozisyon veya dönem açılışı |
| Scout görevi | 1–4 haftalık rapor | Bölge, yaş ve rol odağı |
| Transfer teklifi | Transfer penceresinde günlük | Bütçe ve hedef uygunluğu |
| Oyuncu sözleşme kararı | Teklif geldiğinde | İlgi, rol, itibar ve para |
| Oyuncu satış değerlendirmesi | Haftalık | Teklif, huzursuzluk, mali baskı |
| Teknik direktör değerlendirmesi | Her 4 maçta | Sonuç, hedef ve soyunma odası |
| Antrenman planı | Haftalık | Maç takvimi, yük ve sakatlık |
| Taktik seçimi | Maç öncesi ve devre arası | Rakip, kadro, maç durumu |
| Genç oyuncu gelişim kararı | Aylık | Süre, gelişim, kiralık olanağı |
| Finansal projeksiyon | Haftalık | Nakit akışı ve ödeme takvimi |
| Kişilik/strateji geri beslemesi | Sezon sonu | Sonuç, gelir, itibar ve hedef |

### 9.3 İhtiyaç analizi ve hedef listesi

- Her mevki için ilk 11 oyuncusu, yedeği ve gelişim adayı sayılır.
- Sakatlık, ceza, yaş, sözleşme süresi ve oyuncu huzuru hesaba katılır.
- Rol uyumu ve taktik felsefesi değerlendirilir.
- En fazla 3 acil ihtiyaç ve 5 izleme hedefi tutulur.
- Kulüp bütçesi, maaş tavanı ve kadro kayıt sınırı uygulanır.
- Yedek kalan yıldızın mutsuzluğu satış veya rol değişikliği kararını etkiler.
- Aynı pozisyona art arda gereksiz oyuncu alınması cezalandırılır.

### 9.4 Teklif ve rekabet

Transfer teklifi aşağıdaki bileşenlerden oluşur:

- Peşin bonservis.
- Taksit sayısı ve ödeme takvimi.
- Performans bonusları.
- Sonraki satış payı.
- Kiralama süresi ve satın alma opsiyonu.
- Oyuncu maaşı, imza parası ve menajer ücreti.
- Kulüp bütçesi, nakit durumu ve finansal risk.

Açık artırma/ihale mantığı:

1. Birden fazla kulüp hedefi izleyebilir.
2. Her kulüp kendi teklif sınırını ve oyuncu ihtiyacını hesaplar.
3. Teklifler aynı gün içinde sırayla işlenir.
4. Satıcı kulüp en yüksek nominal bedeli değil, risk ayarlı toplam değeri karşılaştırır.
5. Oyuncu, kulüp teklifini kabul etmeden önce kendi tercih puanını hesaplar.
6. Teklifler, transfer penceresi kapanmadan yenilenebilir.
7. YZ, oyuncunun gizli tercihlerini göremez.

Oyuncu kararı:

```text
interest =
  role_fit * 0.30 +
  club_reputation * 0.20 +
  playing_time * 0.20 +
  wage_and_bonus * 0.20 +
  manager_trust * 0.10
```

- İlgi 0–100 aralığındadır.
- Teklif koşulları oyuncunun maaş beklentisiyle karşılaştırılır.
- Düzenli oynama vaadi tutulmazsa güven ve moral düşer.
- Oyuncu, daha yüksek para teklifini her zaman seçmez.
- Yaş, aile/şehir uyumu ve kariyer hedefi karar ağırlıklarını değiştirebilir.

### 9.5 Satış

- Kulüp, teklif değerini oyuncunun kadro rolü, yaşı, sözleşmesi ve finansal etkisiyle karşılaştırır.
- Yüksek borçlu kulüp düşük fiyata satış yapmaya zorlanabilir.
- Gençlik kulübü, potansiyelli oyuncular için daha yüksek taban fiyat ister.
- Satıcı kulüp yerine konacak oyuncu bulunmadıkça satışa daha ihtiyatlı yaklaşır.
- Kontratın son yılına giren oyuncuda bedel beklentisi azalır.
- Maaş yükü ve oyuncu huzursuzluğu satış kararını hızlandırabilir.

### 9.6 Teknik direktör değiştirme

- Teknik direktör performansı tek maçla belirlenmez.
- Değerlendirme penceresi en az 4 maçtır.
- Zorunlu hedef, lig sırası, kupa ilerlemesi, takım gelişimi ve yönetim güveni ayrı izlenir.
- Ültimatom, kovma ve yeni atama farklı olaylardır.
- Kötü seride kulüp kişiliği sabır eşiğini belirler.
- Yeni teknik direktör seçimi kulüp felsefesi, maaş bütçesi, deneyim ve taktik uyumuna dayanır.
- Oyuncu teknik direktörünün itibar, lisans, deneyim ve kariyer kaydına sahiptir.
- Oyuncu kariyeri de kovulma ve iş başvurusu kurallarına tabidir.

### 9.7 Antrenman ve genç gelişimi

- Antrenman planı haftalık kurulur.
- Maç yoğunluğunda dinlenme ve kondisyon önceliği artar.
- Gençlik kulübü genç oyunculara daha fazla süre verir.
- Antrenör uzmanlığı ilgili alan gelişimini hızlandırır.
- Aşırı yük sakatlık riskini ve yorgunluğu artırır.
- Genç oyuncu için oynama süresi, antrenman ve kişilik birlikte değerlendirilir.
- Kiralama; oyuncunun gelişim hedefi, başka kulübün rol ihtiyacı ve garanti dakikaya göre kararlaştırılır.

### 9.8 Taktik seçimi

- Teknik direktörün felsefesi varsayılan taktiği belirler.
- Kadro uyumu ve rol yeterliliği taktiğin uygulanabilirliğini sınırlar.
- Rakip analizi yalnız YZ'nin izlediği maç ve rapor bilgisine dayanır.
- Rakibin son maçlardaki hücum yönü ve pres seviyesi sınırlı örneklemle tahmin edilir.
- Oyuncu taktiğine karşı önlem, yeni bir maç başlangıç parametresidir; maç motoruna sonuç bonusu değildir.
- Maç içi değişiklikler skor, kondisyon, kart ve taktik uyumuna göre yapılır.
- Çok sık taktik değişikliği takım uyumunu düşürebilir.

### 9.9 Finansal kararlar

- Her kulüp haftalık nakit projeksiyonu çıkarır.
- Ücret, maaş, prim, taksit, tesis gideri ve borç faizi ayrı kaydedilir.
- Harcama sınırı yalnız transfer bütçesi değildir; maaş taahhüdü ve nakit akışı da hesaba katılır.
- Maaş tavanı olan ülkelerde tavan aşılırsa oyuncu tescili engellenir.
- Borçlanma, faiz ve yönetim güveniyle sınırlanır.
- İflas durumu bir anda gerçekleşmez: ödeme güçlüğü, yönetim müdahalesi, oyuncu satışı, kurtarma veya lig yaptırımı aşamaları vardır.
- Kurtarma paketi otomatik ödül değildir; kulüp maliyeti, itibar ve yönetim desteğine dayanır.
- YZ, ekonomik kuralları oyuncuyla aynı şekilde uygular.

### 9.10 Başarı ve başarısızlık geri beslemesi

- Lig sırası itibar, gelir ve taraftar güvenini etkiler.
- Kupa başarısı tek seferlik ödül ve gelecek sezon hedefi yaratır.
- Başarısızlık yönetim güvenini ve teknik direktör iş güvenliğini düşürür.
- Altyapıdan oyuncu çıkarma kulüp kimliğini güçlendirir.
- Yüksek harcama kısa vadede kadro gücü sağlar; borç, maaş yükü ve oyuncu memnuniyeti riski oluşturur.
- Uzun süreli başarı ücret beklentilerini ve oyuncu ilgisini artırır.
- Geri besleme ayarları “başardıysa daha da zenginleşsin” döngüsünü sınırlayacak biçimde kalibre edilir.

### 9.11 Kulüp kişilikleri

| Kişilik | Öncelik | Tipik davranış | Risk |
|---|---|---|---|
| Satıcı | Oyuncu değeri ve nakit | Teklifleri erken değerlendirir | Kadro istikrarı düşebilir |
| Gençlik | Akademi ve süre | Genç oyuncu alır, süre verir | Sonuçlar dalgalanabilir |
| Şımarık zengin | Yıldız ve görünürlük | Yüksek maaş, yüksek bonservis | Borç ve maaş baskısı |
| İhtiyatlı | Nakit ve sürdürülebilirlik | Düşük riskli teklif | Fırsat kaçırabilir |
| Taktikçi | Rol uyumu | Belirli profile yönelir | Dar hedef havuzu |
| Yerelci | Bölgesel oyuncu | Yerel yetişmiş oyuncu tercih eder | Pazar seçenekleri azalır |
| Yeniden yapılanan | Yaş ve maaş dengesi | Yaşlı oyuncuları satar | Kısa vadeli güç kaybı |
| Taraftar odaklı | Seyirci ve itibar | Popüler oyunculara yönelir | Sportif uyumsuzluk |

Her kulüp bir ana, bir ikincil kişiliğe sahip olabilir. Kişilik kararları ağırlıklandırır; sonucu garanti etmez.

### 9.12 Oyuncu yokken otomatik pilot

Oyuncu kariyeri olmadığında veya simülasyon ileri sarıldığında:

- Fikstür, lig, kupa ve yükselme/düşme işler.
- Oyuncu yaşlanır, gelişir, düşüşe geçer ve emekli olur.
- Akademi yeni oyuncular üretir.
- YZ kulüpleri transfer yapar, satar, kiralar ve sözleşme yeniler.
- Teknik direktörler işe alınır ve görevden ayrılır.
- Antrenman, sakatlık, ceza ve oyuncu morali güncellenir.
- Finans, yayın payı, maaş ve borç akışını işler.
- Kulüp itibarı ve taraftar talebi sonuçlardan etkilenir.
- Kıta turnuvası etkinse kulüpler turnuvaya katılır.
- Her sistemin işi sürüm kontrollü ve seed'li olur.
- Toplu simülasyonda maç olayları ayrıntı düzeyini düşürebilir; sonuç istatistikleri yine aynı motor kurallarına dayanır.

## 10. YZ'yi test etme

- Aynı seed ve bot türü aynı karar dizisini üretmelidir.
- Bot, bütçeyi ve maaş tavanını ihlal etmemelidir.
- YZ transfer ücretleri oyuncu değerinden sürekli kopmamalıdır.
- Bir pozisyona aşırı yığılma ölçülmelidir.
- Her kişilikte taktik ve transfer davranışı ayırt edilebilir olmalıdır.
- Rakip analizi yalnız gördüğü verilere dayanmalıdır.
- Pasif, makul, agresif ve finans-riskçi botlar ayrı test edilir.
- 20 sezon sonunda oyuncu nüfusu ve kulüp sayısı kontrol eşiklerinde kalmalıdır.
- YZ karar günlüğü; hedef, teklif, ret, atama ve finans kararlarının nedenini açıklamalıdır.
- Bot oyuncunun kulübüne veya seed'ine göre kural dışı avantaj almamalıdır.
- Test sonucunda her ihlal seed ve sezon kimliğiyle yeniden üretilebilir olmalıdır.
