# Teknik Mimari

## 1. Amaç ve mimari ilkeler

Bu belge, Teknik Direktör’ün ilk oynanabilir sürümünden 15–20 sezonluk dünya simülasyonuna uzanan teknik temelini tanımlar. İlk sürümün hedefi 2 lig, 20–30 kulüp ve birkaç yüz oyuncuyla oynanabilir, denetlenebilir bir simülasyondur; V0.1'in tek ölçüm senaryosu 24 kulüp (12+12), 22 lig haftası, ≈ 600 oyuncu kaydıdır (KARARLAR K8; performans bütçeleri PERFORMANS_KAYIT §2).

| İlke | Karar |
|---|---|
| Maç motoru bağımsızlığı | `engine/match` diğer oyun modüllerini import etmez; girdi alır, sonuç ve olay üretir. |
| Simülasyon ve görünüm ayrılığı | Dünya simülasyonu sabit adımlı çalışır; arayüz ve animasyon simülasyon hızını belirlemez. |
| Determinizm | Aynı sürüm, aynı başlangıç tohumu ve aynı komut dizisi aynı sonucu üretir. |
| Tek yönlü veri akışı | Kullanıcı komutu → alan sistemi → olaylar → projeksiyonlar → arayüz. |
| Veri sahipliği | Her sistem kendi verisini değiştirir; diğer sistemler değişikliği olay veya sorgu üzerinden öğrenir. |
| Aşamalı büyüme | İlk sürüm az sayıda ligle başlar; simülasyon ve kayıt şeması genişlemeyi destekler. |
| Kurgusal dünya | Ülke, kulüp, lig, kişi, logo ve metinler prosedürel veya özgün üretilir. |
| Düşük sürtünme | Tekrarlı antrenman, basın ve sözleşme işleri şablon, toplu işlem ve asistana devredilebilir. |

## 2. Hedef platform ve teknoloji kararı

### 2.1 Karşılaştırma

Aşağıdaki değerlendirme ilk hedef olarak telefonda ve masaüstü tarayıcıda çalışmayı, GitHub Pages üzerinden dağıtılmayı ve uzun simülasyonların arayüzü kilitlememesini esas alır. “İlk yükleme” sayıları, küçük uygulama için yaklaşık sıkıştırılmış istemci yükü sınıfıdır; gerçek derleme ölçümüyle doğrulanmalıdır.

| Seçenek | Telefon + masaüstü | İlk yükleme | Mobil performans | Uzun simülasyon / worker | Kayıt boyutu / depolama | Claude/Codex ile geliştirme, test | GitHub Pages dağıtımı | Veri tabloları / UI | Sürdürülebilirlik |
|---|---|---:|---|---|---|---|---|---|---|
| Saf web: Vite + TypeScript + Canvas/PixiJS | Çok iyi; tarayıcı olan her yerde | PixiJS tabanı yaklaşık 130 KB; uygulama içeriğine bağlı | İyi; Canvas/WebGL kullanımına ve cihaz ısısına bağlı | Web Worker ve typed array ile çok iyi | IndexedDB; tarayıcı kotasına tabi | TS tipleri, Vitest ve tarayıcı testleriyle yüksek | Çok iyi; statik dosyalar yeterli | Çok iyi; HTML tablolar, filtre, sanal liste | Yüksek; web standartları ve geniş ekosistem |
| Godot Web / native | Web ve yerel paket mümkün | Boş web proje yaklaşık 10 MB sıkıştırılmış | Web’de mobil CPU/GPU ve Safari/WebGL2 riski | Web worker entegrasyonu oyun motoruna göre sınırlı | Web depolaması mümkündür; oyun verisi serileştirilir | GDScript/engine testleri; alan verisi araçlarıyla daha zor | Mümkün, fakat ağır yük ve mobil uyum riski | Yönetim tabloları özel UI gerektirir | Orta; Web hedefi ve native hedef farklılıkları |
| Unity 2D | Masaüstü ve yerel mobil güçlü; web mümkün | WebGL çıktısı görece ağır | Yerel derlemede iyi; mobil tarayıcıda zayıf | Job System/Burst güçlü; web kısıtları var | Platforma göre ayrı çözüm gerekir | C# güçlü; engine bağımlı test altyapısı | Mümkün, fakat büyük indirme ve mobil tarayıcı kısıtları | Oyun UI araçları iyi; yoğun veri tabloları özel çalışma ister | Orta-yüksek; ancak bu proje için gereğinden ağır |
| Tauri | Masaüstü kabuğu; telefon desteği ayrı olgunluk ister | Yaklaşık birkaç MB’lık küçük kabuk mümkün | WebView ve cihaz farklarına bağlı | Web Worker kullanılabilir | Yerel dosya ve web depolaması seçenekleri | TypeScript yanında Rust/masaüstü paketleme bilgisi gerekir | Statik web uygulamasını doğrudan sarmalamaz; ayrı dağıtım | Web UI katmanı iyi | Orta-yüksek; ikinci dağıtım hedefi olarak uygun |
| Electron | Masaüstü güçlü; telefon hedefi yok | Uygulama paketi büyük; kaynak ölçümlerde yüzlerce MiB dağıtım dizini görülüyor | Mobil yok | Worker ve Node süreçleri güçlü | Yerel dosya erişimi kolay | Web geliştirici için kolay; paket ve bellek maliyeti yüksek | GitHub Pages’e uygulama olarak dağıtılmaz | Web UI katmanı iyi | Orta; masaüstü için çalışır, ilk hedefe uymaz |
| Flutter | Telefon ve masaüstü güçlü | Web çıktısı web-native seçeneklerden büyük olabilir | Yerel mobil performans iyi | Isolate modeli var; web worker ile farkları var | Platforma göre farklı kayıt katmanı gerekir | Dart ve widget testleri; ekip için yeni dil maliyeti | Web build statik yayınlanabilir | Zengin UI; veri tabloları Flutter düzeni ister | Yüksek, fakat web oyun çekirdeğiyle uyum maliyeti var |
| Phaser | Web ve mobil tarayıcı iyi | Hafif; sahne ve eklentilere bağlı | 2D oyun sahnesinde iyi | Worker kullanılabilir; simülasyon yine ayrı tasarlanmalı | IndexedDB ayrıca kurulur | TypeScript desteği iyi; oyun odağı güçlü | Çok iyi | Oyun UI’si güçlü; yönetim tabloları ayrı HTML ister | Yüksek; fakat UI ile oyun sahnesi iki teknolojiye ayrılır |

