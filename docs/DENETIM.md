# Denetim Raporu

> **Durum: ilk denetim (tarihsel kayıt).** Sayısal öneriler (kulüp 24/26, 12+12 / 14+12, lig haftası 22/26/33, oyuncu sayısı 528–624 / ≈ 700, kadro aralığı, takvim, cihaz profili vb.) `DENETIM_2.md` ve **`KARARLAR.md` (K1–K11, bağlayıcı)** ile güncellendi. Geçerli V0.1 ölçeği K8: **24 kulüp (12+12), tek etkin ülke, 22 lig haftası, kadro V0.1: 20–24 (ort. 22) / V0.3+: 23–28, ≈ 600 oyuncu kaydı (540–640) = 480–576 kulüp oyuncusu + ≈ 60 serbest/akademi**; takvim `TASARIM.md` §4.4 (46 haftalık çerçeve, 38 aktif hafta); sürüm matrisi `YOL_HARITASI.md` §4. Bu belgede artık geçersiz olan eski gözlem ve öneriler **[ESKİ/GEÇERSİZ]** etiketlidir; belgedeki sayfa/satır numaraları ilk denetim anındaki metne aittir.

- **Kapsam:** `docs/` altındaki 16 belge incelendi: ARASTIRMA, BRIF, DUNYA, KARSILASTIRMA, MAC_MOTORU, MIMARI, OYUNCU_KARAKTERI, PERFORMANS_KAYIT, SISTEM_ILISKILERI, TAKTIK, TASARIM, TASARIM_KULUP, TELIF, TEST_PLANI, VERI_MODELI ve YOL_HARITASI.
- **Yöntem:** Salt okunur belge incelemesi. Bu rapor sohbet yanıtı yerine `docs/DENETIM.md` içeriği olarak hazırlanmıştır. Ortam salt okunur olduğundan depoya dosya yazılmamıştır.

## 1. Brif kapsamı ve sistemler

### 1.1 Gurkan’ın 12 maddesi

- **1 — Kapsamlı, uzun süre oynanabilir menajerlik ve kulüp yönetimi:** Karşılanıyor. `TASARIM.md` §1, §4; `TASARIM_KULUP.md` K–T sistemleri ve `SISTEM_ILISKILERI.md` uzun vadeli karar örnekleri bunu kapsıyor.
- **2 — Tür araştırması, mekanik analizi ve özgün tasarım:** Büyük ölçüde karşılanıyor. `ARASTIRMA.md` §1–7 ve `KARSILASTIRMA.md` §1–4 mekanikleri karşılaştırıp özgün tercihler öneriyor. Araştırma belgesindeki bazı bulguların dayanağı kullanıcı görüşleri ve ikincil kaynaklar; kanıt gücü her mekanik için aynı değil.
- **3 — 3D’siz 2D/izometrik maç, profesyonel arayüz, performanslı/modüler yapı ve teknoloji gerekçesi:** Karşılanıyor. `MIMARI.md` §2–8; `TASARIM.md` §5 ve J; `MAC_MOTORU.md` §2–15. V0.1’de saha görünümü üstten/izometrik seçenekli; hangi sunum biçiminin kesinleştiği netleştirilmeli.
- **4 — Tamamen kurgusal dünya ve farklı futbol kültürleri:** Büyük ölçüde karşılanıyor. `DUNYA.md` §2–8; `TELIF.md`. Ülke profilleri ve isim üretimi mevcut. Yasaklı listelerin hazırlanması ve hukuki/görsel benzerlik incelemesi ise tasarım seviyesinde; gerçek liste ve gerçek marka/kulüp veri seti denetimi henüz gösterilmiyor.
- **5 — A–T sistemleri:** Sistemler başlık ve mekanik düzeyinde ele alınmış; Q’nun olmaması brifle uyumlu. A–J `TASARIM.md` §7, K–T `TASARIM_KULUP.md` ve `SISTEM_ILISKILERI.md`’nde bulunuyor. Ancak **A–T kapsamı ile V0.1 kapsamı ayrılmalı**: birçok sistem V0.1’de yarım veya kapsam dışı.
- **6 — Taktik derinliği:** Büyük ölçüde karşılanıyor. Ayrı hücum/savunma dizilişi, rol/görev, takım ve oyuncu talimatları, geçiş, markaj, duran top, maç içi yönetim `TAKTIK.md` §3–9’da ayrıntılı. Buna karşın çok sayıda parametrenin gerçekten farklı maç sonuçları doğuracağı henüz test edilmemiş; kapsam riskine bakınız.
- **7 — Futbol mantığına dayalı, izlenebilir maç motoru:** Tasarım düzeyinde karşılanıyor. `MAC_MOTORU.md` §2, §5–12 ve §14 temiz girdi/çıktı, aksiyon çözümleme, konum ve kalibrasyon tarif ediyor. Hızlı olay modeli ile uzamsal modelin hangi sürümde, hangi durumlarda kullanılacağı daha kesin bir MVP kararı gerektiriyor.
- **8 — Gerçekçi gelir, gider, borç ve sürdürülebilir ekonomi:** Kapsam ve formül düzeyinde karşılanıyor. `TASARIM_KULUP.md` M ve `VERI_MODELI.md` §12. Fakat çok sayıda gelir/gider kaleminin aynı anda çalışır hâle getirilmesi MVP için ağır; iflas ve yaptırım davranışları bot simülasyonuyla henüz doğrulanmış değil.
- **9 — Oyuncu yokken de işleyen kulüp YZ’si:** Tasarım düzeyinde karşılanıyor. `DUNYA.md` §9–10 ve `TASARIM_KULUP.md` K; transfer, taktik, antrenman ve finans kararları içeriyor. Her kulüp için karar sıklığı, pazar kapasitesi ve uzun dönem hesap yükü prototiple ölçülmeli.
- **10 — Kod öncesi araştırma, GDD, ilişkiler, mimari, veri, matematik, aşamalar, test ve performans planı:** Belgeler mevcut ve kapsamlı. `YOL_HARITASI.md` §3’teki aşama sırası brifle uyumlu. Fakat yol haritasındaki iş paketleri bazı aşamalarda gerçek bir kişinin tek başına tamamlayabileceği büyüklüğün üzerinde.
- **11 — Modülerlik, aşama testleri, Git, güvenli kayıt ve uzun dönem performans:** Planlanmış. `MIMARI.md` §3–9, `TEST_PLANI.md` §1–21, `PERFORMANS_KAYIT.md` §5–13. Hedefler mevcut olsa da bazı ölçütler farklı belgelerde uyuşmuyor veya henüz cihaz üzerinde ölçülmüş değil.
- **12 — Nihai özellik listesi, mimari, modül yapısı, simülasyon, yol haritası ve MVP kapsamı içeren hazırlık raporu; onay öncesi kod yok:** Belgeler bu çıktıları büyük ölçüde sağlıyor. Ancak kararlar tutarlı tek bir temel sürüm hâline getirilmemiş; özellikle MVP kulüp sayısı ve sezon yapısı çelişiyor. “Onay bekliyor” durumu `TASARIM.md` ve `TASARIM_KULUP.md` başlarında belirtilmiş.

