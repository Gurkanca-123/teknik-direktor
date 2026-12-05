# Geliştirme Yol Haritası

## 1. Amaç ve çalışma kuralı

- Aşamalar Gurkan'ın verdiği 10 aşama sırasını izler.
- Her aşama önceki aşamada çalışan işlevleri korur.
- Aşamalar arası geçiş için otomatik testler geçmeli ve Gurkan'ın görünür kabul ölçütü sağlanmalıdır.
- Bu belge plan ve tasarım içeriğidir; kodlama ayrı aşama ve onayla başlar.
- Claude'a verilen işler küçük, dosya kapsamı belirli ve tek oturumda tamamlanabilir olmalıdır.
- Codex her aşamanın sonunda bağımsız denetim yapar.
- Aşama sonunda “çalışanı bozma” kuralı: önceki aşamaların tüm testleri yeniden geçmeden yeni aşama tamamlanmış sayılmaz.

## 2. V0.1 kapsamı

| Alan | V0.1 kararı |
|---|---|
| Ligler | Veyruna Birlik Ligi ve Veyruna Kıyı Ligi |
| Kulüpler | 24 kulüp, lig başına 12 |
| Oyuncular | 528–624 oyuncu |
| Kupa | Tek ulusal kupa |
| Maç | 2D izometrik/üstten saha, olay akışı, sabit adımlı simülasyon |
| Taktik | Hücum ve savunma şekli ayrı; temel rol ve talimatlar |
| Kadro | İlk 11, yedek, sakatlık, ceza ve moral |
| Transfer | Temel bonservis, maaş, teklif ve sözleşme |
| Gelişim | Haftalık antrenman, yaş ve sınırlı CA/PA ilerlemesi |
| Finans | Nakit, maaş, bonservis, yayın ve maç günü geliri |
| YZ | Temel kulüp kararları ve maç taktiği |
| Kayıt | IndexedDB, dışa/içe aktarma tasarımı |
| Hariç | Diğer ülkelerin etkin ligleri, kıta kupası, çok oyunculu, 3D, gerçek veri |

### 2.1 Dahil

- Yeni kariyer ve seed seçimi.
- İki lig ve 24 kulüp.
- 20–24 kişilik kadrolar.
- Lig, kupa, fikstür ve yükselme/düşme.
- Temel taktik ekranı ve maç motoru.
- Maç olaylarını görsel sahada izleme.
- Kadro, form, kondisyon, sakatlık ve ceza.
- Basit scout raporu.
- Transfer penceresi, teklif, maaş ve sözleşme.
- Haftalık antrenman ve gelişim.
- Nakit akışı, bütçe ve maaş yükü.
- YZ kulüplerinin asgari karar döngüsü.
- Maç sonrası istatistik ve “neden” özeti.
- Seed paylaşımı ve kayıt dışa aktarma.

### 2.2 Yarım

- Gizli karakter özellikleri: etkili ama sınırlı raporlanır.
- Gençlik akademisi: sezonluk giriş ve temel gelişim.
- Kupa: tek ulusal kupa; derin turnuva takvimi yok.
- Teknik direktör kariyeri: itibar, iş güvenliği ve sınırlı iş teklifi.
- Finans: borç ve risk göstergesi var; kurtarma olayları sade.
- YZ taktik analizi: son maçlardan temel uyarlama.
- Forma ve logo: prosedürel, fakat oyuncu tarafından özelleştirilemez.

### 2.3 Hariç

- İkinci ve sonraki kıtalar.
- Uluslararası kulüp kupaları.
- Menajer ajanı için çok turlu pazarlık.
- Basın toplantısı ve medya sistemi.
- Sponsorluk sözleşmesi ayrıntıları.
- Stadyum inşaatı ve tesis yükseltme.
- Gelişmiş takım içi ilişkiler.
- Çok oyunculu kariyer.
- 3D model veya 3D maç motoru.
- Gerçek oyuncu veya kulüp verisi.

## 3. Aşama tanımları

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

- `src/domain/world/`
- `src/domain/competition/`
- `src/domain/names/`
- `src/data/seed-world/`
- `docs/DATA_MODEL.md`
- `tests/world/`

### Claude iş paketleri

1. Ülke ve lig kuralları için veri alanlarını tanımla.
2. Kulüp ve şehir kimlik alanlarını belirle.
3. Lig fikstür kurallarını tarif et.
4. Yükselme/düşme için sezon geçişi senaryoları yaz.
5. İsim normalleştirme gereksinimini açıklayan test senaryoları hazırla.
6. Seed türetme anahtarlarını belge taslağına ekle.
7. Lig tablosu sıralama kurallarını belirle.
8. Dünya kaydı sürümleme ve göç yaklaşımını tarif et.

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

