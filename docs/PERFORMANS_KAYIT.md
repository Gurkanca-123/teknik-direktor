# Performans ve Kayıt Planı

## 1. Hedef cihaz ve ölçüm ilkeleri

Ana hedef, güncel orta sınıf bir telefon tarayıcısı ve masaüstü tarayıcısıdır. Performans hedefleri cihaz sınıfına göre raporlanır; aynı sayısal değer her telefonda garanti edilmez.

| Ölçüm ilkesi | Karar |
|---|---|
| Simülasyon hızını render belirlemez | Dünya günleri ve maç adımları sabit mantıksal sırada çalışır. |
| Süreler p50 ve p95 raporlanır | Tek sıcak ölçüm yerine 20 tekrar ve dağılım kullanılır. |
| CI bütçesi sabit test dünyası kullanır | Seed, oyuncu sayısı, kulüp sayısı ve tarayıcı sürümü raporlanır. |
| İlk hedef ölçümlüdür | Aşağıdaki süreler tasarım hedefidir; gerçek benchmark sonuçlarıyla güncellenir. |
| Büyük dünya artışları izlenir | 2 lig prototipinden 20 lig testine kadar süre ve bellek eğrisi tutulur. |

## 2. Simülasyon performans bütçeleri

Hedef sınıf: orta seviye, son 3–4 yılda üretilmiş telefon, güncel tarayıcı, pil/termal kısıtları normal. Rakamlar **simülasyon hesaplama süresi** içindir; kullanıcıya gösterilen bekleme süresi ilerleme mesajlarıyla yönetilir.

| İş | 2 lig / 30 kulüp / 500 oyuncu | 20 lig / 500 kulüp / 12.000 oyuncu | Ölçüm koşulu |
|---|---:|---:|---|
| Bir dünya günü | p95 ≤ 80 ms | p95 ≤ 600 ms | Worker açık, UI boşta |
| Bir maç motoru maçı | p95 ≤ 120 ms | p95 ≤ 150 ms | Olay üretimi, görsel çizim hariç |
| Bir takvim haftası | p95 ≤ 500 ms | p95 ≤ 4.000 ms | Tüm kulüp AI ve ekonomi adımları |
| Bir sezon | ≤ 45 sn | ≤ 8 dk | Bot simülasyonu, maç özetleri arşivleme açık |
| Kullanıcının maçını görsel oynatma | 10 mantıksal Hz, 60 fps hedef | Aynı | Worker olayları üzerinden |
| Sonraki maça kadar ilerleme | p95 ≤ 3 sn | p95 ≤ 20 sn | Ortalama 7–14 günlük aralık |
| 20 sezon bot testi | ≤ 15 dk | ≤ 120 dk | Hızlı bot modu, animasyon kapalı |

CI’da performans başarısızlığı, önceki ana dalın aynı cihaz sınıfı ölçümüne göre %20’den fazla yavaşlama veya mutlak p95 bütçesini aşma olarak raporlanır. Donanım gürültüsü nedeniyle tek koşuyla sürüm engellenmez; 3 koşunun medyanı ve en kötü p95 saklanır.

### 2.1 Günlük adım bütçesi dağılımı

| İş | 2 lig için p95 hedef | 20 lig için p95 hedef |
|---|---:|---:|
| Takvim ve fikstür | 5 ms | 30 ms |
| Kondisyon/antrenman | 15 ms | 120 ms |
| Oyuncu moral ve ilişkiler | 8 ms | 100 ms |
| Kulüp AI kararları | 20 ms | 180 ms |
| Transfer pazarı | 12 ms | 100 ms |
| Ekonomi ve defter | 8 ms | 70 ms |
| Maç/etkinlik tetikleri | 10 ms | 100 ms |
| Olay paketleme ve kontrol | 2 ms | 20 ms |
| **Toplam hedef** | **80 ms** | **600 ms** |

## 3. Bellek bütçesi

| Bileşen | 2 lig / 500 oyuncu | 20 lig / 12.000 oyuncu | Not |
|---|---:|---:|---|
| Kalıcı dünya çekirdeği (RAM temsili) | 2–8 MiB | 40–120 MiB | JS nesne ek yükü nedeniyle dosyadan büyük |
| Aktif sezon ve lig tabloları | 1–4 MiB | 12–40 MiB | Oyuncu sezon istatistikleri dahil |
| Olay kuyruğu ve son maç ayrıntıları | 2–8 MiB | 8–32 MiB | Eski maçlar arşive taşınır |
| Maç motoru anlık çalışma belleği | 1–4 MiB | 2–8 MiB | Tek maç simülasyonu |
| Görsel kare tamponları | 1–4 MiB | 1–6 MiB | Son 30–60 saniye olay örneği |
| UI tabloları ve projeksiyonlar | 4–12 MiB | 12–40 MiB | Sanal liste kullanılır |
| **Çalışma hedefi** | **≤ 40 MiB** | **≤ 220 MiB** | Uygulama tarafından tutulan ek bellek |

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

Aşağıdaki tahminler 20 sezonluk 20 lig / 500 kulüp / 12.000 oyuncu dünyası için tasarım aralığıdır. Sıkıştırma oranları gerçek ölçümle güncellenmelidir.

| Veri | 20 sezon sıkıştırmasız | Sıkıştırılmış hedef | Varsayım |
|---|---:|---:|---|
| Güncel dünya snapshot’ı | 13–26 MiB | 4–12 MiB | Veri modeli tahmin aralığı |
| Oyuncu kariyer ve sezon toplamı | 40–120 MiB | 12–40 MiB | 12.000 oyuncu, sezon başına özet |
| Lig/kupa sezon sonuçları | 5–15 MiB | 2–6 MiB | 20 sezon, 20 lig |
| Tam olay günlüğü (son 2 sezon) | 80–300 MiB | 20–90 MiB | Olay yoğunluğuna göre |
| Eski sezon maç özetleri | 20–80 MiB | 5–20 MiB | Tam olaylar arşivlenmiş |
| Finans yıllık özetleri | 10–35 MiB | 3–12 MiB | Satır ayrıntısı 3 sezondan eskiyse özet |
| Görsel maç kareleri | 30–200 MiB | Varsayılan saklanmaz | Yıldızlı maçlar sınırlı saklanır |
| İndeks ve ek yük | 10–40 MiB | 8–30 MiB | IndexedDB motoruna bağlı |
| **Toplam önerilen kayıt** | **208–816 MiB** | **54–210 MiB** | Tam olaylar yalnız son 2 sezon |

İlk sürüm ölçeğinde 20 sezonluk kayıt hedefi sıkıştırılmış 25 MiB altında tutulabilir; büyük dünya için 54–210 MiB aralığı dışa aktarma boyutu hedefidir. Tarayıcı belleğinde tüm dosyanın tek seferde açılması gerekmez; arşiv blokları parça parça okunur.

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
| İlk oynanabilir kayıt | 2 lig, 30 kulüp, 500 oyuncu | Snapshot ≤ 1,4 MiB temel hedef; yükleme p95 ≤ 1 sn |
| Büyük dünya oluşturma | 20 lig, 500 kulüp, 12.000 oyuncu | İlk snapshot ≤ 26 MiB sıkıştırmasız |
| 20 sezon bot testi | Büyük dünya, animasyon kapalı | Toplam ≤ 120 dk orta sınıf telefon hedefi; masaüstünde ayrıca rapor |
| Kayıt tekrar yükleme | 20 sezonluk arşiv | Aktif kayıt açılışı p95 ≤ 5 sn |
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