### 2.2 Nihai öneri

**İlk hedef: Vite + strict TypeScript + HTML/CSS arayüzü + Canvas veya PixiJS saha çizimi.**

| Karar | Gerekçe |
|---|---|
| Tarayıcı önce | Telefon ve masaüstünde kurulum gerektirmeden denenebilir; GitHub Pages’e statik dağıtım yapılabilir. |
| TypeScript strict | Çok sayıda alan modeli ve sistem arası protokolde tip uyuşmazlıklarını erken yakalar. Modüller arası sözleşmeleri görünür kılar. |
| HTML tablolar ve formlar | Oyunun ana yükü yönetim ekranlarıdır. Sıralama, filtre, erişilebilirlik ve metin seçilebilirliği HTML’de daha doğaldır. |
| Canvas/PixiJS yalnız maç sahasında | Hareketli 2D saha için çizim katmanı sağlar; tüm yönetim UI’sini oyun motoruna taşımayı gerektirmez. |
| Worker tabanlı simülasyon | Günlük dünya adımı ve maç hesapları ana iş parçacığını bloke etmez. |
| IndexedDB | Birden fazla sezonluk kayıtları tarayıcı içinde saklamak için uygundur; dışa aktarma yedek yolu olur. |

Önceki “saf JavaScript” önerisiyle farklılaşma, projenin küçük bir animasyon prototipinden daha geniş bir veri sistemi olmasıdır. Oyuncu, kulüp, sözleşme, maç olayı, kayıt göçü ve worker mesajları arasındaki sözleşmelerin derleyici tarafından denetlenmesi bakım maliyetini düşürür. JavaScript çalıştırma maliyeti açısından daha hafif görünse de TypeScript derlemesi çalışma zamanında tip denetimi eklemez; üretilecek kod yine JavaScript’tir.

### 2.3 Kararın değişebileceği durumlar

| Durum | Değerlendirilecek değişiklik | Tetikleyici |
|---|---|---|
| Kullanıcılar çevrimdışı masaüstü uygulamasını özellikle ister | Tauri sarmalı | Web sürümünde kayıt/performans doğrulandıktan sonra; yerel dosya yedekleme veya masaüstü mağaza dağıtımı anlamlı olduğunda |
| WebView farkları hata üretir | Tauri yerine saf PWA veya ayrı native istemci | Hedef cihaz testlerinde aynı UI davranışı sürdürülemiyorsa |
| Oyun tam ekran, sahne odaklı 2D ürüne dönüşür | Phaser veya Godot değerlendirmesi | Yönetim tabloları ikincil kalır ve etkileşimin çoğu sahnede gerçekleşirse |
| Mobil tarayıcı sınırları aşılamaz | Yerel mobil istemci | Worker, depolama veya tarayıcı yaşam döngüsü sorunu kullanıcı deneyimini engelliyorsa |
| Çok büyük simülasyon web bellek sınırlarına takılır | Sunucu simülasyonu veya masaüstü yardımcı süreç | Ölçümlü profillerde 20 lig dünya simülasyonu hedef cihazlarda bütçeyi aşarsa |

## 3. Katmanlar ve modül yapısı

### 3.1 Önerilen kaynak ağacı

```text
src/
  app/
    bootstrap/
    routes/
    config/
  engine/
    match/
      api/
      phases/
      decisions/
      events/
      geometry/
      calibration/
  sim/
    world/
      calendar/
      daily-step/
      season/
      competitions/
      retirement/
    ai/
      club/
      manager/
      scouting/
      transfer-market/
    economy/
      ledger/
      budgets/
      sponsorship/
      debt/
    transfer/
      negotiation/
      contract/
      loan/
      clauses/
    training/
      weekly-plan/
      load/
      development/
    youth/
      intake/
      academy/
      generation/
  data/
    generators/
      world/
      player/
      club/
    names/
    cultures/
    prohibited/        # yasaklı ad denetim kodu; liste dosyaları depo kökünde data/yasakli/*.txt (TELIF.md)
    defaults/
  store/
    commands/
    events/
    projections/
    persistence/
    migrations/
    export/
  ui/
    screens/
    components/
    tables/
    forms/
    accessibility/
  render/
    pitch/
      camera/
      interpolation/
      markers/
      overlays/
  workers/
    protocol/
    simulation.worker/
    match.worker/
    compression.worker/
  shared/
    ids/
    math/
    random/
    validation/
    constants/
```