### 1.2 EK (t109u) ilkeleri

- **Kararların sahada ve kulübün geleceğinde gerçek sonuç üretmesi:** İlke `SISTEM_ILISKILERI.md` §1’de açık ölçütlere çevrilmiş. 71 karar satırı ve test bağlantısı belirtiliyor. Fakat aynı belge bazı karar sonuçlarını “örnek” sayılarla anlatıyor; bunlar tek bir parametre kaynağında toplanmalı.
- **Küçük kulüpten büyüğe; başarıda taktik, yetiştirme ve yönetimin rolü:** `TASARIM.md` §1 ve `SISTEM_ILISKILERI.md` §5’te mekanik ve senaryolarla karşılanıyor.
- **Kiralık ve opsiyon, bonservis/maaş/prim, menajer pazarlığı:** `TASARIM.md` C, `TASARIM_KULUP.md` M/P ve `VERI_MODELI.md` §11’de ele alınmış. V0.1’de bazı pazarlık ve kiralık özellikleri yarım; hangilerinin oynanabilir kapsamda olduğu farklı özetlerde net değil.
- **Günlük/haftalık antrenman, taktik antrenmanı ve antrenör uzmanlığı:** `TASARIM.md` G ve `MIMARI.md` §5’te var. `TASARIM.md` G.6’da uzmanlık “yarım”; V0.1 kapsam tablosunda 12 seans tipi ve gelişim formülü tam özellik gibi duruyor. Basitleştirilmiş MVP sınırı belirlenmeli.
- **Form, kişilik/profesyonellik, takım ilişkileri, yaşlanma/emeklilik/yeni nesil:** `OYUNCU_KARAKTERI.md` §3–12 ve `DUNYA.md` §6’da ayrıntılı. Oyuncu karakteri özelliği sayısında 16/20 belirsizliği var.
- **Kart, sakatlık, değişiklik:** `MAC_MOTORU.md` §7 ve §10, `TASARIM.md` H/J.
- **Nakit akışı ve borç:** `TASARIM_KULUP.md` M ve `VERI_MODELI.md` §12.
- **TD itibarı/lisans/deneyim, kovulma, yedek yıldız huzursuzluğu, karaktere göre davranış, kulüpler arası transfer rekabeti:** `TASARIM.md` A/B/C, `OYUNCU_KARAKTERI.md` §7 ve `DUNYA.md` §9’da karşılanıyor.
- **Maç motorunun bağımsız modül olması:** `MAC_MOTORU.md` §2.6 ve `MIMARI.md` §3.2 açıkça karşılıyor. Ancak taktik belgesindeki parametre adları ile motor sözleşmesi tek tek eşleştirilmemiş.
- **15–20 sezonluk yaşayan dünya:** `DUNYA.md` §6/§9, `OYUNCU_KARAKTERI.md` §11 ve `TEST_PLANI.md` §11 mevcut. 100 seed × 20 sezon hedefi doğrulama yükü olarak büyük; erken aşamalarda azaltılmış test örneklemi ve son kapı örneklemi ayrılmalı.
- **Aşama sırası ve MVP ölçeği:** `YOL_HARITASI.md` §3 sıralamayı koruyor. MVP sayısı belgeler arasında çelişiyor; aşağıda.
- **“Önce tasarım, sonra aşama aşama kod” ilkesi:** Belgeler tasarım aşamasında. `YOL_HARITASI.md` §7 onay kapıları içeriyor.

### 1.3 A–T sistemlerinin durumu

- **A–J:** `TASARIM.md` §7, **K–T:** `TASARIM_KULUP.md`; brifte **Q bulunmadığından Q’nun atlanması doğru**.
- K–T’nin tümü `TASARIM_KULUP.md` §1 ve §37’den itibaren ayrı sistemler olarak ele alınmış. `TASARIM_KULUP.md` §865–877 V0.1 kapsam tablosu da K–T’yi kapsıyor.
- `SISTEM_ILISKILERI.md` §1’de sistem grafiği 19 sistem olarak sayılmış; A–P ve R–T toplamı 19 eder. Q’suz etiketleme doğru.
- **Önemli eksik:** T sisteminin satırı “— (sonuç ekranı)” oyuncu kaldıracı göstermiyor (`TASARIM_KULUP.md` §21–33). Ödül/tarihçe sistemi kendi başına sonuç doğurmayabilir; ödülün itibar, sözleşme, beklenti veya kariyer kararlarına etkisi somutlaştırılmalı ya da salt raporlama olarak tanımlanmalı.
- A–T sistemi kapsamı, her sistemin V0.1’de tam çalışacağı anlamına gelmiyor. `YOL_HARITASI.md` §2 ve iki tasarım belgesindeki kapsam tabloları MVP için ayrıca esas alınmalı.

