# Veri Modeli

## 1. Modelleme hedefleri

Dünya verisi kimlik ve ilişkilerle normalleştirilir. Maç motoru, takım ve oyuncu verisinin değişmez anlık görüntüsünü alır. Büyük toplu hesaplarda sayısal özellikler tipli dizilerle (SoA) tutulabilir; kalıcı kayıt modeli bununla aynı olmak zorunda değildir.

| Kural | Tasarım |
|---|---|
| Kimlik | Her varlık değişmez `id` taşır; görünen ad kimlik değildir. |
| İlişki | Kulüp, oyuncu ve lig ilişkileri ID ile kurulur. |
| Tarihçe | Transfer, sözleşme ve kulüp değişimleri olay/hareket kaydıyla saklanır. |
| Para | Para birimi tam sayı alt birimle saklanır; kayan nokta kullanılmaz. |
| Tarih | Dünya günü tamsayı gün indeksi; gösterim takvim yapılandırmasından üretilir. |
| Ölçek | Küçük ilk dünya ve 20 lig / 500 kulüplük dünya aynı şemayı kullanır. |
| Kurgusallık | Gerçek kişi veya kulüp kayıtları içe aktarılmaz. |
| Gizli bilgi | CA/PA ve karakter alanları kullanıcıya varsayılan olarak gösterilmez. |

## 2. ER diyagramı

```mermaid
erDiagram
  COUNTRY ||--o{ LEAGUE : hosts
  COUNTRY ||--o{ CLUB : registers
  LEAGUE ||--o{ SEASON : runs
  SEASON ||--o{ FIXTURE : schedules
  CLUB ||--o{ FIXTURE : home_or_away
  PLAYER ||--o{ PLAYER_CLUB_HISTORY : has
  CLUB ||--o{ PLAYER_CLUB_HISTORY : employs
  PLAYER ||--o{ CONTRACT : signs
  CLUB ||--o{ CONTRACT : offers
  PLAYER ||--o{ TRANSFER : moves
  CLUB ||--o{ TRANSFER : buys_or_sells
  AGENT ||--o{ PLAYER : represents
  CLUB ||--o{ STAFF_ASSIGNMENT : employs
  STAFF ||--o{ STAFF_ASSIGNMENT : assigned
  MANAGER ||--o{ MANAGER_APPOINTMENT : manages
  CLUB ||--o{ MANAGER_APPOINTMENT : appoints
  CLUB ||--o{ FINANCE_ENTRY : posts
  CLUB ||--o{ SPONSOR_DEAL : signs
  CLUB ||--|| STADIUM : owns
  CLUB ||--o{ FACILITY : operates
  CLUB ||--|| ACADEMY : runs
  CLUB ||--o{ BOARD_OBJECTIVE : receives
  COMPETITION ||--o{ SEASON : organizes
  PLAYER ||--o{ PLAYER_SEASON_STAT : accumulates
  CLUB ||--o{ CLUB_SEASON_STAT : accumulates
  EVENT_LOG ||--o{ EVENT_PAYLOAD : contains
```

## 3. Alan ölçekleri ve ortak kurallar

| Tür | Aralık / biçim | Açıklama |
|---|---|---|
| `EntityId` | 64 bit tamsayı veya 128 bit UUID | Dışa aktarma ve çoklu kayıt birleşimi için çakışma önleme gerekir. |
| `WorldDay` | 0–2.000.000 | Oyun başlangıcından itibaren gün indeksi; 20 sezon yaklaşık 7.300 gün. |
| `Rating0to100` | 0–100 | İtibar, tesis veya güven gibi ölçüler. |
| `Attribute1to20` | 1–20 | Oyuncu teknik/zihinsel/fiziksel/kaleci becerileri; 49 kanonik anahtar (§9.4). Motor formüllerine N(a) = (a − 1)/19 ile [0, 1] olarak girer (MAC_MOTORU §3.1). |
| `HiddenTrait1to20` | 1–20 | Gizli karakter özellikleri; 16 saklanan kanonik anahtar (§9.4 B; SOZLUK_ARAYUZ A.2). Ölçek tektir: 1–20 (eski 1–100 ifadeleri geçersiz). Formüle N(·) ile girer. |
| `AttributeKey` / `HiddenTraitKey` | Sürüm kontrollü enum | Kanonik İngilizce anahtar (`docs/SOZLUK_ARAYUZ.md` A.1/A.2); dizi dizini §9.4'te sabittir, yeni anahtar yalnız sona eklenir. |
| `MoneyMinor` | 0–9×10^15 alt birim | Tam sayı; para birimi ülke yapılandırmasından gelir. |
| `Probability` | 0–1 | Saklama sırasında 0–10.000 basis point tamsayı önerilir. |
| `Percent` | 0–100 | UI yüzde değeri; iç modelde tam sayı veya basis point. |
| `Enum` | Sürüm kontrollü kod | Görünen metin yerelleştirme tablosunda saklanır. |
| `Optional<T>` | null veya alan yok | Yokluk ile sıfır birbirinden ayrılır. |
| `VersionedRecord` | `schemaVersion` + veri | Göç sırasında alanın kaynağı belirlenebilir. |

## 4. Ülke

V0.1 oyuncu uyrukları, kayıt ülkesi ID'sinden ayrıdır: `nationality` ve isteğe bağlı `secondNationality` kalıcı ülke kodlarıdır (`VEY`, `OSK`, `NAM`, `ELT`, `QOR`, `ILD`, `TAZ`, `ULV`). Her kodun iki kurgusal forma rengi ve ad kültürü eşlemesi `src/data/cultures/cultures.ts` içindedir. İsimler birincil uyruk kültüründen üretilir; Veyruna yerlisi, birincil veya ikincil uyruğunda `VEY` bulunan oyuncudur. Şema v2 bu alanları doğrular; v1 göçü eski `cultureId` değerinden ülke kodunu türetir.

V0.1 oyuncu üretiminde CA ve PA 1–100'dür. Eski Aşama 2 üreticisinin 25–180 / 200 değerleri `VERI_MODELI.md` ve `DUNYA.md` §6.2 ile çelişiyordu; bu aralıkta oyuncular üretilemediği ve kayıtlar henüz prototip olduğu için yeni şemada doğrudan kanonik ölçeğe dönüştürüldü. Dünya ölçeği tek `WORLD_CONFIG` nesnesinden okunur; doğrulama ve üretim aynı yapılandırmayı kullanır.

Yerli tanımı tek `isLocalPlayer` kuralıdır: oyuncunun birincil veya ikincil uyruğu Veyruna (`VEY`) ise yerli sayılır. V0.1 yabancı sınırı 11 ilk oyuncu + en fazla 7 yedekten oluşan maç kadrosunun toplamına uygulanır; toplamda en fazla 6 yabancı seçilebilir.

| Alan | Tip | Aralık | Açıklama |
|---|---|---:|---|
| `id` | EntityId | benzersiz | Ülke kimliği. |
| `name` | string | 2–40 karakter | Kurgusal üreteçten gelen ad. |
| `cultureId` | string | tanımlı küme | İsim fonemleri, ad/sıra ve yaygın soyad kalıpları. |
| `footballCultureId` | string | tanımlı küme | Oyun anlayışına ve futbolcu gelişimine etki profili. |
| `population` | uint32 | 100.000–500.000.000 | Oyuncu tabanı ve taraftar pazarını etkiler. |
| `wealthIndex` | uint8 | 0–100 | Yayın, sponsor ve ücret seviyeleri için ölçek. |
| `youthParticipation` | uint8 | 0–100 | Genç oyuncu havuzu yoğunluğu. |
| `technicalBias` | uint8 | 0–100 | Üretim profilinde teknik eğilim; bireysel sonucu belirlemez. |
| `physicalBias` | uint8 | 0–100 | Fiziksel profil eğilimi. |
| `tacticalEducation` | uint8 | 0–100 | Taktik eğitim ve personel tabanını etkiler. |
| `fanIntensity` | uint8 | 0–100 | Taraftar beklentisi ve iç saha atmosferi. |
| `currencyId` | string | 3–8 karakter | Tamamen kurgusal para birimi kodu. |
| `calendarId` | string | tanımlı küme | Sezon başı, hafta yapısı ve tatil kurgusu. |
| `rulesetId` | string | tanımlı küme | Tescil ve yabancı oyuncu kota kuralları. |
| `nameSeed` | uint32 | 0–2^32−1 | Kurgusal adların yeniden üretimi için. |
| `prohibitedCheckVersion` | uint16 | 1–65535 | Yasaklı ad denetimi sürümü. |

