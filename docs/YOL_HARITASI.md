# Geliştirme Yol Haritası

## 1. Amaç ve çalışma kuralı

- Aşamalar Gurkan'ın verdiği 10 aşama sırasını izler.
- Her aşama önceki aşamada çalışan işlevleri korur.
- Aşamalar arası geçiş için otomatik testler geçmeli ve Gurkan'ın görünür kabul ölçütü sağlanmalıdır.
- Bu belge plan ve tasarım içeriğidir; kodlama ayrı aşama ve onayla başlar.
- Claude'a verilen işler küçük, dosya kapsamı belirli ve tek oturumda tamamlanabilir olmalıdır.
- Codex her aşamanın sonunda bağımsız denetim yapar.
- Aşama sonunda “çalışanı bozma” kuralı: önceki aşamaların tüm testleri yeniden geçmeden yeni aşama tamamlanmış sayılmaz.
- **Paket kabul kontrol listesi (§1):** [ ] Her paket tek oturumda bitecek; [ ] tek ana amaç ve tek dosya grubu; [ ] sayısal kabul testi, örneklem ve seed yazılı; [ ] dar prompt başlığı ve bağımlılıklar tanımlı; [ ] §8 teslim şablonu doldurulabilir; [ ] XL/L boyutunda paket sayısı 0 (büyük işler S paketlere bölünür).
- **Çalışma düzeni: tek kişi + yapay zekâ kodlayıcı.** Geliştirici tek kişidir (Gurkan); kod oturumlarını Claude yürütür, Codex denetler. Bu nedenle aşama tahminlerinde XL/L paket bulunmaz; her aşama **S boy paketlere** bölünür (§3). Bir paket:
  - tek oturumda biter (tek ana amaç; tipik 2–6 kaynak dosyası + test dosyaları);
  - tek dosya grubuna dokunur (MIMARI §3.1 ağacında tek klasör veya tek API sınırı);
  - en az bir **sayısal** kabul testine sahiptir (eşik, örneklem, seed kümesi yazılı);
  - Claude'a verilecek **dar prompt başlığıyla** tanımlanır: `<Paket kimliği> · <klasör>: <tek amaç> (<bağlı karar/kapı>)`;
  - §8 teslim şablonunu doldurur; bağımlı olduğu paketler bitmeden başlamaz.
- Paket kimliği `A<aşama>-<sıra>` (ör. `A5-04`). Paket durumları: **planlandı → sürüyor → çalıştırıldı → geçti / kaldı**. Bu belge yazıldığında (6 Ara 2026) kod yoktur; tüm paketler ve tüm sayısal kapılar (§9) **planlandı** durumundadır.
- Yol ve dosya adları MIMARI §3.1 kaynak ağacının birebir kopyasıdır: maç motoru `src/engine/match/`, maç worker'ı `src/workers/match.worker/` (yalnız ince sarmal), saha çizimi `src/render/pitch/`, ekranlar `src/ui/screens/`. `src/simulation/*`, `src/worker/*`, `src/ui/match-view/`, `src/domain/*` adları **kullanılmaz**. MIMARI §3.1'de olmayan bir alt klasör gerekirse (ör. `src/sim/world/squad/`) yalnız mevcut üst klasörün altına açılır ve MIMARI'ye eklenmesi ayrıca önerilir.
- Formül değişkeni ölçeği her pakette aynıdır: oyuncu niteliği N(a) = (a − 1)/19 (a ∈ 1–20); bağlam değişkenleri (Pressure, Blockers, Tehlike, HakemKatılığı, kaydırıcı motor değeri) [0, 1]; Elo farkı ΔE birimsiz Elo puanı.
- Tasarım ilkesi (KARARLAR K11) her motor ve denge paketinin üst sınırıdır: taktik ve yetenek sonucu **ölçülebilir** etkiler (iyi uyum ≈ +0,15…+0,30 gol farkı/maç, kötü uyum aynı büyüklükte negatif); lig ortalaması ≈ 3 gol/maç (2,75–3,44; varsayılan 2,95–3,05), gol sayısı artırılarak oyun "kolaylaştırılmaz"; güçlü takım zayıfa **nadiren** yenilir (ΔE = 400'de zayıf galibiyeti %5–10, ΔE = 200'de güçlü galibiyeti %60–63).

## 2. V0.1 kapsamı — tek kişi + yapay zekâ kodlayıcı için daraltılmış dikey dilim

Bu bölüm V0.1'in **kanonik kapsamıdır** (TASARIM.md sistem bölümlerindeki "V0.1 kapsamı" alt başlıkları bunun ayrıntısıdır). Sonraki sürümlerin kapsamı §4 sürüm matrisindedir.

### 2.0 Çerçeve

- **Neden daraltılmış:** Geliştirme tek kişi + yapay zekâ kodlayıcı oturumlarıyla yapılır. "Her sistem biraz" yaklaşımı, kalibrasyonu ve testleri tek kişinin taşıyamayacağı kadar çoğaltır. V0.1 bu yüzden **dar ama uçtan uca derin** bir dikey dilimdir: bir sezonu baştan sona oynatan en kısa sistem zinciri; bu zincirde maç motoru, taktik ve kalibrasyon **tam derinlikte** (brif: "taktik en güçlü bölüm"; KARARLAR K11), çevre sistemleri asgari ama gerçek sonuçlu.
- **Dikey dilim döngüsü (V0.1 kabulünün tanımı):** yeni kariyer + seed → kulüp seçimi → kadro ve taktik → maçı 2D izle veya hızlı oynat → sonuç + "neden" özeti → hafta ilerlet (antrenman, kondisyon, transfer penceresi, nakit) → 22 lig haftası + ulusal kupa → sezon sonu (yükselme/düşme, ödüller, gelişim, emeklilik, genç alımı) → ikinci sezon → kaydet / dışa aktar. Bu döngü 20 sezonluk bot testinde (TEST_PLANI §11) kesintisiz dönmelidir.
- **Tüketim kuralı:** V0.1 arayüzünde görünen her ayar sonucu ölçülebilir biçimde değiştirir (TEST_PLANI §6.5; ≥ 2 000 maçlık yönlü test). Ertelenen her sistemin alanı motora/dünyaya **varsayılan değerle** girer ve arayüzde gösterilmez; sonraki sürümde açılması veri şemasını kırmaz.

### 2.1 Ölçek (KARARLAR K8, bağlayıcı)

| Alan | V0.1 değeri |
|---|---|
| Etkin ülke | 1 (Veyruna); diğer 7 ülke yalnız isim/kültür şablonu, simülasyonda etkin değil |
| Lig | 2: Veyruna Birlik Ligi (12) + Veyruna Kıyı Ligi (12) |
| Kulüp | **24** (12 + 12) |
| Kadro | 20–24 (ortalama 22) → kulüp oyuncusu 480–576 (tipik 528) |
| Serbest / akademi havuzu | ≈ 60 |
| Toplam oyuncu kaydı | **≈ 600 (540–640)** |
| Lig haftası | **22** (çift devre) → lig maçı 24 × 22 / 2 = **264** |
| Kupa | Ulusal kupa, 24 takım tek maç eleme (ilk turda 8 bay) → 8 + 8 + 4 + 2 + 1 = **23 maç** |
| Resmî maç / sezon | **287** (+ isteğe bağlı ≈ 48 hazırlık maçı) |
| Takvim | 46 haftalık sezon çerçevesi = 322 dünya günü; antrenman gelişimi yalnız 1–38. haftalar (K9) |
| Yükselme / düşme | 2 doğrudan iner, 2 doğrudan çıkar; baraj ve play-off yok (V0.2) |
| Lig gol profili | Orta: λ_ev + λ_dep = 2,95, ev avantajı h = 0,20 (K3); hedef ≈ 3,0 gol/maç |
| Cihaz profili | Orta sınıf telefon (≈ 2021 orta segment, 4 çekirdek) + 2020 sonrası dizüstü tarayıcı (K8) |
| Performans | Hızlı model maçı p95: **telefon ≤ 15 ms**, dizüstü ≤ 5 ms; bir sezon telefon ≤ 15 sn; 20 sezon bot testi telefon ≤ 6 dk, dizüstü ≤ 2 dk (PERFORMANS_KAYIT §2) |

### 2.2 V0.1'de gerçekten gerekli minimum sistemler ve ertelenenler

Sistem harfleri brifteki listedir (Q yok). "Ertelenen" sütunundaki sürümler §4 matrisiyle aynıdır.

| Sistem | V0.1 minimum (var) | Ertelenen → sürüm |
|---|---|---|
| A TD kariyeri | İtibar (0–100), iş güvenliği, kovulma; kovulmada 1–3 kulüpten basit iş teklifi listesi; kariyer istatistiği | Lisans kademeleri, aktif iş başvurusu → V0.2 |
| B Kadro | İlk 11 + 7 yedek, kadro 20–24, oyuncu statüsü, form, moral, sakat/cezalı engeli | Kaptanlık ve kadro statüsü sözleri → V0.2 |
| C Transfer + sözleşme | Teklif (bonservis + taksit), maaş, sözleşme yılı, tek tip prim, 2 pencere, rakip kulüp teklifi, opsiyonsuz kiralık | Satın alma opsiyonlu kiralık → V0.2; menajer (ajan) çok turlu pazarlığı → V0.3 |
| D Scout | Oyuncu/pozisyon görevi, güvenle daralan rapor aralığı, 1–4 scout | Bölge ağı → V0.2; dış pazar (çok ülke) → V0.4 |
| E Taktik + diziliş | Ayrı hücum/savunma dizilişi (6 + 6 şablon), arayüzde 8 rol, 10 takım talimatı, tanışıklık, 3 plan slotu, "yakın markaj X" | Pres tetikleyicileri, blok yüksekliği/genişliği, ofsayt tuzağı, faz editörü, tahmin önizlemesi → V0.2 |
| F Hücum/savunma organizasyonları | Kanat/merkez tercihi, kontra (kapalı/seçici/sık), korner (hücum 2 rutin; savunma adam/bölge/karma), penaltı atıcısı | Serbest vuruş rutinleri, taç, pres tuzağı → V0.2 |
| G Antrenman + gelişim | Haftalık plan (8 seans tipi), yoğunluk, bireysel nitelik odağı, 4 kategori antrenör uzmanlığı, asistana devir | Rol eğitimi, pozisyon öğrenme, 3 ek seans tipi → V0.2 |
| H Kondisyon + sakatlık | Kondisyon (K5), keskinlik, maç içi ve antrenman sakatlığı, kart/ceza | Tıbbi ekip ve rehabilitasyon programı → V0.2 |
| I Kimya + psikoloji | Moral, uyum ±%4 (K4), 12 etkin gizli özellik (7 maç motoru + 5 motor dışı), yedek kalan yıldızın huzursuzluğu (tek eşik kuralı) | Takım toplantısı → V0.2; takım içi ilişki ağı ve klikler → V0.5 |
| J 2D maç | Hızlı model (izlenmeyen maçlar) + uzamsal model (izlenen maç, 10 Hz, **üstten 2D**), olay akışı, tekrar, istatistik, "neden" özeti; maç içi komut yalnız duruşta/devre arasında: değişiklik, taktik slotu, takım konuşması | Kenar talimatı, maç içi tek parametre/oyuncu talimatı → V0.2; izometrik görünüm → V0.3 |
| K Rakip TD YZ | 3 arketip, son 5 maçtan okuma + karşı plan (sınır `ai.counterCap` = 0,06), 60./75. dk uyum, markaja adaptasyon (K6) | 6 arketip, rakip analiz departmanı → V0.2 |
| L Lig/kupa | 2 lig, ulusal kupa, fikstür, tablo, 2/2 yükselme–düşme | Baraj, play-off, Süper Kupa → V0.2; kıta turnuvası → V0.3 |
| M Finans | Nakit defteri, maaş, bonservis + taksit, yayın geliri (%50 eşit / %30 sıra / %20 izlenme), maç günü geliri, basit kredi + faiz, kriz uyarısı ve tek kademeli müdahale | Amortisman görünümü → V0.2; faktoring, sahip kredisi, yaptırım kademeleri, tasfiye → V0.3 |
| N Sponsorluk | Tek ana sponsor geliri, sezon başında otomatik (pazarlık yok) | 3 slot + şart maddeleri → V0.2; isim hakkı, sponsor krizi → V0.3 |
| O Stadyum + tesis | Sabit kapasite, otomatik bilet fiyatı, kombine; tesis seviyeleri salt okunur (antrenman ve akademi çarpanı olarak etkili) | Bilet fiyatı ayarı, tesis yükseltme → V0.2; VIP, yeni stadyum → V0.3 |
| P Gençlik akademisi | Sezon sonu genç alımı (kulüp başına 3–5; PA dağılımı tesis seviyesine bağlı), gençler kadroya veya havuza | U19 takımı, yerel oyuncu kuralı → V0.2; akademi felsefesi ve itibarı → V0.5 |
| R Yönetim + taraftar | 2 yönetim profili, sezon hedefi, güven, bütçe talebi; taraftar memnuniyeti tek gösterge (bilet talebine bağlı) | Yönetim vizyonu → V0.2; genel kurul, protesto → V0.5 |
| S Medya | Otomatik maç sonrası haber satırı (karar yok) | Maç sonrası hızlı yanıt (3 ton) → V0.2; söz verme, söylenti, tam basın toplantısı → V0.5 |
| T Sezon sonu | Özet ekranı, lig ödülleri (sezonun oyuncusu, gol kralı, genç oyuncu), kulüp tarihçe satırı, kariyer istatistiği | Dünya ödülleri, onur listesi, müze → V0.3 |
| Kayıt | IndexedDB 3 yuva, otomatik kayıt, dosyaya dışa/içe aktarma, `navigator.storage.persist()` isteği | Bulut kaydı → planlanmadı |