## 2. Belgeler arası çelişkiler ve uyumsuzluklar

### 2.1 MVP kulüp sayısı ve lig formatı — kritik

> **Çözüldü (KARARLAR K8):** 24 kulüp (12+12), 22 lig haftası, ≈ 600 oyuncu kaydı (540–640). Aşağıdaki gözlemler ilk denetim anındaki metne aittir.

- `DUNYA.md` §3, s. 157–160: **2 lig, toplam 24 kulüp, 12+12**, 20–24 kişilik kadro; **[ESKİ/GEÇERSİZ]** 528–624 oyuncu (güncel: 480–576 kulüp oyuncusu + ≈ 60 serbest/akademi = 540–640).
- `YOL_HARITASI.md` §2, s. 17–19 ve §4 s. 736: **24 kulüp**.
- **[ESKİ/GEÇERSİZ]** `TASARIM.md` §4.4, s. 134: Lig 1 14 kulüp / 26 hafta, Lig 2 12 kulüp / 22 hafta; toplam 26 kulüp. (Düzeltildi: 12+12, 22 hafta.)
- **[ESKİ/GEÇERSİZ]** `TASARIM.md` §7 giriş, s. 194: V0.1 26 kulüp, yaklaşık 700 oyuncu. (Düzeltildi: 24 kulüp, ≈ 600 kayıt.)
- **[ESKİ/GEÇERSİZ]** `TASARIM_KULUP.md` L2, s. 83–87 ve §L V0.1, s. 168, §Ek A s. 870: 14+12 = 26 kulüp; ilk lig 2 devre/26 hafta, ikinci lig 3 devre/33 hafta. (Düzeltildi: 12+12, çift devre 22 hafta; üç devre V0.2+.)
- **Önerilen doğru karar:** t109u ölçeğine ve yol haritasına uygun olarak **24 kulüp, 12+12** seçilmeli (K8 ile **kabul edildi**). Böylece çift devreli her lig 22 hafta oynar. 14+12 ve 3 devreli format sonraki sürüme (V0.2+) bırakıldı. **[ESKİ/GEÇERSİZ]** alternatifler: "MVP 26 kulüp olarak yeniden tanımlanmalı", "14+12 korunacaksa lig kupası 26 takım".
- **Oyuncu sayısı da buna bağlı:** 24 kulüp × 20–24 oyuncu = **480–576** kulüp oyuncusu; K8 ile serbest/akademi havuzu (≈ 60) dahil edilerek **toplam ≈ 600 kayıt (540–640)** olarak sabitlendi. **[ESKİ/GEÇERSİZ]** 528–624, "26 kulüpte 520–624" ve "yaklaşık 700" sayıları.

### 2.2 MVP’de etkin ülke ve scout kapsamı

- `DUNYA.md` §3, s. 157–163: V0.1’de **tek ülke**; diğer yedi ülke simülasyonda etkin değil.
- `TASARIM_KULUP.md` §L, s. 168 ve Ek A s. 870: V0.1 **bir ülke**.
- **[ESKİ/GEÇERSİZ]** `TASARIM.md` D.6, s. 649: V0.1 bölge bilgisi “2 ülke + dış pazar”. (Düzeltildi: "V0.1'de tek etkin ülke; dış pazar kurgusal serbest havuz", K8.)
- **Önerilen doğru karar:** V0.1’de tek etkin ülke varsa D.6, “2 ülke”yi kurgusal dış oyuncu pazarı veya ikinci kültür kümesi olarak adlandırmalı; simüle edilen ikinci ülke izlenimi vermemeli.

### 2.3 Sezon takvimi, fikstür ve maç sayısı

> **Çözüldü:** Kanonik V0.1 takvimi `TASARIM.md` §4.4 (46 haftalık çerçeve: hazırlık 1–5, lig 6–16 ve 20–30 = 22 hafta, kış arası 17–19, kış penceresi 17–20, kupa finali 32, sezon sonu 35–38, tatil 39–46; gelişim yalnız 38 aktif haftada, K9). `TASARIM_KULUP.md` §0/L3 ve `DUNYA.md` §2.1/§3/§5.1 bu takvime atıf yapar.

- **[ESKİ/GEÇERSİZ]** `TASARIM.md` §4.4, s. 127–134: Lig 1 26, Lig 2 22 lig maçı; kış penceresi 23–26 / kış arası 23–25 çakışması.
- **[ESKİ/GEÇERSİZ]** `TASARIM_KULUP.md` ortak kabuller s. 16: Temmuz hazırlık, Ağustos–Mayıs resmi maçlar, Haziran ara/transfer (ay tabanlı takvim; güncel metinde ay adları yalnız anlatım, bağlayıcı olan hafta numarası).
- **[ESKİ/GEÇERSİZ]** `TASARIM_KULUP.md` L2 s. 86–87: 14 takımlı lig 26 hafta; 12 takımlı lig 3 devre/33 hafta (üç devre artık V0.2+ şablonu).
- `TASARIM_KULUP.md` L3 s. 111: hafta sonu lig, hafta içi kupa; kış arası 0–5 hafta (ülke parametresi; V0.1 = 3 hafta).
- **Önerilen doğru karar:** Bir adet V0.1 takvimi tanımlayıp hafta numarası, lig turu, kupa, transfer penceresi ve sezon aylarını aynı tabloda sabitleyin (yapıldı, yukarıdaki not). 12 takımlı iki devre = 22 hafta **seçildi**; **[ESKİ/GEÇERSİZ]** "üç devre seçilirse 33 hafta" seçeneği V0.1 için kapandı.