## 5. Lig

| Alan | Tip | Aralık | Açıklama |
|---|---|---:|---|
| `id` | EntityId | benzersiz | Lig kimliği. |
| `countryId` | EntityId | ülke ID | Ev sahibi ülke. |
| `name` | string | 2–50 | Kurgusal lig adı. |
| `tier` | uint8 | 1–20 | Kademe; 1 en üst düzey. |
| `teamCount` | uint8 | 4–32 | Takım sayısı. |
| `pointsWin` | uint8 | 1–5 | Galibiyet puanı; varsayılan 3. |
| `rounds` | uint8 | 1–4 | Takımların birbirleriyle oynadığı tur sayısı. |
| `playoffFormat` | enum | 0–8 takım | Yok, ilk 4, yükselme grubu vb. |
| `promotionSlots` | uint8 | 0–8 | Doğrudan yükselen takım sayısı. |
| `relegationSlots` | uint8 | 0–8 | Doğrudan düşen takım sayısı. |
| `playoffPromotionSlots` | uint8 | 0–8 | Play-off yoluyla yükselme kontenjanı. |
| `foreignQuota` | uint8 | 0–30 | Maç kadrosunda sınırlı oyuncu sayısı. |
| `registrationLimit` | uint8 | 11–50 | Sezon tescilli oyuncu üst sınırı. |
| `youthMinimum` | uint8 | 0–11 | Kadroda zorunlu yerel/genç oyuncu sayısı. |
| `fixturePolicyId` | string | tanımlı politika | Ev/deplasman ve dinlenme aralığı kuralı. |
| `prizePool` | MoneyMinor | 0–9×10^15 | Sıra veya performansa göre dağıtılacak toplam. |
| `mediaShare` | uint16 | 0–10.000 bp | Yayın havuzundan ayrılan pay. |
| `reputation` | uint8 | 0–100 | Ülke ve oyuncu tercihlerini etkileyen lig itibarı. |

## 6. Kupa ve turnuva

| Alan | Tip | Aralık | Açıklama |
|---|---|---:|---|
| `id` | EntityId | benzersiz | Turnuva kimliği. |
| `name` | string | 2–50 | Kurgusal ad. |
| `countryId` | EntityId/null | geçerli ülke veya null | Ulusal/uluslararası kurgusal organizasyon. |
| `format` | enum | lig, tek eleme, çift eleme, grup+eleme | Turnuva yapısı. |
| `entrantRuleId` | string | tanımlı kural | Katılımcıların hangi lig/sıra ile seçildiği. |
| `teamCount` | uint8 | 2–128 | Katılımcı sayısı. |
| `legCount` | uint8 | 1–2 | Eleme eşleşmesinde maç sayısı. |
| `extraTime` | bool | — | Beraberlikte uzatma uygulanması. |
| `penalties` | bool | — | Uzatmadan sonra penaltı uygulanması. |
| `prizeByRound` | MoneyMinor[] | 0–9×10^15 | Tur veya sıra ödülleri. |
| `reputationReward` | uint8[] | 0–100 | İlerleme ve başarı itibarı. |
| `calendarWindow` | DayRange | sezon aralığı | Lig takvimiyle çakışma sınırı. |

## 7. Sezon ve fikstür

| Alan | Tip | Aralık | Açıklama |
|---|---|---:|---|
| `Season.id` | EntityId | benzersiz | Sezon kimliği. |
| `Season.competitionId` | EntityId | turnuva ID | Lig veya kupa. |
| `Season.startDay` | WorldDay | dünya aralığı | Sezon başlangıcı. |
| `Season.endDay` | WorldDay | başlangıçtan büyük | Sezon bitişi. |
| `Season.status` | enum | planned/live/completed | Sezon yaşam döngüsü. |
| `Season.teamIds` | EntityId[] | kurala uygun | Katılımcı kulüpler. |
| `Season.rulesSnapshot` | bytes/object | sürümlü | Kural değişse bile sezonun oynandığı kural seti. |
| `Fixture.id` | EntityId | benzersiz | Maç fikstür kaydı. |
| `Fixture.seasonId` | EntityId | sezon ID | Bağlı sezon. |
| `Fixture.round` | uint8 | 1–120 | Tur veya hafta. |
| `Fixture.day` | WorldDay | sezon aralığı | Planlanan maç günü. |
| `Fixture.homeClubId` | EntityId | kulüp ID | Ev sahibi. |
| `Fixture.awayClubId` | EntityId | kulüp ID | Deplasman. |
| `Fixture.status` | enum | scheduled/live/complete/postponed | Maç durumu. |
| `Fixture.homeGoals` | uint8/null | 0–30 | Tamamlandıktan sonraki gol. |
| `Fixture.awayGoals` | uint8/null | 0–30 | Tamamlandıktan sonraki gol. |
| `Fixture.matchSeed` | uint32 | 0–2^32−1 | Maç deterministik tohumu. |
| `Fixture.matchEventRef` | EntityId/null | olay kümesi ID | Ayrıntılı maç olay arşivine referans. |

## 8. Kulüp

| Alan | Tip | Aralık | Açıklama |
|---|---|---:|---|
| `id` | EntityId | benzersiz | Kulüp kimliği. |
| `countryId` | EntityId | ülke ID | Kayıt ülkesi. |
| `foundedYear` | uint16 | 1–9999 | Kurgusal kuruluş yılı. |
| `name` | string | 2–60 | Kurgusal üretilmiş ad. |
| `shortName` | string | 2–20 | Liste ve fikstürde kullanılacak kısa ad. |
| `colors` | uint32[2] | RGB/ARGB | Prosedürel forma renkleri. |
| `crestSeed` | uint32 | 0–2^32−1 | Özgün geometrik arma üretim tohumu. |
| `reputation` | uint8 | 0–100 | Oyuncu ve personel ilgisini etkiler. |
| `fanBase` | uint32 | 100–50.000.000 | Taraftar tabanı; piyasa potansiyeli. |
| `fanLoyalty` | uint8 | 0–100 | Sonuçlara karşı taraftar tepkisi. |
| `philosophyId` | string | tanımlı profil | Oyun felsefesi ve kulüp hedefi. |
| `preferredFormation` | string/null | tanımlı diziliş | Kulüp kültürü; teknik direktör kararını kısıtlamaz. |
| `balance` | MoneyMinor | −9×10^15–9×10^15 | Kullanılabilir nakit. |
| `transferBudget` | MoneyMinor | 0–9×10^15 | Yönetimce tahsis edilmiş transfer bütçesi. |
| `wageBudgetWeekly` | MoneyMinor | 0–9×10^15 | Haftalık maaş tavanı. |
| `debtPrincipal` | MoneyMinor | 0–9×10^15 | Ödenmemiş anapara; defterle mutabık olmalı. |
| `creditRating` | uint8 | 0–100 | Borç koşulu ve finans riski. |
| `stadiumId` | EntityId | stadyum ID | Ev sahası. |
| `trainingFacilityLevel` | uint8 | 0–20 | Antrenman tesisi seviyesi. |
| `youthFacilityLevel` | uint8 | 0–20 | Gençlik tesisi seviyesi. |
| `medicalFacilityLevel` | uint8 | 0–20 | Tedavi kapasitesi. |
| `academyId` | EntityId | akademi ID | Gençlik yapısı. |
| `boardTrust` | uint8 | 0–100 | Yönetim güveni. |
| `currentLeagueId` | EntityId/null | lig ID | Mevcut lig. |
| `clubSeed` | uint32 | 0–2^32−1 | Prosedürel tarih ve başlangıç varlıkları. |