- Tahmin: L.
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

- `src/domain/player/`
- `src/domain/squad/`
- `src/domain/scouting/`
- `src/data/player-generation/`
- `tests/player/`

### Claude iş paketleri

1. Oyuncu veri alanlarını sınıflandır.
2. Pozisyon ve rol sözlüğünü oluştur.
3. Yaş gruplarına göre özellik dağılımı sınırlarını tarif et.
4. CA/PA tutarlılık kurallarını yaz.
5. Gizli karakter ve scout aralığı davranışını belirt.
6. Kadro kaydı için ilk 11 ve yedek uygunluğunu tanımla.
7. Sakatlık ve ceza durumlarının kadro seçimindeki etkisini yaz.
8. Oyuncu kimliği ve tarihçe olaylarını tanımla.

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

- Tahmin: L.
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

- `src/domain/tactics/`
- `src/domain/roles/`
- `src/adapters/match-input/`
- `docs/TACTICS_MODEL.md`
- `tests/tactics/`

### Claude iş paketleri

1. Takım talimatlarını sayısal aralıklara dönüştür.
2. Hücum ve savunma diziliş veri yapısını tarif et.
3. Rol ve görev etkilerini tabloya dök.
4. Taktik-kadro uyum puanının taslağını yaz.
5. Talimat çakışmalarını ve geçersiz kombinasyonları tanımla.
6. Maç öncesi taktik özetini tarif et.
7. Taktik değişikliğinin maç girdisine dönüşümünü tanımla.
8. Taktik parametrelerinin sürümleme gereksinimini yaz.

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

- Tahmin: L.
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

- `src/simulation/match/`
- `src/simulation/actions/`
- `src/ui/match-view/`
- `src/worker/match-worker/`
- `tests/match/`

### Claude iş paketleri

1. Maç motoru giriş/çıkış sözleşmesini belirle.
2. Aksiyon çözümleme sırasını belgeleyip örnek akış hazırla.
3. Şut kalitesi ve xG sınırlarını tanımla.
4. Ev sahibi avantajının uygulanma yerini belirle.
5. Olay günlüğü ve tekrarlama alanlarını tanımla.
6. Maç istatistiklerinin olaylardan türetilme kuralını yaz.
7. Oyuncu değişikliklerinin yasal koşullarını tarif et.
8. Maç motoru performans hedefi için senaryo seti tanımla.

### Otomatik test kriterleri

- 10.000 aynı seed maçı aynı sonucu verir.
- Olay zamanı maç süresi dışında olamaz.
- Gol, şut ve isabetli şut sayıları tutarlı olmalıdır.
- Kırmızı kartlı oyuncu sonraki olaylarda sahada sayılmaz.
- Maç başına simülasyon hedefi masaüstünde p95 ≤ 150 ms.
- Maç başına simülasyon hedefi düşük seviye mobil profilde p95 ≤ 500 ms.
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

- Tahmin: XL.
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

- `src/domain/transfers/`
- `src/domain/contracts/`
- `src/domain/scouting/`
- `src/simulation/market/`
- `tests/transfers/`

### Claude iş paketleri

1. Transfer teklif alanlarını tabloya dök.
2. Oyuncu ilgi puanı bileşenlerini tanımla.
3. Scout güven seviyesi ve rapor aralığı kurallarını yaz.
4. Transfer penceresi ve sözleşme kayıt koşullarını belirt.
5. Kiralık ve opsiyon yaşam döngüsünü tanımla.
6. Birden fazla kulübün teklif verdiği senaryo yaz.
7. Transfer iptali ve başarısızlık nedenlerini belirt.
8. YZ transfer kararlarının günlük sınırını tanımla.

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

- Tahmin: L.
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

- `src/domain/training/`
- `src/simulation/development/`
- `src/domain/staff/`
- `tests/training/`

### Claude iş paketleri

1. Haftalık antrenman yük alanlarını tanımla.
2. Yaş ve özellik grupları için gelişim eğrisi öner.
3. Maç dakikası ve antrenman etkisinin ayrımını yaz.
4. Antrenör uzmanlıklarının etki tablosunu hazırla.
5. Yük ve sakatlık riskinin açıklanabilir nedenlerini yaz.
6. Asistana devir için otomatik şablon kurallarını tarif et.
7. Genç oyuncu için süre ve kiralık önerisi koşullarını belirle.
8. Sezon sonu gelişim özeti formatını tanımla.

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