### 2.4 Kadro büyüklüğü

- `DUNYA.md` §3 s. 159 ve §6.1 s. 327: kulüp başına **20–24** oyuncu.
- `OYUNCU_KARAKTERI.md` §11.4 s. 672: profesyonel kadro hedefi **23–28** oyuncu.
- `SISTEM_ILISKILERI.md` §5.5 s. 513: rotasyon hesabında 12.–25. oyunculara atıf.
- **Önerilen doğru karar:** MVP için sabit hedef kadro aralığı (ör. 20–24) ve maç günü yedek sınırı belirlenmeli; 23–28 ve 25 oyuncu ifadeleri aynı kurala uyarlanmalı.
- **Çözüldü (K8 + DUNYA görevi):** tek ifade **V0.1: kulüp başına 20–24 (ort. 22); V0.3+: 23–28** (kaynak `DUNYA.md` §3/§6.1); V0.1 A kadro kayıt tavanı 25 (`TASARIM.md` B.3.5) üretim üst sınırının üstündedir; maç kadrosu V0.1 11+7.

### 2.5 Oyuncu başına nitelik sayısı ve adları

- `VERI_MODELI.md` §18.1 s. 490: **30 teknik/fiziksel/zihinsel nitelik**, her biri 1 bayt.
- `MAC_MOTORU.md` §4.1–4.4 s. 175–245: teknik 17, zihinsel 15, fiziksel 9, kaleci 9 satırı; kümeler arası tekrarları (ör. karar verme, çeviklik, denge, hava topu) sayma yöntemi belirtilmemiş. Envanter, 30 nitelikten açıkça farklı görünüyor.
- `DUNYA.md` §6.3 s. 352–356 ile `VERI_MODELI.md` §9.3 s. 229–236’de kullanılan adlar da birebir eşleşmiyor: ör. “hız”/“hızlanma, sürat”, “ilk kontrol”/“kontrol”, “şut”/“bitiricilik, şut tekniği”, “pozisyon alma” kaleci ve saha oyuncusunda farklı kullanılıyor.
- `OYUNCU_KARAKTERI.md` §3.1 s. 50–77: gizli karakterde **en az 16**, tasarım listesinde **20**, ilk sürümde etkin kalibre edilecek **16** özellik ifadesi var. `DUNYA.md` s. 356 sekiz örnek verir; bu “tam liste” değil.
- **Önerilen doğru karar:** Tek kanonik nitelik sözlüğü oluşturun: benzersiz alan anahtarı, Türkçe görünen ad, grup, ölçek, sahibi olan modül, maç/training/scout kullanım durumu. [ESKİ/GEÇERSİZ öneri] Gizli karakter için 16 etkin + 4 sonraki sürüm gibi açık ayrım yapın. **[ESKİ/GEÇERSİZ örnek: güncel `VERI_MODELI.md` §9.3–§9.4 — 49 görünür, 20 saklanan gizli özellik, ölçek 1–20; [ESKİ/GEÇERSİZ] V0.1 etkin sayısı (6/7); güncel karar 12 etkin (7 maç motoru + 5 motor dışı).]**

### 2.6 Oyuncu başına bayt ve kayıt boyutu

- `VERI_MODELI.md` §18.1 s. 487–498: bütçe toplamı **370–500 B**, tasarım hedefi **512 B/oyuncu**.
- `VERI_MODELI.md` §18.2 s. 506: 500 oyuncu için 256.000 B, bu 512 B/oyuncu varsayımıyla tutarlı.
- Fakat aynı bölümdeki 30 nitelik; oyuncu alanlarının tamamını ve karakter/pozisyon/tarihçe ilişkilerini temsil etmiyor. JavaScript nesnesi ek yükü ile “sıkıştırılmamış çekirdek durum” varsayımı da aynı satırda karışıyor.
- **[ESKİ/GEÇERSİZ]** `PERFORMANS_KAYIT.md` §12 s. 237: 30 kulüp/500 oyuncu snapshot ≤1,4 MiB (güncel senaryo K8: 24 kulüp, ≈ 600 kayıt; `PERFORMANS_KAYIT.md` §1). `YOL_HARITASI.md` V0.1 ve `DUNYA.md` oyuncu adetleri farklı olduğundan bu hedef aynı senaryo için doğrulanamıyor.
- **Önerilen doğru karar:** Yapısal alan boyutlarını, JSON/IndexedDB serileştirmesini, sıkıştırılmış dışa aktarmayı ayrı bütçeler olarak tanımlayın; oyuncu alanı sayısı sabitlenmeden kayıt boyutu iddiasını kesin kabul etmeyin.

### 2.7 Maç motoru arayüzü ile taktik parametre adları

- `MAC_MOTORU.md` §2.1–2.5 s. 24–106, `MatchInput` alanlarını `homeTeam`, `awayTeam`, `environment`, `modelMode`, `spatialCapture`, `duration`; çıktıyı `score`, `events`, `teamStats`, `playerStats`, `injuries`, `fatigue`, `positionFrames` vb. olarak tanımlıyor.
- `TAKTIK.md` §2.1–2.3 s. 22–64 ve §5 s. 224–254, taktik alanlarını önerilen motor sözleşmesi olarak sunuyor; `possession_patience`, `press_intensity`, `defensive_line_height`, `transition_speed`, `counterattack_intent` gibi adlar kullanıyor.
- `MAC_MOTORU.md` takım/taktik şemasında bu adların hangi nested alanlara bağlandığı ve taktik belgesindeki tüm alanların tüketilip tüketilmediği için bir eşleme tablosu yok. Maç motoru tarafında sürüm numaralı bir `MatchInput` var; taktik belgesi nihai adlandırmanın motor belgesinde sabitleneceğini söylüyor.
- **Önerilen doğru karar:** `MatchInput`/`MatchOutput` tek kanonik sözleşme olarak tutulmalı; `TAKTIK.md`’deki her UI alanı için `input path`, tip, enum/değer aralığı, varsayılan, motor etkisi ve test adı eşlemesi eklenmeli. Kabul edilmeyen/ertelenen parametreler listeden çıkarılmalı.