## 9. Oyuncu

### 9.1 Kimlik ve nitelikler

| Alan | Tip | Aralık | Açıklama |
|---|---|---:|---|
| `id` | EntityId | benzersiz | Oyuncu kimliği. |
| `givenName` | string | 1–40 | Kültür üretecinden ad. |
| `familyName` | string | 1–60 | Kültür üretecinden soyad. |
| `countryId` | EntityId | ülke ID | Oyuncunun dünya kaydındaki ülke ilişkisi. |
| `nationality` | string | VEY/OSK/NAM/ELT/QOR/ILD/TAZ/ULV | Birincil uyruk; ülke ve isim kültürü tablosuna bağlı. |
| `secondNationality` | string/null | aynı kod kümesi | İsteğe bağlı ikinci uyruk; birincilden farklı olmalı. |
| `birthDay` | WorldDay | geçerli tarih | Yaş doğum gününden hesaplanır. |
| `preferredFoot` | enum | left/right/both | Baskın ayak. |
| `positions` | PositionRating[] | 0–100 uyum | Kaleci, savunma, orta saha, hücum alt pozisyonları. |
| `attributes` | uint8[49] (`Uint8Array`) | 1–20 | Görünür nitelikler; dizin sırası §9.4 A tablosu (teknik 0–16, zihinsel 17–30, fiziksel 31–39, kaleci 40–48). Saha oyuncusunda kaleci dizinleri de doludur (düşük değer); ayrı dizi açılmaz. |
| `heightCm` | uint8 | 150–210 | Boy; hava topu hesabı (MatchInput `heightCm`). |
| `weightKg` | uint8/null | 50–110 | İsteğe bağlı fiziksel profil. |
| `ca` | uint8 | 1–100, gizli | Mevcut yetenek bütçesi. |
| `pa` | uint8 | 1–100, gizli | Potansiyel tavanı; kullanıcıya gösterilmez. |
| `potentialRange` | uint8[2] | 1–100 | Scout bilgisiyle daralan tahmini PA aralığı. |
| `personalityId` | string | tanımlı profil | Görünür kişilik etiketi; `hiddenTraits` değerlerinden türetilir, ayrı sayısal değer taşımaz. |
| `hiddenTraits` | uint8[16] (`Uint8Array`) | 1–20, gizli | Gizli karakter; dizin sırası §9.4 B tablosu. 16 anahtarın hepsi üretilir ve saklanır. V0.1'de **12 etkin + 4 pasif** (pasif = formüllerde nötr N = 0,5). Türetilmiş alanlar (`card_tendency`, `experience`, `speed`) saklanmaz (§9.5). MatchInput'a giden alt küme §9.5'te. |
| `reputation` | uint8 | 0–100 | Piyasa ve medya bilinirliği. |
| `potentialKnowledge` | uint8 | 0–100 | Kullanıcı/scout bilgi seviyesi. |
| `preferredRoleIds` | string[] | 0–8 | Oyuncunun doğal rol eğilimleri. |

### 9.2 Durum, sözleşme ve tarihçe

| Alan | Tip | Aralık | Açıklama |
|---|---|---:|---|
| `fitness` | uint8 | 0–100 | Maça hazır olma durumu. |
| `condition` | uint8 | 0–100 | Kısa vadeli fiziksel kondisyon. |
| `sharpness` | uint8 | 0–100 | Maç ritmi. |
| `morale` | uint8 | 0–100 | Güncel moral. |
| `formHistory` | int8[10] | −100–100 | Son 10 maçın normalize performansı (kalıcı kayıt). Eski ad `form`; motor girdisi olan `form` (1–20) bundan türetilir, ayrı saklanmaz. |
| `injuryStatus` | enum | none/rehab/injured | Güncel sakatlık durumu (kalıcı alan). Motorun okuduğu `injuryState` yapısı bundan ve `injuryDaysRemaining`'den maç öncesi üretilir (§9.5). |
| `injuryHistoryRef` | EntityId/null | kayıt ID | Sakatlık olaylarının arşiv referansı. |
| `injuryDaysRemaining` | uint16 | 0–5000 | Tahmini kalan iyileşme günü. |
| `clubId` | EntityId/null | kulüp ID | Güncel kulüp; serbest oyuncuda null. |
| `contractId` | EntityId/null | sözleşme ID | Aktif sözleşme. |
| `agentId` | EntityId/null | menajer ID | Temsilci. |
| `squadStatus` | enum | 0–8 | Rol ve oynama süresi beklentisi. |
| `careerStatsRef` | EntityId | istatistik ID | Sezonluk ve toplam kariyer özeti. |
| `careerHistoryRef` | EntityId | tarihçe ID | Kulüp/lig/transfer kronolojisi. |
| `retiredDay` | WorldDay/null | dünya günü | Emeklilik kaydı; aktif oyuncuda null. |
| `generationId` | uint16 | 0–65535 | Nesil kohortu; yeni üretim dalgası takibi. |
| `developmentHistory` | DevelopmentChange[] | son 4 hafta | Değişen görünür nitelik için sezon, hafta, AttributeKey ve −1/+1 değişim. Gizli alan içermez. |

### 9.2.1 Şema v8–v9 transfer alanları

Kayıt şeması v8'de oyuncu ve kariyer transfer alanları eklenmiştir. v7→v8 göçü eski sözleşme ücretini korur, `expiresSeason` değerini 46. haftaya taşır; piyasa değerini yalnız görünür nitelik, mevki uyumu, kulüp/lig düzeyi ve diğer açık oyuncu verilerinden deterministik biçimde üretir. Göç girdiyi değiştirmez. `CA`, `PA` ve `hiddenTraits` değerleri değerleme, teklif metni ve kullanıcıya yönelik raporlara girmez.

| Alan | Tip | Aralık | Açıklama |
|---|---|---:|---|
| `marketValue` | MoneyMinor | 0–9×10^15 | Görünür verilerden hesaplanan yaklaşık piyasa değeri. |
| `contract` | object/null | — | Aktif sözleşme: `wageWeekly` ve `until: { season, week }`; sözleşmesiz oyuncuda null. |
| `contract.until.season` | uint16 | ≥1 | Sözleşmenin sona erdiği sezon. |
| `contract.until.week` | uint8 | 1–46 | Sezon içindeki son sözleşme haftası. |
| `loan` | object/null | — | Kiralık oyuncuda `fromClubId` (asıl kulüp) ve `untilWeek`; aksi durumda null. |
| `career.transferOffers` | TransferOffer[] | ≤10.000 | Taraf, oyuncu, kalıcı/kiralık türü, ücret/maaş, pencere, tur ve durum. |
| `career.transferHistory` | TransferHistoryEntry[] | ≤100.000 | Tamamlanan transfer ve kiralama hareketleri. |
| `career.negotiations` | Negotiation[] | ≤10.000 | Son teklif, karşı teklif, tur sayısı ve durum; karşı teklif en çok iki tur. |
| `career.lastTransferTickWeek` | int8 | −1–46 | Pazar AI adımının aynı takvim haftasında yinelenmesini engeller. |
| `career.transferListings` | TransferListing[] | ≤10.000 | Kullanıcı kulübündeki satış/kiralama ilanları; durum ve tür. |
| `career.transferCommandIds` | string[] | ≤100.000 | Tamamlanmış komutların tekrar çalışmasını engelleyen kimlikler. |

v1–v7 kayıtları v8, v9, v10 ve v11'e; v8 kayıtları v9–v11'e; v9 kayıtları v10–v11'e;
v10 kayıtları v11'e yükseltilir. Dışa aktarma göçü aynı zinciri uygular. Bütçeler korunur.

### 9.2.2 Şema v10 antrenman ve haber alanları