**Ad kuralı (bağlayıcı):** Maç motorunun tek yeri `src/engine/match/`'tir. `src/simulation/match/`, `src/sim/match/`, `src/worker/match-worker/` gibi adlar **kullanılmaz**; maç worker'ı `src/workers/match.worker/` yalnız `engine/match` API'sini çağıran ince sarmaldır, motor kodu içermez. Maç saha görünümü `src/render/pitch/` (ekran bileşeni `src/ui/screens/`) altındadır; `src/ui/match-view/` adı kullanılmaz. Diğer belgelerdeki (ör. YOL_HARITASI Aşama 5 çıktıları) yol adları bu ağacın kopyası olmalıdır.

### 3.2 Katman bağımlılığı

| Katman | İzin verilen bağımlılık | Yasaklanan bağımlılık |
|---|---|---|
| `engine/match` | Kendi iç modülleri ve saf matematik/kimlik yardımcıları | `sim`, `store`, `ui`, `render`, tarayıcı API’leri |
| `sim/*` | `engine/match` API’si, `shared`, kendi alan modülleri | `ui`, `render`, IndexedDB doğrudan erişimi |
| `store/*` | Alan tipleri, olay şemaları, doğrulayıcılar | Ekran bileşeni veya Canvas çizimi |
| `workers/*` | Simülasyon API’si, worker protokolü, typed array | UI bileşeni |
| `ui/*` | Store sorguları/projeksiyonları, komut gönderme API’si | Dünya verisini doğrudan mutasyona uğratma |
| `render/*` | Maç görsel kareleri ve çizim parametreleri | Ekonomi, transfer veya kalıcı kayıt |
| `data/*` | Üreteçler, yasaklı liste, PRNG API’si | UI, depolama, gerçek kişi veri tabanı |

`engine/match` bağımsızdır: maç girişi, iki takımın kadro/taktik anlık görüntüsü, maç koşulları ve rastgelelik tohumu içerir. Çıktısı maç sonucu, istatistikler ve sıralı olaylar olur. Maç motoru oyuncu sözleşmesini veya kulüp bakiyesini değiştirmez.

### 3.2.1 Maç girdi/çıktı sözleşmesi eşlemesi

Kanonik ad kaynağı `docs/SOZLUK_ARAYUZ.md` C bölümüdür; `docs/MAC_MOTORU.md` §2.1–2.5 bu adlara uyarlanır. Tip tanımları `src/engine/match/api/` altında tek dosya grubunda durur; `sim/*` bu tipleri yalnız import eder, kopyalamaz. "Üreten" sütunu, MatchInput'u kuran (`sim/world` maç günü adımı) veya MatchOutput'u tüketen modülü gösterir.

**MatchInput**

| MAC_MOTORU §2 (eski yazım) | Kanonik alan (SOZLUK C.1) | Tip / ölçek | Üreten / kaynak |
|---|---|---|---|
| `matchId` | `matchId` | EntityId | `sim/world` ← `Fixture.id` |
| `seed` | `seed` | uint32/uint64 | `Fixture.matchSeed` |
| `homeTeam`, `awayTeam` | `homeTeam`, `awayTeam` | TeamInput | `sim/world` + kadro/taktik projeksiyonu |
| `environment` | `environment` | EnvironmentInput (hava, saha, `homeAdvantage`, `crowdIntensity`, `matchImportance` ∈ [0,1], `referee.*` ∈ [0,1]) | `sim/world` (takvim, stadyum, hakem ataması) |
| `modelMode` | `modelMode` | enum `fast`/`spatial` | Kullanıcı maçı izliyorsa `spatial`, aksi hâlde `fast` |
| `spatialCapture` | `spatialCapture` | boolean | UI izleme isteği |
| `duration` ("Dakika") | `duration` | **yapı** (normal süre, uzatma, devre arası); tek sayı değildir | Lig/kupa kuralı |
| `lineup[11]` | `lineup` | PlayerInput[11] | Kadro seçimi |
| `substitutes[]` | `substitutes` | PlayerInput[] (hedef 9, sabit değil) | Kadro seçimi |
| `tactics` | `tactics` | TacticsInput (SOZLUK B.1–B.3 alan yolları; `set_pieces` alt şeması) | Taktik projeksiyonu |
| `teamState`, `captainId`, `benchPlan`, `formationVersion` | Aynı | — | `benchPlan` V0.1'de yalnız maç öncesi sabit plan |
| `attributes` | `attributes` | 49 anahtar, 1–20 (VERI_MODELI §9.4 A) | Oyuncu kaydı |
| `hiddenTraits` | `hiddenTraits` | V0.1 etkin anahtarlar, 1–20 | Oyuncu kaydı (VERI_MODELI §9.5) |
| `form` | `form` | 1–20 | `formHistory`'den dönüşüm (VERI_MODELI §9.5) |
| `condition`, `sharpness`, `morale` | Aynı | uint8 0–100 | Oyuncu durumu |
| `positions` | `positions` | 0–100 | Oyuncu kaydı |
| — (yoktu) | `roleAssignments` | rol, görev, `role_fit`, `position_familiarity` | Taktik projeksiyonu |
| `injuryState` | `injuryState` | yapı | `injuryStatus` + `injuryDaysRemaining`'den dönüşüm |
| `preferredFoot`, `heightCm`, `weightKg`, `minutesRecent`, `relationshipVector`, `disciplineState` | Aynı | — | Oyuncu kaydı / ilişki modülü |

