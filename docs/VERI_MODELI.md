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
| `Attribute1to20` | 1–20 | Oyuncu teknik/fiziksel/zihinsel becerileri. |
| `MoneyMinor` | 0–9×10^15 alt birim | Tam sayı; para birimi ülke yapılandırmasından gelir. |
| `Probability` | 0–1 | Saklama sırasında 0–10.000 basis point tamsayı önerilir. |
| `Percent` | 0–100 | UI yüzde değeri; iç modelde tam sayı veya basis point. |
| `Enum` | Sürüm kontrollü kod | Görünen metin yerelleştirme tablosunda saklanır. |
| `Optional<T>` | null veya alan yok | Yokluk ile sıfır birbirinden ayrılır. |
| `VersionedRecord` | `schemaVersion` + veri | Göç sırasında alanın kaynağı belirlenebilir. |

## 4. Ülke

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
| `countryId` | EntityId | ülke ID | Vatandaşlık/ana futbol kültürü. |
| `birthDay` | WorldDay | geçerli tarih | Yaş doğum gününden hesaplanır. |
| `preferredFoot` | enum | left/right/both | Baskın ayak. |
| `positions` | PositionRating[] | 0–100 uyum | Kaleci, savunma, orta saha, hücum alt pozisyonları. |
| `technical` | uint8[] | 1–20 | Pas, kontrol, şut, top sürme, orta, müdahale vb. |
| `physical` | uint8[] | 1–20 | Hız, dayanıklılık, çeviklik, güç, sıçrama vb. |
| `mental` | uint8[] | 1–20 | Karar, konsantrasyon, öngörü, soğukkanlılık, takım oyunu vb. |
| `goalkeeping` | uint8[] | 1–20 | Refleks, hava topu, yer tutuş, dağıtım vb. |
| `ca` | uint8 | 1–200, gizli | Mevcut yetenek bütçesi. |
| `pa` | uint8 | 1–200, gizli | Potansiyel tavanı; kullanıcıya gösterilmez. |
| `potentialRange` | uint8[2] | 1–200 | Scout bilgisiyle daralan tahmini PA aralığı. |
| `personalityId` | string | tanımlı profil | Profesyonellik, hırs ve liderlik dengesi. |
| `hiddenTraits` | uint8[] | 1–20, gizli | Tutarlılık, baskı, büyük maç, sadakat, sakatlık yatkınlığı vb. |
| `leadership` | uint8 | 1–20 | Soyunma odası ve kaptan etkisi. |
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
| `form` | int8[10] | −100–100 | Son 10 maçın normalize performansı. |
| `injuryStatus` | enum | none/rehab/injured | Güncel sakatlık durumu. |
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

### 9.3 Oyuncu özellik isim kümeleri

| Küme | Örnek alanlar |
|---|---|
| Teknik | Pas, ilk kontrol, top sürme, bitiricilik, şut tekniği, orta, müdahale |
| Fiziksel | Hızlanma, sürat, dayanıklılık, kuvvet, çeviklik, denge, sıçrama |
| Zihinsel | Karar, öngörü, konsantrasyon, cesaret, soğukkanlılık, takım oyunu |
| Kalecilik | Refleks, pozisyon, hava topu, bire bir, dağıtım |
| Gizli karakter | Tutarlılık, baskı tepkisi, büyük maç performansı, profesyonellik, hırs, sadakat, sakatlık yatkınlığı, liderlik |
| Anlık durum | Form, kondisyon, maç keskinliği, moral, yorgunluk, uyum |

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

Tahminler, sıkıştırılmamış çekirdek durum için yaklaşık değerlerdir. Metin, ayrıntılı olay günlüğü ve arşivler ayrıca değerlendirilir.

### 18.1 Oyuncu başına bayt bütçesi

| Bölüm | Yaklaşık bayt | Varsayım |
|---|---:|---|
| Kimlik, doğum, ülke, kulüp, menajer, sözleşme referansları | 48 | 32 bit alanlar ve hizalama payı |
| 30 teknik/fiziksel/zihinsel nitelik | 30 | 1 bayt/özellik |
| CA, PA, pozisyon uyumu | 20 | Gizli değerler ve pozisyon kümeleri |
| Karakter ve kişilik | 16 | Küçük tamsayı dizileri |
| Form, moral, kondisyon, sakatlık | 32 | Son 10 form örneği ve durumlar |
| İstatistik özeti | 64 | Kariyer toplamı; sezon detayları ayrı |
| Sözleşme özeti | 32 | Ücret, vade, rol ve koşul başvurusu |
| İsim metni ve metaveri | 64–160 | UTF-8; ortalama isim uzunluğu değişir |
| Nesne/indeks/serileştirme ek yükü | 64–128 | JavaScript nesnesi veya kayıt kapsayıcısı |
| **Toplam yaklaşık** | **370–500 B** | İlişkiler hariç; tasarım hedefi 512 B/oyuncu |

Tam kariyer geçmişi ve sezon istatistikleri oyuncu çekirdeğine gömülmez; ayrı indeksli kayıt ve arşivde tutulur.

### 18.2 Dünya ölçeği hesapları

| Dünya | Oyuncu çekirdeği (512 B/oyuncu) | Kulüp/lig ve sezon çekirdeği | Aktif sezon istatistikleri ve indeks | Tahmini temel kayıt |
|---|---:|---:|---:|---:|
| 2 lig / 30 kulüp / 500 oyuncu | 256.000 B ≈ 0,25 MiB | 0,25–0,6 MiB | 0,2–0,5 MiB | 0,7–1,4 MiB |
| 20 lig / 500 kulüp / 12.000 oyuncu | 6.144.000 B ≈ 5,86 MiB | 3–8 MiB | 4–12 MiB | 13–26 MiB |

Bu değerler temel dünya anlık görüntüsüdür. Ayrıntılı maç olayları, geçmiş sezonlar, isim sözlükleri, görsel varlıklar ve yedek kopyalar dahil değildir. Sıkıştırma oranı veriye bağlıdır; bütçe sıkıştırmasız ölçüm üzerinden belirlenir.

---