| Alan | Tip | Aralık | Açıklama |
|---|---|---:|---|
| `career.training.focus` | enum | attack/defense/physical/tactical/set-piece/balanced | Takım haftalık antrenman odağı. |
| `career.training.intensity` | enum | low/normal/high | Gelişim, kondisyon yükü ve sakatlık riskini birlikte etkiler. |
| `career.training.individual` | Record<PlayerId, IndividualFocus> | oyuncu başına 0–1 | Oyuncu için nitelik grubu veya saha/kaleci rolü odağı. |
| `career.lastTrainingTick` | SeasonWeek/null | hafta 1–46 | Aynı kariyer haftasının ikinci kez uygulanmasını engeller; sezonla birlikte anahtarlanır. |
| `career.news` | CareerNews[] | ≤10.000 | Kararlı id, kısa Türkçe metin, sezon/hafta, `read` ve `dismissed`; kapatılan haber kayıtlı kalır. |

### 9.2.3 Şema v11 ekonomi, yönetim ve sözleşme alanları

`SCHEMA_VERSION = 11`. v10→v11 göçü mevcut kasa, transfer/maaş bütçesi ve mevcut maaşları korur;
eksik kulüp sözleşmelerini görünür piyasa değerinden deterministik türetir. Serbest oyuncular sözleşmesiz
kalır. Göçte geçmişe gelir/gider yazılmaz; başlangıç bakiyesi anlık kasa olarak kaydedilir.

| Alan | Biçim | Kural |
|---|---|---|
| `Club.balance` | güvenli tamsayı | Tek nakit kaynağı; defterdeki işlenmiş kalemlerle mutabık kalır. |
| `Club.transferBudget` | güvenli tamsayı | Yönetimin transfer harcama tavanı; hiçbir zaman kasayı aşmaz. |
| `Club.wageBudgetWeekly` | güvenli tamsayı | Yeni sözleşme/tescil sonrası haftalık maaş taahhüdü tavanı. |
| `career.finances.lastTick` | `{season, week}` / null | Ortak haftalık ekonomi tick'i için idempotans anahtarı. |
| `career.finances.ledger` | `LedgerEntry[]` | Kulüp/kalem bazında kimlikli gelir/gider; 8.000 son kalem saklanır. |
| `career.finances.seasons` | `ClubSeasonFinance[]` | Açılış ve kategori toplamları; sezon geçmişi. |
| `career.management` | `ManagementState` | Durum, güven (0–100), eşik sayacı, hedef, en çok 3 teklif. |
| `career.contractOffers` | `ContractOffer[]` | Oyuncu/ kulüp, haftalık ücret, yıl, karşı teklif turu ve durum. |
| `career.managementCommandIds` | `string[]` | Sözleşme ve yeni iş komutlarının idempotans kimlikleri. |

Para alanları güvenli tamsayıdır. Defter ve teklif kimlikleri tekrarlanamaz; tüm kulüp/oyuncu referansları
doğrulanır. v1–v10 kayıtları ve dışa aktarımlar zincir göçüyle v11'e çıkarılır; girdi değiştirilmez.

Antrenman gelişimi 1–38. haftalarda işler; 39–46. haftalarda yalnız sakatlık iyileşme süresi güncellenir. Gelişim geçmişi değişen nitelikler içindir; son dört takvim haftası dışındaki kayıtlar tick sırasında temizlenir. `ca`, `pa` ve `hiddenTraits` kullanıcı projeksiyonlarına taşınmaz.

### 9.3 Oyuncu özellik kümeleri (özet)

Tek kaynak `docs/SOZLUK_ARAYUZ.md` A bölümüdür; bu belge yalnız saklama dizinini sabitler (§9.4). Görünen Türkçe adlar yerelleştirme tablosundadır; kayıtta yalnız dizin/anahtar bulunur.

| Küme | Anahtar sayısı | Saklama | Not |
|---|---:|---|---|
| Teknik | 17 | `attributes[0..16]` | "Şut" (`shooting`) ile "bitiricilik" (`finishing`) ayrı anahtarlardır; "kontrol" = `first_touch` |
| Zihinsel | 14 | `attributes[17..30]` | `leadership`, `aggression`, `determination`, `teamwork` yalnız burada tutulur (gizli kopya açılmaz; SOZLUK D-07) |
| Fiziksel | 9 | `attributes[31..39]` | "Hız" ayrı alan değildir: `hız = (acceleration + pace)/2` türetilir (MAC_MOTORU §3.3) |
| Kaleci | 9 | `attributes[40..48]` | Saha oyuncusu `positioning` ile kaleci `goalkeeper_positioning` ayrı anahtarlardır; hava topu için `aerial_ability` / `goalkeeper_aerial_ability` aynı şekilde ayrılır |
| **Görünür toplam** | **49** | `attributes: uint8[49]` | Eski "30 nitelik" sayısı kaldırıldı |
| Gizli karakter | 16 | `hiddenTraits: uint8[16]` | V0.1 etkin: **12** saklanan anahtar (+ 4 pasif). Ayrıca türetilmiş `card_tendency` V0.1'de etkindir (K7 kart lojiti) ama saklanmadığı için bu sayıma girmez (§9.4 B notu) |
| Türetilmiş (saklanmaz) | 3 | — | `speed`, `card_tendency`, `experience` (SOZLUK A.3); MatchInput hazırlanırken hesaplanır |
| Anlık durum | — | §9.2 alanları | `formHistory`, `condition`, `sharpness`, `morale`, `fitness`, `injuryStatus` |

### 9.4 Kanonik dizin sırası

**A. Görünür nitelikler (`attributes`, 1–20):**

| Dizin | Anahtar | Dizin | Anahtar | Dizin | Anahtar |
|---:|---|---:|---|---:|---|
| 0 | `passing` | 17 | `decision_making` | 31 | `acceleration` |
| 1 | `first_touch` | 18 | `vision` | 32 | `pace` |
| 2 | `dribbling` | 19 | `composure` | 33 | `agility` |
| 3 | `dribbling_technique` | 20 | `anticipation` | 34 | `balance` |
| 4 | `shooting` | 21 | `off_the_ball` | 35 | `strength` |
| 5 | `finishing` | 22 | `positioning` | 36 | `stamina` |
| 6 | `long_shots` | 23 | `concentration` | 37 | `jumping` |
| 7 | `crossing` | 24 | `work_rate` | 38 | `natural_fitness` |
| 8 | `long_passing` | 25 | `bravery` | 39 | `injury_resistance` |
| 9 | `technique` | 26 | `teamwork` | 40 | `reflexes` |
| 10 | `marking` | 27 | `leadership` | 41 | `goalkeeper_positioning` |
| 11 | `tackling` | 28 | `determination` | 42 | `one_on_ones` |
| 12 | `duelling` | 29 | `creativity` | 43 | `handling` |
| 13 | `aerial_ability` | 30 | `aggression` | 44 | `goalkeeper_aerial_ability` |
| 14 | `set_piece_taking` | | | 45 | `distribution` |
| 15 | `penalties` | | | 46 | `command_of_area` |
| 16 | `versatility` | | | 47 | `goalkeeper_decision_making` |
| | | | | 48 | `goalkeeper_agility` |

**B. Gizli karakter (`hiddenTraits`, 1–20):**