`PlayerInput.derived.speed`, görünür `acceleration` ve `pace` ortalamasıdır; `card_tendency`, `discipline` ve `temperament` üzerinden VERI_MODELI §9.5/K7 formülüyle türetilir. `experience` kariyer resmî maç sayısından hesaplanır; bu istatistik Aşama 3 kaydında olmadığı için şimdilik nötr 10 taşınır. `minutesRecent`, `relationshipVector` ve `roleAssignments` şimdilik boş varsayılandır; sırasıyla Aşama 6, Aşama 5 ve Aşama 4'te doldurulacaktır.

**MatchOutput**

| MAC_MOTORU §2.5 (eski yazım) | Kanonik alan (SOZLUK C.2) | Tüketen |
|---|---|---|
| `score` | `score {homeGoals, awayGoals}` | `sim/world` → `Fixture.homeGoals/awayGoals` |
| `events[]` | `events` | `store/events` (maç arşivi), `render/pitch` |
| `teamStats`, `playerStats[]`, `playerRatings[]` | `teamStats`, `playerStats`, `playerRatings` | Projeksiyonlar, form güncellemesi |
| `injuries[]`, `cards[]`, `substitutions[]` | `injuries`, `cards`, `substitutions` | Sakatlık/disiplin modülleri |
| `fatigue[]` | `fatigue` | Kondisyon modülü |
| `tacticalFingerprint` | **`teamBehaviorMetrics`** (ad değişti; TD kariyerindeki `manager.tacticalFingerprint` ile karışmasın) | `sim/ai` rakip analizi |
| `positionFrames[]` | `positionFrames` (yalnız `spatialCapture = true`) | `render/pitch` |
| `replayLog` | `replayLog` | Hata ayıklama, golden-seed (TEST_PLANI §22) |

Köşeli parantezli yazımlar (`lineup[11]`, `events[]`) alan adı değil tip gösterimidir; kanonik adlar parantezsizdir. Sözleşme değişikliği `MatchInput`/`MatchOutput` şema sürümünü artırır ve golden-seed kapısından geçer.

### 3.3 Sorumluluk sınırları

| Modül | Sahip olduğu kararlar |
|---|---|
| `sim/world` | Günlük adımı, fikstür, sezon geçişi, takvim tetikleri, emeklilik/generasyon zamanlaması |
| `sim/ai` | Kulüp hedefleri, kadro ihtiyacı, transfer teklifi, taktik seçimi, teknik direktör kararı |
| `sim/economy` | Gelir/gider kalemleri, nakit akışı, borç ve faiz, bütçe projeksiyonu |
| `sim/transfer` | Görüşme, sözleşme koşulları, kiralık ve satın alma opsiyonu |
| `sim/training` | Haftalık plan, iş yükü, antrenör uzmanlığı, gelişim etkisi |
| `sim/youth` | Akademi üretimi, genç oyuncu gelişim hattı |
| `data` | Kurgusal isim ve dünya üretimi, kültür parametreleri, yasaklı ad kontrolü |
| `store` | Komut/olay günlüğü, projeksiyon, kayıt ve sürüm göçü |
| `ui` | Ekran sunumu, kullanıcı komutlarının doğrulanıp gönderilmesi |
| `render` | Maç durumunun 2D görsel sunumu |
| `workers` | Ana iş parçacığından ayrılmış hesaplama, mesaj geçişi |

## 4. Olay veri yolu, komutlar ve tekrar

### 4.1 Akış

```text
Kullanıcı eylemi
  → Komut doğrulama
  → Alan sistemi komutu işler
  → Sıralı olaylar üretilir
  → Projeksiyonlar güncellenir
  → Arayüz yeni görünümü okur
```

| Kavram | Örnek | İşlev |
|---|---|---|
| Komut | `SubmitTransferOffer` | Kullanıcının veya YZ’nin niyetini ifade eder. |
| Olay | `TransferOfferSubmitted` | Kabul edilmiş bir durum değişikliğini kaydeder. |
| Sorgu | `GetSquadOverview` | Durumu değiştirmeden ekran verisi getirir. |
| Projeksiyon | Kulüp kadro görünümü | Olaylardan türetilen, UI için hazırlanmış veri. |
| Tohum | Sezon başlangıç tohumu | Rastgele olayların yeniden üretilebilir olmasını sağlar. |

Olay günlüğü, kullanıcı komutlarının kendisini ve sonuç olaylarını ayrı tutar. Yeniden oynatma için kayıt başlığı; oyun sürümü, şema sürümü, dünya tohumu ve simülasyon motoru sürümünü taşır. Eski motor sürümünün olayları yeni motorla tekrar oynatılması sonuçları değiştirebileceğinden, göç politikası ayrıca belirlenir.

### 4.2 Komut/olay kuralları