### 2.8 Teknik tercih: JavaScript ve TypeScript

- `MIMARI.md` §2.2 s. 36–47: Vite + strict TypeScript nihai karar; “önceki saf JavaScript önerisi”nden neden ayrıldığı açıklanıyor. Üretim çıktısının yine JavaScript olduğu da belirtilmiş.
- Bu, mevcut belgeler arasında çözümlenmiş bir tercih; **aktif çelişki değil**. “Önceki” öneri hangi belgede bulunduğuna dair bağlantı verilmediğinden karar geçmişi belirsiz.
- `MIMARI.md` §3.1 kaynak ağacında `src/engine/match/`, `src/sim/`, `src/workers/` yapısı; `YOL_HARITASI.md` aşama çıktılarında `src/simulation/match/`, `src/worker/match-worker/`, `src/ui/match-view/` kullanılıyor (§5 s. 359–363).
- **Önerilen doğru karar:** Nihai kaynak ağacı `MIMARI.md` ile eşitlenmeli; yol haritasındaki dosya/klasör adları aynı kararın kopyası olmalı.

### 2.9 Kayıt yuvası sayısı ve taktik slotları

- `PERFORMANS_KAYIT.md` §7 s. 143–151: **3 kayıt yuvası**.
- `TASARIM.md` E.2/E.6 s. 675/689: **3 taktik plan yuvası**.
- Bunlar farklı “slot” kavramları; doğrudan sayı çelişkisi değil. Ancak aynı belgelerde “slot” sözcüğünün kayıt yuvası, sponsor slotu ve taktik planı anlamlarında kullanılması ürün/metin karışıklığı riski yaratıyor.
- Kayıt yuvası için diğer belgelerde farklı bir sayı bulunmadı.

### 2.10 Lig sayısı, ülke sayısı ve büyüme aşamaları

- `DUNYA.md` §4.1 s. 173–178: V0.1 2 lig/24 kulüp; V0.2 4 lig/48–56; V0.4 6–8 lig/80–120; V1.0 sekiz ülke/16–24 lig/250–400.
- `YOL_HARITASI.md` §4 s. 736–745: V0.1–V1.0 işlevleri farklı sırada. Özellikle `YOL_HARITASI.md` V0.3’te kıta turnuvası, V0.5’te sponsorluk/tesis/yönetim/basın; `DUNYA.md` V0.3’te kıta kupası, V0.5’te kıtalar arası dünya kupası. Sponsorluk/tesis/yönetim/basın V0.1 K–T tablosunda zaten kısmen mevcut.
- **Güncel durum:** Kanonik sürüm matrisi `YOL_HARITASI.md` §4; `DUNYA.md` §4.1 ve `TASARIM_KULUP.md` Ek A buna atıf yapar ve çelişen numaraları (dünya kupası V0.5↔V0.8, derin akademi V0.5↔V0.6, N/O/R/S V0.2–V0.3↔V0.5) **[SÜRÜM ÇELİŞKİSİ]** olarak işaretler.
- **Önerilen doğru karar:** Tek sürüm matrisi oluşturun. Sürüm numarasıyla Aşama numarasını karıştırmayın; her özellik için planlanan sürüm, simüle edilen ülke/lig sayısı ve bağımlılıkları aynı tabloda olsun.

### 2.11 Finans ölçeği: para birimi

- `TASARIM.md` s. 31: para birimi **Kr**.
- `TASARIM_KULUP.md` ortak kabuller s. 14: **kr**, M/B gösterimi.
- `SISTEM_ILISKILERI.md` §1 s. 19: genel ilişki tablosu için **¤/M¤** kullanılıyor.
- Bu, örnek gösterim olarak açıklanmış; fakat tasarım dili ve veri modelinde tek para birimi görünümü için Kr/kr/¤ ayrımı standardize edilmeli.

### 2.12 Takım güç formülü ve gizli Q

- `SISTEM_ILISKILERI.md` §5.1–5.3 s. 446–488’de `Q` “ham kadro kalitesi” değişkeni.
- Brifteki sistem listesinde Q sistemi yok. Bu nedenle **Q değişkeni Q sistemi değildir**, fakat “A–T sistemleri (Q yok)” şartı nedeniyle okurda sistem etiketiyle karışabilir.
- **Önerilen doğru karar:** Değişkeni `SquadQuality`/`KadroKalitesi` olarak yeniden adlandırın veya “Q yalnız matematiksel değişkendir, sistem etiketi değildir” notunu ekleyin.

### 2.13 Test eşikleri arasında ekonomi farkı

- `YOL_HARITASI.md` Aşama 8 s. 579: 20 sezon testinde iflas oranı sezon başına yaklaşık **%0–2**.
- `TEST_PLANI.md` §11.3 s. 422: aynı metrik **yaklaşık %0–2**; burada uyumlu.
- `KARSILASTIRMA.md` §3 s. 141: **%1–4/sezon** hedefi.
- **Önerilen doğru karar:** İflas, mali yaptırım ve kurtarma olaylarının paydalarını (kulüp-sezon mu, sezon mu?) tanımlayıp tek aralık seçin. %0–2 ile %1–4 aynı kabul ölçütü olarak kullanılamaz.