### 2.3 V0.1 dışında kalan (her sürümde dışarıda)

- Çok oyunculu kariyer, 3D model veya 3D maç motoru, gerçek oyuncu/kulüp/lig verisi (TELIF.md), gerçek para veya mikro ödeme.

### 2.4 Kritik yol

V0.1'in kritik yolu: A2-01…A2-11 (dünya + fikstür + kayıt iskeleti) → A3 (oyuncu üreteci + kadro projeksiyonu) → A4 (taktik girdisi + K4/K6 statik kapıları) → A5 (motor + kalibrasyon + görsel maç) → A7/A6/A8 (hafta döngüsü) → A9 (YZ karar döngüsü) → A10 (uzun koşu kapıları). Aşama 5 paketleri bitmeden Aşama 6–8 ekranları başlayabilir; ancak Aşama 6–8'in sayısal kabul testleri Aşama 5 hızlı modeli olmadan "planlandı" durumunda kalır.

## 3. Aşama tanımları

Her aşamadaki iş paketlerinin boyutu S ve tek oturumdur; XL/L paket sayısı 0’dır. Her aşamanın "Claude iş paketleri" tablosu, aşamayı S boy (tek oturum) paketlere böler. Tablo sütunları: **Paket** (kimlik) · **Prompt başlığı** (Claude'a verilecek dar başlık) · **Dosya grubu** (MIMARI §3.1 yolu) · **Sayısal kabul testi** · **Kapı** (§9'daki sayısal kapı; yoksa "—"). Tüm paketlerin durumu: **planlandı**.

## Aşama 1 — Araştırma ve GDD

### Kapsam

**Dahil**

- Ürün hedefi ve oyuncu deneyimi.
- Sistem listesi ve sistemler arası etkiler.
- Maç simülasyonu hedefleri.
- Mimari, veri modeli ve teknoloji seçimi.
- Telif ve kurgusal dünya ilkeleri.
- V0.1 sınırı ve yol haritası.

**Hariç**

- Kaynak kodu.
- Çalışan arayüz.
- Üretim verisi.
- Oyun içi ekonomi kalibrasyonunun nihai değerleri.

### Çıktılar

- `docs/BRIF.md`
- `docs/ARASTIRMA.md`
- `docs/TELIF.md`
- `docs/DUNYA.md`
- `docs/YOL_HARITASI.md`
- `docs/TEST_PLANI.md`
- Sistem ilişkileri ve veri sözlüğü taslağı.

### Claude iş paketleri

Durum: belge çıktıları üretildi (6 Ara 2026; ayrıca MIMARI, VERI_MODELI, MAC_MOTORU, TAKTIK, PERFORMANS_KAYIT, KARARLAR); Gurkan onayı (§7, Aşama 1 → 2) bekleniyor. Aşağıdaki liste tamamlanan belge işlerinin kaydıdır; kod paketi değildir.

1. Brifi tek sayfalık hedef ve sınır listesine dönüştür.
2. Oyuncu döngüsünü 6–10 karar adımında tarif et.
3. Her ana sistem için girdi ve çıktıları listele.
4. Maç motorunun diğer modüllerle sınırını tanımla.
5. V0.1 için dahil/hariç tablo taslağı hazırla.
6. Seed, kayıt ve sürümleme gereksinimlerini çıkar.
7. Telif denetimi gereksinimlerini test maddelerine dönüştür.
8. Tasarım kararlarını açık sorular ve varsayımlarla işaretle.

### Otomatik test kriterleri

- GDD'deki her sistem için en az 1 girdi ve 1 çıktı tanımlı olmalı.
- V0.1 dahil/hariç listesinde çelişen madde sayısı: 0.
- Her dış veri kullanım kararı telif politikasına uygun olmalı.
- Yol haritasındaki aşama sayısı: 10.
- Her aşama en az 1 kabul kriteri içermeli.

### Codex denetim noktası

- Belgeler arasında sistem adı, sürüm ve kapsam tutarlılığını kontrol et.
- Açık varsayımların gereksinim gibi yazılmadığını kontrol et.
- Maç motorunun bağımsız sınırı korunuyor mu incele.

### Gurkan testi

- Belgeleri okuyup “V0.1'de ne oynayacağım?” sorusuna 2 dakikada cevap verebilmeli.
- Gerçek lig veya takım verisi kullanımı belgelerde yer almamalı.
- Onay kapıları anlaşılır olmalı.

### Büyüklük ve risk

- Tahmin: M.
- Riskler: aşırı kapsam, belirsiz kabul ölçütleri, sonraki aşamalarda karar değişikliği.

## Aşama 2 — Dünya, ligler ve veri altyapısı

### Kapsam

**Dahil**

- Kurgusal ülke ve kulüp şablonları.
- İsim üretimi ve çakışma denetimi.
- Lig, kupa, fikstür ve sezon modeli.
- Seed'li dünya üretimi.
- Kayıt veri şeması taslağı.

**Hariç**

- Oyuncu gelişimi.
- Maç taktiği.
- Transfer kararları.
- Görsel marka özelleştirme.

### Çıktılar

- `src/shared/random/`, `src/shared/ids/`
- `src/data/names/`, `src/data/cultures/`, `src/data/prohibited/` (liste dosyaları depo kökünde `data/yasakli/*.txt`)
- `src/data/generators/world/`, `src/data/generators/club/`
- `src/sim/world/competitions/`, `src/sim/world/calendar/`, `src/sim/world/season/`
- `src/store/persistence/`, `src/store/migrations/`, `src/store/export/`
- `src/ui/screens/` (yeni kariyer, lig tablosu, fikstür)
- `tests/world/`, `tests/golden/<simVersion>/`
- `docs/VERI_MODELI.md` güncellemesi (ayrı `docs/DATA_MODEL.md` açılmaz)

### Claude iş paketleri