| Kural | Uygulama |
|---|---|
| Komut, niyet bildirir | “Oyuncuya teklif ver” bir komuttur; teklifin kaydı olaydır. |
| Olay geçmişteki gerçeği bildirir | Olaylar yazıldıktan sonra değiştirilmez; düzeltme yeni olayla yapılır. |
| Olay sırası deterministiktir | Gün numarası, olay sıra numarası ve varlık kimliği bağlayıcı sıralama anahtarıdır. |
| Bir olay bir kez uygulanır | `eventId` tekrar işlenirse idempotent işleme uygulanır. |
| Rastgelelik alan bazındadır | Maç, gençlik alımı ve transfer pazarı farklı PRNG akışları kullanır. |
| UI doğrudan varlık güncellemez | Değişiklik yalnız komutla istenir. |

### 4.3 Tekrar ve hata ayıklama

Geliştirici araçlarında bir kayıt için şu bilgiler incelenebilir: son işlenen olay sırası, komut girdisi, simülasyon tohumu, motor sürümü, varlık sayıları ve günlük adım süreleri. Deterministik tekrar, bir hatanın “hangi karar zincirinde” oluştuğunu bulmayı sağlar. Üretim sürümünde kullanıcı verisi paylaşımına ihtiyaç olmadan kayıt içi tanılama sunulur.

## 5. Zaman sistemi ve takvim

### 5.1 Günlük adım

Dünya zamanı günlük adımlarla ilerler. Bir maç günü, günün sıradan simülasyon adımlarından ayrı bir fikstür olayıdır; maç motoru gerekli olduğunda çağrılır.

| Günlük sıra | Sistem | Örnek sonuç |
|---:|---|---|
| 1 | Takvim olaylarını getir | Maç, maaş günü, sözleşme sonu, kura |
| 2 | Kondisyon ve sakatlık iyileşmesi | Dinlenme ve tedavi günleri işlenir |
| 3 | Antrenman | Planlı seanslar, yük ve gelişim uygulanır |
| 4 | Oyuncu morali ve ilişkiler | Süre beklentisi ve takım içi etkiler hesaplanır |
| 5 | Kulüp AI | Kadro, taktik, personel ve bütçe kararları |
| 6 | Transfer pazarı | Teklif, görüşme ve sözleşme adımları |
| 7 | Ekonomi | Günlük veya vadesi gelen finans hareketleri |
| 8 | Lig ve kupa | Maç günü varsa fikstür maçı çalıştırılır |
| 9 | Olayları sabitle | Olay günlüğü ve kayıt kontrol noktası güncellenir |

Sıralama aynı gün için sabittir. Örneğin maç öncesi kondisyon hesaplanır, maç sonrası performans morali etkiler; maaş ödemesi ise tanımlı vade gününde gerçekleşir.

### 5.2 Takvim olayları

| Olay | Örnek sıklık | Etki |
|---|---:|---|
| Antrenman seansı | Haftada 4–6 gün | Yük, gelişim ve sakatlık riski |
| Maaş ve personel ödemesi | Haftalık veya aylık | Nakit akışı ve borç |
| Lig maçı | Takvim yoğunluğuna göre | Sonuç, puan, istatistik |
| Kupa maçı | Kura ve tur takvimine göre | Eleme, gelir, itibar |
| Transfer penceresi | Ülke kuralına bağlı | Tescil ve transfer uygunluğu |
| Yönetim değerlendirmesi | Aylık ve sezon sonu | Güven, hedef, yatırım kararı |
| Gençlik alımı | Sezonda 1–2 kez | Yeni oyuncu nesli |
| Sözleşme bitişi | Bireysel vade | Yenileme, serbest kalma |
| Emeklilik değerlendirmesi | Sezon sonu | Oyuncu kariyerinin bitişi |
| Medya olayı | Olay koşuluna bağlı | İtibar ve moral |

### 5.3 Hızlı ilerleme ve kesinti noktaları

“Sonraki maça kadar” ilerleme bir günlük adımları tek tek işler; yalnız ekranda her günü çizmez. Kullanıcı tercihine göre şu kesintilerde durur:

| Kesinti | Varsayılan davranış |
|---|---|
| Kullanıcının maçı başlamak üzere | Dur ve kadro/taktik ekranını aç |
| Teklif veya sözleşme kararı bekliyor | Dur veya gelen kutusu bildirimi üret |
| Oyuncu sakatlandı | Ayarlanabilir; ciddi sakatlıkta dur |
| Yönetim ültimatomu / hedef kararı | Dur |
| Transfer teklifine yanıt süresi doluyor | Dur |
| Kupa/lig sezonu tamamlandı | Dur ve değerlendirme ekranı göster |
| Hiçbir kritik olay yok | Sonraki maç gününe kadar ilerle |

Hızlı ilerleme sırasında 30 günlük aralıklarla ara kontrol noktası kaydı alınması önerilir. Kesinti noktaları kullanıcı tercihleriyle “dur”, “bildir”, “görmezden gel” olarak ayarlanabilir.

## 6. Worker mimarisi

### 6.1 Worker türleri

| Worker | Görev | Ana iş parçacığına dönen veri |
|---|---|---|
| Simülasyon worker | Günlük dünya adımları, AI, ekonomi, sezon | Özet olaylar, bildirimler, ilerleme sayacı |
| Maç worker | Maç motoru ve olay üretimi | Maç olayları, istatistikler, kare örnekleri |
| Render | Tercihen ana thread Canvas; destek varsa OffscreenCanvas worker | Görsel kare veya çizim tamamlandı bildirimi |
| Sıkıştırma worker | Kayıt dışa aktarma ve arşiv sıkıştırma | Blob, boyut, checksum |