## 3. Yaşayabilirlik ve kapsam

### 3.1 MVP gerçekçiliği

- **Ürün fikri olarak:** 2 lig, 20–30 kulüp ve birkaç yüz oyuncu gerçekçi bir ilk oynanabilir ölçek. `DUNYA.md` §3’te 24 kulüp ve **[ESKİ/GEÇERSİZ]** yaklaşık 500 civarı oyuncu hedefi mantıklı bir başlangıç sınırıdır (güncel K8: ≈ 600 oyuncu kaydı, 540–640).
- **İş yükü olarak:** Belgelerdeki V0.1 kapsamı basit menajerlik prototipi değil. Tek ülke ve iki ligde fikstür/yükselme/kupa, oyuncu karakteri, taktik, uzamsal maç simülasyonu, transfer, haftalık antrenman, sakatlık, ekonomi, kulüp YZ’si, kayıt/göç, UI ve telif denetimi birlikte tarif ediliyor.
- **Sonuç:** Kullanıcının tarif ettiği kapsamda V0.1, bir kişinin yapay zekâ kodlayıcı desteğiyle tamamlayabileceği gerçekçi bir ilk **sürüm** değil; kapsamı daraltılmış bir dikey dilim olarak yapılabilir. Yapay zekâ kodlayıcı uygulama hızlandırır, fakat simülasyon kararlarının doğrulanması, entegrasyon ve hata ayıklama sorumluluğunu kaldırmaz.
- `YOL_HARITASI.md` Aşama 4 ve 5 için XL risk tahmini veriyor (§5 s. 401–402); Aşama 10 da XL (§10 s. 727–730). Tek kişi için bu aşamalar yıllara yayılan iş olabilir. Süre tahminleri, kişi-gün/iterasyon veya teslimat boyutuyla verilmemiş.
- Aşama bazlı test eşikleri ölçülebilir birçok hedef içeriyor. Ancak `TEST_PLANI.md`’deki 100.000 maç kalibrasyonu (§6.1), 100 seed × 20 sezon (§11.1) ve performans hedefleri ilk prototipten önce zorunlu kapı yapılırsa geliştirme döngüsü ağırlaşır.

### 3.2 Ölçülebilirlik

- **Güçlü:** Aynı girdi/seed ile deterministik sonuç, maç başına gol/şut/kart hedefleri, oyuncu nüfusu ±%5, maaş/gelir oranı, kayıt yükleme ve performans p95 hedefleri (`TEST_PLANI.md` §3, §6, §11–13; `PERFORMANS_KAYIT.md` §2/§12).
- **Yetersiz veya belirsiz:**
  - **[ESKİ — K8 ile tek profil seçildi: "orta sınıf telefon (≈ 2021 orta segment, 4 çekirdek) ve 2020 sonrası dizüstü tarayıcı"]** Performans hedeflerinin cihaz profilleri her belgede aynı değil: `PERFORMANS_KAYIT.md` §2 son 3–4 yıllık orta seviye telefon; `YOL_HARITASI.md` Aşama 5’te masaüstü p95 150 ms ve düşük seviye mobil 500 ms.
  - İstatistiksel kabul aralıklarında “hedef ± tolerans” var, ancak bazı eşiklerin örneklem/seed düzeyinde güven aralığı ve çoklu karşılaştırma kuralı sabit değil.
  - Oyuncu gelişimi, “iyi program” ve “anlamlı taktik” gibi hedeflerin ölçümleri tanımlı ama oyun deneyimi kabulü için kullanıcı test örneklemi/soru seti az.
  - “20 sezonda rekabetçi denge” ölçütleri belgeler arasında 10 sezonda ≥4, 20 sezonda ≥5 şampiyon gibi farklı hedefler içeriyor; bu koşullar aynı kapı olarak karışmamalı.
  - `YOL_HARITASI.md` Aşama 1 kriteri “çelişen madde sayısı: 0” (s. 117); mevcut belgeler bu kriteri henüz karşılamıyor.

### 3.3 Kapsam şişmesi riski en yüksek 5 yer ve kırpma önerisi

1. **Maç motoru ve görsel tekrar** — `MAC_MOTORU.md` §11–14, `YOL_HARITASI.md` Aşama 5. Hızlı olay motoru ile uzamsal 22 oyuncu hareketi, kayıtlı kareler, tekrar oynatma ve çift kalibrasyon aynı anda pahalı. **Kırpma:** ilk prototipte deterministik olay simülasyonu + olaylara dayalı sade 2D konum animasyonu; tam uzamsal karar motorunu ölçüm sonrası açın.
2. **Taktik parametreleri ve roller** — `TAKTIK.md` §3–9’da çok sayıda parametre ve 30’dan fazla rol var; `TASARIM.md` E/F’te de geniş sistem. **Kırpma:** MVP’de 6–8 rol, 8–10 temel takım talimatı, bir duran top türü, az sayıda maç içi kural. Diğerlerini motor etkisi ve testle kanıtlandıkça ekleyin.
3. **Finans, yönetim, sponsor, stadyum ve tesis** — `TASARIM_KULUP.md` M–O ve R’de çok sayıda kalem/talep/kriz var. **Kırpma:** önce nakit defteri, maaş, bonservis taksiti, bilet geliri, basit yayın payı ve borç; sponsorluk şartları, tesis inşaatı, amortisman yaptırımı ve ayrıntılı kriz müdahalesini sonraya bırakın.
4. **Akademi, U19 ve 15–20 sezon nüfus modeli** — `TASARIM_KULUP.md` P, `OYUNCU_KARAKTERI.md` §11, `DUNYA.md` §6–9. **Kırpma:** ilk oynanabilir dilimde tek sezonluk basit genç alımı ve yaşlanma; U19 ligi, çoklu ülke, geniş scout ağı ve emeklilik nüfusunu daha sonra ekleyin.
5. **Sosyal/psikolojik sistemler ve medya** — `OYUNCU_KARAKTERI.md` §7–8, `TASARIM_KULUP.md` R/S, `SISTEM_ILISKILERI.md` 71 karar satırı. **Kırpma:** ilk sürümde moral, oynama süresi beklentisi, takım uyumu ve basit medya yanıtı. İlişki grafı, klikler, söylenti, tam basın toplantıları ve geniş karakter özelliği kataloğunu sonraya bırakın.

