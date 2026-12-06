# Performans ve Kayıt Planı

## 1. Hedef cihaz ve ölçüm ilkeleri

**Tek senaryo (KARARLAR K8):** 24 kulüp (12+12), tek etkin ülke, 22 lig haftası, kadro 20–24 (ort. 22) → kulüp oyuncusu 480–576 (tipik 528) + ≈ 60 serbest/akademi = **≈ 600 oyuncu kaydı (540–640)**. Sezonda maç: lig 24 × 22 / 2 = **264** + kupa **≈ 23** = **287** resmî maç (+ isteğe bağlı ≈ 48 hazırlık maçı: 24 kulüp × 4 / 2). Sezon çerçevesi 46 hafta = 322 dünya günü (K9).

**Tek cihaz profili (K8):** "orta sınıf telefon (≈ 2021 orta segment, 4 çekirdek) ve 2020 sonrası dizüstü tarayıcı". Bu profilde iki referans cihaz ölçülür; **bağlayıcı bütçe telefondadır**, dizüstü değeri aynı profilin bilgi amaçlı ölçümüdür ve tasarım varsayımı olarak telefon ≈ 3 × dizüstü süresi alınır (katsayı her aşama kapısında gerçek cihazla yeniden ölçülür). Başka cihaz sınıfı (düşük seviye mobil, masaüstü iş istasyonu) için ayrı bütçe yazılmaz; tüm p95 testleri (TEST_PLANI §12) bu profilde koşar.

**Genişleme senaryosu** (20 lig / 500 kulüp / ~12 000 oyuncu) yalnız ölçek eğrisi için yan sütunda tahmin olarak verilir; V0.1 kapısı değildir.

| Ölçüm ilkesi | Karar |
|---|---|
| Simülasyon hızını render belirlemez | Dünya günleri ve maç adımları sabit mantıksal sırada çalışır. |
| Süreler p50 ve p95 raporlanır | Tek sıcak ölçüm yerine 20 tekrar ve dağılım kullanılır. |
| CI bütçesi sabit test dünyası kullanır | Seed, oyuncu sayısı, kulüp sayısı ve tarayıcı sürümü raporlanır. |
| İlk hedef ölçümlüdür | Aşağıdaki süreler tasarım hedefidir; gerçek benchmark sonuçlarıyla güncellenir. |
| Büyük dünya artışları izlenir | 2 lig prototipinden 20 lig testine kadar süre ve bellek eğrisi tutulur. |

## 2. Simülasyon performans bütçeleri

Rakamlar **simülasyon hesaplama süresi** içindir (Worker açık, UI boşta, ısınma sonrası); kullanıcıya gösterilen bekleme süresi ilerleme mesajlarıyla yönetilir.

### 2.0 Hızlı model maç maliyetinin türetilmesi

Hızlı model başlangıç olay profili (KARARLAR K7): maç başına ≈ 180 sahiplik zinciri × 4,1 aksiyon ≈ **740 aksiyon**, 29 şut (her biri 3 adımlı şut ağacı, K2), ≈ 23,5 faul + kart lojiti, ≈ 9,6 korner, değişiklik ve yorgunluk güncellemeleri.

| Kalem | İşlem tahmini | Dizüstü | Telefon (× 3) |
|---|---|---:|---:|
| Aksiyon kararı (≈ 6 seçenek × ≈ 15 terimli fayda + softmax, 2–4 PRNG çekilişi) | ≈ 150–250 aritmetik işlem/aksiyon | ≈ 1,0–1,5 µs/aksiyon | ≈ 3–4,5 µs |
| Aksiyon çözümü + olay yazma (typed array) + istatistik sayacı | — | ≈ 0,5 µs/aksiyon | ≈ 1,5 µs |
| 740 aksiyon toplamı | — | ≈ 1,1–1,5 ms | ≈ 3,3–4,5 ms |
| Şut ağacı, faul/kart, yorgunluk, maç sonu özet | ≈ 100 olay | ≈ 0,2–0,4 ms | ≈ 0,6–1,2 ms |
| **Maç başına p50** | | **≈ 1,5 ms → bütçe ≤ 2 ms** | **≈ 4,5 ms → bütçe ≤ 6 ms** |
| **Maç başına p95** (GC, termal, JIT dalgalanması ≈ 2,5 × p50) | | **≤ 5 ms** | **≤ 15 ms** |