Uzun simülasyon ile maç motoru aynı anda çalıştırılacaksa, maç günü dünya adımının bloke olmaması için çağrı sıralaması protokolle belirlenir. İlk sürümde simülasyon worker içinde maç worker API’sini senkron mantıksal çağrı olarak kullanmak; görsel oynatımı ise tamamlanmış olay akışından ayrı yürütmek yeterlidir.

### 6.2 Sürümlü mesaj protokolü

Her mesajda `protocolVersion`, `requestId`, `sessionId` ve `type` bulunur.

| Mesaj | Yön | İçerik |
|---|---|---|
| `INIT` | UI → worker | Kayıt anlık görüntüsü, motor sürümü, tohum |
| `ADVANCE_DAYS` | UI → sim worker | Gün sayısı ve kesinti tercihleri |
| `ADVANCE_TO_MATCH` | UI → sim worker | Sonraki kullanıcı maçına kadar hedef |
| `PROGRESS` | worker → UI | Gün, tamamlanma oranı, son işlem süresi |
| `EVENT_BATCH` | worker → UI | Sıralı ve sürümlü alan olayları |
| `MATCH_FRAME_BATCH` | match worker → render | Zaman damgalı pozisyon kareleri |
| `PAUSE` | UI → worker | Güvenli olay sınırında dur |
| `SNAPSHOT_READY` | worker → store | Kontrol noktası için serileştirilmiş veri |
| `ERROR` | worker → UI | Hata kodu, kurtarılabilirlik, olay kimliği |

Mesajlar boyut sınırına göre gruplandırılır; büyük typed array’ler kopyalama yerine transferable buffer olarak aktarılır. UI, eski `requestId` ile gelen yanıtı yok sayar.

## 7. Test mimarisi

Kullanıcı “test et” demediği için burada test planı ve bütçeler tanımlanır; bu yanıt kapsamında test çalıştırma yapılmamıştır.

| Test türü | Araç/yöntem | Hedef |
|---|---|---|
| Birim testi | Vitest | Hesap kuralları, sözleşme koşulları, ekonomi defteri |
| Alan sözleşmesi testi | Vitest şema doğrulama | Worker mesajı ve kayıt olaylarının sürüm uyumu |
| Determinizm testi | Sabit tohum ve komut akışı | Aynı girdiyle aynı hash |
| Golden-seed testi | TEST_PLANI §22 golden kümesi: ≥ 50 maç, ≥ 20 dünya (K8), modül başına ≥ 5 seed | Olay hash'i birebir; parametre değişince golden yenilenir ve sürüm kapısından geçer |
| Bot testi | Kullanıcı olmayan kulüp yöneticileri | 15–20 sezon dünya davranışı |
| Performans bütçe testi | CI ölçüm işi | Günlük adım, sezon ve kayıt yükleme hedefleri |
| Özellik tabanlı test | Üretilmiş rastgele geçerli durumlar | Bakiye, puan, yaş ve sözleşme değişmezleri |
| Mutasyon testi | Kritik alan modüllerinde seçilmiş testler | Testlerin önemli hata sınıflarını yakalaması |
| Kayıt göçü testi | Her eski şema için sabit fixture | Eski kayıtların yeni şemaya kayıpsız taşınması |
| Telif adı testi | Üretilmiş ad kümeleri ve yasaklı listeler (TELIF.md "Çalıştırılabilir politika") | ≥ 50 000 kişi adı + ≥ 10 000 kulüp/lig/kupa/stadyum adında kabul edilmiş çakışma = 0 |
| Tarayıcı testi | Telefon ve masaüstü hedefleri | IndexedDB, worker, canvas, erişilebilir UI |

### 7.1 Determinizm ve kalibrasyon

| Ölçü | Başlangıç hedefi |
|---|---:|
| Aynı build, aynı tohum, aynı komut dizisi | Olay ve sonuç hash’i birebir aynı |
| Golden-seed sayısı | Her PR: 50 golden maç + 20 golden dünya × 1 sezon; sürüm kapısı: 100 seed × 20 sezon (TEST_PLANI §11.1, §22) |
| Kalibrasyon sezonu | Tohum başına en az 10 sezon |
| Lig seviyesi kalibrasyonu | Düşük, orta, yüksek skorlu üç profil |
| Maç hedefleri | Gol 2,75–3,44/maç; isabetli şut oranı yaklaşık %31,5–34,4 |
| Ev avantajı | Ortalama gol farkında yaklaşık +0,3; aralıkla raporlanır |
| Üretimsel sapma | Denge testi başarısızsa dağılım ve örnek olay raporu saklanır |

Golden-seed sonuçları oyun tasarım hedefidir; gerçek dünya verisini kopyalamaz. Kaynaklarda yer alan istatistik aralıkları kalibrasyon referansı olarak kullanılır; birebir sonuç garantisi değildir.

## 8. UI mimarisi

### 8.1 Telefon-ilk düzen

| Genişlik | Düzen |
|---|---|
| 360–430 px | Alt gezinme, tek sütun, kartlar, yatay kaydırılabilir geniş tablolar |
| 431–900 px | İki sütunlu özet paneller, daraltılabilir yan menü |
| 901 px ve üstü | Sol gezinme, ana içerik ve bağlamsal yan panel |
| Masaüstü geniş tablo | Sabit başlık, sütun seçimi, sanal kaydırma, klavye ile sıralama |
| Telefon tablosu | En önemli 3–5 sütun; ayrıntı satırına dokunarak açılır |