## 4. Telif ve şüpheli ifadeler

### 4.1 Yeterlilik değerlendirmesi

- `TELIF.md` gerçek lig/kulüp/kupa/stadyum/ülke/kişi/marka adlarını yasaklıyor; isim üretimi, benzerlik kontrolü ve prosedürel logo/forma denetimi de tarif ediyor. Bu, kurgusal dünya için yararlı bir **tasarım politikası**.
- **Yasaklı liste yaklaşımı tek başına yeterli değil.** Tam adlar ve soyadlar listesi; yazım varyantlarını, transliterasyonu, fonetik benzerliği, kısaltma ve takma adları, yaygın gerçek yer adlarını veya lisanslı ürün/marka verisini eksiksiz kapsamaz. `TELIF.md` kısa ad dizeleri kullanılmasını öngörürken `DUNYA.md` gerçek ad listesinin dağıtımı ve liste kapsamı için operasyonel süreci netleştirmiyor.
- Levenshtein ≤1–2 eşiği tek başına isim benzerliğini veya logo/forma benzerliğini yeterince ölçmez. `DUNYA.md` §7.5–7.7 fonetik ve insan incelemesi ekleyerek iyileştiriyor; fakat testte “yakınlık eşiğini aşan kabul edilmiş ad = 0” ölçütünü uygulayacak referans korpusu tarif edilmiyor.
- Gerçek oyunlardan **birebir rol adı veya metin kopyası saptanmadı**. `TAKTIK.md` §4.2 s. 155 rol adlarının jenerik ve özgün olmasını açıkça söylüyor. Ancak “temel futbol terimleri” ile belirli bir oyunun ayırt edici adlandırması arasındaki sınır editoryal inceleme gerektirir; yalnızca otomatik liste kontrolü bunu çözmez.
- Gerçek lig/oyuncu/ürün/oyun adları belge metninde karşılaştırma ve yasak örneği olarak geçiyor. Bunlar oyun içeriği gibi sunulmuyor; dağıtılan ürün içeriğinde, ekran görüntülerinde ve kaynak varlıklarda ayrı kontrol edilmelidir.

### 4.2 İnsan incelemesi gerektiren ifadeler ve adlar

- `DUNYA.md` §2: **Veyruna, Oskelith, Namaruq, Eltavren, Qorvassa, Ildemora, Tazhiren, Ulveth** ülke adları.
- `DUNYA.md` §3: **Veyruna Birlik Ligi, Veyruna Kıyı Ligi**.
- `DUNYA.md` §7.4: 30 örnek kulüp adı “dağıtımdan önce” yasaklı liste ve otomatik çakışma denetimine tabi; henüz temiz oldukları sonucu çıkarılamaz.
- `TASARIM_KULUP.md` L7 ve ödül/turnuva bölümleri: **“Kıta Kulüpler Turnuvası”, “Kıta Kupası”, “Süper Kupa”** gibi çalışma adları; son ad denetimi gerektiği belgede zaten yazıyor.
- `TAKTIK.md` rol kataloğu: **“Derin kurucu”, “Hedef santrfor”, “İkinci forvet”, “İçe kat eden hücumcu”, “Süpürücü kaleci”** gibi genel futbol terimleri. Tek başına ihlal göstergesi değiller; rol adı ve davranış tanımının birlikte başka bir oyunun ayırt edici metnine yaklaşmadığı editoryal olarak denetlenmeli.
- `TASARIM.md` §4.3 s. 123–134 ve `TASARIM_KULUP.md` §0.1 s. 14–18: **Kredi/kr/Kr**, sezon dönemi ve ortak terimler. Bunlar telif sorunu değil, fakat ürün metinlerinde tutarlılık gerektiriyor.

## 5. Ana ilke: sonucu olmayan/dekoratif kalma riski taşıyan sistemler

- **T — Sezon sonu değerlendirme ve ödüller:** `TASARIM_KULUP.md` §0.1 s. 33’te oyuncu kaldıracı “—” olarak verilmiş. Ödülün değer, ücret talebi, itibar veya sonraki sezon beklentisi gibi etkileri varsa açık bağlanmalı; yoksa sonuç ekranı olarak sınırlanmalı.
- **N — Sponsorluk:** Sistem ilişkileri tablosunda sponsor geliri M’ye bağlı; oyuncu kararı sözleşme süresi/şartı. V0.1’de sponsorluk sözleşmeleri varsa kararın risk/ödül etkisi ve başarısız şartların sonucu görünür olmalı. Aksi hâlde gelir slotu dekoratif olabilir.
- **O — Tesis/stadyum yatırımı:** Tesis → gelişim/akademi/sağlık bağları tarifli. Ancak V0.1’de yalnız üç tesis ve bazı yatırımlar varsa beklenen geri dönüş, yatırım maliyeti ve karar ufku net gösterilmeli; aksi takdirde yükseltme menüsü etkisiz seçim olur.
- **S — Medya:** V0.1 hızlı yanıt ve haber akışı içeriyor. Yanıtın moral, yönetim güveni veya medya tahmini üzerindeki etkisi `TASARIM_KULUP.md` S’de sınırlandırılmış; kısa vadeli yanıtların pratik sonucu küçük kalırsa tıklama angaryasına dönüşebilir.
- **D — Scout:** `TASARIM.md` D.6’da bölge bilgisi ve tarama var. Scout belirsizliği gerçek transfer kararını değiştirmiyor veya raporlar zaman/maliyet farkı yaratmıyorsa dekoratif liste olur.
- **Taktik talimatlarının alt kümesi:** `TAKTIK.md` §5’te çok sayıda talimatın anlamı anlatılmış; fakat motor sözleşmesi her alanın uygulandığını göstermiyor. Motorun tüketmediği talimatlar arayüzde sonuç üretmeyen ayar hâline gelir.
- **Ölçüt:** `SISTEM_ILISKILERI.md` §1’deki kural yerinde: her sistemde en az iki makul karar, en az iki ölçülebilir dış etki ve UI’da görünür sonuç. Bu kural her V0.1 özelliği için karar testiyle uygulanmalı.