- Tahmin: L.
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

- `src/domain/finance/`
- `src/domain/board/`
- `src/domain/club-management/`
- `src/simulation/economy/`
- `tests/finance/`

### Claude iş paketleri

1. Gelir ve gider defteri alanlarını tanımla.
2. Bütçe ile nakit bakiyesi farkını tarif et.
3. Haftalık ve sezonluk projeksiyon kurallarını yaz.
4. Yönetim hedefleri ve güven katsayısını belirle.
5. Maaş tavanı ve uyarı mesajı koşullarını tanımla.
6. Borç ve faiz akışını belgeleyen örnek senaryo hazırla.
7. Kulüp kurtarma ve iflas öncesi aşamaları tarif et.
8. Küçük kulüpler için sürdürülebilir büyüme yollarını listele.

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

- Tahmin: L.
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

- `src/ai/club-manager/`
- `src/ai/tactical-manager/`
- `src/ai/scoring/`
- `src/simulation/autopilot/`
- `tests/ai/`

### Claude iş paketleri

1. YZ kulüp kişiliklerinin karar ağırlıklarını belirle.
2. Kadro ihtiyaç analizini tanımla.
3. Transfer hedefi puanlama kurallarını yaz.
4. Oyuncu karar puanlamasını ve ilgi bileşenlerini tarif et.
5. Teknik direktör işten çıkarma ve işe alma eşiklerini belirle.
6. Rakip taktik analizinde kullanılabilir veriyi sınırla.
7. Antrenman planı seçimini takvim ve yükle bağla.
8. YZ karar günlüğü ve hata nedeni formatını tanımla.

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

- Tahmin: XL.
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
- `tools/balance-panel/`
- `docs/BALANCE_REPORT.md`

### Claude iş paketleri

1. 20 sezon simülasyonu için metrik raporu tasarla.
2. Maç motoru kalibrasyon örneklemini tanımla.
3. Nüfus, yaş ve emeklilik dengesini raporla.
4. Ekonomi enflasyonu ve iflas eşiklerini yaz.
5. Seed ile hata raporu üretme biçimini tarif et.
6. Olay tekrarı ve neden raporu alanlarını belirle.
7. CI süre ve bellek sınırlarını tanımla.
8. Denge parametresi değişikliklerinde regresyon karşılaştırması öner.

### Otomatik test kriterleri

- En az 100 seed için 20 sezon tamamlanır.
- Lig başına gol ortalaması hedef ±0,25 gol/maç içinde kalır.
- Sezonluk iflas oranı yaklaşık %0–2 aralığındadır.
- Oyuncu nüfusu başlangıca göre ±%5 içinde kalır.
- Her kulüp için 20 sezon sonunda geçerli lig kaydı bulunur.
- Kayıt yükle/kaydet döngüsü 1.000 turda veri kaybı üretmez.
- 100 sezonluk toplu arka plan simülasyonu hedef süreyi aşmaz.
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

- Tahmin: XL.
- Riskler: uzun dönem ekonomi sapması, kayıt göçü, maç istatistiği tekrarı.

## 4. Sürüm genişleme planı

| Sürüm | İçerik |
|---|---|
| V0.1 | Veyruna'da 2 lig, 24 kulüp, kupa, maç, temel transfer, antrenman, finans |
| V0.2 | Oskelith, maaş tavanı, baraj, ülke kuralları farklılığı |
| V0.3 | İlk kıta turnuvası, uluslararası seyahat ve ödül |
| V0.4 | Dört ülke ve 6–8 lig, geniş oyuncu pazarı |
| V0.5 | Sponsorluk, tesis, yönetim kurulu, basın ve taraftar tepkisi |
| V0.6 | Derin gençlik akademisi, kiralık ağları ve menajer pazarlığı |
| V0.7 | Dört ülkenin tamamı, kıta kupaları ve kıta sıralaması |
| V0.8 | Dünya kupası, kıtalar arası takvim |
| V0.9 | 15–20 sezon denge ve içerik genişletmesi |
| V1.0 | Onaylı dünya, kayıt göçü, erişilebilirlik ve performans hedefleri |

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

- Amaç:
- Değişecek dosyalar:
- Değişmeyecek modüller:
- Beklenen çıktı:
- Otomatik test:
- Kabul ölçütü:
- Açık soru:
- Seed veya örnek senaryo:

Bir iş paketinde tek ana amaç bulunur. Birden fazla modül bağımlıysa önce arayüz belirlenir, sonra modüller ayrı paketlere bölünür.