### 8.2 Ekran kataloğu

| # | Ekran | Ana karar |
|---:|---|---|
| 1 | Ana panel | Bugün hangi kararı önce vermeli? |
| 2 | Gelen kutusu | Hangi bildirim/teklif yanıt bekliyor? |
| 3 | Takvim | Maç ve kritik tarihlere nasıl hazırlanmalı? |
| 4 | Kulüp özeti | Kulübün genel durumu ve hedefleri ne? |
| 5 | Kadro listesi | Hangi oyuncular oynatılmalı veya elden çıkarılmalı? |
| 6 | Oyuncu profili | Oyuncunun güçlü, zayıf ve gizli yönleri ne ölçüde biliniyor? |
| 7 | Oyuncu karşılaştırma | Hangi aday taktiğe ve bütçeye daha uygun? |
| 8 | Diziliş kurucu | Hangi başlangıç ve topsuz diziliş kullanılmalı? |
| 9 | Taktik talimatları | Tempo, genişlik, pres ve geçiş kararları ne olmalı? |
| 10 | Oyuncu rolü/talimatı | Her oyuncudan hangi görev istenmeli? |
| 11 | Duran top | Korner ve serbest vuruş görevleri nasıl dağıtılmalı? |
| 12 | Maç önü | Kadro, rakip, hava ve yorgunluk değerlendirmesi |
| 13 | Canlı maç | 2D saha, olay akışı ve maç içi değişiklikler |
| 14 | Maç raporu | Sonuç hangi kararlarla oluştu? |
| 15 | İstatistik merkezi | Takım ve oyuncu performans eğilimleri |
| 16 | Scout merkezi | Hangi bölge/özellik için arama yapılmalı? |
| 17 | Oyuncu arama | Adayları filtrele, karşılaştır ve izle |
| 18 | Transfer görüşmesi | Ücret, maaş, prim ve menajer talebi dengesi |
| 19 | Transfer pazarı | Kulüplerin teklifleri ve uygun oyuncular |
| 20 | Sözleşme yönetimi | Yenileme, son tarih, opsiyon ve ücret kontrolü |
| 21 | Kiralık oyuncular | Gelişim, süre ve satın alma opsiyonu |
| 22 | Antrenman haftası | Takım seansları ve yük planı |
| 23 | Bireysel gelişim | Oyuncu rolü ve gelişim hedefi |
| 24 | Personel | Antrenör ve uzmanlık dağılımı |
| 25 | Gençlik akademisi | Alım, tesis ve genç oyuncu gelişimi |
| 26 | Lig tablosu | Puan durumu, averaj ve yükselme/düşme |
| 27 | Kupa ağacı | Tur, eşleşme ve ödül |
| 28 | Finans özeti | Nakit, bütçe ve sezon projeksiyonu |
| 29 | Finans defteri | Gelir, gider, borç ve taksit ayrıntısı |
| 30 | Sponsorlar | Teklif ve hedef karşılaştırması |
| 31 | Stadyum/tesis | Kapasite, bakım ve yatırım |
| 32 | Yönetim kurulu | Hedef, güven ve istekler |
| 33 | Taraftar/moral | Taraftar beklentisi ve takım morali |
| 34 | Teknik direktör kariyeri | İtibar, lisans, deneyim ve iş güvenliği |
| 35 | Dünya görünümü | Ülkeler, ligler, kulüp hareketliliği |
| 36 | Sezon sonu | Ödüller, değerlendirme ve yeni sezon hedefi |
| 37 | Ayarlar/kayıt | Kayıt yuvası, yedek, hız ve erişilebilirlik |
| 38 | Telif/üretim denetimi | Ad üretim çakışmalarının sürüm içi özeti |

### 8.3 Erişilebilirlik ve tablolar

| Alan | Gereksinim |
|---|---|
| Klavye | Tüm kontroller klavyeyle erişilebilir; odak görünür |
| Renk | Form, moral veya sakatlık yalnız renkle anlatılmaz; metin/ikon eklenir |
| Kontrast | Metin kontrastı WCAG AA hedefiyle tasarlanır |
| Hareket | Animasyon azaltma tercihi; maçta hareket durdurma |
| Ekran okuyucu | Form alanları etiketli, tablo başlıkları semantik |
| Tablolar | Sıralama durumu duyurulur; sütun gizleme açıklanır |
| Dokunma | Kritik hedefler yaklaşık 44×44 CSS px |
| Metin ölçeği | %200 yakınlaştırmada temel akış bozulmaz |
| Maç yorumu | Görsel olayların metin karşılığı sunulur |

### 8.4 2D saha çizimi

Saha, maç motorunun kararlarını yeniden hesaplamaz; olayların konum örneklerini gösterir. Motor mantıksal zamanı sabit adımlarla ilerletir. Render, iki ardışık konum karesi arasında enterpolasyon yapar.

```text
renderPosition = lerp(previousPosition, nextPosition, frameFraction)
```