Dizüstü değerleri MAC_MOTORU §11.1'deki "p50 < 2 ms, p95 < 5 ms" hedefinin aynısıdır; telefon değerleri bu profilin bağlayıcı karşılığıdır.

**Sezon maç simülasyonu (yalnız maç motoru):** 287 resmî maç × p50 → telefon ≈ 287 × 4,5–6 ms ≈ **1,3–1,7 sn**, dizüstü ≈ 287 × 1,5–2 ms ≈ **0,4–0,6 sn**. En kötü durum (her maç p95'te): telefon 287 × 15 ms ≈ 4,3 sn. Hazırlık maçları (≈ 48) dahil edilirse +0,3 sn (p50) / +0,7 sn (p95).

**Uzamsal model (kullanıcının izlediği maç):** 54 000 adım × 22 oyuncu ≈ 1,19 M oyuncu-adım; oyuncu-adım başına ≈ 0,4 µs (dizüstü) / ≈ 1,2 µs (telefon) → toplu hesap ≈ 0,5 sn / ≈ 1,4 sn. Canlı izlemede 10 Hz adım başına ≈ 0,03 ms (telefon) olduğundan gerçek zamanlı oynatma bütçeyi zorlamaz. Sezonda kullanıcı kulübünün ≈ 24 maçı (22 lig + ≈ 2 kupa) uzamsal modelle oynanırsa +24 × 1,4 sn ≈ 34 sn telefon süresi doğar; bu süre **izleme sırasında** harcanır, toplu sezon ilerletmesine dahil edilmez (izlenmeyen maçlar hızlı modelle oynanır).

### 2.1 Bütçe tablosu

| İş | K8 senaryosu, telefon p95 (bağlayıcı) | K8, dizüstü p95 (bilgi) | Genişleme 20 lig / 500 kulüp / ~12 000 oyuncu, telefon (tahmin) | Türetme |
|---|---:|---:|---:|---|
| Bir hızlı model maçı | ≤ 15 ms (p50 ≤ 6 ms) | ≤ 5 ms (p50 ≤ 2 ms) | Aynı | §2.0 |
| Bir uzamsal model maçı (toplu) | ≤ 1,5 sn | ≤ 0,5 sn | Aynı | §2.0 |
| Maçsız dünya günü | ≤ 25 ms | ≤ 8 ms | ≤ 500 ms | §2.2 dağılımı; genişlemede oyuncu/kulüp sayısıyla ≈ doğrusal (× 20) |
| Lig maç günü | ≤ 250 ms | ≤ 80 ms | ≤ 5 sn | 25 ms gün + 12 maç (p95 toplamı ≈ 12 × 6 ms × güvenlik 2,5 ≈ 180 ms) + maç sonrası güncellemeler ≈ 20 ms; genişlemede ≈ 250 maç/gün |
| Bir takvim haftası | ≤ 400 ms | ≤ 130 ms | ≤ 8 sn | 6 × 25 ms + 250 ms |
| Sonraki maça kadar ilerleme (7 gün) | ≤ 1 sn (UI dahil) | ≤ 0,4 sn | ≤ 10 sn | Hafta + projeksiyon/UI güncelleme |
| Sezon geçişi (yaşlanma, gençlik alımı, emeklilik, arşivleme, snapshot) | ≤ 2 sn | ≤ 0,7 sn | ≤ 40 sn | 600 oyuncu × ≈ 1 ms güncelleme + arşiv sıkıştırma |
| **Bir sezon** | **≤ 15 sn (tipik ≈ 6 sn)** | **≤ 5 sn (tipik ≈ 2 sn)** | **≤ 5 dk** | Tipik: maçlar 1,7 sn + 322 gün × ≈ 10 ms ≈ 3,2 sn + geçiş ≈ 1 sn ≈ 6 sn. Üst sınır: 287 × 15 ms ≈ 4,3 sn + 322 × 25 ms ≈ 8,1 sn + 2 sn ≈ 14,4 sn |
| Kullanıcının maçını görsel oynatma | 10 mantıksal Hz, 30 fps tabanı | 10 Hz, 60 fps | Aynı | MIMARI §8.4 |
| **20 sezon bot testi** | **≤ 6 dk** | **≤ 2 dk** | **≤ 100 dk** | 20 × 15 sn = 5 dk + nesil/üretim payı |
| 1 000+ sezon hızlı model koşusu (TEST_PLANI §23) | Uygulanmaz | ≈ 6 dk (4 worker) | Uygulanmaz | 264 000–287 000 maç × 2 ms / 4 |

CI’da performans başarısızlığı: 3 koşunun medyan p95'i mutlak bütçeyi aşarsa **veya** önceki ana dalın aynı profildeki ölçümüne göre %20’den fazla yavaşlama olursa hata; %10–20 yavaşlama uyarı (TEST_PLANI §12.2 ile aynı kural). Donanım gürültüsü nedeniyle tek koşuyla sürüm engellenmez; 3 koşunun medyanı ve en kötü p95 saklanır.

### 2.2 Günlük adım bütçesi dağılımı (maçsız gün)

| İş | K8, telefon p95 | Genişleme, telefon p95 (tahmin) | Dayanak (K8) |
|---|---:|---:|---|
| Takvim ve fikstür | 1 ms | 15 ms | 287 fikstür, gün indeksi araması |
| Kondisyon/antrenman | 6 ms | 120 ms | 600 oyuncu × ≈ 8 µs (telefon) ≈ 5 ms |
| Oyuncu moral ve ilişkiler | 4 ms | 80 ms | 600 oyuncu, kadro içi ilişki seyrek güncelleme |
| Kulüp YZ kararları | 6 ms | 120 ms | 23 YZ kulüp; günlük karar yalnız tetiklenince |
| Transfer pazarı | 4 ms | 80 ms | Pencere içinde; pencere dışında ≈ 0 |
| Ekonomi ve defter | 2 ms | 40 ms | 24 kulüp, vadesi gelen satırlar |
| Maç/etkinlik tetikleri (maç hariç) | 1 ms | 25 ms | — |
| Olay paketleme ve kontrol | 1 ms | 20 ms | — |
| **Toplam hedef** | **25 ms** | **500 ms** | Tipik (p50) ≈ 10 ms |

## 3. Bellek bütçesi

Bağlayıcı sütun K8 senaryosu (≈ 600 oyuncu, 24 kulüp) ve telefon referans cihazıdır; genişleme sütunu tahmindir.

| Bileşen | K8: 24 kulüp / ≈ 600 oyuncu | Genişleme: 500 kulüp / ~12 000 oyuncu | Türetme / not |
|---|---:|---:|---|
| Kalıcı dünya çekirdeği (RAM temsili) | 2–4 MiB | 40–80 MiB | Oyuncu JS nesnesi ≈ 2–4 KiB (49 görünür + 16 saklanan gizli alan (`card_tendency` türetilmiş, saklanmaz; V0.1’de 12 etkin: 7 maç motoru + 5 motor dışı) `Uint8Array` içinde, durum, isim, referanslar) × 600 ≈ 1,2–2,4 MiB + kulüp, sözleşme, personel, fikstür ≈ 0,5–1 MiB; genişleme × 20 |
| Aktif sezon ve lig tabloları | 1–2 MiB | 15–30 MiB | 287 maç istatistiği × ≈ 2 KiB ≈ 0,6 MiB + 600 oyuncu sezon satırı ≈ 0,2 MiB |
| Olay kuyruğu ve son maç ayrıntıları | 2–5 MiB | 8–20 MiB | Maç başına ≈ 740 olay × 16 B ≈ 12 KiB; son 4 hafta (≈ 60 maç) bellekte ≈ 0,7 MiB + komut/olay kuyruğu |
| Maç motoru anlık çalışma belleği | 1–2 MiB | 1–2 MiB | Tek maç; ölçekten bağımsız |
| Görsel kare tamponları | 1–2 MiB | 1–2 MiB | 60 sn pencere: 600 adım × 23 varlık × 2 × 4 B ≈ 0,11 MiB; tam maç Int16 nicemli ≈ 5 MiB yalnız tekrar açıkken |
| UI tabloları ve projeksiyonlar | 4–10 MiB | 12–40 MiB | Sanal liste kullanılır |
| **Çalışma hedefi** | **≤ 32 MiB** (tekrar açıkken ≤ 40 MiB) | **≤ 200 MiB** | Uygulama tarafından tutulan ek bellek; telefon sekme sınırının çok altında |

Tarayıcı toplam bellek kullanımı, motorun kendi heap’i ve görüntü kaynaklarıyla değişir. 20 lig hedefinde aynı anda yalnız gerekli tablolar/projeksiyonlar bellekte tutulur; geçmiş maç ayrıntısı IndexedDB’den gerektiğinde yüklenir.

## 4. Arşivleme ve uzun dönem veri büyümesi

### 4.1 Maç ve sezon verisi politikası

| Veri | Son N sezon | Daha eski sezonlar | Saklama nedeni |
|---|---|---|---|
| Tam maç olay günlüğü | Son 2 sezon varsayılan | Sıkıştırılmış maç özeti | Taktik ve oyuncu performansı incelemesi |
| Maç pozisyon kareleri | Son 1 sezon veya kullanıcı yıldızlı maçları | Silinir; özet olayları kalır | Görsel tekrar verisi hızlı büyür |
| Maç istatistikleri | Son 5 sezon ayrıntılı | Sezon toplamı ve derece | Kariyer ve kulüp eğilimleri |
| Oyuncu sezon istatistikleri | Son 10 sezon ayrıntılı | Kariyer özetine toplanır | Oyuncu tarihçesi |
| Oyuncu kariyer geçmişi | Her zaman | Her zaman | Kulüp, maç, kupa ve ödül kayıtları |
| Efsane/Hall of Fame | Her zaman | Her zaman | Emekli oyuncu, rekor ve başarılar |
| Finans defteri | Son 3 sezon satır ayrıntısı | Yıllık kategori toplamı | Uzun dönem mali tablo |
| Komut/olay günlüğü | Son kontrol noktası aralığı | Sıkıştırılmış arşiv blokları | Tekrar, denetim ve hata ayıklama |

N değeri ayarlardan değişebilir; en düşük varsayılan 1 sezon, önerilen 2 sezondur. Kullanıcı yıldızladığı maçı koruma listesine alır. Efsane ve ödül kayıtları otomatik arşivle silinmez.

### 4.2 Arşivleme tetikleri

| Tetik | İşlem |
|---|---|
| Yeni sezon açılışı | N’den eski sezonların tam olayları özet pakete sıkıştırılır. |
| Oyuncu emekliliği | Sezon istatistikleri kariyer özetiyle mutabık hale getirilir. |
| Kulüp sezon kapanışı | Gelir/gider satırları sezon toplamına eklenir. |
| Kayıt boyutu 50 MiB’ı aşar | Kullanıcıya arşivleme ve dışa aktarma seçenekleri gösterilir. |
| Kayıt boyutu 100 MiB’a yaklaşır | Yeni ayrıntı arşivinin boyutu ölçülür; koruma alanı oluşturulur. |
| Kota baskısı uyarısı | Otomatik kayıt yoğunluğu azaltılır ve dışa aktarma hatırlatılır. |

## 5. IndexedDB kayıt şeması

Veritabanı adı `td-save-{slotId}` biçiminde düşünülebilir. IndexedDB sürüm yükseltmesi, oyun veri şeması göçünden ayrı tutulur.

| Object store | Anahtar | İndeksler | İçerik |
|---|---|---|---|
| `meta` | `key` | `schemaVersion`, `modifiedAt` | Slot metaverisi, son gün, motor sürümü |
| `snapshots` | `snapshotId` | `day`, `createdAt` | Dünya durumunun sıkıştırılmamış mantıksal snapshot’ı |
| `entities` | `[type,id]` | `type`, `clubId`, `countryId`, `updatedDay` | Oyuncu, kulüp, ülke, sözleşme vb. |
| `events` | `sequence` | `day`, `type`, `entityId`, `commandId` | Olay günlüğü |
| `commands` | `commandId` | `day`, `status`, `type` | Kullanıcı/AI komut izleri |
| `projections` | `[view,id]` | `view`, `updatedDay` | Lig tablosu, kadro listesi ve özetler |
| `matchArchives` | `matchId` | `seasonId`, `day`, `pinned` | Sıkıştırılmış maç olay ve istatistik paketi |
| `seasonArchives` | `seasonId` | `leagueId`, `completedDay` | Sezon sonuçları ve eski özetler |
| `ledger` | `entryId` | `clubId`, `day`, `dueDay`, `category` | Finans defteri hareketleri |
| `backups` | `backupId` | `slotId`, `createdAt` | Son sağlam snapshot veya dışa aktarma öncesi yedek |
| `migrationJournal` | `migrationId` | `fromVersion`, `toVersion`, `status` | Göç adımları ve tamamlanma durumu |

Büyük güncellemeler tek transaction’a sığmıyorsa, geçici snapshot önce ayrı kayıt olarak yazılır; checksum doğrulanınca aktif pointer atomik transaction içinde değiştirilir.

## 6. Artımlı kayıt ve otomatik kayıt

### 6.1 Artımlı kayıt stratejisi

- Günlük dünya adımları olay ve değişen varlık listesini üretir.
- Yalnız değişen kayıtlar `entities` içine yazılır.
- Her 7 dünya gününde veya 500 olayda bir snapshot kontrol noktası alınır.
- Sezon sonu ve oyun kapatma öncesi zorunlu snapshot alınır.
- Snapshot ile olay kuyruğu arasındaki fark, yükleme süresini sınırlar.
- Olay paketleri 1–5 MiB hedef bloklara bölünür; tek büyük transaction’dan kaçınılır.

Basit kural:

```text
if changedEntities >= threshold
   or worldDay - lastSnapshotDay >= 7
   or criticalEvent:
       writeSnapshot()
       verifyChecksum()
       advanceActiveSnapshotPointer()
```

### 6.2 Otomatik kayıt zamanları

| Durum | Otomatik kayıt |
|---|---|
| Her maç tamamlanınca | Maç sonucu, istatistik ve olay akışı |
| Her 7 dünya günü | Artımlı snapshot |
| Her sezon tamamlanınca | Sezon snapshot’ı ve arşiv paketi |
| Kritik transfer/sözleşme tamamlanınca | İşlem olaylarının sabitlenmesi |
| Sekme arka plana geçince | Süre uygunsa küçük delta kaydı |
| Sayfa kapatılırken | En son kesinleşmiş olay sınırı; kapanma garantisi varsayılmaz |
| Kullanıcı “şimdi kaydet” dediğinde | Snapshot + checksum + slot metaverisi |

Tarayıcı sekmesi beklenmedik biçimde kapanabileceği için kayıt yalnız `beforeunload` olayına güvenmez. Olaylar düzenli aralıklarla sabitlenir.

## 7. Üç kayıt yuvası, dışa/içe aktarma

| Yuvalar | Varsayılan kullanım |
|---|---|
| Slot 1 | Ana kariyer |
| Slot 2 | Yedek/alternatif kariyer |
| Slot 3 | Deneme veya elle oluşturulan geri dönüş noktası |

Kullanıcı slotları adlandırabilir. Otomatik kayıt her slot için son 2 kontrol noktasını korur. Slot silme veya üzerine yazma öncesinde isim, son kayıt günü ve yaklaşık boyut gösterilir.

| İşlem | Biçim |
|---|---|
| Dışa aktarma | Tek `.tdsave` dosyası; başlık, sıkıştırılmış payload, checksum |
| İçe aktarma | Dosya seçimi, sürüm kontrolü, checksum, göç ön izlemesi |
| Sıkıştırma | `CompressionStream` desteklenirse gzip veya Brotli; destek yoksa sıkıştırmasız paket |
| Yedekleme | Kullanıcının indirme klasörüne dosya; uygulama bu dosyayı sessizce başka yere taşımaz |
| Büyük dosya | Sıkıştırma worker’da yapılır; arayüz ilerleme ve iptal sunar |
| İçe alma güvenliği | Desteklenmeyen şema veya hatalı checksum reddedilir; mevcut slot korunur |

## 8. Kayıt bozulmasına karşı koruma

### 8.1 Yazma ve adlandırma

IndexedDB tek dosya sistemi API’si değildir; “yazma-yeniden-adlandırma” karşılığı transaction ve aktif kayıt pointer’ıdır:

1. Yeni snapshot geçici kimlikle yazılır.
2. İlgili olaylar ve snapshot checksum’ı doğrulanır.
3. `meta.activeSnapshotId` aynı transaction içinde yeni kimliğe çevrilir.
4. Önceki snapshot `backups` içinde tutulur.
5. Bir sonraki başarılı kayıt sonrası eski yedek döngüyle temizlenir.

Tarayıcı, dosya dışa aktarmada geçici dosya adını her platformda atomik değiştirmeyi garanti etmez. Bu nedenle dışa aktarma, checksum’lı tamamlanmış Blob indirmesi olarak sunulur.

### 8.2 Sağlama toplamı ve geri yükleme

| Kontrol | Davranış |
|---|---|
| Snapshot checksum | Yükleme öncesi içerik doğrulanır. |
| Olay zinciri hash’i | Son kontrol noktasından sonraki olaylarda zincir tutarlılığı kontrol edilir. |
| Hata | En yeni bozuk snapshot atlanır; önceki sağlam snapshot aranır. |
| Kurtarma | Olay günlüğü sağlam sınırda tekrar uygulanır. |
| Kullanıcı bildirimi | Hangi gün/slot kurtarıldığı ve hangi verinin atlandığı açıkça söylenir. |
| Tanı kaydı | Hata kodu ve şema sürümü saklanır; kişisel dış paylaşım yapılmaz. |

## 9. Tarayıcı kotası ve kalıcılık

| Risk/işlem | Uygulama |
|---|---|
| Kalıcılık isteği | İlk kayıt sonrasında `navigator.storage.persist()` çağrısı; sonuç UI’da gösterilir. |
| Kota kontrolü | `navigator.storage.estimate()` ile tahmini kullanım ve kalan alan. |
| `QuotaExceededError` | En son sağlam kayıt korunur; arşivleme ve dışa aktarma önerilir; kullanıcı verisi otomatik silinmez. |
| iOS best-effort silme | Safari/iOS depolaması baskı altında veya uzun süre kullanılmama durumunda silinebilir; dışa aktarma hatırlatması gösterilir. |
| Boş alan | Yaklaşık 20 MiB altına inince uyarı; 5 MiB altına inince yeni arşivleri sıkıştırma/temizleme önceliği. |
| Çevrimdışı kullanım | IndexedDB yerel depolama sağlar; kalıcılık izni yine garanti değildir. |
| Tarayıcı verisi temizleme | Uygulama bunu engelleyemez; dışa aktarılan dosya tek güvenilir taşınabilir yedektir. |

Safari 17+/iOS 17+ için kaynaklarda origin başına disk kotasının toplam disk alanına göre yüksek olabildiği, ancak best-effort verinin baskı altında silinebileceği belirtilmiştir. Tasarım bu nedenle kota üst sınırına güvenmez; kayıt dışa aktarmayı temel yedek yolu sayar.

## 10. Uzun dönem kayıt boyutu tahmini

### 10.1 K8 senaryosu, 20 sezon sonu (bağlayıcı)

Dayanak: VERI_MODELI §18 (oyuncu başına IndexedDB ≈ 1,2 KiB, yapısal ≈ 320 B); 20 sezonda ≈ 1 400 yeni oyuncu üretilir (yıllık ≈ 70) → toplam ≈ 2 000 oyuncu kaydı (≈ 600 aktif + ≈ 1 400 emekli/özet). Sıkıştırma oranı tahmini 0,3 (gzip); gerçek ölçümle güncellenir.

| Veri | 20 sezon IndexedDB (sıkıştırmasız) | Sıkıştırılmış dışa aktarma | Varsayım |
|---|---:|---:|---|
| Güncel dünya snapshot'ı | 1,4–2,5 MiB | 0,5–0,9 MiB | VERI_MODELI §18.2 K8 satırı |
| Emekli oyuncu özetleri | 0,3–0,6 MiB | 0,1–0,2 MiB | ≈ 1 400 × ≈ 300 B |
| Oyuncu sezon satırları (son 10 sezon ayrıntılı + eski toplam) | 2–4 MiB | 0,6–1,2 MiB | 600 × 10 × ≈ 200 B + kariyer toplamları |
| Lig/kupa sezon sonuçları | 0,4–0,8 MiB | 0,1–0,3 MiB | 20 × (287 maç × 64 B + tablolar) |
| Maç istatistiği ayrıntısı (son 5 sezon) | 2–3 MiB | 0,6–1 MiB | 5 × 287 × ≈ 2 KiB |
| Tam olay günlüğü (son 2 sezon) | 5–9 MiB | 1,5–3 MiB | 2 × 287 × ≈ 12 KiB ≈ 6,7 MiB |
| Eski sezon maç özetleri | 3–6 MiB | 1–2 MiB | 18 × 287 × ≈ 1 KiB |
| Finans (3 sezon satır + yıllık özet) | 2–3 MiB | 0,6–1 MiB | 3 × ≈ 8 800 satır × 80 B + özetler |
| Görsel maç kareleri | 0 varsayılan; yıldızlı maç başına 2–5 MiB, en fazla 5 maç | Dışa aktarmaya katılmaz (isteğe bağlı) | Kareler seed + `MatchInput` ile uzamsal modelden yeniden üretilebilir (≤ 1,5 sn) |
| İndeks ve ek yük | 1–3 MiB | — | IndexedDB motoruna bağlı |
| **Toplam (kareler hariç)** | **≈ 17–32 MiB** | **≈ 5–10 MiB** | Hedef: IndexedDB ≤ 35 MiB, dışa aktarma ≤ 12 MiB |

1 sezon sonu ≈ 4–7 MiB, 5 sezon ≈ 10–17 MiB, 10 sezon ≈ 14–25 MiB (olay günlüğü 2 sezonda sabitlendiği için büyüme sonra yavaşlar). TEST_PLANI §13.3 bu dört noktayı ölçer.

### 10.2 Genişleme senaryosu, 20 sezon (tahmin; V0.1 kapısı değil)

Aşağıdaki tahminler 20 sezonluk 20 lig / 500 kulüp / 12.000 oyuncu dünyası için tasarım aralığıdır. Sıkıştırma oranları gerçek ölçümle güncellenmelidir.

| Veri | 20 sezon sıkıştırmasız | Sıkıştırılmış hedef | Varsayım |
|---|---:|---:|---|
| Güncel dünya snapshot’ı | 35–60 MiB | 11–18 MiB | VERI_MODELI §18.2 genişleme satırı (oyuncu başına ≈ 1,2 KiB IndexedDB) |
| Oyuncu kariyer ve sezon toplamı | 40–120 MiB | 12–40 MiB | 12.000 oyuncu, sezon başına özet |
| Lig/kupa sezon sonuçları | 5–15 MiB | 2–6 MiB | 20 sezon, 20 lig |
| Tam olay günlüğü (son 2 sezon) | 80–300 MiB | 20–90 MiB | Olay yoğunluğuna göre |
| Eski sezon maç özetleri | 20–80 MiB | 5–20 MiB | Tam olaylar arşivlenmiş |
| Finans yıllık özetleri | 10–35 MiB | 3–12 MiB | Satır ayrıntısı 3 sezondan eskiyse özet |
| Görsel maç kareleri | 30–200 MiB | Varsayılan saklanmaz | Yıldızlı maçlar sınırlı saklanır |
| İndeks ve ek yük | 10–40 MiB | 8–30 MiB | IndexedDB motoruna bağlı |
| **Toplam önerilen kayıt** | **230–850 MiB** | **61–216 MiB** | Tam olaylar yalnız son 2 sezon |

İlk sürüm (K8) ölçeğinde 20 sezonluk kayıt hedefi §10.1'e göre sıkıştırılmış ≤ 12 MiB, IndexedDB ≤ 35 MiB'dir; büyük dünya için 61–216 MiB aralığı dışa aktarma boyutu tahminidir. Tarayıcı belleğinde tüm dosyanın tek seferde açılması gerekmez; arşiv blokları parça parça okunur.

## 11. Veri şişmesini önleme

| Kontrol | Sıklık | Eşik/eylem |
|---|---|---|
| Olay sayısı | Her sezon | Eski sezon ayrıntılarını özet arşive dönüştür |
| Maç kare sayısı | Her maç | Görsel kareleri yalnız son maç oturumunda tut |
| Oyuncu istatistiği | Sezon kapanışı | Ayrıntılı kayıt 10 sezondan eskiyse kariyer toplamına kat |
| Finans defteri | Sezon kapanışı | 3 sezondan eski satırları yıl/kategori toplamına indir |
| Arşiv boyutu | Her kayıt | 50 MiB uyarı, 100 MiB yönetim ekranı önerisi |
| İndeks sayısı | Her şema değişikliği | Sadece gerçek sorgularda kullanılan indeksler |
| Eski varlıklar | Sezon sonu | Emekli oyuncunun kariyer özeti korunur, geçici scout notları silinir |
| Tekrar eden metin | Olay yazımı | Metin yerine enum ve parametre; gösterim anında yerelleştir |
| Büyük dosya işlemi | İçe/dışa aktarma | Worker ve parça tabanlı Blob üretimi |

## 12. Performans ve kayıt doğrulama senaryoları

| Senaryo | Veri | Başarı ölçütü |
|---|---|---|
| İlk oynanabilir kayıt | K8: 2 lig, 24 kulüp, ≈ 600 oyuncu | Snapshot IndexedDB ≤ 2,5 MiB, sıkıştırılmış ≤ 0,9 MiB; yükleme p95 ≤ 1 sn (telefon) |
| 20 sezon bot testi (bağlayıcı) | K8, animasyon kapalı | Toplam ≤ 6 dk telefon, ≤ 2 dk dizüstü; 20. sezon sonu kayıt IndexedDB ≤ 35 MiB, dışa aktarma ≤ 12 MiB |
| Kayıt tekrar yükleme | K8, 20 sezonluk arşiv | Aktif kayıt açılışı p95 ≤ 3 sn telefon (yalnız snapshot + indeksler okunur) |
| Büyük dünya oluşturma (ölçek tahmini) | 20 lig, 500 kulüp, ~12 000 oyuncu | İlk snapshot IndexedDB ≤ 60 MiB; yalnız ölçek eğrisi raporu, kapı değil |
| 20 sezon bot testi (ölçek tahmini) | Büyük dünya, animasyon kapalı | ≤ 100 dk telefon tahmini; yalnız rapor |
| Artımlı kayıt | 7 gün veya 500 olay | Normal koşulda p95 ≤ 300 ms |
| Kota hatası benzetimi | Depolama alanı yok | Son sağlam slot ve yedek değişmeden kalır |
| Kesinti simülasyonu | Snapshot yazımının her aşaması | Yükleme önceki veya yeni sağlam snapshot’ı seçer |
| Bozuk checksum | Bir snapshot byte’ı değiştirilmiş | Bozuk snapshot reddedilir, yedek yüklenir |
| Şema göçü | Her desteklenen eski sürüm | Göç sonrası varlık sayısı ve finans mutabakatı korunur |
| Veri büyümesi | 20 sezon olay akışı | Eski tam olaylar silinir/özetlenir; Hall of Fame kalır |
| iOS baskı senaryosu | Best-effort depolama izin durumu | Uyarı ve dışa aktarma akışı görünür |
| Worker yanıtı gecikmesi | Büyük olay paketi | UI yanıt verir; iptal/duraklatma güvenli sınırda çalışır |

### 12.1 Değişmez kontrolleri

| Kontrol | Beklenen |
|---|---|
| Kulüp finansı | Bakiye, defter hareketlerinin toplamıyla mutabık |
| Lig tablosu | Oynanan maç, galibiyet/beraberlik/mağlubiyet puanıyla uyumlu |
| Sözleşme | Aktif oyuncu sözleşmesi en fazla bir aktif kulüp kaydıyla bağlı |
| Kiralık | Kiralık bitiş tarihi başlangıç tarihinden sonra |
| Oyuncu yaşı | Doğum günü ve dünya günüyle tutarlı |
| Maç | Tamamlanmış fikstürün tek bir sonuç kaydı var |
| Olay günlüğü | Sıra numarası benzersiz ve artan |
| Nesil | Yeni oyuncular için doğum yılı ve üretim tohumu kayıtlı |
| Kayıt | Checksum doğrulanmadan aktif snapshot pointer’ı değişmez |
| Arşiv | Kariyer özeti, arşivlenmiş sezon istatistikleriyle tutarlı |

## 13. Kullanıcıya gösterilecek kayıt durumu

| Durum | Mesaj içeriği |
|---|---|
| Kalıcılık izni verildi | “Bu tarayıcıda kayıt kalıcılığı etkin.” |
| Kalıcılık reddedildi | “Tarayıcı alan açmak için yerel kayıtları silebilir. Dışa aktarılan yedeği saklayın.” |
| Son yedek eski | Son dışa aktarma tarihi ve dünya günü |
| Kota daralıyor | Kullanılan ve tahmini kalan alan, dışa aktar düğmesi |
| Göç yapılacak | Eski/yeni şema numarası ve tahmini işlem süresi |
| Kayıt kurtarıldı | Kullanılan yedek ve kurtarılan son dünya günü |
| İçe aktarma tamamlandı | Slot adı, dünya günü, dosya boyutu ve checksum sonucu |
| Otomatik kayıt başarısız | Hata nedeni, son sağlam kayıt zamanı ve tekrar deneme seçeneği |