| Paket | Prompt başlığı | Dosya grubu | Sayısal kabul testi | Kapı |
|---|---|---|---|---|
| A2-01 | shared/random: seed'li PRNG + alt akış türetme | `src/shared/random/`, `src/shared/ids/` | Aynı seed → aynı 10⁶ çekiliş dizisi (%100); 10⁶ çekiliş ortalaması 0,5 ± 0,001; iki alt akışın ilk 10⁴ çekilişinde korelasyon \|r\| < 0,02 | G-K10c |
| A2-02 | data/names: kültür kümeli isim üreteci + tekilleştirme | `src/data/names/`, `src/data/cultures/` | 10 000 üretimde tekilleştirme ihlali 0; DUNYA §7.5 yakınlık eşiği altı çift 0 | — |
| A2-03 | data/prohibited: yasaklı ad denetimi | `src/data/prohibited/`, `data/yasakli/` | Yasaklı liste ile çakışma 0; bilinçli eklenmiş 20 test adının 20'si yakalanır | — |
| A2-04 | data/generators: Veyruna 24 kulüp üretimi (K8) | `src/data/generators/world/`, `src/data/generators/club/` | 100 seed'de her biri 1 ülke, 2 lig, 12 + 12 kulüp (%100); itibar/bütçe dağılımı DUNYA §5.3 bantlarında | G-K8 |
| A2-05 | sim/world/competitions: çift devre lig fikstürü | `src/sim/world/competitions/` | Her lig 22 hafta, kulüp başına 22 maç, 11 iç saha; bir haftada aynı kulüp ≤ 1 maç; eksik/yinelenen eşleşme 0 (1 000 seed) | G-K8 |
| A2-06 | sim/world/competitions: 24 takımlı ulusal kupa | `src/sim/world/competitions/` | 8 bay + 8 maç ilk tur; toplam 23 maç; her kulüp en fazla 1 kez elenir (1 000 seed) | G-K8 |
| A2-07 | sim/world/calendar: 46 haftalık takvim (K9) | `src/sim/world/calendar/` | 322 gün; lig haftaları + kupa turları + 2 transfer penceresi + 39–46 tatil çakışmasız; antrenman gelişim haftası bayrağı yalnız 1–38 | G-K9 |
| A2-08 | sim/world/season: tablo sıralaması + 2/2 yükselme–düşme | `src/sim/world/season/` | Eşitlik kuralları 10 elle hazırlanmış senaryoda doğru; sezon geçişinde lig başına kulüp yine 12 (1 000 seed × 5 sezon) | — |
| A2-09 | store/persistence: IndexedDB 3 yuva + şema sürümü | `src/store/persistence/`, `src/store/migrations/` | Kaydet → yükle sonrası dünya hash'i eşit (%100, 100 seed); şema sürümü alanı zorunlu | — |
| A2-10 | store/export: dosyaya dışa/içe aktarma | `src/store/export/` | Dışa aktar → içe aktar hash eşit (%100); bozuk dosya reddedilir (10 bozulma senaryosu, 10'u yakalanır) | — |
| A2-11 | tests/golden: modül golden (dünya, fikstür, isim) | `tests/golden/<simVersion>/` | Modül başına ≥ 5 seed; parametre değişmeden hash farkı 0 | G-K10c |
| A2-12 | ui/screens: yeni kariyer + lig/fikstür ekranı | `src/ui/screens/` | Playwright 360 × 800 ve 1366 × 768 ekran görüntüsü; seed girişinden lig tablosuna ≤ 3 dokunuş | — |

### Otomatik test kriterleri

- Lig başına takım sayısı 12.
- Her kulüp yalnız bir lige kayıtlı.
- Her ligde çift devre fikstürü: takım başına 22 maç.
- Her turda aynı kulüp iki maça çıkmaz.
- Fikstür içinde kulüp eşleşmesi eksik veya yinelenmiş olamaz.
- 10.000 üretim örneğinde ad tekilleştirme ihlali: 0.
- Aynı seed'de dünya kimlikleri aynı: %100.
- Yasaklı ad çakışması: 0.

### Codex denetim noktası

- Fikstür, sıra eşitliği ve yükselme/düşme sınırlarını bağımsız incele.
- Üreteçlerin rastgele akışları birbirinden ayrılmış mı kontrol et.
- Kurgusal ad listesinde gerçek dünya çağrışım riski denetimi yap.

### Gurkan testi

- Yeni seed ile kariyer başlat.
- İki ligde 24 kulübü ve fikstürü gör.
- Aynı seed'i tekrar girince aynı kulüp ve fikstürleri gör.

### Büyüklük ve risk

- Aşama kapsam tahmini: L; S paketlere bölündü, L paket sayısı 0.
- Riskler: fikstür köşe durumları, benzer adlar, veri şeması değişiklik maliyeti.

## Aşama 3 — Oyuncu ve kadro

### Kapsam

**Dahil**

- Oyuncu kimliği, pozisyonu, özellikleri, yaşı, CA/PA ve karakteri.
- Kadro, ilk 11, yedekler, sakatlık ve ceza durumu.
- Oyuncu sözleşmesinin temel alanları.
- Scout bilgisi için görünür ve gizli değer ayrımı.

**Hariç**

- Gelişmiş transfer pazarlığı.
- Tam gelişim eğrisi.
- Maç motoru sonuç kalibrasyonu.
- Oyuncu ilişkilerinin geniş modeli.

### Çıktılar

- `src/data/generators/player/`
- `src/shared/math/` (N(a) = (a − 1)/19 dönüşümü; tek yardımcı)
- `src/store/commands/`, `src/store/projections/` (kadro seçimi komutları, kadro → `PlayerInput` projeksiyonu)
- `src/sim/world/squad/` (yeni alt klasör: kadro kuralları; MIMARI §3.1'e eklenmesi önerilir)
- `src/sim/ai/scouting/` (bilgi aralığı API'si; kullanıcı scout raporu da bunu kullanır)
- `src/ui/screens/` (kadro, oyuncu profili)
- `tests/player/`

### Claude iş paketleri

| Paket | Prompt başlığı | Dosya grubu | Sayısal kabul testi | Kapı |
|---|---|---|---|---|
| A3-01 | shared/math: nitelik ölçeği N(a) ve sigmoid/lojit yardımcıları | `src/shared/math/` | N(1) = 0, N(20) = 1, N(10,5) = 0,5; σ(logit(p)) = p (10⁴ rastgele p, hata < 10⁻¹²) | — |
| A3-02 | data/generators/player: yaş, CA/PA üretimi | `src/data/generators/player/` | Yaş 15–40; CA ≤ PA, ikisi 1–100; yaş grubu dağılımı DUNYA §6.1 hedefinin ±5 puanı; 100 000 üretimde boş/yinelenen kimlik 0 | — |
| A3-03 | data/generators/player: 49 nitelik + pozisyon profili | `src/data/generators/player/` | Her nitelik 1–20; anahtar seti VERI_MODELI §9.4 ile birebir (49/49); pozisyon için ağırlıklı nitelik ortalaması ile CA arasında Spearman ρ ≥ 0,6 (10 000 oyuncu) | G-K3c (ön koşul) |
| A3-04 | data/generators/player: 16 saklanan gizli özellik (V0.1’de 12 etkin: 7 maç motoru + 5 motor dışı) | `src/data/generators/player/` | 16 gizli anahtar saklanır; 12 etkin (7 maç motoru + 5 motor dışı), `card_tendency` türetilmiş ve saklanmaz; UI projeksiyonlarında gizli değer sızıntısı 0 (statik + çalışma zamanı testi) | — |
| A3-05 | sim/world/squad: kadro kuralları | `src/sim/world/squad/` | Kadro 20–24; maç kadrosu 11 + ≤ 7 yedek; yabancı ≤ 6; sakat/cezalı oyuncu ilk 11'e girmez (10 sınır senaryosu) | — |
| A3-06 | store/projections: kadro → `PlayerInput` (form, injuryState dönüşümü) | `src/store/projections/` | MIMARI §3.2.1 MatchInput tablosundaki her alan doldurulur (%100); `formHistory` → `form` 1–20; aynı girdi aynı çıktı | — |
| A3-07 | sim/ai/scouting: bilgi aralığı ve güven | `src/sim/ai/scouting/` | Güven arttıkça aralık genişleyemez (10 000 rastgele adım); güven 100'de aralık = 0 | — |
| A3-08 | ui/screens: kadro + oyuncu profili | `src/ui/screens/` | Playwright 2 çözünürlük; 24 oyunculuk tablo telefon kaydırmasında ≤ 16 ms/kare | — |
| A3-09 | tests/world: K8 nüfus testi | `tests/world/` | 100 seed'de toplam kayıt 540–640, kulüp oyuncusu 480–576, havuz ≈ 60 (50–70) | G-K8 |

### Otomatik test kriterleri

- Her oyuncuda yaş 15–40 aralığında.
- CA ve PA 1–100; CA ≤ PA.
- Kulüp kadrosu 20–24 oyuncu.
- Maç kadrosu 11 ilk oyuncu ve en fazla 7 yedek.
- Yasaklı pozisyonda oyuncu seçilemez.
- Gizli özellik doğrudan kadro arayüzüne sızmaz.
- 100.000 üretimde boş veya yinelenen oyuncu kimliği: 0.
- Yaş grubu dağılımı hedef aralığının ±5 yüzde puanı içinde.

### Codex denetim noktası

- Oyuncu verisinin maç motoruna yalnız tanımlı arayüzden gittiğini kontrol et.
- Gelişim ve scout tahminlerinin gizli veriyi açığa çıkarmadığını incele.
- Kadro uygunluğu ve sakatlık durumlarını sınır durumlarda denetle.

### Gurkan testi

- Bir kulübün kadrosunu aç.
- Oyuncuların pozisyon, form, kondisyon ve scout bilgisi farkını gör.
- Sakat veya cezalı oyuncuyu ilk 11'e koyma girişiminde engel gör.

### Büyüklük ve risk

- Aşama kapsam tahmini: L; S paketlere bölündü, L paket sayısı 0.
- Riskler: özelliklerin maç motoruna fazla/az etki etmesi, CA ve rol uyumsuzluğu.

## Aşama 4 — Taktik motoru

### Kapsam

**Dahil**

- Hücum ve savunma dizilişlerinin ayrı tanımı.
- Oyuncu rolü ve talimatları.
- Tempo, pas uzunluğu, genişlik, pres, savunma çizgisi.
- Taktiğin kadro uyumu ve takım alışkanlığı.
- Taktik ayarlarının temiz maç girdisine dönüşmesi.

**Hariç**

- Gerçek zamanlı maç animasyonu.
- Gelişmiş duran top editörü.
- Rakip YZ'nin derin taktik analizi.
- Oyuncu gelişimi.

### Çıktılar

- `src/engine/match/api/` (`TacticsInput` tipi ve doğrulayıcısı; SOZLUK_ARAYUZ B.1–B.3 alan yolları)
- `src/engine/match/calibration/` (parametre dosyası: talimat → motor değeri, K4 tavanı, K5 drenaj, K6 matrisi, markaj bedeli)
- `src/store/projections/` (kadro + taktik → `TeamInput`, `roleAssignments`, `role_fit`)
- `src/sim/training/weekly-plan/` (tanışıklık durumu)
- `src/ui/screens/` (taktik ekranı, maç öncesi özet)
- `tests/tactics/`
- `docs/TAKTIK.md` güncellemesi (ayrı `docs/TACTICS_MODEL.md` açılmaz)

### Claude iş paketleri

Aşama 4'ün L büyüklüğü 11 pakete bölünür. A4-01…A4-03 sözleşme, A4-04…A4-08 parametre ve statik kapılar, A4-09…A4-11 ekran ve projeksiyondur. Motor davranışı burada **çalıştırılmaz**; simülasyonlu kapılar (T1, T2) Aşama 5'tedir.

| Paket | Prompt başlığı | Dosya grubu | Sayısal kabul testi | Kapı |
|---|---|---|---|---|
| A4-01 | engine/match/api: `TacticsInput` tipi + doğrulayıcı (6 + 6 şablon, 8 rol, 10 talimat) | `src/engine/match/api/` | Sahada 11 dışı, aynı slota iki oyuncu, geçersiz rol/pozisyon → 3/3 hata; SOZLUK B.1–B.3'teki V0.1 alanlarının %100'ü tipte; hücum/savunma dizilişi ayrı alan | — |
| A4-02 | engine/match/calibration: talimat → motor değeri eşlemesi ([0, 1]) | `src/engine/match/calibration/` | Her talimatın her kademesi [0, 1] içinde ve kademe sırasıyla monoton (10/10 talimat); ±%25 kaydırıcı değişimi motor değerini 0,50 → 0,375 / 0,625 yapar (T1 ön koşulu) | G-K10a (ön koşul) |
| A4-03 | store/projections: rol/görev → `role_fit`, `position_familiarity` | `src/store/projections/` | `role_fit` 0–100; 8 rol × 4 pozisyon grubu tablo testi; aynı kadro + taktik → aynı `TeamInput` (hash eşit, 1 000 tekrar) | — |
| A4-04 | sim/training: tanışıklık durumu + haftalık artış/azalış | `src/sim/training/weekly-plan/` | Tanışıklık 0–100; tek haftada değişim TAKTIK.md'deki üst sınırı aşmaz; plan değişince düşüş tanımlı ve deterministik | — |
| A4-05 | engine/match: K4 birleşik çarpan tavanı fonksiyonu | `src/engine/match/calibration/` | T3: 2⁴ köşe + 10 000 rastgele kombinasyonda 0,90 ≤ M_toplam ≤ 1,10; ΠM_i'ye göre monoton; seyirci çarpanı h'den ayrı uygulanmaz (çift sayım testi) | G-K4 |
| A4-06 | engine/match/calibration: K6 taktik uyum matrisi + statik doğrulayıcı | `src/engine/match/calibration/` | 7 × 5 matris (MAC_MOTORU §9.1): her hücre \|·\| ≤ 0,08; satır ve sütun toplamları \|·\| ≤ 0,005; zayıf baskın satır/sütun 0; hücum maximin ≤ +0,01 | G-K6a |
| A4-07 | engine/match/calibration: K5 kondisyon parametreleri | `src/engine/match/calibration/` | FatigueFactor(0) = 0,70, (50) = 0,85, (100) = 1,00; drenaj katsayıları tempo/pres düzeyine göre monoton (yüksek ≥ orta ≥ düşük) | G-K5 (ön koşul) |
| A4-08 | engine/match/calibration: rakibe özel markaj bedeli (K6) | `src/engine/match/calibration/` | Yıldızın topla buluşması −%25…−%35; markajcı ek kondisyon kaybı ×1,08; markajcı hücum katkısı −%10…−%15; parametre aralık dışı → doğrulayıcı hatası | G-K6c (ön koşul) |
| A4-09 | ui/screens: taktik ekranı (hücum/savunma ayrı, rol, 3 plan slotu) | `src/ui/screens/` | Kaydet → yeniden aç ayar farkı 0; Playwright 360 × 800 ve 1366 × 768; tüketilmeyen alan arayüzde 0 | — |
| A4-10 | ui/screens + store/projections: maç öncesi taktik özeti | `src/ui/screens/`, `src/store/projections/` | 20 farklı taktik kombinasyonu → 20 farklı özet; rol değişince uyum değeri ve uyarı değişir (10/10 senaryo) | — |
| A4-11 | engine/match/api: taktik şema sürümü + golden girdi | `src/engine/match/api/`, `tests/golden/<simVersion>/` | Aynı taktik + kadro + seed → aynı başlangıç girdisi (%100); şema değişince `simVersion` artmadan test kırmızı | G-K10c |

### Otomatik test kriterleri

- Geçerli sahada oyuncu sayısı 11.
- Hücum ve savunma dizilişi ayrı saklanır.
- Geçersiz rol/pozisyon eşleşmesi uyarı üretir.
- Her taktik ayarı maç girdisine en fazla bir kez aktarılır.
- Aynı taktik + aynı kadro + aynı seed aynı başlangıç girdisini üretir.
- Taktik puanı 0–100 aralığında kalır.
- Aşırı pres yorgunluğu, düşük presin altına düşemez.
- En az 20 taktik kombinasyonu için farklı özet çıktısı üretilir.

### Codex denetim noktası

- Taktik sisteminin oyuncu özellikleri ve maç girdisi sınırını denetle.
- Geçersiz dizilişlerin sessizce kabul edilmediğini kontrol et.
- Ayarlar arasında tanımsız gizli bonus olup olmadığını incele.

### Gurkan testi

- Hücum ve savunma şekillerini ayrı ayrı ayarla.
- Rol değiştirince oyuncu uyumu ve maç öncesi açıklama değişmeli.
- Taktiği kaydedip yeniden açınca ayarlar aynı kalmalı.

### Büyüklük ve risk

- Aşama kapsam tahmini: L; S paketlere bölündü, L paket sayısı 0.
- Riskler: çok sayıda ayar, oyuncu rollerinin anlaşılmaması, denge dışı taktik istismarı.

## Aşama 5 — İlk oynanabilir maç simülasyonu

### Kapsam

**Dahil**

- Bağımsız maç motoru.
- Maç başlangıç girdisi ve sonuç çıktısı.
- Sabit adımlı simülasyon.
- Pas, top kazanma, şut, kurtarış, gol, faul, kart ve değişiklik.
- 2D saha gösterimi ve olay tekrarı.
- Maç sonrası istatistik.

**Hariç**

- Transfer ve ekonomi entegrasyonunun tam hâli.
- Gelişmiş oyuncu ilişkileri.
- 3D.
- Maç sırasında rastgele sonuç ataması.

### Çıktılar

- `src/engine/match/` (`api/`, `phases/`, `decisions/`, `events/`, `geometry/`, `calibration/`)
- `src/workers/match.worker/` (yalnız `engine/match` API'sini çağıran ince sarmal; motor kodu içermez), `src/workers/protocol/`
- `src/render/pitch/` (`camera/`, `interpolation/`, `markers/`, `overlays/`)
- `src/ui/screens/` (maç ekranı, maç sonu istatistik ve "neden" özeti)
- `tests/match/`, `tests/golden/<simVersion>/`, `tests/performance/`

### Claude iş paketleri

Aşama 5’in kapsamı 28 adet S pakete, dört alt hatta bölünür: **5A motor çekirdeği** (A5-01…A5-15), **5B kalibrasyon ve kapılar** (A5-16…A5-23), **5C görsel maç** (A5-24…A5-27), **5D performans ve uzun koşu ön kapısı** (A5-28). Sıra: 5A tamamlanmadan 5B koşmaz; 5C, A5-14'ten sonra 5A/5B ile paralel yürüyebilir. Hızlı model sayısal testleri aksi yazılmadıkça orta profilde (λ toplam 2,95, h = 0,20), eşit güçte (ΔE = 0) ve sabit seed kümesiyle koşar.

**5A — Motor çekirdeği**

| Paket | Prompt başlığı | Dosya grubu | Sayısal kabul testi | Kapı |
|---|---|---|---|---|
| A5-01 | engine/match/api: `MatchInput`/`MatchOutput` tipleri + şema sürümü | `src/engine/match/api/` | MIMARI §3.2.1 tablolarındaki alanların %100'ü; 50 golden girdi şema doğrulamasından geçer; motor `sim`/`store`/`ui` import etmez (statik bağımlılık testi: 0 ihlal) | G-K10c |
| A5-02 | engine/match/geometry: saha koordinatı, bölge ızgarası, θ ve d | `src/engine/match/geometry/` | 16 m merkez θ = 0,45 ± 0,01 rad; θ = \|atan2(7,32·x, x² + y² − 3,66²)\| 1 000 noktada referansla fark < 10⁻⁹; bölge ızgarası MAC_MOTORU §5.2 ile aynı | — |
| A5-03 | engine/match/phases: K1 şut konumu örnekleyicisi | `src/engine/match/phases/` | T9: ≥ 100 000 şutta ortalama d = 18,5 ± 0,5 m, ortalama θ = 0,41 ± 0,02 rad, x − 5,5 için Gamma(2,0; 5,5) KS D ≤ 0,02, \|y\| > 30 m = 0 | G-K1b |
| A5-04 | engine/match/phases: K1 xG (z_xG, a = 0,40) + baskı tablosu | `src/engine/match/phases/` | Referans (Pressure 0,3, Blockers 0,2): 6 m 0,40; 11 m 0,21; 16 m merkez 0,11; 16 m kanat 0,06; 25 m 0,037; 30 m 0,020 (≥ 0,10 için ±0,01, < 0,10 için ±0,005). T8: Pressure 0,1/0,3/0,5/0,7 → xG 0,24/0,21/0,19/0,17 (±0,01) | G-K1a |
| A5-05 | engine/match/phases: K2 tek koşullu şut ağacı | `src/engine/match/phases/` | K1 dağılımından 100 000 şut: P(bloksuz) 0,74 ± 0,01; SoT/şut 0,34 ± 0,01; gol\|SoT 0,291 ± 0,01 (ağaç, penaltı hariç; K2 sabit −1,34); xG/şut 0,105 ± 0,005; T8 P_block 0,23/0,24/0,26/0,28 (±0,01); kaleci bileşik 8 → 16 kurtarış %67,1 → %71,1 (±0,7 puan) | G-K2, G-K1a |
| A5-06 | engine/match/decisions: aksiyon fayda + softmax (6 seçenek) | `src/engine/match/decisions/` | Olasılık toplamı 1 ± 10⁻⁹; aynı seed aynı seçim (%100); ilgili nitelik 8 → 16 iken ilgili aksiyonun başarı oranı artar (monoton, 6/6 aksiyon, 20 000 deneme) | — |
| A5-07 | engine/match/phases: pas, kontrol, dribling, müdahale, hava topu çözümleri | `src/engine/match/phases/` | MAC_MOTORU §7.2–§7.7 formülleri; her çözümün olasılığı §3.4 taban/tavanında; nitelik monotonluğu 5/5 | — |
| A5-08 | engine/match/phases: hızlı model sahiplik zinciri döngüsü (K7) | `src/engine/match/phases/` | 10 000 maç: zincir 180 ± 10/maç; aksiyon/zincir 4,1 ± 0,2; şut 29 ± 1,5; etkin oyun süresi 55 dk | G-K7 |
| A5-09 | engine/match/phases: faul, kart (K7 lojiti), ofsayt, penaltı | `src/engine/match/phases/` | 10 000 maç: faul 23,5 ± 1,5; sarı 3,5 ± 0,4; kırmızı 0,03–0,20 (başlangıç 0,07); ofsayt 3,8 ± 0,5; penaltı 0,28 ± 0,05 | G-K7 |
| A5-10 | engine/match/phases: korner ve duran top (V0.1 rutinleri) | `src/engine/match/phases/` | 10 000 maç: korner 9,6 ± 0,7; korner/şut ≈ 0,33 (± 0,03); 2 hücum rutini ve 3 savunma düzeni ayrı ayrı tüketilir (TEST_PLANI §6.5 yönlü test, ≥ 2 000 maç) | G-K7 |
| A5-11 | engine/match/phases: kondisyon, yorgunluk, değişiklik, maç içi sakatlık (K5) | `src/engine/match/phases/` | 2 000 maç/profil: 90. dk kondisyon orta 70–75, yüksek pres + tempo 58–62, derin blok 80–82; değişiklik 4,5 ± 0,5/takım; sakatlık 0,06 ± 0,02/takım-maç | G-K5 |
| A5-12 | engine/match: bağlam çarpanları + PerformansVaryansı entegrasyonu | `src/engine/match/phases/`, `src/engine/match/calibration/` | σ_ε = 0,08·(1,25 − 0,50·N(tutarlılık)) → 0,10…0,06; maç içinde her olayda M_toplam ∈ [0,90; 1,10] (10 000 maç, ihlal 0) | G-K4 |
| A5-13 | engine/match: taktik uyum bonusu + rakibe özel markaj uygulaması | `src/engine/match/decisions/` | Matris bonusu yalnız ilgili aksiyon faydasına girer (doğrudan gol bonusu 0); markajlı yıldızın topla buluşması 2 000 maçta −%25…−%35 | G-K6b (ön koşul) |
| A5-14 | engine/match/events: olay günlüğü + istatistik türetme | `src/engine/match/events/` | 10 000 maçta tutarlılık ihlali 0 (TEST_PLANI §6.4: SoT ≤ şut, gol ↔ SoT, topa sahip olma %100 ± 0,1, kırmızı kartlı oyuncu sonraki olayda 0); `replayLog` baştan oynatma hash eşit | — |
| A5-15 | engine/match/api: `MatchCommand` (değişiklik, taktik slotu, takım konuşması) | `src/engine/match/api/`, `src/engine/match/phases/` | Komutlar yalnız duruşta/devre arasında uygulanır (100 rastgele zaman damgasında ihlal 0); değişiklik sınırı aşılamaz | — |

**5B — Kalibrasyon ve sayısal kapılar**

| Paket | Prompt başlığı | Dosya grubu | Sayısal kabul testi | Kapı |
|---|---|---|---|---|
| A5-16 | engine/match/calibration: kalibrasyon koşucusu + rapor | `src/engine/match/calibration/`, `tests/match/` | 3 lig profili × 10 000 maç; TEST_PLANI §6.2 tablosunun her satırı kabul/alarm durumuyla raporlanır; ortalama + %95 güven aralığı | G-K3a |
| A5-17 | engine/match/calibration: güç → sonuç eğrisi (K3, K11) | `src/engine/match/calibration/` | ΔE 0/100/200/400 × 20 000 maç (nötr + ev varyantı); §9 G-K3b tablosu; ΔE = 400'de zayıf galibiyeti %5–10 (kabul bandı %4–10); eşit güç + h: ev ≈ %45, ber ≈ %24, dep ≈ %30 | G-K3b, G-K11 |
| A5-18 | tests/match: nitelik 8 → 16 ΔxG ve ΔElo (T4) | `tests/match/` | 20 000 maç/senaryo; tek nitelik ΔElo ≤ +25 (uyarı +40, +100'e yaklaşan hata); tüm rol nitelikleri kaleci ≤ +50, diğer ≤ +45; kaleci ≈ +33 Elo (± 10) | G-K3c |
| A5-19 | tests/match: kaydırıcı ±%25 duyarlılık (T1) | `tests/match/` | Her kaydırıcı × 3 nokta × 10 000 maç; doğrudan ölçü monoton; \|ΔS\| ≤ 0,04 (> 0,06 "aşırı" alarmı); doğrudan ölçü değişimi > 2 standart hata | G-K10a |
| A5-20 | tests/match: hücum × savunma × kaydırıcı taraması (T2) | `tests/match/` | 7 hücum × 5 savunma planı × 3 kaydırıcı düzeyi = 105 koşul, **her biri 10 000 maç** (≈ 1,05 M maç; dizüstü 4 worker ≈ 9 dk); satır/sütun ort. \|S − 0,5\| ≤ 0,02; zayıf baskın plan 0; maximin ≤ +0,01; en iyi eşleşme +0,15…+0,30, en kötü −0,15…−0,30 xG/maç | G-K6b, G-K11 |
| A5-21 | tests/match: gol kalıbı alarmı + gol dağılımı | `tests/match/` | ≥ 10 000 maç/lig tipi: tür payı < %45, tek bölge kalıbı < %15; takım-maç gol histogramı negatif binom (σ_m = 0,52) beklentisinden kutu başına ≤ 1,0 puan; varyans/ortalama 1,25–1,55 | G-K3d |
| A5-22 | tests/golden: maç golden kümesi (50 maç) + sürüm kapısı betiği | `tests/golden/<simVersion>/` | Parametre/motor değişmeden 50 maçta hash farkı 0; parametre değişince kapı raporu (ESKİ → YENİ, §6.2, §6.6, T1–T9) üretilmeden birleştirme kırmızı | G-K10c |
| A5-23 | tests/match: uzamsal model ↔ hızlı model tutarlılığı | `tests/match/` | 2 000 eşleştirilmiş maçta gol/maç farkı ≤ 0,25, şut farkı ≤ 3, isabet % farkı ≤ 3 puan (alarm bantları) | G-K3a |

**5C — Görsel maç**

| Paket | Prompt başlığı | Dosya grubu | Sayısal kabul testi | Kapı |
|---|---|---|---|---|
| A5-24 | engine/match/phases: uzamsal model konum güncellemesi (10 Hz) | `src/engine/match/phases/`, `src/engine/match/geometry/` | 54 000 adım × 22 oyuncu; toplu uzamsal maç telefon ≤ 1,5 sn, dizüstü ≤ 0,5 sn; oyuncu saha dışı konum 0 | G-PERF |
| A5-25 | workers/match.worker: ince sarmal + sürümlü protokol | `src/workers/match.worker/`, `src/workers/protocol/` | Worker üzerinden ve doğrudan çağrı 1 000 maçta aynı hash; worker dosyasında motor mantığı 0 satır (statik denetim) | — |
| A5-26 | render/pitch: üstten 2D saha, interpolasyon, işaretler | `src/render/pitch/` | Telefon 30 fps tabanı, dizüstü 60 fps (p95 kare ≤ 33 / 16,7 ms); render maç sonucunu değiştirmez (render açık/kapalı hash eşit) | — |
| A5-27 | ui/screens: maç ekranı, olay akışı, tekrar, maç sonu istatistik + "neden" | `src/ui/screens/` | İstatistik ekranındaki her sayı `events`'ten türetilir (1 000 maçta fark 0); tekrar kaydırmasında aynı olay sırası; Playwright 2 çözünürlük | — |

**5D — Performans ve uzun koşu ön kapısı**

| Paket | Prompt başlığı | Dosya grubu | Sayısal kabul testi | Kapı |
|---|---|---|---|---|
| A5-28 | tests/performance: hızlı model benchmark + 1 000+ sezon ilk koşu ve referans dondurma | `tests/performance/`, `tests/simulation/long-run/` | p95 telefon ≤ 15 ms, dizüstü ≤ 5 ms (20 tekrar × 3 koşu medyanı); ilk koşu 200 sezon azaltılmış örneklem (yalnız alarm bandı), sonra Mod A 1 000 sezon; puan dağılımı referansı kalibrasyon özetine dondurulur | G-PERF, G-K10b |

### Otomatik test kriterleri

- 10.000 aynı seed maçı aynı sonucu verir.
- Olay zamanı maç süresi dışında olamaz.
- Gol, şut ve isabetli şut sayıları tutarlı olmalıdır.
- Kırmızı kartlı oyuncu sonraki olaylarda sahada sayılmaz.
- Hızlı model maç başına p95: orta sınıf telefon ≤ 15 ms (p50 ≤ 6 ms), dizüstü ≤ 5 ms (p50 ≤ 2 ms) (PERFORMANS_KAYIT §2.1; K8 tek cihaz profili).
- Uzamsal model toplu maç: telefon ≤ 1,5 sn, dizüstü ≤ 0,5 sn.
- §9'daki G-K1a, G-K1b, G-K2, G-K3a–d, G-K4, G-K5, G-K6b, G-K7, G-K10a, G-K11 ve G-PERF kapıları geçer (her biri kabul bandında; alarm bandı dışı → aşama tamamlanmaz).
- Kayıtlı olay dizisi baştan sona yeniden oynatılabilir.
- Önceki aşamaların testleri %100 geçer.

### Codex denetim noktası

- Maç motoru giriş/çıkış sınırını ve deterministik akışı denetle.
- İstatistiklerin olay kaydından hesaplandığını doğrula.
- Maç sonucunun doğrudan “güç puanından” üretilmediğini kontrol et.

### Gurkan testi

- Bir maç başlat, sahada oyuncuların hareketini izle.
- Pas, şut, gol ve kart olaylarını kaydırarak tekrar oynat.
- Maç sonrası istatistiklerin gördüğü olaylarla uyuştuğunu doğrula.

### Büyüklük ve risk

- Paket boyutu: S; XL/L paket: 0.
- Riskler: futbol hissinin zayıf olması, simülasyon performansı, olay çeşitliliği.

## Aşama 6 — Transfer ve scout

### Kapsam

**Dahil**

- Oyuncu arama ve scout görevleri.
- Bilgi aralığı ve güven.
- Teklif, maaş, prim ve basit pazarlık.
- Transfer yarışı ve oyuncu ilgi puanı.
- Kiralık ve temel satın alma opsiyonu.

**Hariç**

- Çok katmanlı menajer pazarlığı.
- Gelişmiş ajan ağı.
- Sınırsız global oyuncu pazarı.
- Gerçek futbolcu verisi.

### Çıktılar

- `src/sim/transfer/negotiation/`, `src/sim/transfer/contract/`, `src/sim/transfer/loan/`, `src/sim/transfer/clauses/`
- `src/sim/ai/scouting/`, `src/sim/ai/transfer-market/` (pazar ve rakip teklif sırası; YZ karar mantığı Aşama 9)
- `src/ui/screens/` (oyuncu arama, scout görevi, teklif, sözleşme)
- `tests/transfers/`

V0.1 kapsamı (§2.2): opsiyonsuz kiralık; satın alma opsiyonu V0.2, menajer çok turlu pazarlığı V0.3. Aşağıdaki "Kapsam" listesindeki "temel satın alma opsiyonu" V0.2'de açılacak şema alanı olarak yer alır, V0.1 arayüzünde gösterilmez.

### Claude iş paketleri

| Paket | Prompt başlığı | Dosya grubu | Sayısal kabul testi | Kapı |
|---|---|---|---|---|
| A6-01 | sim/transfer/negotiation: teklif veri + bütçe/maaş doğrulaması | `src/sim/transfer/negotiation/` | Bütçeyi aşan teklif reddedilir veya onay ister (10/10 senaryo); maaş tavanı ihlali tescili engeller | — |
| A6-02 | sim/transfer/negotiation: oyuncu ilgi puanı (para, rol, itibar) | `src/sim/transfer/negotiation/` | İlgi 0–100; para sabitken rol/itibar farkı kararı değiştirebilir (TEST_PLANI §7.3 örnekleri, 5/5) | — |
| A6-03 | sim/transfer/contract: sözleşme, maaş, prim + defter olayı | `src/sim/transfer/contract/` | Bonservis + maaş satırları aynı işlem kimliğiyle defterde (%100); negatif sözleşme süresi 0 (1 000 transfer) | — |
| A6-04 | sim/transfer: pencere + tescil kuralları (2 pencere, A2-07 takvimi) | `src/sim/transfer/contract/` | Pencere dışı tescil 0; kadro 24 üstüne tescil 0 | — |
| A6-05 | sim/transfer/loan: opsiyonsuz kiralık | `src/sim/transfer/loan/` | Bitiş tarihi zorunlu; dönüşte oyuncu ana kulüp kadrosunda (%100, 500 kiralık) | — |
| A6-06 | sim/ai/transfer-market: eşzamanlı teklif yarışı, deterministik sıra | `src/sim/ai/transfer-market/` | Aynı seed → aynı kazanan (%100, 1 000 senaryo); kullanıcı hedeflerinin ≈ %30'unda rakip teklif (TASARIM C, ± 10 puan) | — |
| A6-07 | sim/ai/scouting: scout görevi ve rapor | `src/sim/ai/scouting/` | Görev süresi arttıkça aralık daralır (monoton); scout raporu gizli özellik değerini ham olarak açmaz (sızıntı 0) | — |
| A6-08 | ui/screens: transfer ve scout ekranları | `src/ui/screens/` | Teklif akışı ≤ 4 ekran; Playwright 2 çözünürlük | — |

### Otomatik test kriterleri

- Kulüp bütçesini aşan teklif reddedilir veya onay gerektirir.
- Maaş tavanı aşıldığında tescil engellenir.
- Aynı oyuncuya eşzamanlı tekliflerde karar sırası deterministiktir.
- Oyuncu ilgi puanı 0–100 aralığındadır.
- Scout güveni arttıkça tahmin aralığı genişleyemez.
- Kiralık sözleşme bitiş tarihi zorunludur.
- Transfer ücreti ve maaş defteri aynı işlem kimliğiyle kaydedilir.
- 1.000 transfer simülasyonunda negatif sözleşme süresi: 0.

### Codex denetim noktası

- Transfer onayında nakit ve yıllık maaş yükünün birlikte kontrolünü denetle.
- Oyuncu gizli bilgisinin YZ teklif mantığına sızmadığını incele.
- Kiralık bitişi ve opsiyon senaryolarını denetle.

### Gurkan testi

- Bir oyuncuyu scout'a ver, rapor aralığının daralmasını gör.
- Bir oyuncuya teklif ver ve başka kulübün yarışa katıldığını gör.
- Oyuncunun para dışında rol ve itibarla karar verebildiğini doğrula.

### Büyüklük ve risk

- Aşama kapsam tahmini: L; S paketlere bölündü, L paket sayısı 0.
- Riskler: YZ'nin anlamsız transferleri, ücret enflasyonu, bilgi sızıntısı.

## Aşama 7 — Antrenman ve gelişim

### Kapsam

**Dahil**

- Haftalık antrenman şablonu.
- Bireysel çalışma ve takım antrenmanı.
- Antrenör uzmanlığı.
- Kondisyon, yük, yorgunluk ve sakatlık riski.
- Yaş, CA/PA, maç süresi ve gelişim.

**Hariç**

- Günlük ayrıntının her oyuncu için zorunlu yönetimi.
- Çok katmanlı psikolojik danışmanlık.
- Gerçek hayattaki antrenman verisi.

### Çıktılar

- `src/sim/training/weekly-plan/`, `src/sim/training/load/`, `src/sim/training/development/`
- `src/sim/youth/intake/`, `src/sim/youth/generation/`
- `src/sim/world/retirement/`
- `src/ui/screens/` (haftalık plan, gelişim raporu)
- `tests/training/`

### Claude iş paketleri

| Paket | Prompt başlığı | Dosya grubu | Sayısal kabul testi | Kapı |
|---|---|---|---|---|
| A7-01 | sim/training/weekly-plan: 8 seans tipi + yoğunluk | `src/sim/training/weekly-plan/` | 8 seans tipi (TASARIM G.6); Fiziksel seans yükü 1,35; aynı plan + seed aynı yük (%100) | — |
| A7-02 | sim/training/load: yük → kondisyon ve sakatlık riski (K5) | `src/sim/training/load/` | Dinlenme ek antrenmandan fazla yorgunluk üretmez; yüksek pres + tempo 4–6 haftada sakatlık riski +%20 (± 5 puan, 2 000 oyuncu-sezon) | G-K5 |
| A7-03 | sim/training/development: yaş eğrisi + 38 aktif hafta (K9) | `src/sim/training/development/` | Hafta 39–46 antrenman gelişimi 0; haftalık katsayı ×46/38 = ×1,21; yıllık CA artışı hedefleri OYUNCU_KARAKTERI yaş tablosunun ± %5'i; CA ≤ PA (%100); haftalık değişim ≤ ± 1,0 CA | G-K9 |
| A7-04 | sim/training: antrenör uzmanlığı (4 kategori) | `src/sim/training/development/` | Uzmanlık etkisi yalnız ilgili kategoriye (yan etki 0, 1 000 oyuncu) | — |
| A7-05 | sim/training: taktik antrenman → tanışıklık (A4-04 durumunu besler) | `src/sim/training/weekly-plan/` | Taktik seansı oranı arttıkça tanışıklık artışı monoton; tavan 100 | — |
| A7-06 | sim/youth/intake: sezon sonu genç alımı | `src/sim/youth/intake/`, `src/sim/youth/generation/` | Kulüp başına 3–5 genç; PA ortalaması tesis seviyesiyle monoton; 20 sezonda nüfus başlangıcın ± %5'i | — |
| A7-07 | sim/world/retirement: yaşlanma ve emeklilik | `src/sim/world/retirement/` | 20 sezon testinde yaş grubu dağılımı hedefin ± 7 puanı; 40 yaş üstü aktif oyuncu 0 | — |
| A7-08 | ui/screens: haftalık plan, asistana devir, gelişim raporu | `src/ui/screens/` | Asistan planı yük sınırını aşmaz (100 rastgele kadro); her gelişim raporunda ≥ 1 neden | — |

### Otomatik test kriterleri

- CA hiçbir zaman PA'yı aşamaz.
- Tek haftada gelişim değişimi en fazla ±1,0 CA eşdeğeri.
- Dinlenme, aynı yükte ek antrenmandan daha fazla yorgunluk üretmez.
- Aşırı yükte sakatlık riski düşük yükün altına inmez.
- Aynı oyuncu ve plan aynı seed'de aynı gelişimi verir.
- Antrenör uzmanlığı etkisi yalnız ilgili alanlara uygulanır.
- 20 sezonluk testte yaş grubu dağılımı hedefin ±7 puanında kalır.
- Her gelişim raporu en az 1 etkili neden gösterir.

### Codex denetim noktası

- Gelişim ve maç performansı arasında çift sayım olup olmadığını denetle.
- Yaşlanma, sakatlık ve antrenman etkilerini uç yaşlarda incele.
- Genç gelişimin sınırsız büyüme üretmediğini kontrol et.

### Gurkan testi

- Haftalık planı değiştir, yük ve kondisyon etkisini gör.
- Genç oyuncuya dakika ver ve sezon sonunda gelişim raporunu incele.
- Asistana devredince güvenli ve anlaşılır plan oluştuğunu gör.

### Büyüklük ve risk

- Aşama kapsam tahmini: L; S paketlere bölündü, L paket sayısı 0.
- Riskler: gençlerin aşırı hızlı gelişmesi, antrenmanın angaryaya dönüşmesi, sakatlık sıklığı.

## Aşama 8 — Finans ve kulüp yönetimi

### Kapsam

**Dahil**

- Nakit akışı, gelir ve gider kalemleri.
- Maaş, transfer taksidi, prim, borç ve faiz.
- Yönetim hedefleri ve güven.
- Taraftar, stadyum kapasitesi ve maç günü geliri.
- Temel mali kriz uyarısı.

**Hariç**

- Gelişmiş sponsorluk pazarlığı.
- Tesis inşa simülasyonunun tüm ayrıntısı.
- İflasın hukuki/kurumsal karmaşık senaryoları.
- Gerçek para veya mikro ödeme.

### Çıktılar

- `src/sim/economy/ledger/`, `src/sim/economy/budgets/`, `src/sim/economy/debt/`, `src/sim/economy/sponsorship/` (V0.1'de tek ana sponsor)
- `src/sim/ai/club/` (yönetim kurulu hedefi, güven, kovulma kararı)
- `src/ui/screens/` (finans, yönetim)
- `tests/finance/`

### Claude iş paketleri

| Paket | Prompt başlığı | Dosya grubu | Sayısal kabul testi | Kapı |
|---|---|---|---|---|
| A8-01 | sim/economy/ledger: gelir/gider defteri | `src/sim/economy/ledger/` | Nakit = defter toplamı (fark 0 kr, 20 sezon × 24 kulüp); kayıtsız hareket 0 | — |
| A8-02 | sim/economy: gelir kalemleri (yayın %50/%30/%20, maç günü, ana sponsor) | `src/sim/economy/budgets/`, `src/sim/economy/sponsorship/` | Yayın havuzu dağıtımı toplamı havuza eşit; bilet geliri kapasite ve taraftar memnuniyetiyle monoton | — |
| A8-03 | sim/economy: gider kalemleri (maaş haftalık, taksit, prim) | `src/sim/economy/budgets/` | Transfer taksidi vadesinde ödenir (%100); maaş bütçesi haftalık yansır | — |
| A8-04 | sim/economy/debt: kredi, faiz, kriz uyarısı + tek kademeli müdahale | `src/sim/economy/debt/` | Faiz hesabı elle hesaplanmış 5 senaryoyla eşit; negatif projeksiyonda uyarı (%100) | — |
| A8-05 | sim/economy/budgets: haftalık ve sezonluk projeksiyon | `src/sim/economy/budgets/` | Projeksiyon ile gerçekleşen sezon sonu nakit farkı transfersiz senaryoda ≤ %5 | — |
| A8-06 | sim/ai/club: yönetim hedefi, güven, kovulma (A, R) | `src/sim/ai/club/` | Güven 0–100; kovulma oranı 0–2/kulüp-sezon (TEST_PLANI §9.3) | — |
| A8-07 | ui/screens: finans ve yönetim ekranı | `src/ui/screens/` | Transfer, maaş, bilet gelirleri ayrı satır; yeni transferin haftalık nakit etkisi görünür | — |
| A8-08 | tests/finance: 20 sezon ekonomi eşikleri | `tests/finance/` | İflas %0–2/sezon; yıllık gelir enflasyonu %0–12; aşımda CI hatası | — |

### Otomatik test kriterleri

- Her finans hareketi gelir veya gider olarak deftere yazılır.
- Nakit bakiyesi işlem defteri toplamına eşittir.
- Transfer taksitleri doğru haftada ödenir.
- Maaş bütçesi haftalık olarak yansıtılır.
- Maaş tavanı ihlalinde tescil engellenir.
- 20 sezon testinde iflas oranı sezon başına yaklaşık %0–2.
- Yıllık gelir enflasyonu hedef aralığı %0–12; aşımda CI hatası.
- Bütçe taşması CI hatası üretir.

### Codex denetim noktası

- Defter toplamları ve nakit akışı bağımsız hesapla doğrula.
- Zengin kulübün sürekli sınırsız büyümesini test et.
- Borç, maaş ve transfer taksitlerinin aynı işlemde unutulmadığını incele.

### Gurkan testi

- Transfer, maaş ve bilet gelirlerini kulüp finans ekranında ayrı gör.
- Yeni transferin sezonluk maliyeti ve haftalık nakit etkisini incele.
- Negatif projeksiyon oluştuğunda yönetim uyarısı ve karar seçenekleri gör.

### Büyüklük ve risk

- Aşama kapsam tahmini: L; S paketlere bölündü, L paket sayısı 0.
- Riskler: enflasyon, borç sarmalı, küçük kulüpler için erişilemez büyüme.

## Aşama 9 — YZ kulüpler

### Kapsam

**Dahil**

- Transfer, satış, teknik direktör, taktik ve antrenman YZ kararları.
- YZ kişilikleri.
- Rakip analizi ve karşı önlem.
- YZ kulüplerinin oyuncu yokken faaliyet göstermesi.
- Karar neden günlüğü.

**Hariç**

- İnsan oyuncu davranışını taklit eden gizli hile.
- Sınırsız arama ve tüm pazarın anlık analizi.
- Çok oyunculu rakip davranışı.

### Çıktılar

- `src/sim/ai/club/` (kulüp kişiliği, kadro ihtiyacı, satış, finans kararları)
- `src/sim/ai/manager/` (TD arketipi, maç taktiği, rakip analizi ve karşı plan, antrenman planı)
- `src/sim/ai/transfer-market/`, `src/sim/ai/scouting/` (hedef puanlama; yalnız scout/görünür bilgi)
- `src/sim/world/daily-step/` (YZ karar tetikleri; kullanıcı yokken dünya akışı)
- `tests/ai/`

### Claude iş paketleri

Aşama 9’un kapsamı 13 adet S pakete bölünür. Kural: YZ ve kullanıcı aynı kural tablolarını kullanır; YZ yalnız görünür ve scout bilgisine erişir (gizli özellik ham değeri yasak). V0.1'de 3 TD arketipi (§2.2 K satırı).

| Paket | Prompt başlığı | Dosya grubu | Sayısal kabul testi | Kapı |
|---|---|---|---|---|
| A9-01 | sim/ai/club: kulüp kişiliği + 3 TD arketipi parametre dosyası | `src/sim/ai/club/`, `src/sim/ai/manager/` | Her arketipin karar ağırlıkları toplamı 1; 3 arketip çift çift en az 1 ağırlıkta ≥ 0,15 fark | — |
| A9-02 | sim/ai/club: kadro ihtiyaç analizi (pozisyon derinliği) | `src/sim/ai/club/` | 24 kulüpte ihtiyaç listesi deterministik (%100); 20 sezonda tek pozisyon yığılması kulüplerin < %5'inde | — |
| A9-03 | sim/ai/transfer-market: transfer hedef puanlama | `src/sim/ai/transfer-market/` | Gizli özellik ham değerine erişim 0 (statik import denetimi + çalışma zamanı izleme); puan 0–100 | — |
| A9-04 | sim/ai/transfer-market: teklif döngüsü (pencere içinde, tetikli) | `src/sim/ai/transfer-market/` | V0.1 yaz penceresinde ≈ 60–90 transfer (100 seed ortalaması); gerekçesiz transfer 0; 20 sezonda geçersiz transfer kaydı 0 | — |
| A9-05 | sim/ai/club: satış ve sözleşme yenileme | `src/sim/ai/club/` | Her pencere sonunda 24/24 kulüp kadrosu 20–24 | G-K8 |
| A9-06 | sim/ai/club: YZ finans kararları | `src/sim/ai/club/` | 20 sezonda iflas %0–2/sezon; maaş/gelir oranı kulüp bütçe kuralını aşmaz | — |
| A9-07 | sim/ai/club: TD kovma ve işe alma | `src/sim/ai/club/` | Kovma 0–2/kulüp-sezon; kötü seri senaryosu (8 maç galibiyetsiz) yeniden üretilebilir ve deterministik | — |
| A9-08 | sim/ai/manager: maç taktiği seçimi (arketip + kadro) | `src/sim/ai/manager/` | 20 sezonda ≥ 6 etkin taktik kümesi (TEST_PLANI §11.6); tek taktik kümesi payı ≤ %35 | — |
| A9-09 | sim/ai/manager: rakip analizi + karşı plan (`teamBehaviorMetrics`, son 5 maç) | `src/sim/ai/manager/` | Karşı plan bonusu ≤ `ai.counterCap` 0,06; kullanıcı aynı planı 5 maç tekrar edince YZ karşı plan seçim oranı tekrar etmediği duruma göre ≥ 2 kat (2 000 senaryo); K6 matrisi (A4-06) dışında gizli bonus 0 | G-K6b |
| A9-10 | sim/ai/manager: markaja adaptasyon (K6) | `src/sim/ai/manager/` | Markajlı yıldızı kanada kaydırma olasılığı 3–4 maç içinde +%30 (± 5 puan, 2 000 senaryo); kayma sonrası markaj kazancı −%12…−%18 | G-K6c |
| A9-11 | sim/ai/manager: YZ antrenman + genç dakikası | `src/sim/ai/manager/` | Yük sınırı ihlali 0; 21 yaş altı oyuncu dakikası 20 sezon ortalamasında kulüp başına ≥ 600 dk/sezon | — |
| A9-12 | sim/ai: karar günlüğü (neden kodları) | `src/sim/ai/club/`, `src/sim/ai/manager/` | Her YZ kararının neden kodu var (%100); günlük boyutu sezon başına ≤ PERFORMANS_KAYIT arşiv bütçesi | — |
| A9-13 | tests/ai: 4 bot profili (pasif, makul, agresif, finans-riskçi) + performans | `tests/ai/` | 4 profil × 20 sezon tamamlanır; profiller kadro/finans metriklerinde istatistiksel ayrışır (p < 0,01); YZ günlük adımı telefon p95 ≤ 6 ms (PERFORMANS_KAYIT §2.2) | G-PERF |

### Otomatik test kriterleri

- YZ aynı bilgi ve kurallara uyar.
- 20 sezon simülasyonunda geçersiz transfer kaydı: 0.
- Tek pozisyona kadro yığılması, kulüplerin %5'inden azında görülür.
- Kişilik grupları arasında karar profili istatistiksel olarak ayrışır.
- YZ taktik çeşitliliğinde en az 6 etkin taktik kümesi bulunur.
- YZ kovma oranı sezonda kulüp başına 0–2 aralığında kalır.
- Karar günlüğünde gerekçesiz transfer oranı: 0.
- Simülasyon performansı hedef bütçeyi aşarsa CI hata verir.

### Codex denetim noktası

- YZ'nin gizli oyuncu verisini kullanmadığını ve kuralları aşmadığını denetle.
- Kişiliklerin yalnız kozmetik olup olmadığını istatistiklerle incele.
- Kötü seri ve finansal kriz eşiklerini yeniden üretilebilir senaryolarla test et.

### Gurkan testi

- Pasif, makul, agresif ve finans-riskçi botlarla sezon ilerlet.
- Botların farklı kadro ve mali kararlar verdiğini gör.
- Rakibin taktiğe karşı önlem aldığını maç raporunda nedenleriyle gör.

### Büyüklük ve risk

- Paket boyutu: S; XL/L paket: 0.
- Riskler: YZ'nin anlamsız transferleri, karar maliyeti, oyuncuya hile hissi.

## Aşama 10 — Uzun sezon testleri ve denge

### Kapsam

**Dahil**

- 20 sezonluk dünya simülasyonu.
- Ekonomi, oyuncu nüfusu ve rekabet dengesi.
- Maç motoru kalibrasyonu.
- Kayıt dayanıklılığı ve performans.
- Hata ayıklama araçları ve denge paneli.

**Hariç**

- Yeni kıtalar ve liglerin sınırsız büyümesi.
- Tam içerik yerelleştirmesi.
- Üretime hazır çevrim içi servisler.

### Çıktılar

- `tests/simulation/long-run/`
- `tests/performance/`
- `tests/persistence/`
- `tests/golden/<simVersion>/`
- `tools/balance-panel/` (depo kökü; `src/` dışında, üretim verisine yazmaz)
- `docs/DENGE_RAPORU.md` (ilk denge ve kapı raporu)

### Claude iş paketleri

Aşama 10’un kapsamı 12 adet S pakete bölünür. Bu aşama yeni oyun sistemi eklemez; yalnız uzun koşu, kapı ve araç işidir.

| Paket | Prompt başlığı | Dosya grubu | Sayısal kabul testi | Kapı |
|---|---|---|---|---|
| A10-01 | tests/simulation/long-run: başsız 20 sezon sürücüsü | `tests/simulation/long-run/` | 100 seed × 20 sezon %100 tamamlanır; her kulüp 20 sezon sonunda geçerli lig kaydında | — |
| A10-02 | tests/simulation/long-run: metrik toplayıcı (lig, ekonomi, nüfus, transfer, YZ taktik) | `tests/simulation/long-run/` | TEST_PLANI §11.2–§11.6 metriklerinin %100'ü sezon başına kaydedilir | — |
| A10-03 | tests/simulation/long-run: 1 000+ sezon Mod A + Mod B (T6) | `tests/simulation/long-run/` | Mod A 1 000 × 264 maç, Mod B 1 000 × ≈ 287 maç; TEST_PLANI §23.2 eşikleri; A5-28'de dondurulan referanstan şampiyon puanı ± 2, son sıra ± 2, puan SS ± 1,0 | G-K10b |
| A10-04 | tests/simulation/long-run: nüfus, yaş, emeklilik dengesi | `tests/simulation/long-run/` | Oyuncu nüfusu başlangıcın ± %5'i; yaş grubu dağılımı ± 7 puan | — |
| A10-05 | tests/simulation/long-run: ekonomi dengesi | `tests/simulation/long-run/` | İflas %0–2/sezon; yıllık gelir enflasyonu %0–12; zengin kulübün sınırsız büyümesi yok (nakit sıralamasında ilk kulübün payı 20 sezonda TEST_PLANI §11.3 sınırında) | — |
| A10-06 | tests/simulation/long-run: rekabet dengesi ve "küçükten büyüğe" yolu | `tests/simulation/long-run/` | 10 sezonda ≥ 4 farklı şampiyon (TEST_PLANI §11.2); lig gol ortalaması 2,95–3,05 hedefinin ± 0,25 alarm bandında; ΔE = 400 zayıf galibiyeti %5–10 korunur | G-K11 |
| A10-07 | tests/persistence: kayıt dayanıklılığı, bozulma, göç, kota | `tests/persistence/` | 1 000 yükle/kaydet turunda veri kaybı 0; 10 bozulma senaryosunun 10'u geri yüklenir; şema göçü 20 sezonluk kayıtta başarılı | — |
| A10-08 | tests/performance: CI performans regresyonu | `tests/performance/` | 3 koşu medyan p95 bütçe içinde; ana dala göre > %20 yavaşlama hata, %10–20 uyarı; bir sezon telefon ≤ 15 sn; 20 sezon bot testi telefon ≤ 6 dk, dizüstü ≤ 2 dk | G-PERF |
| A10-09 | tests/golden: dünya golden (20 dünya × 20 sezon, gece) + kapı raporu üreteci | `tests/golden/<simVersion>/` | Parametre değişmeden hash farkı 0; değişince kapı raporu (ESKİ → YENİ, §6.2, §6.6, T1–T9, gol kalıbı) üretilmeden birleştirme yok | G-K10c |
| A10-10 | tools/balance-panel: salt okunur denge paneli + parametre fark raporu | `tools/balance-panel/` | Panel kayıt dosyasına yazma girişimi 0 (test); bir parametre değişiminde fark raporu tüm §9 kapılarını listeler | — |
| A10-11 | store + ui: seed paylaşımı ve hata raporu (seed + `simVersion`) | `src/store/export/`, `src/ui/screens/` | Paylaşılan seed ile kritik maç olay dizisi hash eşit (%100, 50 maç) | — |
| A10-12 | docs/DENGE_RAPORU.md: ilk denge raporu + TEST_PLANI §21 sürüm kapısı listesi | `docs/DENGE_RAPORU.md` | §9'daki tüm kapıların durumu (planlandı/çalıştırıldı/geçti/kaldı) ve ölçülen değeri; telif çakışma denetimi raporu imzalı | Tümü |

### Otomatik test kriterleri

- En az 100 seed için 20 sezon tamamlanır.
- Lig başına gol ortalaması hedef ±0,25 gol/maç içinde kalır.
- Sezonluk iflas oranı yaklaşık %0–2 aralığındadır.
- Oyuncu nüfusu başlangıca göre ±%5 içinde kalır.
- Her kulüp için 20 sezon sonunda geçerli lig kaydı bulunur.
- Kayıt yükle/kaydet döngüsü 1.000 turda veri kaybı üretmez.
- 100 sezonluk toplu arka plan simülasyonu hedef süreyi aşmaz.
- 1 000+ sezon hızlı model koşusu (Mod A + Mod B) TEST_PLANI §23.2 eşiklerinde (G-K10b); golden-seed + sürüm kapısı yeşil (G-K10c).
- §9'daki tüm kapılar "geçti" durumunda; "planlandı" veya "kaldı" durumunda kapı varken V0.1 paylaşılmaz.
- Tüm önceki aşama testleri geçer.

### Codex denetim noktası

- Golden-seed karşılaştırmalarını ve metrik sapmalarını gözden geçir.
- Oyuncu, kulüp ve ekonomi kayıtlarında sürüm göçünü incele.
- Performans profili ve bellek kullanımı eşiklerini doğrula.
- Denge panelinde üretim verisine yanlışlıkla yazılma riski olmadığını kontrol et.

### Gurkan testi

- 20 sezon simüle et ve lig, ekonomi, oyuncu nesilleri raporunu aç.
- Eski yıldızların emekli olduğunu, genç oyuncuların geldiğini gör.
- Bir seed'i paylaşarak aynı kritik maç olayını yeniden oynat.
- Denge panelinde bir parametreyi değiştirip fark raporunu incele.

### Büyüklük ve risk

- Paket boyutu: S; XL/L paket: 0.
- Riskler: uzun dönem ekonomi sapması, kayıt göçü, maç istatistiği tekrarı.

## 4. Sürüm matrisi (KANONİK)

Bu tablo sürüm kapsamının **tek kanonik kaynağıdır**. `DUNYA.md` §4.1, `TASARIM_KULUP.md` Ek A ve `TASARIM.md` "V0.1 kapsamı" alt başlıkları sayı ve sürüm atamasını buradan alır; çelişki olursa bu tablo geçerlidir.

**Sayım kuralı:** Oyuncu kaydı = kulüp × 22 (kadro ortalaması) + serbest/akademi havuzu (kulüp oyuncusunun ≈ %11,4'ü; K8'deki 60 / 528 oranı). Aralık, kadro 20–24 ile hesaplanır. Ülke lig boyları DUNYA.md §2'deki tam yapıdır; Veyruna V0.8'e kadar küçültülmüş 12 + 12 kalır.

### 4.1 Ölçek

| Sürüm | Etkin ülke | Lig | Kulüp | Oyuncu kaydı | Turnuva |
|---|---|---:|---:|---|---|
| **V0.1** | 1: Veyruna | 2 (12 + 12) | **24** | **≈ 600 (540–640)** | Ulusal kupa (24 takım, 23 maç) |
| V0.2 | 2: + Oskelith (14 + 14) | 4 | 52 | ≈ 1 270 (1 170–1 380) | 2 ulusal kupa, Süper Kupa, baraj, play-off |
| V0.3 | 2 | 4 | 52 | ≈ 1 270 (1 170–1 380) | + ilk kıta turnuvası (8 takım: her ülkeden lig 1–3 ve kupa şampiyonu; çakışmada sıradaki lig takımı) |
| V0.4 | 4: + Namaruq (18 + 18), Eltavren (16 + 16) | 8 | 120 | ≈ 2 940 (2 700–3 180) | Kıta turnuvası 16 takım |
| V0.5 | 4 | 8 | 120 | ≈ 2 940 (2 700–3 180) | Değişmez (derinlik sürümü) |
| V0.6 | 6: + Qorvassa (12 + 12; alt lig boyu DUNYA'da tanımsız, 12 varsayımı), Ildemora (16 + 16) | 12 | 176 | ≈ 4 310 (3 960–4 660) | İkinci kıta turnuvası (iki kıta) |
| V0.7 | 8: + Tazhiren (14 + 14), Ulveth (16 + 16) | 16 | 236 | ≈ 5 780 (5 310–6 250) | Kıta elemeleri ve kıta sıralaması (katsayı) |
| V0.8 | 8; Veyruna tam yapı (16 + 16) | 16 | 244 | ≈ 5 980 (5 490–6 470) | + kulüpler dünya kupası, kıtalar arası takvim |
| V0.9 | 8 | 16 | 244 | ≈ 5 980 | Değişmez (denge sürümü) |
| V1.0 | 8 | 16 | 244 | ≈ 5 980 | Tümü |

PERFORMANS_KAYIT'taki "20 lig / 500 kulüp / ≈ 12 000 oyuncu" genişleme senaryosu bir **ölçek eğrisi tahminidir**, bir sürüm değildir; V1.0 (244 kulüp) bu senaryonun altında kalır. V0.2 ve sonrası için maçsız gün bütçesi ilk tahmin olarak kulüp sayısıyla doğrusal ölçeklenir (telefon ≈ 25 ms × kulüp / 24; ör. V0.2 ≈ 55 ms, V0.4 ≈ 125 ms) ve her sürüm kapısında gerçek cihazda yeniden ölçülür; hızlı model maç bütçesi (telefon p95 ≤ 15 ms) sürümden bağımsızdır.

### 4.2 Sistem listesi

| Sürüm | Eklenen / derinleşen sistemler | Giriş kapısı | Çıkış kapısı (bağlı test) |
|---|---|---|---|
| **V0.1** | §2.2 tablosunun "V0.1 minimum" sütunu: A–T sistemlerinin asgari hâli, hızlı + uzamsal maç modeli (üstten 2D), 3 YZ arketipi, IndexedDB kayıt + dışa aktarma | §7 Aşama 1 → 2 onayı | Aşama 10 tamam; §9 kapılarının tamamı "geçti"; §7 "Aşama 10 → V0.1 paylaşımı" |
| V0.2 | Oskelith; maaş tavanı, baraj, play-off, Süper Kupa; satın alma opsiyonlu kiralık; TD lisansı ve iş başvurusu; scout bölge ağı; ince taktik talimatları (pres tetikleyicileri, blok, ofsayt tuzağı, faz editörü, tahmin önizlemesi); serbest vuruş ve taç rutinleri; kenar talimatı ve maç içi tek parametre/oyuncu talimatı; rol eğitimi, pozisyon öğrenme, 3 ek seans; tıbbi ekip; takım toplantısı; 6 YZ arketipi + rakip analiz departmanı; amortisman görünümü; 3 sponsor slotu + şart maddeleri; bilet fiyatı ayarı, tesis yükseltme; U19 ve yerel oyuncu kuralı; yönetim vizyonu; maç sonrası hızlı yanıt (3 ton); kaptanlık ve statü sözleri | V0.1 yayımlandı; kayıt göçü V0.1 → V0.2 tasarlandı | §9 kapıları iki ülke ve 3 lig profiliyle yeniden "geçti"; ülke başına 20 sezon bot testi; V0.1 kayıtları göç testinden geçer |
| V0.3 | İlk kıta turnuvası, seyahat maliyeti ve takvim yükü; izometrik saha görünümü; menajer (ajan) çok turlu pazarlığı; VIP, yeni stadyum; faktoring, sahip kredisi, yaptırım kademeleri, tasfiye; isim hakkı sponsorluğu ve sponsor krizi; dünya ödülleri, onur listesi, müze | V0.2 kapısı | Kıta turnuvası ödül havuzu küçük ülke gelirini tek seferde uçurmaz (DUNYA §4.2; 20 sezon testi); izometrik görünümde telefon 30 fps tabanı |
| V0.4 | Namaruq ve Eltavren; uluslararası transfer ve dış pazar scout'u; ülke kuralı çeşitliliği (genç oyuncu kuralları, gelir dağılımları) | V0.3 kapısı | 4 ülke × 20 sezon; ülke kültür farkı gol/stil metriklerinde ölçülür; 120 kulüpte performans bütçesi |
| V0.5 | Derinlik: takım içi ilişki ağı ve klikler; genel kurul, protesto; söz verme, söylenti, tam basın toplantısı; akademi felsefesi ve akademi itibarı; kiralık ağları | V0.4 kapısı | Her yeni sistem için girdi → karar → sonuç testi (SISTEM_ILISKILERI); tüketilmeyen ayar 0 |
| V0.6 | Qorvassa (üç devreli lig + şampiyonluk/koruma grubu formatı) ve Ildemora; ikinci kıta | V0.5 kapısı | Yeni lig formatları için fikstür testleri; 176 kulüp performans ölçümü |
| V0.7 | Tazhiren ve Ulveth; kıta elemeleri ve kıta sıralaması | V0.6 kapısı | 8 ülke × 20 sezon; kıta sıralaması sürekli tek ülkede kilitlenmez |
| V0.8 | Kulüpler dünya kupası, kıtalar arası takvim; Veyruna tam yapıya (16 + 16) geçer | V0.7 kapısı | Takvim çakışması 0; V0.7 kayıtlarının göçü (Veyruna 12 → 16 lig büyümesi) |
| V0.9 | 15–20 sezon denge ve içerik genişletmesi (tam ölçek) | V0.8 kapısı | 1 000+ sezon ve 20 sezon testleri tam ölçekte; DENGE_RAPORU güncel |
| V1.0 | Onaylı dünya, tüm sürümlerden kayıt göçü, erişilebilirlik, performans hedefleri; isteğe bağlı Tauri sarmalı | V0.9 kapısı | TEST_PLANI §21 listesi tam; Gurkan son onayı |

Her sürümün çıkış kapısında §9 kapıları yeni ölçekte yeniden koşulur; `simVersion` artar ve golden yenilenir (TEST_PLANI §22).

## 5. Aşamalar arası bağımlılık

```mermaid
flowchart TD
    A1["1. Araştırma + GDD"] --> A2["2. Dünya + lig + veri"]
    A2 --> A3["3. Oyuncu + kadro"]
    A3 --> A4["4. Taktik motoru"]
    A4 --> A5["5. Oynanabilir maç"]
    A3 --> A6["6. Transfer + scout"]
    A5 --> A7["7. Antrenman + gelişim"]
    A6 --> A8["8. Finans + yönetim"]
    A7 --> A8
    A5 --> A9["9. YZ kulüpler"]
    A6 --> A9
    A7 --> A9
    A8 --> A9
    A9 --> A10["10. Uzun sezon + denge"]
    A2 --> A10
    A5 --> A10
```

## 6. “Çalışanı bozma” kuralı

Her aşama sonunda:

- Önceki aşamanın otomatik testleri çalışır.
- Önceki aşamaya ait kullanıcı akışı elle tekrar edilir.
- Seed'li golden testleri karşılaştırılır.
- Veri şeması değiştiyse göç testi geçer.
- Performans bütçesi aşılmadığı doğrulanır.
- Bir önceki aşamada çalışan özellik, yeni kapsam yüzünden sessizce kaldırılmaz.
- Test başarısızsa yeni aşama tamamlanmış sayılmaz.
- Kırılan test için hata raporunda seed ve sürüm bulunur.

## 7. Gurkan onayı kapıları

| Kapı | Onaydan önce |
|---|---|
| Aşama 1 → 2 | GDD, V0.1 kapsamı ve teknoloji seçimi onaylanır |
| Aşama 2 → 3 | Ülke, lig, kulüp sayısı ve isim politikası onaylanır |
| Aşama 4 → 5 | Taktik seçenekleri ve maç girdisi onaylanır |
| Aşama 5 → 6 | İlk maç oynanabilir; maç motoru hissi ve raporu kabul edilir |
| Aşama 8 → 9 | Ekonomi ve bütçe etkileri kabul edilir |
| Aşama 10 → V0.1 paylaşımı | Uzun sezon, kayıt ve telif testleri geçer |

Gurkan onayı olmadan bir kapının ardındaki kapsam başlatılmaz. Önceki aşamanın kusur düzeltmeleri ve onaylı kapsam içindeki işler devam edebilir.

## 8. İş paketi teslim biçimi

Her Claude iş paketi şu kısa şablona uyar:

- Paket kimliği ve prompt başlığı: (ör. `A5-04 · engine/match/phases: K1 xG (z_xG, a = 0,40) + baskı tablosu`)
- Bağlı kapı (§9) ve durum: (planlandı / sürüyor / çalıştırıldı / geçti / kaldı)
- Örneklem ve seed kümesi:
- Amaç:
- Değişecek dosyalar:
- Değişmeyecek modüller:
- Beklenen çıktı:
- Otomatik test:
- Kabul ölçütü:
- Açık soru:
- Seed veya örnek senaryo:

Bir iş paketinde tek ana amaç bulunur. Birden fazla modül bağımlıysa önce arayüz belirlenir, sonra modüller ayrı paketlere bölünür.

## 9. Sayısal kapılar (KARARLAR K1–K11 → iş paketleri)

Her kapı: bağlayıcı karar, tanımın durduğu belge bölümü, kapıyı üreten paket ve çıktısı, örneklem, geçme eşiği, durum. Eşik dışı sonuç ilgili aşamayı tamamlanmış saydırmaz. İki düzeyli tolerans (TEST_PLANI §6.1): kabul bandı dışı ama alarm bandı içi → CI uyarısı; alarm bandı dışı → hata. **Hiçbir test henüz çalıştırılmadı; tüm kapıların durumu "planlandı"dır.**

| Kapı | Karar | Belge bölümü | Paket → çıktı | Örneklem | Geçme eşiği | Durum |
|---|---|---|---|---|---|---|
| G-K1a | K1 baskı duyarlılığı + xG referansları (T8) | MAC_MOTORU §7.8; TEST_PLANI §6.7 T8 | A5-04 → xG birim testi tablosu; A5-05 → P_block satırı | Deterministik formül, 4 baskı noktası (11 m merkez, Blockers 0,2, nitelikler N = 0,5) + 6 referans nokta | Pressure 0,1 / 0,3 / 0,5 / 0,7 → xG **0,24 / 0,21 / 0,19 / 0,17** (± 0,01); P_block 0,23 / 0,24 / 0,26 / 0,28 (± 0,01); P_isabet\|bloksuz baskıyla kesin monoton azalan; referans noktalar 6 m 0,40, 11 m 0,21, 16 m 0,11, 16 m kanat 0,06, 25 m 0,037, 30 m 0,020 | planlandı |
| G-K1b | K1 şut konumu dağılımı (T9) | MAC_MOTORU §7.8; TEST_PLANI §6.7 T9 | A5-03 → dağılım raporu | ≥ 100 000 şut (≈ 3 500 maç) | Ortalama d = 18,5 ± 0,5 m; θ = 0,41 ± 0,02 rad; KS D ≤ 0,02; y SS dilim başına 6 + 0,15x'in ± %10'u; xG/şut 0,105 ± 0,005 | planlandı |
| G-K2 | K2 tek koşullu şut ağacı | MAC_MOTORU §7.9–§7.10; TEST_PLANI §6.3 | A5-05 → ağaç oranları raporu | 100 000 şut | P(bloksuz) 0,74 ± 0,01; SoT/şut 0,34 ± 0,01; gol\|SoT 0,291 ± 0,01 (ağaç, penaltı hariç; K2 sabit −1,34); xG/şut 0,105 ± 0,005; 29 şut → 3,04 gol (± 0,10); kaleci 8 → 16 kurtarış %67,1 → %71,1 (± 0,7 puan) | planlandı |
| G-K3a | K3 kalibrasyon toleransları | TEST_PLANI §6.2; MAC_MOTORU §12.5 | A5-16 → kalibrasyon özeti (§22.1); A5-23 → uzamsal/hızlı fark raporu | 3 lig profili × 10 000 maç | Kabul / alarm: gol ± 0,10 / ± 0,25; şut ± 1,5 / ± 3; isabet % ± 1,5 / ± 3 puan; korner ± 0,7 / ± 1,5; faul ± 1,5 / ± 3; sarı ± 0,4 / ± 0,8; ev galibiyeti ± 2,5 / ± 5 puan | planlandı |
| G-K3b | K3 + K11 Elo → sonuç tablosu (T5) | TEST_PLANI §6.6; MAC_MOTORU §12.2 | A5-17 → W/D/L tablosu | Her ΔE için 20 000 maç, nötr saha + ev varyantı | Nötr: ΔE 0 → G %38 B %25 M %38; 100 → %50 / %24 / %27 (S ≈ 0,62); **200 → güçlü %60–63, B %20–21, zayıf %17–19 (S=W+D/2’den türetilen S bandı 0,705–0,73; K3 yazılı 0,73–0,76’nın üst ucu bantlarla uyuşmaz)**; **400 → güçlü %78–82, B %13–15, zayıf %5–10 kuyruk (kabul bandı %4–10, dışı alarm; denemelerde %5–7), S bandı 0,845–0,885 (K3 yazılı 0,85–0,87)**; hücre toleransı ± 2,5 (kabul) / ± 5 (alarm); S eşiği TEST_PLANI §6.6 tek kuralıyla W/D/L'den türetilir (bant ± 0,02 kabul / ± 0,04 alarm). Eşit güç + h = 0,20: ev 43–49, ber 18–28, dep 28–34 | planlandı |
| G-K3c | K3 nitelik 8 → 16 (T4) | TEST_PLANI §6.7 T4; MAC_MOTORU §7.10 | A5-18 → ΔxG/ΔElo tablosu (A3-03 ön koşul) | 20 000 maç/senaryo | Tek nitelik ΔElo ≤ +25 (uyarı +40; +100'e yaklaşma hata); tüm rol nitelikleri kaleci ≤ +50, diğer ≤ +45; kaleci ≈ +33 Elo (± 10); 1 G puanı ≈ 12 Elo | planlandı |
| G-K3d | K3 gol kalıbı alarmı + gol dağılımı | TEST_PLANI §6.3, §23.2; MAC_MOTORU §12.7 | A5-21 → tür/bölge histogramı | ≥ 10 000 maç/lig tipi (≈ 30 000 gol) | Tür payı < %45 **ve** tek bölge kalıbı < %15 (iki ayrı ölçüt); negatif binom σ_m = 0,52 kutu farkı ≤ 1,0 puan; varyans/ortalama 1,25–1,55 | planlandı |
| G-K4 | K4 çarpan yığılması (T3) | MAC_MOTORU §8.13; TEST_PLANI §6.7 T3 | A4-05 → birim testi; A5-12 → maç içi denetim | 2⁴ köşe + 10 000 rastgele kombinasyon; 10 000 maç | 0,90 ≤ M_toplam ≤ 1,10 (ihlal 0); uyum ve form 0,96–1,04; seyirci h ile çift sayılmaz (ev gol farkı ≈ +0,3, ≤ +0,4) | planlandı |
| G-K5 | K5 kondisyon ve pres bedeli | MAC_MOTORU §8.6; TAKTIK §14.7 | A4-07 → parametre testi; A5-11 → 90. dk raporu; A7-02 → sakatlık riski | 2 000 maç/profil; 2 000 oyuncu-sezon | 90. dk kondisyon: orta 70–75, yüksek pres + tempo 58–62, derin blok 80–82; yüksek pres 60. dk sonrası sprint/pres etkinliği −%10–14; yüksekte top kazanma +%30–40; kondisyon farkı 12–15 puan; 4–6 haftada sakatlık riski +%20 | planlandı |
| G-K6a | K6 matris statik doğrulama | MAC_MOTORU §9.1; TAKTIK §14.7 | A4-06 → statik rapor | Tam matris (7 × 5) | Hücre \|·\| ≤ 0,08; satır/sütun toplamı \|·\| ≤ 0,005; zayıf baskınlık 0; hücum maximin ≤ +0,01 (mevcut −0,02) | planlandı |
| G-K6b | K6 taktik çifti taraması (T2) + karşı plan | TEST_PLANI §6.7 T2 | A5-20 → maximin/dominans raporu (`dom.py` ölçütüyle); A9-09 → karşı plan raporu | **Her taktik çifti için 10 000 maç**: 7 × 5 plan × 3 kaydırıcı düzeyi = 105 koşul ≈ 1,05 M maç (dizüstü 4 worker ≈ 9 dk, gece koşusu) | Satır/sütun ort. \|S − 0,5\| ≤ 0,02; zayıf baskın plan 0; maximin ≤ +0,01; hücre girdileri ± 0,08; tek çift \|S − 0,5\| > 0,10 → inceleme listesi; YZ karşı plan bonusu ≤ 0,06 | planlandı |
| G-K6c | K6 rakibe özel markaj + YZ adaptasyonu | MAC_MOTORU §9.1.1 | A4-08 → parametre testi; A9-10 → adaptasyon raporu | 2 000 maç; 2 000 YZ senaryosu | Yıldızın topla buluşması −%25…−%35; markajcı kondisyon ek −%8, hücum katkısı −%10…−%15; YZ 3–4 maçta yıldızı kaydırma olasılığı +%30 (± 5 puan); kayma sonrası kazanç −%12…−%18 | planlandı |
| G-K7 | K7 hızlı model olay profili | MAC_MOTORU §11.1, §12.1, §15 | A5-08, A5-09, A5-10, A5-11 → olay profili raporu | 10 000 maç (orta profil) | Zincir 180 ± 10; aksiyon/zincir 4,1 ± 0,2; şut 29 ± 1,5; korner 9,6 ± 0,7; faul 23,5 ± 1,5; sarı 3,5 ± 0,4; kırmızı 0,03–0,20; ofsayt 3,8 ± 0,5; penaltı 0,28 ± 0,05; sakatlık 0,06 ± 0,02/takım-maç; değişiklik 4,5 ± 0,5/takım | planlandı |
| G-K8 | K8 V0.1 ölçeği | PERFORMANS_KAYIT §1; VERI_MODELI §18.2; bu belge §2.1 | A2-04, A2-05, A2-06, A3-09, A9-05 → ölçek testi | 100 dünya seed'i (fikstür 1 000) | 24 kulüp (12 + 12); 22 lig haftası; 264 lig + 23 kupa maçı; kayıt 540–640; kadro 20–24 (%100) | planlandı |
| G-K9 | K9 gelişim takvimi | TASARIM §1/§7; OYUNCU_KARAKTERI gelişim bölümü | A2-07, A7-03 → takvim/gelişim testi | 1 000 oyuncu × 5 sezon | 46 hafta / 322 gün; gelişim yalnız 1–38. hafta (39–46'da 0); haftalık katsayı ×1,21; yıllık hedefler ± %5 | planlandı |
| G-K10a | K10 kaydırıcı ±%25 duyarlılık (T1) | TEST_PLANI §6.7 T1 | A4-02 (ön koşul), A5-19 → duyarlılık eğrileri | Her nokta 10 000 maç | Monoton; \|ΔS\| ≤ 0,04 (≈ ± 33 Elo); > 0,06 "aşırı" alarmı; doğrudan ölçü değişimi > 2 SH | planlandı |
| G-K10b | K10 1 000+ sezon simülasyonu (T6) | TEST_PLANI §23 | A5-28 → ilk koşu + referans dondurma; A10-03 → kapı raporu | Mod A 1 000 × 264 = 264 000 maç; Mod B 1 000 × ≈ 287 ≈ 287 000 maç (erken prototipte 200 sezon, yalnız alarm bandı) | Gol/maç 3,00 ± 0,10 (alarm ± 0,25); beraberlik %18–28; varyans/ortalama 1,25–1,55; favori şampiyonluk payı %25–55, ilk 3 ≥ %65, 6. sıra ≥ %1; Mod A pencerelerin ≥ %90'ında ≥ 3 şampiyon; dondurulmuş referanstan şampiyon puanı ± 2, son sıra ± 2, puan SS ± 1,0 | planlandı |
| G-K10c | K10 golden-seed + sürüm kapısı (T7) | TEST_PLANI §22 | A2-01, A2-11 (modül), A4-11, A5-01, A5-22 (maç), A10-09 (dünya) → golden dosyaları + kapı raporu | Modül ≥ 5 seed; maç golden 50 maç (her PR); dünya golden 20 dünya × 1 sezon (her PR), × 20 sezon (gece) | Parametre/motor değişmeden hash farkı 0; parametre değişince `simVersion` artar, golden yenilenir, kapı raporu (ESKİ → YENİ, §6.2, §6.6, T1–T9, gol kalıbı) onaylanmadan **birleştirilmez**; herhangi bir metrik alarm bandında → kırmızı | planlandı |
| G-K11 | K11 Gurkan ilkesi (taktik/yetenek etkisi, ≈ 3 gol, nadir sürpriz) | KARARLAR K11; MAC_MOTORU §9.1, §12 | A5-17, A5-20, A10-06 → ilke raporu | 10 000–20 000 maç/ölçüm; 100 seed × 20 sezon | İyi taktik uyumu +0,15…+0,30 gol farkı/maç, kötü uyum −0,15…−0,30; lig ortalaması 2,95–3,05 (bant 2,75–3,44), gol sayısını artıran değişiklik bu bandı aşarsa kırmızı; ΔE 400 zayıf galibiyeti %5–10; ΔE 200 güçlü galibiyeti %60–63 | planlandı |
| G-PERF | Performans bütçesi | PERFORMANS_KAYIT §2; TEST_PLANI §12 | A5-24, A5-28, A9-13, A10-08 → benchmark raporu | 20 tekrar × 3 koşu medyanı, K8 cihaz profili | Hızlı model maç p95: **telefon ≤ 15 ms, dizüstü ≤ 5 ms**; uzamsal toplu maç ≤ 1,5 / 0,5 sn; maçsız gün telefon ≤ 25 ms; bir sezon telefon ≤ 15 sn; 20 sezon bot testi ≤ 6 dk / ≤ 2 dk; ana dala göre > %20 yavaşlama hata | planlandı |

**Belgeler arası not (giderildi, tur 3):** TEST_PLANI §6.6/§6.7 T5/T12 ve MAC_MOTORU §12.2 artık aynı tek bandı kullanır: ΔE = 400'de zayıf galibiyet kabul **%4–10** (K11 tasarım kuyruğu %5–10), dışı alarm. G-K3b ve G-K11 bu bandı kullanır.