| Unsur | Karar |
|---|---|
| Mantıksal simülasyon | 10 Hz hedef adım; cihaz yüküne göre görsel akıştan bağımsız |
| Görsel çizim | requestAnimationFrame ile 60 fps hedefi; düşük güçlü cihazda 30 fps kabul edilir |
| Enterpolasyon | Oyuncu ve top için iki olay karesi arasında doğrusal veya yumuşatılmış geçiş |
| Kamera | Yatay/dikey saha, top çevresinde yumuşak takip; kullanıcı sabit kamera seçebilir |
| Oyuncu işaretleri | Numara, takım rengi, seçili oyuncu halkası; renk tek başına ayrım aracı olmaz |
| Olay katmanı | Pas çizgisi, şut izi, koşu oku, top kaybı işareti |
| Yük azaltma | Ekran dışı veya düşük önem animasyonları atlanır; maç sonucu değişmez |
| Erişilebilir sunum | Olay akışı ve kısa metin yorumu saha animasyonuna alternatif olur |

## 9. Sürüm, Git disiplini ve ADR

| Pratik | Karar |
|---|---|
| Ana dal | Her zaman derlenebilir tasarım hedefi; tamamlanmamış özellikler ayrı dalda |
| Değişiklik boyutu | Bir alan modülü veya ekran akışı başına küçük değişiklikler |
| Commit | Alan kapsamını ve kullanıcı etkisini anlatan kısa mesaj |
| Etiket | Her oynanabilir sürüm için sürüm etiketi ve kayıt şema sürümü |
| PR açıklaması | Değişen alan, veri göçü, performans etkisi, telif kontrolü |
| ADR | Teknoloji, kayıt formatı, deterministik PRNG, worker protokolü gibi geri dönüş maliyeti yüksek kararlar |
| ADR içeriği | Bağlam, seçenekler, karar, sonuçlar, kararın gözden geçirme koşulu |
| Kayıt uyumluluğu | Her sürümde desteklenen en eski kayıt şeması belirtilir |
| Telif denetimi | Yeni ad, görsel, metin ve lisans girdileri sürüm kontrolünde incelenir |
| Performans kaydı | Golden-seed ve CI ölçümleri sürüm notuna eklenir |

ADR dosyaları `docs/adr/NNNN-baslik.md` biçiminde numaralanır; kabul edilen ADR değiştirilmez, yerine yeni ADR yazılır ("yerini aldı: ADR-NNNN").

### 9.1 ADR-0001: Dil olarak strict TypeScript

| Alan | İçerik |
|---|---|
| Durum | Kabul edildi (tasarım aşaması, 6 Ara 2026); kod başlamadan önce onay kapısında Gurkan onayı beklenir |
| Bağlam | Proje tarayıcı önce (Vite + Canvas/PixiJS + Web Worker + IndexedDB) çalışacak. Çok sayıda alan modeli (≈ 49 + 20 oyuncu alanı, taktik paketi, `MatchInput`/`MatchOutput`, worker mesajları, kayıt şeması ve göçleri) modüller arasında taşınıyor. İlk taslaklarda (araştırma notları, context.md teknoloji önerisi aşaması) "saf JavaScript + JSDoc" seçeneği de anılmıştı. |
| Seçenekler | (1) Saf JavaScript (ES2022) — derleme adımı yok, en az araç; sözleşme hataları çalışma zamanında yakalanır. (2) JavaScript + JSDoc tip yorumları + `tsc --checkJs` — derleme yok ama tip denetimi kısmi ve yorum yükü yüksek. (3) **strict TypeScript** — Vite zaten derleme yapar; tipler derleme zamanında silinir, çalışma zamanı maliyeti yok. (4) Rust/WASM çekirdek + TS arayüz — performans fazlası V0.1 ölçeğinde (maç ≤ 6 ms telefon) gereksiz, iki dil maliyeti yüksek. |
| Karar | **(3) strict TypeScript** (`strict: true`, `noUncheckedIndexedAccess: true`, `exactOptionalPropertyTypes: true`). Maç motoru tipleri `src/engine/match/api/` altında tek kaynak; worker protokolü ve kayıt şeması tipleri `src/workers/protocol/` ve `src/store/migrations/` altında. Çalışma zamanı doğrulaması (içe aktarılan kayıt, worker mesajı) ayrıca şema doğrulayıcıyla yapılır; tipler buna güvence değildir. |
| Sonuçlar | + Sözleşme kırılmaları derlemede yakalanır; Claude/Codex ile üretilen kodda alan adı uyuşmazlığı (ör. eski `tacticalFingerprint` / yeni `teamBehaviorMetrics`) derlenmez. + Yeniden adlandırma ve göç güvenli. − Derleme adımı ve tip bakım yükü. − Sıcak yolda (`engine/match`) tip soyutlamaları performansı etkilemez, ama typed array erişiminde `noUncheckedIndexedAccess` gereksiz kontrol yazdırabilir; sıcak yol için yerel istisna kuralı ADR-0002 adayıdır. |
| Gözden geçirme koşulu | Hızlı model telefon p95 bütçesi (≤ 15 ms/maç, PERFORMANS_KAYIT §2) TS→JS çıktısıyla iki ardışık aşamada aşılırsa sıcak yol için WASM değerlendirilir (yeni ADR). Dil kararı başka gerekçeyle yeniden açılmaz. |
| İlgili | §2.2 nihai öneri; DENETIM §2.8 (TS/JS karar geçmişi belirsizliği bu ADR ile kapatılır). |

---