## 6. En önemli 10 düzeltme

1. **[ÇÖZÜLDÜ — K8: 24 kulüp, 12+12, 22 hafta; "26 kulüp / 14+12 / 33 hafta" seçenekleri ESKİ/GEÇERSİZ]** **V0.1 nüfusunu ve fikstürü tekleştir — P0.** `DUNYA.md` §3 s. 157–160; `TASARIM.md` §4.4 s. 123–134 ve §7 giriş s. 194; `TASARIM_KULUP.md` L2 s. 81–92, L kapsamı s. 168; `YOL_HARITASI.md` §2 s. 17–19. 24 mü 26 kulüp mü, ligler 12+12 mi 14+12 mi, 12 takımlı lig 22 mi 33 hafta mı karar verin.
2. **Nitelik ve gizli karakter sözlüğünü sabitle — P0.** `VERI_MODELI.md` §9.3 ve §18.1 s. 227–235, 490; `MAC_MOTORU.md` §4 s. 173–269; `OYUNCU_KARAKTERI.md` §3.1 s. 50–77; `DUNYA.md` §6.3 s. 348–358. Benzersiz anahtar, grup, ölçek ve V0.1’de etkin özellik sayısını yayımlayın.
3. **Motor arayüzü ile taktik talimatlarını eşle — P0.** `MAC_MOTORU.md` §2 s. 24–108; `TAKTIK.md` §2 ve §5 s. 18–64, 213–254. Her alanın yolu/tipi/varsayılanı, motor etkisi ve testi tek tabloda bulunsun.
4. **[ÇÖZÜLDÜ — kanonik takvim `TASARIM.md` §4.4; K9 38 aktif hafta]** **V0.1 sezon takvimi ve pencereleri sabitle — P0.** `TASARIM.md` §4.4 s. 123–134; `TASARIM_KULUP.md` §0.1 s. 14–16 ve L2/L3 s. 81–111. Hafta, ay, lig turu, kupa ve transfer penceresi birbirini tutmalı.
5. **[KISMEN — kanonik kaynak `YOL_HARITASI.md` §4; DUNYA/TASARIM_KULUP çelişkileri işaretlendi, uzlaştırma YOL_HARITASI'nda]** **Sürüm matrisi ile Aşama sırasını ayır ve eşle — P1.** `DUNYA.md` §4.1 s. 171–178; `YOL_HARITASI.md` §4 s. 732–745; `TASARIM_KULUP.md` Ek A s. 865–877. Aynı özellik için V0.1/0.3/0.5 çelişkileri giderilmeli.
6. **V0.1’i tek kişi için daraltılmış dikey dilim olarak tanımla — P1.** `YOL_HARITASI.md` §2 s. 13–69, Aşama 4–5 s. 271–402 ve Aşama 10 s. 665–730; `TASARIM.md` §8 s. 1127–1140. İlk oynanabilir hedefe hangi sistemlerin gerçekten gerekli olduğunu yeniden yazın.
7. **Kaynak ağacı ve teknoloji kararını tekleştir — P1.** `MIMARI.md` §2–3 s. 34–80; `YOL_HARITASI.md` Aşama 5 s. 357–363. `src/engine/match` ile `src/simulation/match` ayrımını kaldırın; yalnız TS kararını ve karar geçmişini kayda geçirin.
8. **Telif denetimini çalıştırılabilir politika hâline getir — P1.** `TELIF.md` §13–21; `DUNYA.md` §7.5–7.7 s. 450–508; `TEST_PLANI.md` §15 s. 595–620. Liste kaynağı/versiyonu, tam ad-takma ad-fonetik kontrolü ve insan inceleme raporu gereksinimini tanımlayın.
9. **Performans ve kayıt tahminlerini aynı MVP senaryosuna bağla — P1.** `VERI_MODELI.md` §18 s. 481–509; `PERFORMANS_KAYIT.md` §2–3, §10, §12 s. 15–57, 201–242. 24/26/30 kulüp ve gerçek oyuncu sayısı bir kez sabitlensin (**sabitlendi, K8: 24 kulüp, ≈ 600 kayıt; 26/30 kulüp ESKİ/GEÇERSİZ**); bellek, snapshot ve p95 testleri aynı cihaz profilinde raporlansın.
10. **Sonuç üretmeyen sistemler için V0.1 karar testlerini zorunlu kıl — P2.** `SISTEM_ILISKILERI.md` §1 s. 11–19 ve §2 s. 202–301; `TASARIM_KULUP.md` §0.1 s. 21–33, Ek A s. 865–877. T, N, O, S ve scout/taktik ayarları için “karar A/B → ölçülebilir sonuç → ekranda neden” testi ekleyin.