Dizin sırası SOZLUK_ARAYUZ A.2 satır sırasıdır (dizin = A.2 # − 1). "Motor" sütunu: maç motoru bu anahtarı MatchInput üzerinden okur mu.

| Dizin | Anahtar | V0.1 | Motor | Dizin | Anahtar | V0.1 | Motor |
|---:|---|---|---|---:|---|---|---|
| 0 | `pressure_resilience` | Etkin | Evet | 8 | `temperament` | Etkin | Hayır (yalnız `card_tendency` türetimi + moral) |
| 1 | `big_match_temperament` | Etkin | Evet | 9 | `exclusion_sensitivity` | Etkin | Hayır (moral) |
| 2 | `consistency` | Etkin | Evet | 10 | `confidence_stability` | Etkin | Hayır (moral/güven) |
| 3 | `injury_proneness` | Etkin | Evet | 11 | `openness_to_learning` | Etkin | Hayır (antrenman) |
| 4 | `professionalism` | Etkin | Evet | 12 | `greed` | Pasif | Hayır |
| 5 | `ambition` | Etkin | Evet | 13 | `adaptability` | Pasif | Hayır |
| 6 | `loyalty` | Etkin | Hayır (transfer kabulü) | 14 | `competitiveness` | Pasif | Hayır |
| 7 | `discipline` | Etkin | Evet (faul lojiti; `card_tendency` türetimi) | 15 | `promise_sensitivity` | Pasif | Hayır |

**Sayım (tek sayı, SOZLUK_ARAYUZ ile aynı):** 16 saklanan gizli anahtar; V0.1'de **12 etkin** (motorun okuduğu 7: dizin 0–5 ve 7; motor dışı 5: dizin 6, 8–11) + **4 pasif** (dizin 12–15). Türetilmiş `card_tendency` V0.1'de etkindir ama saklanan sayıma girmez.

- Dizin değişmezdir; yeni anahtar yalnız sona eklenir ve `schemaVersion` artar (göç: yeni dizin varsayılan 10 ile doldurulur ve göç günlüğüne yazılır).
- SOZLUK_ARAYUZ A.2'deki karakter kavramlarından `leadership`, `aggression`, `determination`, `teamwork`, `versatility` görünür nitelik dizinine (§9.4 A) bağlanır; gizli dizide kopyaları yoktur. OYUNCU_KARAKTERI'nin 20 satırlık tasarım listesi = 16 gizli anahtar + 4 görünür nitelik; "20 gizli alan" ifadesi geçersizdir.
- **Eski 20'lik dizi (kaldırıldı):** önceki taslaktaki `uint8[20]` = bugünkü 16 + `card_tendency` ve `experience` (türetilmiş; saklanmaz, SOZLUK A.3) + `composure_tendency` (görünür `composure` kullanılır) ve `ego` (V0.2 adayı; sözlükte yok). Bu dört alan dizide yer almaz.
- **Not (`card_tendency` — kayıtlı mı türetilmiş mi):** **türetilmiş, saklanmaz.** MatchInput hazırlanırken `card_tendency = 1 + 19·clip(0,60·(1 − N(discipline)) + 0,40·N(temperament), 0, 1)` (1–20; ortalama oyuncu disiplin 11, mizaç 9 → ≈ 9,6) hesaplanır. Bağlayıcı KARARLAR K7 kart lojiti P_sarı|faul = σ(−1,85 + 1,20·Tehlike + 0,90·N(kart_eğilimi) + 0,70·N(agresiflik) + 0,80·HakemKatılığı − 0,60·AvantajOynandı) bu değeri okuduğu için V0.1'de **etkindir** (Tehlike, HakemKatılığı, AvantajOynandı ∈ [0, 1]; N(a) = (a − 1)/19; `N(agresiflik)` = görünür `aggression`, türetmeye girmez → çift sayım yok). Kaynakları (`discipline`, `temperament`) etkin saklanan anahtarlardır. Önceki turdaki "SOZLUK A.2 Hayır / burada Evet" çelişkisi böylece kapandı (DUZELTME_KAYDI_VERI).

### 9.5 Kalıcı alan → maç girdisi dönüşümleri

| Kalıcı alan (bu belge) | MatchInput alanı (SOZLUK_ARAYUZ C.1) | Dönüşüm |
|---|---|---|
| `formHistory: int8[10]` (−100…100) | `form` (1–20) | `form = clamp(round(1 + 19·(m + 100)/200), 1, 20)`, m = son 10 değerin ortalaması (oynanmamış maç dizide yok sayılır; hiç maç yoksa form = 10) |
| `injuryStatus` (enum) + `injuryDaysRemaining` (gün) | `injuryState` (yapı) | `{status, daysRemaining, restriction}`; `restriction` = rehab ise dakika sınırı (ör. ≤ 60 dk), injured ise oyuncu kadroya giremez (doğrulama MatchInput üretmeden önce) |
| `attributes[49]` | `attributes` (AttributeSet) | Dizin → anahtar eşlemesi §9.4 A; değerler aynen 1–20 |
| `hiddenTraits[16]` | `hiddenTraits` (HiddenTraitSet) | MatchInput’a gizli alanlardan yalnız 7 maç motoru etkin anahtarı gönderilir (§9.4 B "Motor = Evet": `pressure_resilience`, `big_match_temperament`, `consistency`, `injury_proneness`, `professionalism`, `ambition`, `discipline`); değerler 1–20 aynen, motor N(·) uygular. Gizli özelliklerin tek sayımı: 49 görünür + 16 saklanan; V0.1’de 12 etkin (7 maç motoru + 5 motor dışı) ve 4 pasif. `card_tendency` türetilmiştir, saklanmaz ve maç girdisinde etkin olduğundan 12 sayımına eklenmez. Motor dışı 5 etkin anahtar ilgili sistemlerce (transfer, moral, antrenman) okunur; 4 pasif gönderilmez |
| `hiddenTraits[7]` `discipline` + `[8]` `temperament` | `derived.card_tendency` (1–20) | `1 + 19·clip(0,60·(1 − N(discipline)) + 0,40·N(temperament), 0, 1)`; K7 kart lojiti `N(kart_eğilimi)` bunu okur |
| `attributes[31]` `acceleration` + `[32]` `pace` | `derived.speed` (1–20) | `(acceleration + pace)/2`; motor `N(hız)` |
| Kariyer resmî maç sayısı | `derived.experience` (1–20) | `1 + 19·min(1, maç/400)`; V0.1 pasif (motorda katsayı yok) |
| `positions` (0–100) | `positions` + `roleAssignments[].position_familiarity` | Seçili pozisyonun değeri `position_familiarity` olarak taşınır |
| `Fixture.matchSeed` | `seed` | Aynen |

**Motor formül takma adı → kanonik anahtar → kalıcı alan (Paket E):** `N(teknik_şut)` → `shooting` → `attributes[4]`; `N(bitiricilik)` → `finishing` → `attributes[5]`; `N(kaleci_bileşik)` → `reflexes`, `one_on_ones`, `goalkeeper_positioning`, `handling`, `distribution` ağırlıklı bileşiği → `attributes[40, 42, 41, 43, 45]` (ağırlıklar MAC_MOTORU §7.10); `N(agresiflik)` → `aggression` → `attributes[30]`; `N(disiplin)` → `discipline` → `hiddenTraits[7]`; `N(kart_eğilimi)` → `derived.card_tendency`; `N(hız)` → `derived.speed`; `N(tutarlılık)` → `consistency` → `hiddenTraits[2]`; `N(baskıDayanımı)` → `pressure_resilience` → `hiddenTraits[0]`; `N(hırs)` → `ambition` → `hiddenTraits[5]`. Tam liste SOZLUK_ARAYUZ A.1 "takma adlar" paragrafı; MAC_MOTORU §4.5, §7.10–§7.11 ve §12.2’de uygulandı.

## 10. Personel ve teknik direktör

### 10.1 Personel/antrenör

| Alan | Tip | Aralık | Açıklama |
|---|---|---:|---|
| `id` | EntityId | benzersiz | Personel kimliği. |
| `name` | string | 2–100 | Kurgusal ad. |
| `countryId` | EntityId | ülke ID | Kültür ve iş piyasası. |
| `birthDay` | WorldDay | geçerli | Yaş ve emeklilik. |
| `specialty` | enum | 1–20 alan | Kaleci, savunma, hücum, kondisyon, gençlik, analiz vb. |
| `coachingAttributes` | uint8[] | 1–20 | Antrenman uzmanlıkları. |
| `tacticalKnowledge` | uint8 | 1–20 | Taktik bilgisi. |
| `peopleManagement` | uint8 | 1–20 | Oyuncu ilişkileri yönetimi. |
| `judgement` | uint8 | 1–20 | Yetenek/performans değerlendirmesi. |
| `reputation` | uint8 | 0–100 | İş piyasası itibarı. |
| `salaryWeekly` | MoneyMinor | 0–9×10^15 | Haftalık ücret. |
| `contractId` | EntityId/null | sözleşme ID | Personel sözleşmesi. |

### 10.2 Menajer/temsilci

| Alan | Tip | Aralık | Açıklama |
|---|---|---:|---|
| `id` | EntityId | benzersiz | Temsilci kimliği. |
| `name` | string | 2–100 | Kurgusal ad. |
| `negotiation` | uint8 | 1–20 | Pazarlık becerisi. |
| `ambition` | uint8 | 1–20 | Daha büyük kulüp arayışı. |
| `loyalty` | uint8 | 1–20 | Mevcut ilişkiyi sürdürme eğilimi. |
| `commissionBasisPoints` | uint16 | 0–3000 bp | Sözleşme/transfer komisyonu. |
| `clientIds` | EntityId[] | 0–10.000 | Temsil ettiği oyuncular/personel. |

### 10.3 Teknik direktör kariyeri

| Alan | Tip | Aralık | Açıklama |
|---|---|---:|---|
| `id` | EntityId | benzersiz | Teknik direktör kimliği. |
| `name` | string | 2–100 | Oyuncu karakteri veya YZ TD. |
| `licenseLevel` | uint8 | 0–8 | Lisans seviyesi. |
| `reputation` | uint8 | 0–100 | İş bulma ve oyuncu etkisi. |
| `experienceDays` | uint16 | 0–50.000 | Deneyim süresi. |
| `tacticalFingerprint` | uint8[] | 0–100 | Pres, tempo, pas, hat yüksekliği, geçiş tercihi vb. |
| `preferredFormation` | string | tanımlı diziliş | Eğilim; bağlayıcı değildir. |
| `adaptability` | uint8 | 1–20 | Rakibe ve kadroya uyum sağlama. |
| `jobSecurity` | uint8 | 0–100 | İş güvenliği. |
| `careerRecordRef` | EntityId | kariyer kayıt ID | Kulüp atamaları ve başarı özeti. |

## 11. Transfer, sözleşme ve kiralık

### 11.1 Sözleşme

| Alan | Tip | Aralık | Açıklama |
|---|---|---:|---|
| `id` | EntityId | benzersiz | Sözleşme kimliği. |
| `partyPlayerId` | EntityId | oyuncu ID | Sözleşme tarafı. |
| `clubId` | EntityId | kulüp ID | İşveren. |
| `startDay` | WorldDay | geçerli | Başlangıç günü. |
| `endDay` | WorldDay | başlangıç sonrası | Bitiş günü. |
| `weeklyWage` | MoneyMinor | 0–9×10^15 | Düzenli maaş. |
| `signingBonus` | MoneyMinor | 0–9×10^15 | İmza ödemesi. |
| `appearanceBonus` | MoneyMinor | 0–9×10^15 | Maç/oynama primi. |
| `goalBonus` | MoneyMinor | 0–9×10^15 | Gol/başarı primi. |
| `releaseClause` | MoneyMinor/null | 0–9×10^15 | Serbest kalma bedeli. |
| `sellOnBasisPoints` | uint16 | 0–5000 bp | Gelecek satış payı. |
| `optionType` | enum | none/club/player/automatic | Uzatma opsiyonu. |
| `optionDays` | uint16 | 0–365 | Opsiyon kullanım penceresi. |
| `status` | enum | proposed/active/expired/terminated | Yaşam döngüsü. |

### 11.2 Transfer ve kiralık

| Alan | Tip | Aralık | Açıklama |
|---|---|---:|---|
| `id` | EntityId | benzersiz | Transfer hareketi. |
| `playerId` | EntityId | oyuncu ID | Hareket eden oyuncu. |
| `fromClubId` | EntityId/null | kulüp ID | Satıcı; serbest oyuncuda null. |
| `toClubId` | EntityId | kulüp ID | Alıcı/ödünç alan. |
| `type` | enum | permanent/loan/free | Kalıcı, kiralık veya serbest. |
| `feeTotal` | MoneyMinor | 0–9×10^15 | Toplam ücret. |
| `installments` | Installment[] | 0–24 kalem | Vade tarihi ve tutarı. |
| `loanStartDay` | WorldDay/null | — | Kiralık başlangıcı. |
| `loanEndDay` | WorldDay/null | — | Kiralık bitişi. |
| `wageShareBasisPoints` | uint16 | 0–10.000 | Ödünç verenin karşıladığı maaş oranı. |
| `optionFee` | MoneyMinor/null | 0–9×10^15 | Satın alma opsiyonu bedeli. |
| `obligationCondition` | string/null | koşul ID | Satın alma zorunluluğu şartı. |
| `status` | enum | proposed/accepted/registered/completed | Transfer aşaması. |
| `day` | WorldDay | geçerli | Olay günü. |

## 12. Finans defteri

Her finans hareketi çift taraflı mantıkla bir borç ve alacak hesabına bağlanır. Basit prototipte her kulüp için tek bakiye tutulsa bile defter satırları mutabakatın kaynağıdır.

| Alan | Tip | Aralık | Açıklama |
|---|---|---:|---|
| `id` | EntityId | benzersiz | Defter hareketi ID. |
| `clubId` | EntityId | kulüp ID | Defter sahibi. |
| `day` | WorldDay | geçerli | Kayıt tarihi. |
| `debitAccount` | enum | hesap planı | Borçlandırılan hesap. |
| `creditAccount` | enum | hesap planı | Alacaklandırılan hesap. |
| `amount` | MoneyMinor | 1–9×10^15 | Pozitif hareket tutarı. |
| `currencyId` | string | ülke kodu | Para birimi. |
| `category` | enum | 1–64 kategori | Maaş, bilet, transfer, sponsor, borç vb. |
| `relatedEntityId` | EntityId/null | varlık ID | Oyuncu, sözleşme veya sponsor ilişkisi. |
| `dueDay` | WorldDay/null | geçerli | Taksit/ödeme vadesi. |
| `status` | enum | planned/due/paid/cancelled | Tahakkuk ve ödeme durumu. |
| `interestRateBasisPoints` | uint16 | 0–5000 bp | Borç faizi; ilgili borç hareketinde. |
| `installmentIndex` | uint8 | 0–24 | Taksit sıra numarası. |

## 13. Sponsor, stadyum ve tesis

### 13.1 Sponsor

| Alan | Tip | Aralık | Açıklama |
|---|---|---:|---|
| `id` | EntityId | benzersiz | Sponsor anlaşması. |
| `clubId` | EntityId | kulüp ID | Anlaşmalı kulüp. |
| `sponsorName` | string | 2–60 | Kurgusal marka adı. |
| `startDay` | WorldDay | geçerli | Anlaşma başlangıcı. |
| `endDay` | WorldDay | başlangıç sonrası | Anlaşma bitişi. |
| `guaranteedAmount` | MoneyMinor | 0–9×10^15 | Sabit ödeme. |
| `performanceBonus` | MoneyMinor | 0–9×10^15 | Hedefe bağlı bonus. |
| `paymentSchedule` | enum | monthly/quarterly/seasonal | Ödeme aralığı. |
| `objectiveId` | string/null | hedef ID | Sponsor şartı. |
| `reputationFloor` | uint8 | 0–100 | Yenileme için asgari itibar. |

### 13.2 Stadyum ve tesis

| Alan | Tip | Aralık | Açıklama |
|---|---|---:|---|
| `Stadium.id` | EntityId | benzersiz | Stadyum kimliği. |
| `Stadium.clubId` | EntityId | kulüp ID | Sahip kulüp. |
| `Stadium.name` | string | 2–60 | Kurgusal stadyum adı. |
| `capacity` | uint32 | 100–250.000 | Toplam kapasite. |
| `seatedPercent` | uint8 | 0–100 | Oturmalı kapasite oranı. |
| `condition` | uint8 | 0–100 | Bakım/zemin durumu. |
| `ticketPrice` | MoneyMinor | 0–9×10^15 | Ortalama bilet fiyatı. |
| `expansionCapacity` | uint32 | 0–250.000 | Potansiyel büyütme. |
| `Facility.id` | EntityId | benzersiz | Tesis kaydı. |
| `Facility.clubId` | EntityId | kulüp ID | Sahip kulüp. |
| `facilityType` | enum | training/youth/medical/scouting | Tesis türü. |
| `level` | uint8 | 0–20 | Kalite seviyesi. |
| `maintenanceWeekly` | MoneyMinor | 0–9×10^15 | Haftalık bakım maliyeti. |
| `upgradeCost` | MoneyMinor | 0–9×10^15 | Bir sonraki seviyenin tahmini maliyeti. |

## 14. Gençlik akademisi

| Alan | Tip | Aralık | Açıklama |
|---|---|---:|---|
| `id` | EntityId | benzersiz | Akademi kimliği. |
| `clubId` | EntityId | kulüp ID | Bağlı kulüp. |
| `recruitmentLevel` | uint8 | 0–20 | Aday havuzunun genişliği. |
| `coachingLevel` | uint8 | 0–20 | Genç antrenman niteliği. |
| `scoutingLevel` | uint8 | 0–20 | Yerel genç yeteneği bulma. |
| `intakeMonths` | uint8[] | 1–12 | Yıllık genç alım ayları. |
| `annualBudget` | MoneyMinor | 0–9×10^15 | Akademi bütçesi. |
| `prospectIds` | EntityId[] | 0–500 | Akademi oyuncuları. |
| `intakeSeed` | uint32 | 0–2^32−1 | Alım neslini yeniden üretme tohumu. |

## 15. Yönetim hedefi, medya ve olay günlüğü

### 15.1 Yönetim kurulu hedefi

| Alan | Tip | Aralık | Açıklama |
|---|---|---:|---|
| `id` | EntityId | benzersiz | Hedef kimliği. |
| `clubId` | EntityId | kulüp ID | Hedef sahibi. |
| `seasonId` | EntityId/null | sezon ID | Hedef dönemi. |
| `category` | enum | league/cup/finance/youth/style | Hedef türü. |
| `priority` | enum | required/preferred/optional | Kaçırma etkisi. |
| `targetValue` | int32/string | türe bağlı | Örn. lig sırası ≤ 8 veya bütçe ≥ X. |
| `progress` | int32 | −1.000.000–1.000.000 | Anlık ilerleme. |
| `confidenceImpact` | int8 | −100–100 | Başarı/başarısızlık güven etkisi. |
| `deadlineDay` | WorldDay | geçerli | Son tarih. |
| `status` | enum | active/complete/failed/waived | Hedef durumu. |

### 15.2 Medya olayı

| Alan | Tip | Aralık | Açıklama |
|---|---|---:|---|
| `id` | EntityId | benzersiz | Medya olayı kimliği. |
| `day` | WorldDay | geçerli | Yayın günü. |
| `subjectIds` | EntityId[] | 1–20 | İlgili kişi/kulüpler. |
| `topic` | enum | maç/transfer/kriz/başarı vb. | Kurgusal olay türü. |
| `sentiment` | int8 | −100–100 | Olumlu/olumsuz ton. |
| `visibility` | uint8 | 0–100 | Medya erişimi. |
| `responseOptions` | string[] | 0–8 | Hızlı yanıt seçenekleri. |
| `resolvedResponse` | string/null | tanımlı cevap | Kullanıcı yanıtı veya otomatik yanıt. |

### 15.3 Olay günlüğü

| Alan | Tip | Aralık | Açıklama |
|---|---|---:|---|
| `eventId` | EntityId | benzersiz | Olay kimliği. |
| `sequence` | uint64 | 0–2^64−1 | Kayıt içi toplam sıra. |
| `day` | WorldDay | geçerli | Dünya günü. |
| `type` | string | şema kayıtlı | Örn. `PlayerInjured`. |
| `schemaVersion` | uint16 | 1–65535 | Olay yükü sürümü. |
| `entityIds` | EntityId[] | 0–100 | Etkilenen varlıklar. |
| `payload` | bytes/object | 0–1 MiB | Alan ayrıntısı. |
| `seedStreamId` | uint16/null | tanımlı akış | Rastgele karar akışı. |
| `commandId` | EntityId/null | komut ID | Olayı doğuran komut. |
| `hash` | bytes32 | 32 bayt | Hata ayıklama ve bütünlük özeti. |

## 16. Kayıt dosyası ve göç şeması

| Alan | Tip | Açıklama |
|---|---|---|
| `magic` | 8 byte | Dosya biçimi tanımlayıcısı. |
| `containerVersion` | uint16 | Dış kapsayıcı sürümü. |
| `schemaVersion` | uint16 | Oyun veri şeması sürümü. |
| `gameVersion` | string | Üretici sürüm etiketi. |
| `engineVersion` | string | Simülasyon/maç motoru sürümü. |
| `worldSeed` | uint32 | Dünya üretim tohumu. |
| `currentDay` | WorldDay | Son işlenmiş gün. |
| `lastEventSequence` | uint64 | Son sabitlenmiş olay sıra numarası. |
| `snapshot` | compressed bytes | Güncel dünya anlık görüntüsü. |
| `eventArchiveRefs` | EntityId[] | Saklanan olay arşivleri. |
| `checksum` | bytes32 | Sıkıştırılmamış mantıksal içerik özeti. |
| `createdAt` | timestamp | Cihaz saati; simülasyon tarihi değildir. |
| `modifiedAt` | timestamp | Son kayıt zamanı. |

Göçler art arda ve deterministik çalışır: `v3 → v4 → v5`. Her göç, eski alanı yeni alana dönüştürdüğünü ve hangi varsayılanı kullandığını kaydeder. Desteklenmeyen gelecek sürüm geri yüklenmez; kullanıcıya dosyanın başka sürümde oluşturulduğu bildirilir. Göç öncesi kopya yedek olarak tutulur.

## 17. Normalizasyon ve SoA

| Veri yaklaşımı | Kullanım | Örnek |
|---|---|---|
| Normalleştirilmiş nesne | Kalıcı kulüp/oyuncu ilişkileri | `player.clubId`, `club.countryId` |
| Olay günlüğü | Değişim geçmişi ve tekrar | Transfer, sakatlık, finans hareketi |
| Projeksiyon | Ekranlara hazır sorgu | Lig tablosu, kadro görünümü |
| SoA | Yoğun sayısal hesap | Oyuncu kondisyonu için `Uint8Array` |
| Arşiv paketi | Eski sezon ve maç ayrıntısı | Sezon başına sıkıştırılmış olay bloğu |

SoA örneği:

```text
playerIds: Uint32Array
pace: Uint8Array
passing: Uint8Array
fitness: Uint8Array
morale: Uint8Array
```

İlk sürümde kimlik alanı 32 bit kullanılacaksa dünya başına 4.294.967.295 varlık sınırı yeterlidir. Birden fazla kayıt arasında birleştirme gerekiyorsa 64/128 bit kimlik tercih edilir. Typed array sıralamasının tek başına kalıcı kimlik sayılmaması gerekir; oyuncu dizide taşınabilir.

## 18. Boyut tahminleri

Üç ayrı bütçe tanımlanır ve birbirine karıştırılmaz (DENETIM §2.6):

| Bütçe | Ne ölçer | Kullanım |
|---|---|---|
| **Yapısal** | Alanların paketlenmiş ikili boyutu (typed array / sabit genişlik) | SoA bellek ve teorik alt sınır |
| **IndexedDB** | Structured clone ile saklanan nesne (alan adları, `Uint8Array` başlıkları, string'ler dahil) | Tarayıcı kotası, kayıt boyutu (PERFORMANS_KAYIT §10) |
| **Sıkıştırılmış dışa aktarma** | `.tdsave` içinde gzip sonrası | Dosya yedeği boyutu |

JavaScript çalışma belleğindeki nesne boyutu (≈ 2–4 KiB/oyuncu) dördüncü, ayrı bir değerdir ve PERFORMANS_KAYIT §3'te bellek bütçesine girer; kayıt boyutu değildir.

### 18.1 Oyuncu başına bayt bütçesi

| Bölüm | Yapısal bayt | Varsayım |
|---|---:|---|
| Kimlik, doğum, ülke, kulüp, menajer, sözleşme, tarihçe referansları | 48 | 32 bit alanlar ve hizalama payı |
| Görünür nitelikler (`attributes`) | 49 | 49 anahtar × 1 bayt (§9.4 A); eski "30 nitelik" yanlıştı |
| Gizli karakter (`hiddenTraits`) | 16 | 16 anahtar × 1 bayt (§9.4 B); türetilmiş alanlar saklanmaz |
| CA, PA, `potentialRange`, `potentialKnowledge`, pozisyon uyumu (≈ 14 pozisyon) | 20 | 5 + 14 bayt + hizalama |
| Fiziksel profil ve etiketler (`preferredFoot`, `heightCm`, `weightKg`, `reputation`, `squadStatus`, `personalityId` dizini, `generationId`) | 8 | Küçük tamsayılar |
| Durum (`fitness`, `condition`, `sharpness`, `morale`, `formHistory[10]`, `injuryStatus`, `injuryDaysRemaining`) | 20 | 4 + 10 + 1 + 2 bayt + hizalama |
| Tercih edilen roller (`preferredRoleIds`, ≤ 8 enum dizini) | 8 | 1 bayt/rol |
| İstatistik özeti | 64 | Kariyer toplamı; sezon detayları ayrı |
| Sözleşme özeti | 32 | Ücret, vade, rol ve koşul başvurusu |
| **Yapısal toplam** | **≈ 265 B** | Tasarım hedefi **≤ 320 B** |
| İsim metni (UTF-8) | 24–64 | Ad + soyad, kültüre göre |
| IndexedDB nesne ek yükü (alan adları, tip başlıkları, indeks girdileri) | 500–850 | ≈ 35 alan adı × ≈ 12 B + typed array başlıkları + 3–4 indeks girdisi |
| **IndexedDB toplam** | **≈ 0,8–1,2 KiB** | Tasarım hedefi **≤ 1,2 KiB** |
| **Sıkıştırılmış dışa aktarma** | **≈ 0,3–0,45 KiB** | gzip oranı ≈ 0,3–0,4 (alan adları çok tekrarlı); hedef **≤ 0,5 KiB** |

Tam kariyer geçmişi ve sezon istatistikleri oyuncu çekirdeğine gömülmez; ayrı indeksli kayıt ve arşivde tutulur.

### 18.2 Dünya ölçeği hesapları

**K8 senaryosu (bağlayıcı, KARARLAR K8):** 24 kulüp (12+12), tek etkin ülke, 22 lig haftası, kadro 20–24 (ort. 22) → 480–576 kulüp oyuncusu + ≈ 60 serbest/akademi = **≈ 600 oyuncu kaydı (540–640)**; sezonda 264 lig + ≈ 23 kupa = 287 maç.

| Bileşen | K8: 24 kulüp / ≈ 600 oyuncu | Genişleme: 20 lig / 500 kulüp / ~12 000 oyuncu | Türetme |
|---|---:|---:|---|
| Oyuncu çekirdeği — yapısal | 600 × 320 B ≈ 0,18 MiB | 12 000 × 320 B ≈ 3,7 MiB | §18.1 |
| Oyuncu çekirdeği — IndexedDB | 600 × 1,2 KiB ≈ 0,70 MiB | 12 000 × 1,2 KiB ≈ 14 MiB | §18.1 |
| Kulüp, lig, fikstür, sözleşme, personel, sezon içi defter (IndexedDB) | 0,3–1,0 MiB | 6–20 MiB | 24 kulüp × ≈ 2 KiB + 287 fikstür × 64 B + 600 sözleşme × ≈ 100 B + ≈ 190 personel × 0,5 KiB + sezon sonu ≈ 8 800 defter satırı × 80 B ≈ 0,7 MiB; genişleme ≈ × 20 |
| Aktif sezon istatistikleri ve indeks | 0,4–0,8 MiB | 15–25 MiB | 287 maç × ≈ 2 KiB + 600 oyuncu sezon satırı × ≈ 200 B; genişlemede ≈ 9 500 maç |
| **Temel kayıt (IndexedDB, snapshot)** | **≈ 1,4–2,5 MiB** | **≈ 35–60 MiB** | Toplam |
| **Sıkıştırılmış dışa aktarma (snapshot)** | **≈ 0,5–0,9 MiB** | **≈ 11–18 MiB** | × ≈ 0,3–0,35 |

Bu değerler temel dünya anlık görüntüsüdür. Ayrıntılı maç olayları (K8'de ≈ 12 KiB/maç, ≈ 3,4 MiB/sezon), geçmiş sezonlar, isim sözlükleri, görsel varlıklar ve yedek kopyalar dahil değildir; 20 sezon sonu toplam kayıt PERFORMANS_KAYIT §10.1'dedir (K8: IndexedDB ≈ 17–32 MiB, dışa aktarma ≈ 5–10 MiB). Sıkıştırma oranı veriye bağlıdır; bütçe sıkıştırmasız (IndexedDB) ölçüm üzerinden belirlenir ve ilk prototipte gerçek ölçümle güncellenir.

---

## 19. Aşama 2 kalıcı kayıt biçimi

Tarayıcı kaydı IndexedDB `teknik-direktor` veritabanında `slots` nesne deposunda tutulur. Her kayıt 1–3 yuvasından birine yazılır ve zorunlu `schemaVersion`, kararlı JSON `json`, içerik sağlama toplamı `hash` ve kayıt zamanı taşır. Kalıcı dünya paketi `world`, `players` ve fikstür verisini kapsar. Oyuncu tipli dizileri JSON içinde sayı dizisine dönüştürülür; yüklemede yeniden `Uint8Array`/`Int8Array` yapılır. Şema göçlerinin giriş noktası `src/store/migrations/` altındadır; desteklenmeyen eski veya yeni sürüm reddedilir.

Dosya dışa aktarımı `TEKNIK-DIREKTOR-SAVE` başlığı, şema ve simülasyon sürümü, payload sağlama toplamı ve dünya hash'i taşır. İçe aktarım bütün başlık/sürüm/hash alanlarını doğrular ve tutarsız ya da bozuk veriyi reddeder. Hash, JSON sırası sabitlenmiş kayıt üzerinde hesaplanır.

Kayıt şeması v8'den itibaren `career.liveMatch` alanı bulunur. Alan `null` ya da `{ fixtureId, seed, inputId, input, userSide, commands, playedMinute }` biçimindedir. `input`, maç başında kullanılan motor girdisinin değişmez snapshot'ıdır; `inputId` bu girdinin deterministik kimliğidir. Komut günlüğü ve oynatma dakikası yüklemede hızlı oturumu yeniden kurmak için kullanılır; saha kareleri ve duvar saati kaydedilmez. v1–v7 kayıtları canlı maç durumu yoksa göçte `liveMatch: null` alır. Transfer alanları için §9.2.1'e bakın.

### 19.1 Kadro seçimi (şema v2)

Kalıcı dünya anlık görüntüsü isteğe bağlı `squadSelections` haritası taşır. Anahtar kulüp kimliği; değer `{ clubId, formation, lineup: slotId → playerId, substitutes: playerId[] }` biçimindedir. İlk 11 diziliş yuvalarıyla, yedekler en fazla 7 oyuncuyla sınırlandırılır. Eksik alan eski kayıtlar için boş seçim anlamına gelir; kayıt şema sürümü v2 olarak kalır.
