# Sistem İlişkileri: Karar → Sonuç Haritası

> Tarih: 6 Aralık 2026 · Durum: Aşama 1 (araştırma + GDD) · Kod yok.
> Dayanak: `BRIF.md` (EK t109u), `ARASTIRMA.md`, `TELIF.md`, `KARSILASTIRMA.md`, **`KARARLAR.md` K1–K11 (bağlayıcı; bu belgedeki sayılar onlarla çelişirse KARARLAR geçerlidir)**.
> Ölçek kuralı: formüllerde oyuncu niteliği N(a) = (a − 1)/19 (a ∈ 1–20); bağlam değişkenleri (olgunluk, uyum, kondisyon/100 vb.) [0, 1]. Güç → sonuç köprüsü (K3): **1 G puanı ≈ 12 Elo**; ΔE küçükken gol farkı değişimi ≈ 2.95·tanh(0.00225·ΔE) ≈ 0.0066·ΔE gol/maç; puan değişimi ≈ 0.0035·ΔE puan/maç (K3 tablosu: ΔE 0 → 1.39, ΔE 100 → 1.74 puan/maç).
> Ayrıntılı formüller başka belgelerdedir; burada **yalnız ilişkiler ve örnek sayılar** vardır: maç motoru → `MAC_MOTORU.md`, taktik olgunluk ve talimatlar → `TAKTIK.md`, mutluluk/karakter/gelişim → `OYUNCU_KARAKTERI.md`, modül sınırları → `MIMARI.md`, varlıklar → `VERI_MODELI.md`, ülkeler/ligler → `DUNYA.md`, test ve aşamalar → `YOL_HARITASI.md`.

## Ana ilke (Gurkan)

> **Derinlik menü sayısından değil, kararların sahada ve kulübün geleceğinde gerçek sonuçlarından gelir.**

Bu belgenin her tablosu bu ilkenin denetimidir. Bir sistemin oyunda yeri olması için şu üç koşul aranır:

| Koşul | Soru | Karşılanmazsa |
|---|---|---|
| 1. Karar | Oyuncu bu sistemde **anlamlı bir seçim** yapıyor mu (en az 2 makul seçenek)? | Sistem otomatikleştirilir veya kaldırılır |
| 2. Sonuç | Seçim **en az iki başka sistemi** ölçülebilir biçimde etkiliyor mu? | Sistem "dekoratif" sayılır, kapsam dışı |
| 3. Görünürlük | Sonuç UI'da **nerede ve ne zaman** görünüyor? | Neden Raporu / gelen kutusu kaydı eklenir |

**Para birimi:** Tüm sayılarda kurgusal birim **¤** kullanılır (M¤ = milyon). Sayılar **tasarım örneğidir**; nihai değerler `YOL_HARITASI.md`'deki denge testlerinde kalibre edilir.

---

## 1. Diyagramlar

### 1.1 Genel sistem grafiği (A–T)

Maç motoru (J) yalnız temiz girdi alır ve temiz çıktı verir (BRIF önerim 1, `MIMARI.md`). Kalın oklar maç girdisi/çıktısıdır.

```mermaid
flowchart TB
  A["A · TD Kariyeri"]
  B["B · Kadro"]
  C["C · Transfer + Sözleşme"]
  D["D · Scout"]
  E["E · Taktik + Diziliş"]
  F["F · Organizasyonlar"]
  G["G · Antrenman + Gelişim"]
  H["H · Kondisyon + Sakatlık"]
  I["I · Kimya + Psikoloji"]
  J["J · 2D Maç Motoru"]
  K["K · Rakip TD YZ"]
  L["L · Lig / Kupa"]
  M["M · Finans"]
  N["N · Sponsorluk"]
  O["O · Stadyum + Tesis"]
  P["P · Gençlik Akademisi"]
  R["R · Yönetim + Taraftar"]
  S["S · Medya"]
  T["T · Sezon Sonu"]

  E ==>|"şekil, roller, olgunluk"| J
  F ==>|"organizasyon, duran top"| J
  B ==>|"ilk 11, nitelikler"| J
  H ==>|"kondisyon"| J
  I ==>|"moral, uyum çarpanı"| J
  K ==>|"karşı plan"| J
  J ==>|"skor, olaylar, istatistik"| L
  J -->|"yorgunluk, sakatlık"| H
  J -->|"form, özgüven"| I
  J -->|"taktik kalıp verisi"| K
  J -->|"maç tecrübesi"| G
  L -->|"yayın payı, ödül"| M
  L -->|"hedefe göre sıra"| R
  L --> T
  M -->|"transfer + maaş bütçesi"| C
  M -->|"yatırım"| O
  M -->|"personel bütçesi"| G
  N -->|"sponsor geliri"| M
  O -->|"bilet, kapasite"| M
  O -->|"tesis çarpanı"| G
  O -->|"akademi tesisi"| P
  D -->|"bilgi seviyesi"| C
  D -->|"genç scout"| P
  P -->|"gençler"| B
  C -->|"yeni oyuncu"| B
  C -->|"bonservis, maaş, taksit"| M
  C -->|"uyum sıfırlanır"| I
  G -->|"nitelik gelişimi"| B
  G -->|"yük"| H
  G -->|"taktiksel antrenman"| E
  B -->|"oynama süresi"| I
  I -->|"huzursuzluk"| C
  R -->|"güven"| A
  R -->|"bütçe onayı"| M
  R -->|"taraftar talebi"| O
  S -->|"oyuncu tepkisi"| I
  S -->|"kamuoyu"| R
  A -->|"itibar: oyuncu çekimi"| C
  A -->|"itibar: sponsor"| N
  K -->|"YZ transfer rekabeti"| C
  T -->|"itibar"| A
  T -->|"değerlendirme"| R
```

**Bağlantı yoğunluğu:** 19 sistem, 42 ok (okunurluk için sadeleştirilmiş). Grafikte 14 sistemin 2+ çıkışı var; tek çıkışlı görünen E, F, H, N, P'nin diğer etkileri §2 matrisinde (ör. E → K #2, H → G #45, P → M #52), böylece koşul 2 hepsi için sağlanır. En çok girdi alan: **J (6 ==> girdi)**, **M (5)**, **C (5)**. En çok çıkış veren: **J (5)**, **M (3)**, **C (3)**.

### 1.2 Para döngüsü: maç → finans → transfer → kadro

```mermaid
flowchart LR
  J["Maç sonuçları"] --> L["Lig sırası / kupa turu"]
  L --> Y["Yayın payı + ödül<br/>(sıra başına fark)"]
  J --> TF["Taraftar memnuniyeti"] --> BL["Bilet + kombine + ticari"]
  Y --> KAS["Kasa / nakit akışı"]
  BL --> KAS
  SP["Sponsor (itibar bağlı)"] --> KAS
  SAT["Oyuncu satışı + satış payı"] --> KAS
  KAS --> YK{"Yönetim bütçe onayı<br/>maaş/gelir ≤ %70"}
  YK -->|"transfer bütçesi"| TR["Transfer"]
  YK -->|"maaş bütçesi"| MS["Maaş yapısı"]
  YK -->|"yatırım"| TS["Tesis / akademi"]
  TR --> KD["Kadro kalitesi (Q)"]
  MS --> KD
  TS -->|"1-3 sezon gecikme"| GL["Gelişim / akademi çıkışı"] --> KD
  TR -->|"yeni oyuncu sayısı ↑"| UY["Olgunluk + kimya ↓"]
  KD --> GUC["Etkin güç"]
  UY -->|"çarpan"| GUC
  GUC --> J
  TR -->|"taksit + maaş"| GID["Sabit gider ↑"] --> KAS
  KD -->|"değer artışı"| SAT
```

**Kritik gecikmeler:** transfer → saha etkisi **hemen** (ama olgunluk/kimya cezasıyla); tesis → gelişim **1 sezon**; akademi tesisi → genç kalitesi **2–3 sezon**; satış payı → gelir **1–5 sezon**.

### 1.3 Oyuncu mutluluğu ve kimya döngüsü

```mermaid
flowchart TB
  BS["Beklenti sözleşmesi<br/>(Kilit / İlk 11 / Rotasyon / Gelişim)"] --> KR{"Oynama süresi<br/>beklentiyi karşılıyor mu?"}
  KR -->|"evet"| MU["Mutluluk ↑"]
  KR -->|"hayır"| MD["Mutluluk ↓<br/>hız = hırs × (1 − sadakat payı)"]
  DIG["Diğer etkenler:<br/>maaş kıyası, söz, basın, takım başarısı"] --> MU
  DIG --> MD
  MU --> PF["Antrenman + maç performansı ↑"]
  MD --> PD["Performans ↓ (moral çarpanı −%1 ile −%4, K4)"]
  MD --> AS{"Eşik"}
  AS -->|"< 60"| A1["Rahatsız"]
  AS -->|"< 45"| A2["Şikâyet / transfer talebi"]
  AS -->|"< 30"| A3["Soyunma odası yayılımı"]
  A2 --> DEG["Piyasa değeri −%20<br/>(pazarlık gücü ↓)"]
  A3 --> KL["Klik: aynı dil/kültür/dost"]
  LD["Liderlik niteliği"] -->|"yayılım çarpanı ×0.5–×1.5"| KL
  KL --> KM["Takım kimyası ↓"]
  MU --> KMU["Takım kimyası ↑"]
  BIR["Birlikte oynanan dakika"] --> KMU
  YO["Yeni oyuncu / yoğun rotasyon"] --> KM
  KM --> CK["Kimya çarpanı K<br/>0.96–1.04 (K4; T·K·form·moral birlikte tavan 0.90–1.10)"]
  KMU --> CK
  CK --> MAC["Maç motoru: pas isabeti, pres senkronu, hata"]
  MAC --> SNC["Sonuç"] --> TB["Takım başarısı"] --> DIG
  MEN["Mentor eşleşmesi"] --> GEN["Gencin profesyonelliği ↑"]
```

### 1.4 TD itibarı ve kovulma döngüsü

```mermaid
flowchart LR
  HD["Sezon başı hedef pazarlığı"] --> BKL["Yönetim beklentisi"]
  SN["Sonuçlar (son 10 maç ağırlıklı)"] --> GV["Yönetim güveni 0–100"]
  BKL --> GV
  FIN["Finansal disiplin<br/>(bütçe aşımı?)"] --> GV
  GNC["Gençlik / felsefe uyumu"] --> GV
  TRF["Taraftar memnuniyeti"] --> GV
  GV -->|"≥ 70"| G1["Ek bütçe şansı ↑<br/>sözleşme uzatma teklifi"]
  GV -->|"40–69"| G2["Normal"]
  GV -->|"25–39"| G3["Ültimatom: 'sonraki 5 maçta 7 puan'"]
  GV -->|"< 25"| G4["Kovulma"]
  G3 -->|"başarılı"| GV
  G3 -->|"başarısız"| G4
  SN --> ITB["TD itibarı (yerel → ulusal → kıta → dünya)"]
  T["Sezon sonu ödülleri"] --> ITB
  LIS["Lisans seviyesi"] --> ISP["İş piyasası: hangi kulüpler teklif eder"]
  ITB --> ISP
  DNY["Deneyim (maç, sezon, kriz)"] --> ISP
  G4 -->|"itibar −%10–25"| ITB
  G4 --> ISP
  ISP --> HD
  ITB -->|"oyuncu çekimi, sponsor"| SN
```

### 1.5 Ölüm sarmalı ve kırıcıları

```mermaid
flowchart LR
  K1["Kötü sonuç"] --> K2["Gelir ↓ (yayın, bilet)"] --> K3["Zorunlu satış"] --> K4["Kadro kalitesi ↓"] --> K1
  K1 --> K5["Düşme"] --> K2
  X1["Paraşüt ödemesi<br/>2 sezon %50 / %25"] -.->|"kırar"| K2
  X2["Düşmede maaş kesintisi maddesi −%30"] -.->|"kırar"| K3
  X3["Gençlere oynama süresi → gelişim"] -.->|"kırar"| K4
  X4["Taraftar sadakat tabanı<br/>bilet geliri ≥ %60"] -.->|"kırar"| K2
  X5["Yeni TD etkisi + hedef revizyonu"] -.->|"kırar"| K1
```

---

## 2. KARAR → SONUÇ MATRİSİ (71 satır)

Görünürlük sütunundaki ekran adları çalışma adlarıdır; ekran düzeni `MIMARI.md`'de.

### 2.1 Taktik ve maç (E, F, J, K)

| # | Oyuncunun kararı | Hemen etkilediği | Gecikmeli (hafta/sezon) etkisi | Etkilenen sistemler | Görünürlük (UI) |
|---|---|---|---|---|---|
| 1 | **Sık taktik değişikliği** (haftada >1 büyük değişiklik) | Taktik olgunluk −15–25 puan (0–100) → T −0.012…−0.020 (T = 0.96 + 0.08·olgunluk); pozisyon alma hatası ↑ | 3–5 hafta etkin güç −%1.2–2.0 (Q 75'te ≈ −0.9…−1.5 G ≈ −11…−18 Elo ≈ −0.07…−0.12 gol farkı/maç); oyuncuların TD'ye güveni ↓ (−3/değişiklik) | E, J, I, A | Taktik ekranı > Olgunluk göstergesi; Neden Raporu "konum hataları" |
| 2 | Aynı taktikte **10+ maç ısrar** | Olgunluk tavana yakın (%90+) | Rakip YZ tanıma skoru ≥0.6 → karşı plan olasılığı %60+; uyum matrisindeki (`TAKTIK.md` §14.0/§14.7) eşleşme avantajın (+0.03…+0.06 S) ≤ 0'a iner | E, K, J | Rakip raporu > "Rakip seni tanıyor" uyarısı |
| 3 | **Yüksek pres** (K5) | Yüksekte top kazanma +%30–40; PPDA 7–10 | 90. dk kondisyonu **58–62** (orta plan 70–75, derin blok 80–82) → orta plana göre **−12…−15 puan** (FatigueFactor 0.916 → 0.88); **60' sonrası sprint/pres etkinliği −%10–14**; 4–6 hafta üst üste kullanılırsa sakatlık riski **+%20**; uyum matrisinde rakip uzun top **+0.05**, savunma arkası pas **+0.07** rakip lehine | E, J, H, G, K | Neden Raporu (pres bloğu, 60' sonrası pres düşüşü); Sağlık > Risk; test `TEST_PLANI.md` T1/T2 |
| 4 | **Yüksek savunma hattı** + yavaş stoperler | Rakip alanında süre ↑ | Rakip YZ arkaya top planını seçer; 3–4 maçta "arkaya atılan top" golleri ↑ | E, J, K | Neden Raporu "hat arkası kayıplar"; ısı haritası |
| 5 | Oyuncuyu **doğal olmayan role** koymak | Rol uyumu %40–70 → karar kalitesi ↓ | Haftalık rol öğrenimi +%3–5; 2–3 ayda çok yönlülük kazanabilir | E, B, G | Oyuncu profili > Rol uyumu yıldızları |
| 6 | **Duran top rutini** antrenmanı | Rutin hazırlık seviyesi ↑ | 6–8 haftada duran top xG +0.05–0.10/maç; rakip YZ en sık rutini fark eder | F, G, K, J | Antrenman > Haftalık özet; Neden Raporu duran top satırı |
| 7 | **Rakibe özel markaj** (yıldızı adam adama) | Rakip yıldızın topla buluşması −%25–35 (K6) | Markajcı kondisyonu −%8 ek; markajcının kendi hücum katkısı −%10–15; rakip YZ 3–4 maç içinde yıldızı kanada kaydırma olasılığı +%30 (`TAKTIK.md` §7.3) | E, J, K, H | Maç içi oyuncu kartı; Neden Raporu; test §6.6 |
| 8 | Değişiklik zamanı (**60'** vs **80'**) | 60': taze bacak, daha uzun etki | Yorgun oyuncu bırakılırsa sakatlık riski ↑; yedeğe dakika → mutluluk | J, H, I | Maç içi kondisyon çubukları |
| 9 | **Deplasmanda kontra planı** | Topa sahip olma ↓, geçiş şutları ↑ | Taraftar kimliği "hücumcu" ise memnuniyet −2/maç | E, J, R | Taraftar > Memnuniyet; Neden Raporu |
| 10 | **Dar genişlik / merkezden hücum** | Merkez yoğunluğu ↑, kanat kullanımı ↓ | Kanat oyuncularının rol memnuniyeti ↓ (4–6 hafta) | E, J, I | Neden Raporu "hücum yönü %" |
| 11 | **Taktiksel antrenman ağırlığı** (%40+) | Olgunluk +4–5/hafta | Fiziksel/teknik gelişim −%20–30 (aynı haftalarda) | G, E, B | Antrenman > Yük dağılımı |
| 12 | **2–3 plan** tutmak (A/B/C) ve **rakibin planına göre seçmek** | Plan başına olgunluk bölünür (her biri ~%70–80 → T ≈ 1.016–1.024); uygun eşleşme uyum matrisinde (`TAKTIK.md` §14.7, hücre ±0.08) +0.03…+0.06 S ≈ +25…+50 Elo ≈ +0.17…+0.33 gol farkı/maç | Rakip YZ tahmin isabeti −%20–30; matris sıfır toplamlı olduğundan tek "süper plan" yok (`TEST_PLANI.md` T2: satır/sütun ort. \|S − 0.5\| ≤ 0.02, maximin ≤ +0.01) | E, K, J | Taktik ekranı > Plan olgunlukları; maç önü raporu "eşleşme" satırı |
| 13 | **Devre arası konuşma tonu** (sakin/sert/övgü) | 2. yarı moral ±3–8 (kişiliğe bağlı) | Sert ton sık kullanılırsa etkisi azalır (−%25/tekrar) | I, J | Devre arası özeti; oyuncu tepki ikonları |
| 14 | **Zaman geçirme** talimatı | Tempo ↓, kart riski ↑ | Taraftar memnuniyeti ±; hakem uyarısı | J, R | Maç olay akışı |
| 15 | Maç içi **asistan önerisini reddetme** | Yok | Neden Raporu'nda "önerildi, kullanılmadı" satırı → öğrenme | J, A | Neden Raporu |

### 2.2 Kadro ve kimya (B, I)

| # | Oyuncunun kararı | Hemen etkilediği | Gecikmeli etkisi | Etkilenen sistemler | Görünürlük |
|---|---|---|---|---|---|
| 16 | **Yıldızı 3 maç yedek bırakma** | Mutluluk −6–8/maç | 4–6 hafta: menajer araması → transfer talebi → klik yayılımı (§4.2) | B, I, C, S | Kadro > Mutluluk sütunu; gelen kutusu |
| 17 | **Kaptan seçimi** | Hiyerarşi belirlenir | Düşük liderlikli kaptan: moral dalgalanması ±%30 daha geniş | I, J | Kadro > Hiyerarşi |
| 18 | **Oynama süresi sözü** | Mutluluk +10 | Tutulmazsa güven −20 (sözün 2 katı), diğer oyuncular da TD'ye güven −3 | B, I, A | Oyuncu profili > Sözler |
| 19 | Kadroyu **30+ oyuncuya** şişirme | Rotasyon seçeneği ↑ | Maaş ↑; beklentisi karşılanmayan oyuncu sayısı ↑ (her +3 oyuncu ≈ +1 mutsuz) | B, I, M | Kadro > Beklenti ihlali sayacı |
| 20 | **Genç oyuncuyu A takıma** çıkarmak | Kısa vadede puan riski (Q −1–2) | 18+ yaşta maç tecrübesi gelişim ×1.3–1.5; 2–3 sezonda değer ↑ | B, G, P, M | Oyuncu profili > Gelişim grafiği |
| 21 | **Rotasyon** (her maç 3+ değişiklik) | Kondisyon ↑, sakatlık riski ↓ | Uyum −0.5–1/maç; olgunluk dağılır | B, H, I | Kadro > Kondisyon; Kimya göstergesi |
| 22 | **Para cezası** (disiplin) | Mutluluk −5–15 | Profesyonelliği düşük oyuncuda davranış düzelir (%40) veya isyan (%20) | B, I | Gelen kutusu; oyuncu tepki kartı |
| 23 | **Takım toplantısı** | Moral +3–6 | Ayda >1 kullanılırsa etki −%50 | I | Kadro > Moral |
| 24 | **Mentor eşleştirme** (deneyimli + genç) | İlişki bağı kurulur | 1 sezonda gencin profesyonelliği +1–2 (kişilik kopyalanır — kötü mentor kötü kopyalar) | I, P, G | Oyuncu profili > İlişkiler |
| 25 | **Kavgalı iki oyuncuyu** birlikte oynatmak | İkilinin bağlantı aksiyonlarında (aralarındaki pas, pres senkronu) kimya çarpanı alt uca iner (≈ 0.96–0.97; K4 bandı dışına çıkmaz) | Kavga sürerse klik oluşumu; biri transfer ister | I, J | İlişki grafiği; Neden Raporu |
| 26 | Aynı dil/kültürden **grup transferi** | Uyum hızlı (+%50 hız) | Klik riski; grup dışı oyuncuların entegrasyonu yavaşlar | I, C | İlişki grafiği |
| 27 | **Oyuncuyu basında övmek** | Mutluluk +3–5 (kibirli kişilikte rehavet riski) | Diğerleri kıskanabilir (hırs yüksekse) | S, I | Gelen kutusu tepki |
| 28 | **Oyuncuyu basında eleştirmek** | Kişiliğe göre: +motivasyon (%35) / −mutluluk 10 (%65) | Tekrarında güven çöker | S, I, B | Oyuncu tepki kartı |
| 29 | **Pozisyon yeniden eğitimi** | Rol uyumu bu hafta düşük | 8–16 haftada yeni pozisyon %70+ uyum | G, B, E | Oyuncu profili > Pozisyon haritası |

### 2.3 Transfer ve sözleşme (C, D)

| # | Oyuncunun kararı | Hemen etkilediği | Gecikmeli etkisi | Etkilenen sistemler | Görünürlük |
|---|---|---|---|---|---|
| 30 | **Peşin yüksek bonservis** | Nakit −; Q ↑ | Likidite düşer → kriz ihtimali; gelecek yıllar serbest | C, M, B | Finans > Nakit projeksiyonu |
| 31 | **Taksitli ödeme** (3 yıl) | Nakit korunur | 3 sezon sabit gider; oyuncu satılsa bile taksit sürer | C, M | Finans > Taksit takvimi |
| 32 | **Satış payı (%10–30) kabul etmek** (satarken) | Bugünkü bedel ↓ | 1–5 sezonda oyuncu tekrar satılırsa ek gelir | C, M | Finans > Gelecek alacaklar |
| 33 | **Yüksek maaş teklifi** | İmza olasılığı ↑ | Maaş yapısı bozulur: en yüksek maaşın %+30 üstü → 2–3 oyuncu yenilemede eşit talep eder | C, M, I | Kadro > Maaş yapısı grafiği |
| 34 | **Serbest kalma maddesi** koymak | İmza kolaylaşır, maaş −%5–10 | YZ kulüpler madde bedelini ödeyerek yıldızı alabilir (pazarlık yok) | C, K | Oyuncu profili > Sözleşme |
| 35 | **Performans primleri** (gol, maç, şampiyonluk) | Sabit maaş ↓ | Başarıda gider ↑ (doğal güvence); başarısızlıkta tasarruf | C, M | Finans > Prim yükümlülükleri |
| 36 | **Kiralık + satın alma opsiyonu** | Düşük kira bedeli; deneme | Zorunlu opsiyon: sezon sonu kesin ödeme; isteğe bağlı: oyuncu iyi oynarsa fiyat sabit | C, M, B | Transfer > Opsiyonlar |
| 37 | **Yıldızı sezon ortası satmak** | Nakit ↑ | Taraftar memnuniyeti −10–20; kimya −; yönetim güveni ± (finansa göre) | C, M, R, I | Taraftar > Memnuniyet; Finans |
| 38 | **Menajerle sert pazarlık** | Bedel −%5–15 | Menajer ilişkisi −; aynı menajerin oyuncuları 2 sezon boyunca +%10 ister | C | Transfer > Menajer kartı |
| 39 | **Sözleşmeyi son yıla kadar yenilememek** | Kısa vade esneklik | Değer her ay −%5–8; son 6 ayda bonservissiz anlaşma riski | C, M, B | Kadro > Sözleşme alarmı |
| 40 | **6+ yeni ilk 11 oyuncusu** almak | Q ↑ | Olgunluk −0.30, uyum −0.36, moral −%2…−%4 (yedeğe düşenler) → bağlam çarpanı M_toplam 1.045 → ≈ 0.97 (n = 6: Q 75 → 84 ama G 78.4 → ≈ 81.2); sezon başında nominal Q artışının yalnız ≈ %30–40'ı sahaya yansır (§5.3) | C, E, I, J | Taktik > Olgunluk; Kimya göstergesi |
| 41 | **Toplu sözleşme yenileme** kuralı (≤%10 artış, 25 yaş altı) | Angarya ↓ | Bazı oyuncular reddeder → tek tek pazarlık listesi | C, B | Gelen kutusu özeti |
| 42 | **Scout ağına bölge yatırımı** | Scout gideri ↑ | 1–2 sezonda o bölgede bilgi seviyesi ↑ → ucuz yetenek havuzu | D, C, M | Scout > Bilgi haritası |
| 43 | **Az izlenmiş oyuncuyu almak** | Hızlı ve ucuz | Nitelik aralığı geniş (ör. pas 8–16) → hayal kırıklığı riski; gizli karakter oynatınca açılır | D, C, B | Scout raporu > Belirsizlik bandı |
| 44 | Rakip kulüple **ihale savaşına girmek** | Fiyat +%15–40 | YZ kulüp kişiliği "intikamcı" ise sonraki pencerede senin hedeflerine teklif verir | C, K, M | Transfer > Rakip ilgisi |

### 2.4 Antrenman, kondisyon, gençlik (G, H, P)

| # | Oyuncunun kararı | Hemen etkilediği | Gecikmeli etkisi | Etkilenen sistemler | Görünürlük |
|---|---|---|---|---|---|
| 45 | **Yoğun antrenman** haftası | Yorgunluk ↑ | Gelişim +%15–20; 3+ hafta sürerse bıkkınlık, sakatlık riski +%30 | G, H, B | Antrenman > Yük; Sağlık > Risk |
| 46 | **Bireysel odak** (ör. bitiricilik) | Odak nitelik gelişimi ×1.5 | Diğer nitelikler ×0.85 | G, B | Oyuncu profili > Gelişim okları |
| 47 | **Dinlenme günü** | Kondisyon +%8–12 | Haftalık gelişim −%10 | H, G | Antrenman > Takvim |
| 48 | **Uzman antrenör** işe almak | Personel maaşı ↑ | İlgili alanda gelişim ×1.10–1.20 (bir sezon içinde) | G, M | Personel > Uzmanlık; Antrenman özeti |
| 49 | **Sakat oyuncuyu erken oynatmak** | İlk 11 kalitesi ↑ | Tekrar sakatlık olasılığı ×2–3; yatkınlık kalıcı +1 | H, B, J | Sağlık > Risk (kırmızı) |
| 50 | **Sezon öncesi hazırlık** süresi (3 vs 6 hafta) | Hazırlık maçı geliri ± | Kondisyon tabanı; ilk 8 haftada sakatlık −%20 (6 haftada) | H, G, M | Sezon öncesi planı |
| 51 | **Akademi felsefesi** seçimi (teknik/fizik/zihinsel) | Akademi antrenman odağı | 2–4 sezonda çıkan gençlerin nitelik profili kayar | P, G | Akademi > Felsefe |
| 52 | **Genci erken satmak** (18 yaş) | Nakit ↑ | Satış payı + yetiştirme bedeli geliri; akademi "çıkış kapısı" itibarı ↑ (gençler gelmeye istekli) | P, M, C | Finans > Gelecek alacaklar |
| 53 | **Genci kiralığa göndermek** | Maaş yükü ↓ | Oynarsa gelişim ×1.3–1.5; oynamazsa ×0.8 → geri çağırma kararı | P, G, C | Kiralık raporu (aylık) |
| 54 | **Genç scout** ağına yatırım | Gider ↑ | 1 sezon sonra akademi alımında potansiyel ortalaması +5–10 | D, P | Akademi > Alım raporu |

### 2.5 Finans, tesis, sponsor (M, N, O)

| # | Oyuncunun kararı | Hemen etkilediği | Gecikmeli etkisi | Etkilenen sistemler | Görünürlük |
|---|---|---|---|---|---|
| 55 | **Bilet fiyatını +%20** artırmak | Maç başı gelir +%10–14 | Doluluk −%5–8; taraftar memnuniyeti −; ertesi sezon kombine −%6 | M, R, O | Finans > Maç günü; Taraftar |
| 56 | **Kredi çekmek** | Nakit ↑ | Faiz gideri (ör. %9); yıllık taksit; maaş/gelir kuralı sıkılaşır (§4.3) | M, R | Finans > Borç |
| 57 | **Stadyum genişletme** | İnşaat gideri; kapasite −%15 (inşaat süresi 1–2 sezon) | Sonra maç günü geliri +%40–80 (doluluk sürerse) | O, M, R | Tesis > Proje zaman çizelgesi |
| 58 | **Antrenman tesisi** yükseltme | Gider | 1 sezon sonra gelişim çarpanı ×1.05–1.10 / seviye | O, G | Tesis > Çarpan etiketi |
| 59 | **Akademi tesisi** yükseltme | Gider | 2–3 sezon sonra genç kalite ↑ | O, P | Akademi > Alım kalitesi |
| 60 | **Sabit sponsor** sözleşmesi (3 yıl) | Garanti gelir | Yükselişte piyasa değerinin altında kalır (fırsat maliyeti) | N, M | Sponsor > Sözleşme karşılaştırma |
| 61 | **Primli sponsor** sözleşmesi | Taban gelir −%30 | Başarıda +%50'ye kadar; başarısızlıkta düşük | N, M, L | Sponsor > Senaryo grafiği |
| 62 | **Personel maaş kesintisi** | Gider ↓ | Personel ayrılma riski; antrenman kalitesi ↓ | M, G | Personel > Memnuniyet |

### 2.6 Yönetim, taraftar, medya, kariyer, lig (R, S, A, L, T)

| # | Oyuncunun kararı | Hemen etkilediği | Gecikmeli etkisi | Etkilenen sistemler | Görünürlük |
|---|---|---|---|---|---|
| 63 | **Ek bütçe istemek** | Kabul: bütçe ↑ / Ret: güven −5 | Kötü seride istek → ret olasılığı ↑ (iyi seride kabul olasılığı ↑) | R, M | Yönetim > Güven |
| 64 | **Sezon başı hedef pazarlığı** (düşük hedef kabul ettirmek) | Güven −3–5 | Kovulma eşiği gevşer; aşarsan itibar bonusu ↑ | R, A | Yönetim > Hedefler |
| 65 | **Taraftar sevgilisini satmak** | Memnuniyet −15 | Bilet/ticari −%3–5 bir sezon | R, M, C | Taraftar > Memnuniyet |
| 66 | Basında **rakip TD'ye laf sokmak** | Medya ilgisi ↑ | Rakip motivasyonu +; kendi oyuncularda kişiliğe göre ± | S, I, K | Gelen kutusu; maç önü raporu |
| 67 | Basını **asistana devretmek** | Angarya ↓ | Medya ilişkisi yavaş −1/ay (ufak) | S, R | Medya > İlişki |
| 68 | **Başka kulübün teklifiyle görüşmek** | Yeni fırsat | Sızarsa yönetim güveni −10, oyuncular −3 | A, R, I | Kariyer > Teklifler |
| 69 | **Lisans kursuna katılmak** | Haftalık zaman maliyeti (bazı günler asistan yönetir) | Lisans seviyesi ↑ → üst lig kulüpleri teklif edebilir | A | Kariyer > Lisans |
| 70 | **Kupada rotasyon** | Kupa elenme riski ↑ | Lig kondisyonu ↑; kupa ödül/gelir kaybı | L, M, H | Lig > Kupa yolu; Finans |
| 71 | **Sezon sonu ödülüne aday oyuncu** (oynatma kararı) | Ödül → piyasa değeri +%5–15 (dünya ödülü ilk 3: +%25), moral +2 (`TASARIM_KULUP.md` T4) | Maaş beklentisi +%5–10 yenilemede; kulüp itibarı +0.3/ödül → sponsor TicariGüç ↑ (karar testi §6.1) | T, C, M, N | Sezon Raporu; Oyuncu profili |

> Toplam **71** karar satırı. Her satır `YOL_HARITASI.md`'deki test planında bir **"karar etkisi testi"**ne dönüşür: aynı tohumla karar A ve karar B simüle edilir, gecikmeli etkinin yönü ve büyüklüğü beklenen aralıkta mı ölçülür. V0.1 kapsamındaki T, N, O, S, D ve taktik (E) kararlarının metrik + eşikli test tablosu **§6**'dadır.

---

## 3. Geri besleme döngüleri

### 3.1 Pozitif (kendini güçlendiren) döngüler

| Kod | Döngü | Zincir | Risk | Kırıcı / sınırlayıcı | Sayısal hedef |
|---|---|---|---|---|---|
| **P1** | Zengin daha zengin | Başarı → yayın/ödül → bütçe → kadro → başarı | Tekelleşme [ARASTIRMA §4] | Yayın gelirinde **eşit pay %50** + sıra %25 + yayın sayısı %25; maaş/gelir ≤ %70 kuralı; transfer tavanı (§5); YZ kulüplerin büyük alıcıya **+%25 fiyat primi** | 20 sezonda lig başına ≥5 farklı şampiyon; aynı kulüp art arda ≤4 |
| **P2** | Form–özgüven | Galibiyet → özgüven → performans → galibiyet | Seri sonsuz uzar | **Rehavet**: özgüven >85'te favori maçlarda dikkat −%3; rakip motivasyonu lider karşısında + | Galibiyet serisi dağılımı gerçekçi (en uzun seri/sezon tipik 6–10) |
| **P3** | Ölüm sarmalı | Kötü sonuç → gelir ↓ → satış → kalite ↓ → kötü sonuç | Kurtulmak imkânsız | Paraşüt ödemesi (2 sezon %50/%25), düşmede maaş kesintisi maddesi, taraftar sadakat tabanı, gençlere oynama süresi | Düşen kulübün 3 sezonda geri dönme oranı %20–35 |
| **P4** | Mutsuzluk yayılımı | Yıldız mutsuz → klik → kimya ↓ → sonuç ↓ → herkes mutsuz | Soyunma odası çöküşü | Liderlik sahibi oyuncuyla konuşma, söz verme, satış; mutsuz oyuncunun etkisi en çok 4 oyuncuya yayılır | Yayılım olayı/sezon: 0–2 |
| **P5** | Sakatlık–yük | Sakatlık → kalanlar fazla oynar → yeni sakatlık | Kriz zinciri | Risk göstergesi, asistan uyarısı, genç çıkışı, kiralık acil transfer | Sezon başı kadro 22+ ise zincir olasılığı <%10 |
| **P6** | İtibar–çekim | İtibar → iyi oyuncu/sponsor → başarı → itibar | Büyük kulüp sabitlenir | Yaşlanma + kuşak değişimi; YZ karşı-analizi lideri daha çok hedef alır (rakiplerin %70'i liderin kalıbını inceler) | — |
| **P7** | Akademi erdemi | Akademi tesisi → iyi genç → satış/başarı → tesis | (İstenen pozitif döngü) | Yavaş (2–4 sezon gecikme) olduğu için doğal fren | 10 sezonda ilk 11'de ≥2 akademi oyuncusu ulaşılabilir |
| **P8** | Kovulma sarmalı | Kötü sonuç → güven ↓ → oyuncular TD'ye inanmaz → kötü sonuç | Kaçınılmaz kovulma | Ültimatom (net hedef), hedef revizyonu, "küçük zafer" kupaları güveni +5 | — |

### 3.2 Negatif (dengeleyici) döngüler

| Kod | Döngü | Zincir | İşlevi |
|---|---|---|---|
| **N1** | Maaş enflasyonu | Başarı → oyuncu değeri ↑ → yenilemede maaş ↑ → bütçe sıkışır | Başarılı kadroyu bir arada tutmak pahalıdır |
| **N2** | YZ uyarlaması | Senin taktiğin başarılı → YZ tanır → karşı plan → avantaj ↓ | Dominant strateji ölür; taktik çeşitliliği ödüllenir |
| **N3** | Satış baskısı | Genç parlarsa → büyük kulüp teklifi → oyuncu ayrılmak ister | Küçük kulüpte yıldızı tutmak bedel ister (maaş, söz, proje) |
| **N4** | Yaşlanma | Şampiyon kadro yaşlanır → fizik düşer | Her 3–5 sezonda yeniden yapılanma zorunlu |
| **N5** | Olgunluk–kimya cezası | Çok transfer → olgunluk/kimya ↓ | Parayla anında güç alımını frenler (§5) |
| **N6** | Kadro şişmesi | Fazla oyuncu → oynama süresi beklentisi ihlali → huzursuzluk | "Herkesi al" stratejisini cezalandırır |
| **N7** | Bilet fiyatı esnekliği | Fiyat ↑ → doluluk ↓ | Sonsuz gelir artışı yok |

### 3.3 Kırıcı mekanizmaların denge testleri

| Kırıcı | Parametre (başlangıç) | Bot testinde ölçülen | Başarı ölçütü |
|---|---|---|---|
| Eşit yayın payı | %50 | Gelir Gini katsayısı (1. lig) | 0.25–0.40 |
| Paraşüt | 2 sezon, %50/%25 | Düşen kulübün 3 sezonda dönüşü | %20–35 |
| Maaş/gelir kuralı | ≤%70 uyarı, ≥%85 kısıt | İflas oranı | %1–4 kulüp/sezon (tümü) |
| YZ fiyat primi | Zengin alıcıya +%25 | Zengin kulübün transfer verimliliği | Q başına harcama küçük kulübün 1.5–2.5 katı |
| Yetiştirme bedeli | Satış bedelinin %5'i ilk kulübe | Küçük kulüp gelirinde transfer payı | %10–25 |
| YZ karşı-analizi | Tanıma eşiği 0.6 | Şampiyonun aynı taktikle 2. sezon puanı | Önceki sezondan −%5–10 (taktik yenilenmezse) |

---

## 4. Uçtan uca senaryolar

### 4.1 Senaryo A — Küçük kulüp, 10 sezon

**Başlangıç:** 2. lig, 18 kulüplük lig, tahmini sıra 13., gelir 4.2 M¤/yıl, maaş/gelir %64, bakiye 0.6 M¤, stadyum 6.500, antrenman tesisi 2/10, akademi 2/10, TD itibarı "yerel", lisans seviyesi 1.

| Sezon | Lig / Sıra | Gelir (M¤) | Maaş/Gelir | Bakiye (M¤) | Tesis/Akademi | Ana karar | Sonuç ve neden |
|---|---|---|---|---|---|---|---|
| 1 | 2. lig / 9. | 4.2 | %64 | 0.4 | 2 / 2 | Bütçe dışı transfer yok; **kontra planı** + 2 plan; genç scout +0.15 M¤ | Hedef "kalma" aşıldı → güven 62; olgunluk %85'e çıktı, kadro Q 54 ama etkin güç 57 |
| 2 | 2. lig / 4. (play-off yarı final) | 4.9 | %61 | 0.9 | **3** / 2 | Antrenman tesisi +1 (1.0 M¤, 2 yılda taksit); 17 yaşındaki akademi kanadı A takıma | Tesis çarpanı ×1.06 2. sezonda devrede; genç 31 maç oynadı, değeri 0.2 → 1.4 M¤ |
| 3 | 2. lig / **1.** ↑ | 6.1 | %55 | 1.6 | 3 / **3** | Bir genci **3.5 M¤ + %20 satış payı** ile üst kulübe sat; parayla akademi +1 ve 2 deneyimli oyuncu | Satış uyumu −0.06 düşürdü (K −0.005) ama olgunluk yüksek kaldı (taktik değişmedi) → şampiyonluk |
| 4 | 1. lig / 14. | 14.0 | %58 | 3.2 | 3 / 3 | 1. lig yayın geliri ×2.3; 5 yeni oyuncu (sınır: ilk 11'de en fazla 3 yeni) | İlk 10 hafta düşme hattı; **rakip YZ kontra planını tanıdı** (tanıma 0.7) → topa sahip **B planı** eklendi; kalma |
| 5 | 1. lig / 10. | 16.5 | %60 | 4.0 | **4** / 3 | Antrenman tesisi +1; uzman bitiricilik antrenörü | Akademiden ilk 2 oyuncu rotasyonda; TD lisansı 2 → ulusal itibar |
| 6 | 1. lig / 5. | 22.0 | %59 | 5.8 | 4 / **4** | Primli sponsor (taban −%30, başarıda +%50) | 5.lik → kıta kupası ön eleme; primli sponsor +2.1 M¤ fazladan getirdi |
| 7 | 1. lig / 3. | 27.5 | %62 | 4.1 | 4 / 4 | **Stadyum 6.500 → 18.000** inşaat (8 M¤, 3 M¤ peşin + kredi 5 M¤ %7); 3. sezonda satılan gencin büyük transferi → **satış payı 4.2 M¤** | İnşaat yılında kapasite −%15 → maç günü −0.4 M¤; satış payı açığı kapattı |
| 8 | 1. lig / 2. | 36.0 | %61 | 6.3 | **5** / 4 | Yıldız forvete büyük teklif geldi (25 M¤); **reddedip** beklenti sözleşmesiyle "Kilit" rol + maaş +%30 | Mutluluk 81; kimya korundu; maaş/gelir %61 (kural içinde) |
| 9 | 1. lig / **1.** 🏆 | 41.0 | %63 | 8.9 | 5 / **5** | Aynı taktik çekirdeği 3. sezon; kış arası yalnız 1 transfer | Şampiyonluk bileşenleri: ilk 11'de **3 akademi** oyuncusu, olgunluk %92, kimya 0.88 (§5'teki modelle G = 79 vs 2. sıradaki zengin rakip 76) |
| 10 | 1. lig / 2.; kıta kupası grup | 52.0 | %64 | 10.5 | 5 / 5 | Yıldız (31 yaş) 30 M¤'ya satıldı; akademi çıkışı 19 yaşında yerine geçti | İtibar "ulusal → kıta"; gelir hâlâ kıtanın dev kulüplerinin ~%35'i → "dünyanın en büyüklerinden biri" hedefi 15–20 sezon (BRIF EK) |

**Bu senaryonun öğrettiği:** 10 sezonda toplam transfer harcaması ≈ 24 M¤, toplam satış + satış payı ≈ 45 M¤ (3 büyük kalem 3.5 + 4.2 + 30 = 37.7 M¤, kalanı küçük satışlar). Şampiyonluk, en çok harcayan değil **en tutarlı** (taktik çekirdeği 6 sezon aynı; ilk 11 sezon başına en fazla 3 değişiklik) kulübe geldi.

### 4.2 Senaryo B — Yıldızı yedek bırakmak

**Oyuncu V:** forvet, 29 yaş, Q katkısı +3.2, beklenti sözleşmesi **"Kilit oyuncu"** (her 4 maçın en az 3'ünde ilk 11). Gizli karakter: hırs 17/20, sadakat 8/20, profesyonellik 12/20, liderlik 15/20 (`OYUNCU_KARAKTERI.md`). Başlangıç mutluluğu 74. Takım kimyası (uyum) 0.78 → K = 0.96 + 0.08 × 0.78 ≈ **1.022** (§5.1).

**Tetik:** TD yeni 4-3-3 planında 20 yaşındaki akademi forvetini oynatmak istiyor.

| Hafta | Olay | Mutluluk V | Takım etkisi | UI'da görünen |
|---|---|---|---|---|
| 1 | V yedek | 74 → 66 (−6 × hırs çarpanı 1.3) | — | Kadro > Mutluluk sarı ok |
| 2 | V yedek (ihlal: 4 maçta 2) | 66 → 58 **rahatsız** | Antrenman performansı −%3 | Gelen kutusu: "V rolünden memnun değil" |
| 3 | V 15 dk oyuna girdi | 58 → 52 | — | Oyuncu profili > Beklenti ihlali 2/3 |
| 4 | Menajer aradı | 52 → 44 **şikâyet** | V'nin dil kliğindeki 2 oyuncu −4 | Gelen kutusu: menajer mesajı (karar istenir) |
| 5 | **Transfer talebi** + basına sızma | 44 → 37 | Piyasa değeri 18 → 14.4 M¤ (−%20); kimya 0.78 → 0.72 (K 1.022 → 1.018) | Medya > Haber; Transfer > Talep |
| 6 | Yayılım (liderlik 15 → çarpan ×1.4) | 37 → 31 | Klikte 4 oyuncu −6; takım kimyası 0.72 → 0.66 (K → 1.013); takım morali çarpanı 1.00 → 0.985; ΠM −%2.4 → etkin güç ≈ −%2.3 (Q 75'te ≈ −1.7 G ≈ −21 Elo ≈ −0.14 gol farkı/maç ≈ −0.07 puan/maç) | Kimya göstergesi kırmızı; Neden Raporu "pres senkronu −%7" |

**Hafta 4'teki karar dalları:**

| Seçenek | Hemen | 4–8 hafta sonra | Sezon sonu |
|---|---|---|---|
| a) V'yi ilk 11'e geri al | V +12; genç forvet −5 (beklenti "Gelişim" → tolere eder) | Kimya toparlanır 0.74 → 0.78; genç gelişimi ×0.8 (az dakika) | Puan kaybı yok; genç değeri beklenenden −0.6 M¤ |
| b) **Söz ver**: "3 hafta içinde rotasyona döner" | V +10 | Tutulursa +5 ek güven; **tutulmazsa −20**, transfer talebi kesinleşir, TD'ye güven tüm kadroda −3 | Söze bağlı |
| c) Hemen sat (kış arası) | Nakit +14.4 M¤ (talep yüzünden −%20) | Klik oyuncuları −3 daha; taraftar −8 (sevilen oyuncu) | Q −3.2; genç 18 maç oynar, değeri 2 → 7 M¤ |
| d) Disiplin / görmezden gel | V −8 (profesyonellik 12 → %25 isyan olasılığı) | Hafta 6 yayılımı gerçekleşir | Etkin güç −%2.3 × 12 maç ≈ −1 puan (doğrudan); asıl bedel dolaylı: değer −%20, transfer talebi, yaz döneminde yeni oyuncu → olgunluk/uyum sıfırlanması |
| e) **Rol değişimi**: V'yi "yedek kaptan + 2. forvet" planı B'de kullan | V +6 (liderlik onurlandırıldı) | Plan B olgunluğu %60 → V'ye dakika; yayılım durur | En dengeli: kimya 0.76, genç 22 maç |

**Ders:** Aynı yetenekte ama sadakati 17, hırsı 9 olan bir forvet aynı 6 haftada 74 → 63'e iner ve hiç talep etmez — karakter, kararın sonucunu belirler (BRIF önerim 2).

### 4.3 Senaryo C — Borçla yatırım ve iflasa yaklaşma

**Başlangıç (1. lig, orta boy):** yıllık gelir 30 M¤, maaş 18 M¤ (%60), diğer operasyon gideri 6 M¤, bakiye 3 M¤. Hedef koyulan: **4. sıra** (kıta kupası → gelir 38 M¤).

**Yaz kararları (Temmuz):**

| Kalem | Tutar | Not |
|---|---|---|
| Kredi | +15 M¤, %9 faiz, 5 yıl | Yıllık taksit ≈ 3.86 M¤ (eşit taksit) |
| 3 transfer | 27 M¤ = 12 peşin + 15 taksit (3 yıl × 5) | 3 yeni ilk 11 oyuncusu |
| Maaş artışı | +7 M¤/yıl → 25 M¤ | Maaş/gelir: beklenen gelirle %66, **gerçek gelirle %81** |

**Gerçekleşen:** 3 yeni oyuncu → olgunluk %88 → %64, kimya 0.80 → 0.70; ilk 12 haftada 9. sıra. Sezon sonu 7. → gelir **31 M¤** (38 değil).

**Çeyrek bazında nakit (Yıl 1):** Çeyrek gider = maaş 6.25 + operasyon 1.75 (+%17 yeni personel) + kredi 0.96 + transfer taksiti 1.25 = **10.21 M¤**

| Çeyrek | Giriş (M¤) | Çıkış (M¤) | Bakiye (M¤) | Durum (iflas yolu aşaması) | Yönetim güveni |
|---|---|---|---|---|---|
| Başlangıç | — | — | 3.00 | — | 65 |
| Tem–Eyl | 9.0 gelir + 15 kredi | 10.21 + 12 peşin | **4.79** | Normal | 62 (kötü başlangıç) |
| Eki–Ara | 7.0 | 10.21 | **1.58** | **Aşama 1 — Uyarı**: 3 aylık projeksiyon < 0 | 51 |
| Oca–Mar | 7.0 | 10.21 | **−1.63** | **Aşama 2 — Kısıt**: bakiye < 0; transfer bütçesi sıfırlandı | 41 |
| Nis–Haz | 8.0 | 10.21 | **−3.84** | Aşama 2; bakiye ≈ −2 aylık maaş eşiğine yakın | 36 |

**İflas yolu aşamaları** (kurgusal "Lig Finans Kurulu"; parametreler `YOL_HARITASI.md` denge testlerinde):

| Aşama | Tetik | Yaptırım |
|---|---|---|
| 1 Uyarı | 3 aylık projeksiyon < 0 | Gelen kutusu + finans ekranında kırmızı bant |
| 2 Kısıt | Bakiye < 0 | Yönetim transfer bütçesini sıfırlar, maaş artışı yasak |
| 3 İhlal | Bakiye < −2 aylık maaş, 2 ay üst üste **veya** ödenmemiş taksit | 1 pencere transfer yasağı |
| 4 Puan silme | Aşama 3 sürer (3+ ay) | −6 puan |
| 5 Kayyum | Bakiye < −yıllık gelirin %40'ı | Zorunlu satış, TD çoğunlukla kovulur |

**Yıl 2 dalları:**

| Dal | Kararlar | Yıl 2 sonu bakiye | Sportif sonuç | TD |
|---|---|---|---|---|
| **a) Hiçbir şey yapma** | Gelir 29 M¤ (kıta kupası yok, taraftar −), gider 40.8 | **−15.7 M¤** → Aşama 3 (Yıl 2 Ekim), Aşama 4 (Ocak, −6 puan), Aşama 5'e 1 adım | −6 puanla 15. → düşme hattı | Güven 36 → 18 → **kovulma** (Yıl 2 Şubat); itibar −%20 |
| **b) Ocak kurtarma (Yıl 1)** | Yerli yıldızı 9 M¤'ya sat; 2 oyuncunun maaşını **−5 M¤/yıl** (sözleşme feshi tazminatı 1 M¤); krediyi yeniden yapılandır (vade 5 → 8 yıl, faiz %11, taksit 3.86 → 2.9) | Yıl 1 sonu **+7.1 M¤** (yeni çeyrek gideri 8.73); Yıl 2 sonu **+1.2 M¤** (gelir 29, gider 34.9) | Yıl 1: 7. → 10.; Yıl 2: 8. | Güven 36 → 48; taraftar −10 (yıldız satışı) |
| **c) Yalnız yeni transferi sat** | Yeni alınan 10 M¤'luk oyuncuyu 7 M¤'ya sat (panik −%30) | Yıl 1 sonu +4.2 M¤; Yıl 2 sonu **−5.7 M¤** | Q −2 | **Tuzak:** eski kulübe olan taksit (5 M¤/yıl) satıştan sonra da sürer → Aşama 3 yine gelir |

**Ders:** Borç kendi başına kötü değildir; kötü olan **gerçekleşmeyen gelire göre sabit gider kurmaktır**. Finans ekranındaki "senaryo" grafiği (beklenen / kötümser / iyimser gelir) sonucu karar anında görmeyi sağlar: bu örnekte kötümser senaryo (31 M¤) Temmuz'da Aşama 2'yi Ocak ayı için **önceden** gösteriyordu.

---

## 5. "Şampiyonluk yalnız oyuncu alarak gelmez" — mekanik karşılığı

### 5.1 Etkin güç modeli (gösterim amaçlı; KARARLAR K3, K4, K5, K11)

Kesin formüller `TAKTIK.md` (olgunluk), `OYUNCU_KARAKTERI.md` (kimya, form, gelişim) ve `MAC_MOTORU.md` §8.13'te (birleşik çarpan tavanı) tanımlanır. Burada yalnız **ilişki biçimi** gösterilir:

```
Etkin güç  G = Q × M_toplam × C_s

Q  = ham kadro kalitesi = Σ_i w_i · RolEtkinYetenek_i (ilk 11 + rotasyon ağırlıklı, 0–100;
     1 nitelik puanı = 5 yetenek puanı; K3). Sezon içinde gelişimle değişir (ΔQ_gel).

Bağlamsal çarpanlar (her biri tek aralıkta, K4):
  T  = taktik uyum (olgunluk) = 0.96 + 0.08 × olgunluk     (olgunluk ∈ [0,1] → 0.96–1.04)
  K  = kimya/uyum             = 0.96 + 0.08 × uyum         (uyum ∈ [0,1]      → 0.96–1.04)
  F  = form                   = 0.96–1.04
  Mo = moral/mental           = 0.96–1.04
  (seyirci ±%2.5 h'nin parçasıdır; ev avantajı h = 0.20 ayrıca; sezon özetinde nötr alınır)

ΠM       = T × K × F × Mo
M_toplam = 1 + 0.10 · tanh((ΠM − 1) / 0.10)                → her zaman 0.90–1.10

C_s = kondisyon/rotasyon (sezon ortalaması), AYRI uygulanır (K4 "kondisyon ayrı", K5):
      maç içinde FatigueFactor(C) = 0.70 + 0.30·C/100; sezon özetinde C_s = 0.97–1.01
      (yük yönetimi iyi 1.00–1.01; sakatlık zinciri / sürekli yüksek pres + kısa kadro 0.97–0.98).

Güç → sonuç: 1 G puanı ≈ 12 Elo (K3) ≈ 0.08 gol farkı/maç ≈ 0.04 puan/maç.
```

**Okuma kuralları**

| Kural | Değer | Neden |
|---|---|---|
| Tek bağlam çarpanının en büyük etkisi | ±%4 → Q 75'te ±3.0 G ≈ ±36 Elo ≈ **±0.24 gol farkı/maç** | K11: iyi taktik/uyum ≈ +0.15–0.30 gol, kötü uyum aynı büyüklükte negatif |
| Tüm bağlam çarpanları birlikte | ΠM 0.85 → M_toplam 0.909; ΠM 1.17 → 1.094 (doğrusal bölgede ΠM 1.03 → 1.029) | K4 tavanı: eski yığılma 0.759–1.291'e çıkabiliyordu |
| En iyi bağlam vs en kötü bağlam (aynı Q 80) | ΠM = 1.04⁴ = 1.170 → 1.0935 × 80 = 87.5 vs ΠM = 0.96⁴ = 0.849 → 0.9095 × 80 = 72.8 → **14.7 G ≈ 176 Elo ≈ 1.1 gol farkı/maç** | Parayla alınamayan pay: ≈ 10 "iyi" transferin (her biri +1.5 Q) nominal değeri |
| Nitelik kanalı | Tek nitelik 8→16 ≤ +25 Elo (≈ ≤ +0.17 gol); bir oyuncunun tüm rol nitelikleri 8→16 ≤ +45 Elo (kaleci ≤ +50) | K3; yetenek etkisi Q üzerinden ve sınırlı |

Not 1: G maç motoruna tek sayı olarak girmez. Motorda K, F, Mo `MAC_MOTORU.md` §8.13 tavanı içinde aksiyon lojitlerine çarpan olarak; olgunluk ise talimat uygulama payı (\(w_t^{etkin}=w_t(0.6+0.4\,S)\), `TAKTIK.md` §10.2) ve uyum matrisi bonusu (±0.08 fayda, §14.7) üzerinden işler. Sezon özetinde T, olgunluğun bu iki kanaldaki toplam etkisinin **eşdeğer çarpanıdır** ve özet hesapta tavanın içinde tutulur (`TASARIM.md` E.3 ile aynı tanım) — böylece "taktik + kimya + form + moral" birlikte en fazla ±%10 eder. G yalnız **sezon ortalaması** düzeyinde açıklayıcı bir özettir.

Not 2: Ölçek. Q ve G 0–100 yetenek ölçeğindedir; olgunluk ve uyum [0,1] bağlam değişkenidir (UI'da 0–100 gösterilir, formüle /100 girer); oyuncu nitelikleri formüllere N(a) = (a − 1)/19 ile girer.

### 5.2 Şampiyonluk bileşenleri (tasarım hedefi)

Bot testlerinde lig puanı varyansının bileşenlere dağılımı şu aralıklara kalibre edilir:

| Bileşen | Puan varyansındaki payı (hedef) | Kaynak sistemler | Oyuncunun kaldıracı | Zaman ölçeği |
|---|---|---|---|---|
| Ham kadro kalitesi (Q) | **%40–50** | B, C, D | Transfer, scout | Hemen |
| **Taktik uyum payı** (T + rakibe uygunluk) | **%15–20** | E, F, K, G | Taktik tutarlılığı, taktiksel antrenman, karşı plan | 4–12 hafta |
| **Kimya payı** (K + form + moral; T ile birlikte K4 tavanı 0.90–1.10 içinde) | **%10–15** | I, B, S | Beklenti yönetimi, kadro istikrarı, mentor | 1 sezon |
| **Gelişim payı** (sezon içi ΔQ + gençler) | **%8–12** | G, P, O | Antrenman, oynama süresi, tesis | 1–3 sezon |
| Kondisyon / rotasyon (C_s; tavan dışı, K5) | %4–6 | H, G | Yük yönetimi, pres yoğunluğu | Hafta |
| Şans (varyans) | %7–10 | J | — | Maç |
| **Finansal sürdürülebilirlik** | Bu sezonun puanına doğrudan **%0**; sonraki 3 sezonun Q, tesis ve kadro istikrarını belirler | M, N, O, R | Maaş/gelir, borç, satış zamanlaması | 1–5 sezon |

**Sonuç:** Oyuncunun **doğrudan transferle** kontrol ettiği pay en fazla ~%50'dir; geri kalan ~%50'nin ~%40'ı taktik, kimya, gelişim ve kondisyon kararlarından gelir.

### 5.3 Yalnız transferle neden tavan var — sayısal örnek

**Varsayım:** Başlangıç Q = 75, olgunluk 0.80, uyum 0.80, form F = 1.00, moral Mo = 1.00, C_s = 1.00, nötr saha.
Her yeni ilk 11 oyuncusu: **Q +1.5** (iyi bir yükseltme ≈ +18 Elo nominal), takım olgunluğu **−0.05**, uyum **−0.06** (sezon başı değerleri). 4. yeni oyuncudan itibaren her biri bir "İlk 11/Kilit" beklentili oyuncuyu yedeğe iter: **Mo = max(0.96; 1 − 0.01·(n − 3))** (K4 moral bandı ±%4 aşılmaz).

**Adım adım, n = 0 (başlangıç):**
1. T = 0.96 + 0.08 × 0.80 = 1.024; K = 0.96 + 0.08 × 0.80 = 1.024; F = Mo = 1.00
2. ΠM = 1.024 × 1.024 = 1.0486
3. (ΠM − 1)/0.10 = 0.486 → tanh(0.486) = 0.451
4. M_toplam = 1 + 0.10 × 0.451 = 1.0451
5. G = 75 × 1.0451 × 1.00 = **78.4**

**Adım adım, n = 9:**
1. Q = 75 + 9 × 1.5 = 88.5; olgunluk 0.80 − 0.45 = 0.35 → T = 0.988; uyum 0.80 − 0.54 = 0.26 → K = 0.9808; Mo = max(0.96; 0.94) = 0.96
2. ΠM = 0.988 × 0.9808 × 0.96 = 0.9303
3. (ΠM − 1)/0.10 = −0.697 → tanh(−0.697) = −0.603
4. M_toplam = 1 − 0.0603 = 0.9397 (tavan sayesinde 0.90'ın üstünde)
5. G = 88.5 × 0.9397 = **83.2** → n = 0'a göre **+4.8 G ≈ +58 Elo ≈ +0.38 gol farkı/maç**; oysa nominal Q artışı +13.5 ≈ +162 Elo ≈ +1.0 gol/maç.

| Yeni ilk 11 oyuncusu (n) | Q | Olgunluk → T | Uyum → K | Mo | ΠM | M_toplam | **G (sezon başı)** | Nominal ΔQ | Gerçek ΔG (yansıma) |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 75.0 | 0.80 → 1.024 | 0.80 → 1.024 | 1.00 | 1.0486 | 1.0451 | **78.4** | — | — |
| 1 | 76.5 | 0.75 → 1.020 | 0.74 → 1.019 | 1.00 | 1.0396 | 1.0376 | **79.4** | +1.5 | +1.0 (%67) |
| 3 | 79.5 | 0.65 → 1.012 | 0.62 → 1.010 | 1.00 | 1.0217 | 1.0214 | **81.2** | +4.5 | +2.8 (%62) |
| 5 | 82.5 | 0.55 → 1.004 | 0.50 → 1.000 | 0.98 | 0.9839 | 0.9841 | **81.2** | +7.5 | +2.8 (%37) |
| 7 | 85.5 | 0.45 → 0.996 | 0.38 → 0.990 | 0.96 | 0.9470 | 0.9514 | **81.3** | +10.5 | +2.9 (%28) |
| 9 | 88.5 | 0.35 → 0.988 | 0.26 → 0.981 | 0.96 | 0.9303 | 0.9397 | **83.2** | +13.5 | +4.8 (%36) |

**Okuma (K4 sonrası; eski sonuç düzeltildi):**
- Eski tabloda (T 0.82–1.08 × K 0.85–1.06, tavansız) 9 transfer etkin gücü **−5.6** düşürüyordu; bu, K4'ün kaldırdığı aşırı çarpan yığılmasının ürünüydü. Birleşik tavanla bağlam cezası en fazla −%10'dur: **transfer Q'yu gerçekten getirir, ama verimsiz getirir.**
- **Marjinal başa baş:** doğrusal bölgede her yeni oyuncu ΠM'yi ≈ −0.0088 (T −0.004, K −0.0048) düşürür → G ≈ 80'de ≈ −0.7 G. İlk 3 transfer için başa baş ΔQ ≥ **+0.7**; 4.–7. transferde moral cezası (−%1) eklenince ≈ −1.5 G → başa baş ΔQ ≥ **+1.5**: "iyi" (+1.5 Q) transfer bu bölgede sezon başında ≈ 0 getirir (**plato: n = 3 → 7 arası G 81.2 → 81.3**).
- 8.+ transferde tavan doygunluğa girdiği (tanh) için ek ceza azalır; bu, tavanın bilinçli yan etkisidir. Bu bölgeyi sportif değil **ekonomik** frenler durdurur: maaş/gelir ≥ %70 uyarı, ≥ %85 kısıt; YZ fiyat primi +%25; ertesi yaz zorunlu satış (§5.4, §5.5 #4–#6).
- Parasız pay: bağlam bandının üst ucu (M_toplam ≈ 1.07–1.09) nötr bağlama (1.00) göre Q 75'te ≈ +5…+7 G ≈ +63…+81 Elo ≈ 3–5 "iyi" transferin nominal değeri kadardır (§5.1 okuma kuralları).

**Toparlanma hızı** (örnek): olgunluk +0.03/hafta (taktiksel antrenmanla +0.05; tavan 0.92), uyum +0.01/birlikte oynanan maç, moral roller netleşince 1.00'a döner.
- n = 5 kadro, 12 hafta sonra: olgunluk 0.55 → 0.91 (T 1.0328), uyum 0.50 → 0.62 (K 1.0096), Mo 1.00 → ΠM = 1.0427 → M_toplam = 1.0403 → G = 82.5 × 1.0403 = **85.8**.
- n = 0 kadro, 12 hafta sonra: olgunluk 0.92 (T 1.0336), uyum 0.92 (K 1.0336) → ΠM = 1.0683 → M_toplam = 1.0594 → G = 75 × 1.0594 = **79.5**.
- Fark +6.3 G (nominal +7.5'in %84'ü) → transfer sezon ortasında karşılığını verir. **Ama** her yaz yine 5+ oyuncu değiştiren kulüp her sezonun ilk 12 haftasını nominal Q artışının yalnız ≈ %35'iyle oynar ve maaş yapısı yüzünden bunu sürdüremez (§5.4).

### 5.4 Tam bir sezonda iki kulüp

| | **Kulüp X** (yalnız transfer) | **Kulüp Y** (dengeli) |
|---|---|---|
| Yaz | 9 yeni ilk 11 oyuncusu, 120 M¤ | 2 yeni oyuncu, 18 M¤; 3 akademi oyuncusu rotasyonda |
| Q (sezon başı → ortası → sonu) | 88.5 → 89.0 → 89.0 | 77.0 → 80.0 → 81.0 (gelişim payı +3…+4) |
| Olgunluk (başı → ortası) → T | 0.35 → 0.60 (9 yeni oyuncuda öğrenme hızı yarıya iner) → T 0.988 → 1.008 | 0.85 → 0.92 → T 1.028 → 1.034 |
| Uyum (başı → ortası) → K | 0.26 → 0.35 → K 0.981 → 0.988 | 0.82 → 0.88 → K 1.026 → 1.030 |
| Form F / moral Mo (başı → ortası) | 1.00 / 0.96 → 1.00 / 0.96 (3 yedek yıldız mutsuz) | 1.00 / 1.00 → 1.02 / 1.02 (galibiyet serisi, net roller) |
| ΠM → M_toplam (başı / ortası) | 0.930 → 0.940 / 0.956 → 0.959 | 1.054 → 1.050 / 1.108 → 1.079 (tavan 1.10'a yaklaşır) |
| G (başı / ortası) | **83.2 / 85.3** | **80.8 / 86.3** |
| 1. yarı / 2. yarı ortalama G | 84.3 / 85.3 (kış arası transfer yasak) | 83.6 / 86.9 (Q 81 × 1.079 = 87.4'e çıkar) |
| Sezon ortalama G | ≈ **84.8** | ≈ **85.2** |
| Fark ve sonuç (K3 köprüsü) | — | Y +0.4 G ≈ +5 Elo ≈ +0.03 gol/maç ≈ +0.4 puan / 22 maç → **sezon 1 başa baş**; X bunu **6.7 kat** harcamayla (120 vs 18 M¤) ancak eşitler |
| Maaş/gelir | %88 → yönetim kısıtı, kış arası transfer yasak | %62 |
| Ertesi yaz | Maaş kuralıyla 4 oyuncu satılır, yerine 4 ucuz oyuncu: Q 84, olgunluk 0.60 (T 1.008), uyum 0.40 (K 0.992), Mo 0.98 → ΠM 0.980 → M 0.980 → **G 82.3** | Aynı çekirdek: Q 82, olgunluk 0.90 (T 1.032), uyum 0.88 (K 1.030), Mo 1.02 → ΠM 1.085 → M 1.069 → **G 87.7** |
| Sezon 2 başı farkı | — | Y **+5.4 G ≈ +64 Elo ≈ +0.42 gol farkı/maç ≈ +0.22 puan/maç ≈ +5 puan / 22 maç** |

**Ders (K4 ile):** Buradaki parasız ±%10 bağlam bandı, tekil çarpanların aralığı değil, K4 birleşik tavanının (M_toplam 0,90–1,10) yaklaşık saha etkisidir; tekil kimya/uyum, form ve moral/mental çarpanların her biri ±%4, seyirci çarpanı ±%2,5 ile sınırlıdır. Para Q'yu satın alır; tavan bağlam cezasının sonsuz olmasından değil, (1) Q artışının sezon başında yalnız ≈ %30–40'ının sahaya yansımasından, (2) dengeli kulübün parasız ±%10 bağlam bandının üst ucunu kullanmasından ve (3) maaş yapısının "her yaz yeniden kur" döngüsünü ekonomik olarak sürdürülemez kılmasından gelir. Eski tablodaki "G farkı ≈ 8 ≈ 17–20 puan" K3 köprüsüyle tutarsızdı (8 G ≈ 96 Elo ≈ 0.34 puan/maç ≈ 7.4 puan / 22 maç); kaldırıldı.

### 5.5 Transfer tavanını oluşturan 6 mekanizma (özet)

| # | Mekanizma | Ne zaman devreye girer | Detay belgesi |
|---|---|---|---|
| 1 | Taktik olgunluk sıfırlanması (T 0.96–1.04) | Her yeni oyuncu / büyük taktik değişikliği | `TAKTIK.md` §10.2 |
| 2 | Kimya/uyum düşüşü (K 0.96–1.04) ve yedeğe düşen oyuncunun morali (Mo 0.96–1.04); T·K·F·Mo birlikte K4 tavanı 0.90–1.10 | Yeni oyuncu, yoğun rotasyon | `OYUNCU_KARAKTERI.md`, `MAC_MOTORU.md` §8.13 |
| 3 | Oynama süresi huzursuzluğu | Aynı pozisyonda >1 "Kilit" beklentili oyuncu | `OYUNCU_KARAKTERI.md`, §4.2 |
| 4 | Maaş/gelir kuralı ve yönetim kısıtı | Maaş/gelir ≥ %70 uyarı, ≥ %85 kısıt | §4.3, `VERI_MODELI.md` |
| 5 | YZ kulüplerin fiyat primi | Bilinen zengin alıcıya +%25 | `MIMARI.md` (YZ modülü) |
| 6 | Azalan getiri | Sahada yalnız 11 oyuncu; 12.–25. oyuncunun G'ye etkisi rotasyon ağırlığıyla sınırlı (~%15) | `MAC_MOTORU.md` |

> **Tasarım sözü:** Bot testlerinde "yalnız harcayan" strateji, aynı bütçenin %40'ını kullanan "dengeli" stratejiyi 5 sezonluk toplam puanda geçmemelidir; ilk sezonda geçme oranı ≤ %45 olmalıdır (`KARSILASTIRMA.md` §4.1 m.4, `YOL_HARITASI.md` denge testleri). §5.4 örneği sezon 1'i başa baş gösterir (YZ fiyat primi uygulanmadan); ≤ %45 hedefi, YZ +%25 fiyat primiyle aynı bütçeden alınan Q'nun ≈ %20 azalmasına dayanır — bu bağımlılık bot testinde ayrıca raporlanır.

---

## 6. V0.1 karar testleri (T, N, O, S, D, E)

**İçindekiler:** T/Aşama Sonu §6.1; N/Sponsorluk §6.2; O/Stadyum §6.3; S/Medya §6.4; D/Scout §6.5; E/Taktik §6.6. Her alt bölümde A/B karar → sonuç → metrik ve kabul eşiği tablosu bulunur.

**Ortak test kuralı.** Her satır: en az **iki makul karar** (A/B), en az **iki başka sistemde ölçülebilir dış etki**, ekranda **neden** satırı ve sayısal **test eşiği**. Yöntem: aynı tohum kümesi; karar A ve B dışında her şey sabit. Sezon düzeyi metrikler ≥ 200 dünya tohumu × 1 sezon (V0.1: 24 kulüp, 12+12, 22 lig haftası; K8); maç düzeyi metrikler ≥ 10 000 maç. Geçme: fark (i) eşiği aşmalı, (ii) 2 standart hatadan büyük olmalı, (iii) "aşırı" üst sınırının altında kalmalı (dominant karar yok). Sayılar **başlangıç değeridir**, kalibrasyonla ayarlanır; değişiklik `TEST_PLANI.md` sürüm kapısından geçer. Ölçek: nitelik N(a) = (a − 1)/19; bağlam değişkenleri [0,1]; itibar, güven, memnuniyet, medya ilişkisi 0–100; moral 0–20.

### 6.1 T — Sezon sonu değerlendirme ve ödüller

Oyuncu ödüllere oy vermez (`TASARIM_KULUP.md` T1). **Kaldıraçları:** (1) ödül adayına son haftalarda dakika vermek, (2) sözleşme yenilemeyi ödülden önce mi sonra mı yapmak, (3) gelecek sezon odaklarını seçmek (en fazla 3), (4) dolaylı olarak beklentinin üstünde sonuç alıp "Yılın TD'si" olmak.

**Ödül → etki başlangıç değerleri** (`TASARIM_KULUP.md` T4 değerleri korunur; "yeni" işaretli olanlar bu belgede eklenen başlangıç değerleridir):

| Ödül | Oyuncu itibarı (0–100; yeni) | Piyasa değeri | Sonraki yenilemede maaş talebi (12 ay geçerli) | Oyuncu morali (0–20) | Taraftar memnuniyeti (yeni) | Kulüp itibarı → sponsor | TD itibarı (0–100) | Yönetim güveni |
|---|---|---|---|---|---|---|---|---|
| Yılın oyuncusu (lig) | +6 | +%15 | +%10 | +2 | +2 (kendi oyuncumuzsa) | +0.3 → TicariGüç ∝ (0.5 + İt/100)²: itibar 40'ta ≈ +%0.7 | 0 | 0 |
| Gol/asist kralı, en iyi kaleci | +4 | +%10 | +%7 | +2 | +1 | +0.3 | 0 | 0 |
| Yılın genç oyuncusu | +5 | +%15 | +%10 | +2 | +1 | +0.3 | 0 | 0 |
| Sezonun 11'i | +2 | +%5 | +%5 | +1 | 0 | +0.3 | 0 | 0 |
| Yılın TD'si | — | — | — | takım +0.5 (yeni) | +2 (yeni) | +0.3 | **+4** | +3 (yeni) |
| Ayın TD'si / ayın oyuncusu | +1 (oyuncu) | — | — | +1 | 0 | 0 | +0.5 (TD) | +1 |

Not: Yılın TD'si oyu `TDOyu = 0.45·(Medya tahmin sırası − Gerçek sıra)/n + 0.30·Kupa + 0.15·Oyun tarzı + 0.10·Gençlik dakikası`: tahmin 9. iken 4. bitiren küçük kulüp TD'si (0.45 × 5/12 = 0.19) şampiyon büyük kulüp TD'sini (tahmin 1., gerçek 1. → 0 + kupa) geçebilir. TD itibarı +4 → iş piyasasında bir üst itibar diliminden teklif olasılığı ↑ (`TASARIM.md` A).

| # | Karar A / B | Ölçülebilir sonuç (dış etkiler) | Ekranda neden | Test (A ile B arasında) |
|---|---|---|---|---|
| T-1 | **A:** ödül yarışındaki forvet son 6 lig maçında tam oynar · **B:** rotasyon (6 maçın 3'ünde ilk 11) | T: ödül olasılığı; C/M: piyasa değeri, yenilemede maaş talebi; H: son 6 hafta yükü → sakatlık; L: son 6 maç puanı | Sezon raporu ekran 5: "Gol kralı → değer +%10, maaş beklentisi +%7"; Sağlık > Risk "son 6 hafta yük" | Ödül olasılığı A − B **≥ +15 puan**; sezon sonu değer A − B **≥ +%1.5**; maaş talebi A − B **≥ +%1**; sakatlık olasılığı A − B **≥ +2 puan** (bedel); takım puanı \|A − B\| ≤ 0.5 (ödül avcılığı sahayı bozmaz) |
| T-2 | **A:** sözleşmeyi ödül töreninden önce (son 4 hafta) yenile, oyuncu %3 "erken imza" primi ister · **B:** törenden sonra (yaz) yenile | C: maaş; M: maaş/gelir oranı; K/C: yaz penceresinde YZ teklif olasılığı | Sözleşme ekranı: "ödül etkisi: talep +%7"; Finans > maaş/gelir projeksiyonu | Ödül alan alt küme: maaş B − A **≥ +%3**; ödül almayan alt küme: A − B **≥ +%2** (prim boşa); ödül alan alt kümede B'de YZ teklif olasılığı **≥ +10 puan** |
| T-3 | **A:** odaklar "gençlik gelişimi + taktik süreklilik" · **B:** "üst sıra + kupa" | P/G: U21 dakikası; R: yönetim hedefi ve güven; A: TDOyu gençlik bileşeni | Sezon raporu ekran 3: "Hedef: 5. sıra (odak: üst sıra)"; Akademi > dakika | U21 lig dakikası A − B **≥ +900 dk/sezon** (≥ +%30); hedef sırası B, A'dan **≥ 1 kademe** yüksek; hedef ıskalandığında güven A − B **≥ +5** |

### 6.2 N — Sponsorluk (V0.1: Haziran, göğüs sponsoru, 2 teklif; `TASARIM_KULUP.md` N)

Teklifler: **Sabit** = S/yıl (1–3 yıl; SüreÇarpanı 1 − 0.03·(yıl − 1) → 3 yıl 0.94·S/yıl). **Şartlı** = 0.70·S + yükselme 0.30·S (+ ertesi yıl yeniden fiyatlama) + şampiyonluk 0.25·S + kupa 0.10·S; düşme −0.30·S; bonus tavanı 0.60·S.
Beklenen 1. yıl değeri: E[Şartlı] = 0.70 + 0.30·p_yük + 0.25·p_şamp + 0.10·p_kupa − 0.30·p_düş (S birimi).
Örnek: 1. lig alt yarı (p_şamp 0.02, p_kupa 0.08, p_düş 0.15) → 0.668·S; 2. lig yükselme favorisi (p_yük 0.5, p_şamp 0.3, p_kupa 0.05) → 0.93·S, ama yükselirse 2.–3. yıl 1. ligde yeniden fiyatlama ≈ 1.5·S/yıl (varsayım: LigGörünürlük + itibar artışı; kalibrasyonla) → 3 yıllık beklenen ≈ 0.93 + 0.5·3.0 + 0.5·2.0 = 3.43·S vs Sabit 3 yıl 2.82·S.

| # | Karar A / B | Ölçülebilir sonuç (dış etkiler) | Ekranda neden | Test (A ile B arasında) |
|---|---|---|---|---|
| N-1 | **A:** Sabit 3 yıl · **B:** Şartlı | M: sponsor geliri ve nakit; M9: ertesi pencere transfer bütçesi; R: yönetim güveni (finansal disiplin) | Sponsor panosu: 3 yıllık beklenen/kötü/iyi senaryo grafiği; Finans: "sponsor = taban 0.70·S + yükselme 0.30·S" | 1. lig alt yarı kulübü: 1. yıl A − B **≥ +0.25·S**; 2. lig yükselme favorisi: 3 yıllık B − A **≥ +0.30·S**; ertesi pencere transfer bütçesi farkı gelir farkıyla **aynı yönde ve ≥ %5**; Şartlı 1. yıl hiçbir tohumda > 1.30·S değil (tavan) |
| N-2 | **A:** Sabit 1 yıl (her yıl yeniden fiyatlama) · **B:** Sabit 3 yıl | M: 3 yıllık gelir; M/R: düşme şokunda nakit güvencesi → kriz aşaması (§4.3) | Sponsor panosu: "3 yıl kilit: düşmede gelir korunur, yükselişte fırsat maliyeti" | Durağan kulüp: 3 yıllık A − B **+%4…+%8** (SüreÇarpanı farkı ≈ +%6.4); düşen kulüp: B − A **≥ +%15**; düşen kulüplerde Aşama 1+ finans uyarısı olasılığı A − B **≥ +5 puan** |

### 6.3 O — Stadyum ve tesis (V0.1: tek bilet fiyatı + kombine, otomatik fiyat; tek yükseltilebilir tesis: antrenman)

Talep `D(p) = 2·T_baz / (1 + (p/p_ref)^ε)`, ε = 2.0: p = 1.3·p_ref'te D = 0.7435·T_baz. V0.1'de 11 iç saha lig maçı; fiyat > 1.25·p_ref → memnuniyet −0.3/maç.

| # | Karar A / B | Ölçülebilir sonuç (dış etkiler) | Ekranda neden | Test (A ile B arasında) |
|---|---|---|---|---|
| O-1 | **A:** bilet p_ref · **B:** 1.3·p_ref | M: bilet + maç günü harcaması (3·E ¤/seyirci); R: taraftar memnuniyeti (11 × −0.3 = −3.3); R/M: ertesi sezon kombine (Memnuniyet/60 terimi); J: doluluk → atmosfer (h içinde, ±%2.5) | Stadyum fiyat kaydırıcısı: canlı "tahmini seyirci/gelir"; Taraftar > Memnuniyet: "fiyat > 1.25·p_ref: −0.3/maç" | **Kapasite bağlı değil:** doluluk A − B **≥ +%25** (hesap +%34); bilet geliri \|A − B\| ≤ %6 (hesap A +%3.5); memnuniyet B − A **≤ −3**; ertesi sezon kombine B − A **≤ −%4**. **Kapasite bağlı (D(p_ref) = 1.4·Kap):** bilet geliri B − A **≥ +%20** (hesap +%30); doluluk farkı ≤ 2 puan; memnuniyet B − A ≤ −3 → doğru karar bağlama göre değişir |
| O-2 | **A:** antrenman tesisi 3 → 4 (0.84 M¤, 6 ay; bakım +0.08 M¤/yıl) · **B:** aynı 0.84 M¤ ile rotasyon oyuncusu transferi | G/B: gelişim çarpanı 0.955 → 0.99 (+%3.7); H: sakatlık riski −%1.5; B/J: sezon 1 Q; M: piyasa değeri | Tesis > çarpan etiketi; sezon raporu ekran 4: "tesis katkısı: +x gelişim"; Kadro > Q | Sezon 1 G: B − A **+0.3…+0.5** (transfer hemen); 3 sezon sonu U23 oyuncu ortalama yetenek A − B **≥ +0.4** (0–100); 3 sezon toplam sakat gün A − B **≤ −%1**; kadro piyasa değeri A − B **≥ +%3** |

### 6.4 S — Medya (V0.1: maç sonrası hızlı yanıt kartı, 3 ton; `TASARIM_KULUP.md` S3)

| # | Karar A / B | Ölçülebilir sonuç (dış etkiler) | Ekranda neden | Test (A ile B arasında) |
|---|---|---|---|---|
| S-1 | Kötü sonuç sonrası **A:** Koruyucu · **B:** Eleştirel (hedef oyuncu) | I: hedef oyuncu morali (+0.8 vs −1.0; "baskı altında hata" −1.5; kişilik ×0.6–×1.4), takım morali (+0.2 vs −0.3); R: taraftar (−0.5 vs +0.5), yönetim güveni (0 vs +0.5); S: medya ilişkisi (−1 / −1) | Gelen kutusu: oyuncu tepki ikonu; Oyuncu profili > moral geçmişi "basın: eleştiri −1.0" | Hedef oyuncu morali sonraki maç A − B **≥ +1.0** (0–20); taraftar B − A **≥ +0.8**/kart; güven B − A **≥ +0.4**/kart; tek ton stratejisinin sezonluk puan avantajı **≤ %1** (aşırı değil; `TASARIM_KULUP.md` S riskleri) |
| S-2 | Büyük maç öncesi **A:** İddialı · **B:** Sakin | J/K: rakip motivasyonu +%1 güç (≈ +10 Elo rakibe ≈ −0.06 gol farkı bize); I: takım morali +0.3 (liderler +0.5); R: güven +1 kazanırsa / −2 kaybederse; S: medya ilişkisi (Sakin +1) | Maç önü raporu: "rakip motivasyonu ↑ (basın)"; Yönetim > Güven bileşeni | 10 000 maç: gol farkı A − B **−0.04…−0.08**; favori (ΔE +200: G %60–63, M %17–19) iken E[Δgüven] A **≥ +0.15**; zayıf (ΔE −200) iken A **≤ −0.8** → karar bağlama bağlı; medya ilişkisi B − A **= +1**/kart (azalan etki öncesi) |

### 6.5 D — Scout (V0.1: bilgi seviyesi K, maskeleme, izleme, tarama, sağlık muayenesi; `TASARIM.md` D)

| # | Karar A / B | Ölçülebilir sonuç (dış etkiler) | Ekranda neden | Test (A ile B arasında) |
|---|---|---|---|---|
| D-1 | **A:** bölge taramasından hemen al (K ≈ 25) · **B:** 4 hafta canlı izleme (K ≈ 60–80; ≈ 8 400 ¤) | C: hayal kırıklığı oranı (GY tahmininden ≥ 5 düşük: hedef %25 vs %5), maaş israfı; B/J: ilk 11'de beklenen − gerçek G; C/K: bekleme süresinde YZ'nin hedefi kapması | Scout raporu: belirsizlik bandı (±6 vs ±2); transferden 6 hafta sonra "tahmin vs gerçek" kartı | 1 000 sanal transfer: hayal kırıklığı A − B **≥ +15 puan**; ortalama \|gerçek − tahmin\| GY A **≥ 2 ×** B; ilk 11'e giren transfer başına G B − A **≥ +0.1**; hedefin YZ'ye kaçma oranı B − A **≥ +5 puan** (bedel; B dominant değil) |
| D-2 | **A:** sağlık muayenesi (2 000–10 000 ¤) · **B:** muayenesiz | H: yüksek yatkınlıklı (≥ 15/20) oyuncu alım oranı; H/B: sezonluk sakat gün; M: muayene gideri ve boşa maaş | Oyuncu profili > Sağlık: "yatkınlık: yüksek (muayene)"; Sağlık > geçmiş | Yüksek yatkınlıklı alım oranı A **≤ 0.5 ×** B; transfer başına sezonluk sakat gün A − B **≤ −%20**; muayene maliyeti transfer başına maaşın ≤ %2'si |

### 6.6 E — Taktik kararları ve "taktik ve yetenek etkisi ölçülebilir" ilkesi (K11)

**Kaç gol farkı?** (Q 75–80, eşit güçlü rakip, nötr saha; 1 G ≈ 12 Elo; Δgol ≈ 2.95·tanh(0.00225·ΔE); 100 Elo ≈ 0.12 S, ΔE = 0 civarı)

| Karar / fark | Kanal | Güç farkı | Gol farkı/maç (hedef) | Test |
|---|---|---|---|---|
| Taktik olgunluk 0.40 → 0.90 (aynı plan 8–12 hafta + taktiksel antrenman) | T 0.992 → 1.032 (+%4) | +3.0 G ≈ +36 Elo | **+0.24** (K11 bandı 0.15–0.30) | E-4 |
| Kimya/uyum 0.40 → 0.90 | K +%4 | +36 Elo | **+0.24** | T3 |
| Form veya moral alt uç → üst uç (tek çarpan) | F veya Mo ±%4 | ±36 Elo | **±0.24** | T3 |
| Tüm bağlam en iyi vs en kötü | Üst: ΠM=1,04⁴=1,1699; x=(1,1699−1)/0,10=1,6986; tanh(x)≈0,9354; M=1+0,10×0,9354=**1,0935**. Alt: ΠM=0,96⁴=0,8493; x=(0,8493−1)/0,10=−1,5065; tanh(x)≈−0,9064; M=1+0,10×(−0,9064)=**0,9094** | ΔM×Q=0,1841×80=**14,73 G ≈ 177 Elo** | **≈ 1,1** | T3 (K4: 0,90–1,10) |
| Rakibe uygun plan (uyum matrisi, `TAKTIK.md` §14.7) | hücre +0.03…+0.06 fayda | +0.03…+0.06 S ≈ +25…+50 Elo | **+0.17…+0.33** | T2, E-2 |
| En kötü eşleşme (ör. topa sahip olma vs yüksek pres −0.07) | hücre −0.07 | ≈ −0.05 S ≈ −40 Elo | **≈ −0.27** | T2 |
| Yüksek pres, orta plana karşı (K5) | 0–60': top kazanma +%30–40; 60–90': pres −%10–14, FatigueFactor 0.88 vs 0.916 | 0–60' +; 60–90' − | **net 0.00…+0.10** (0–60' +0.10…+0.15; 60–90' −0.05…−0.10); 4–6 hafta sonra sakatlık +%20 → C_s ≈ −0.01 | T1, E-1 |
| Rakibe özel markaj (K6) | Yıldızın topla buluşması −%25–35; markajcı hücum −%10–15, kondisyon −%8 | Rakip yıldızın ≤ 45 Elo'luk katkısının ≈ %30'u (≈ −13 Elo rakibe); kendi −3…−5 Elo | **+0.05…+0.07**; YZ adaptasyonundan sonra (3–4 maç, kanada kaydırma +%30) **+0.02…+0.04** | E-3 |
| Duran top rutini (6–8 hafta antrenman) | duran top xG +0.05–0.10 | — | **+0.05…+0.10** | §2.1 #6 |
| Tek nitelik 8 → 16 | Q | ≤ +25 Elo (uyarı +40) | **≤ +0.17** | T4 |
| Bir oyuncunun tüm rol nitelikleri 8 → 16 | Q | ≤ +45 Elo (kaleci ≤ +50; kaleci bileşiği ≈ +33) | **≤ +0.30** (kaleci ≈ +0.20) | T4 |
| Ev avantajı (referans, karar değil) | h = 0.20 | ≈ +45 Elo | **≈ +0.30** | T3 |
| Kadro gücü farkı ΔE 200 / 400 | Q (≈ 17 / 33 G) | 200 / 400 Elo | ≈ 1.2 / 2.1; güçlü G %60–63 / %78–82; **400: zayıf galibiyeti hedef %5–10 (deneme %5–7; kabul %4–10, dışı alarm)** | T5 |

**Gol düzeyi kuralı (K11):** Taktik ve yetenek etkisi gol **farkında** görünür; lig ortalaması ≈ 3 gol/maç (2.75–3.44; varsayılan 2.95–3.05) K3 toleransı (±0.10 kabul / ±0.25 alarm) içinde kalır. Gol sayısını artırarak etkiyi "görünür kılmak" yasaktır.

| # | Karar A / B | Ölçülebilir sonuç (dış etkiler) | Ekranda neden | Test (A ile B arasında) |
|---|---|---|---|---|
| E-1 | **A:** yüksek pres şablonu (§14.1) · **B:** orta plan; ΔE = 0, 10 000 maç + 6 haftalık seri | J: yüksekte top kazanma, gol farkı; H: 90. dk kondisyonu, sakatlık riski; K: uzun top / savunma arkası karşı planı | Neden Raporu: pres bloğu 0–60' ve 60–90' ayrı; kondisyon çubukları; Sağlık > Risk | Yüksekte top kazanma A − B **≥ +%25**; 90. dk kondisyon A 58–62, B 70–75 (fark **12–15 ± 2**); 60–90' pres etkinliği A **−%10–14**; 6 hafta sakatlık oranı A/B **≥ 1.15**; gol farkı A − B **∈ [−0.05, +0.15]**; uzun top oynayan rakibe karşı A − B **≤ 0** |
| E-2 | **A:** rakip raporuna göre en iyi eşleşen plan · **B:** her maç aynı favori plan | J: S ve gol farkı; K: YZ tanıma skoru ve karşı plan olasılığı; E: plan başına olgunluk (A'da bölünür) | Maç önü raporu "eşleşme" satırı; Rakip raporu "Rakip seni tanıyor" | S: A − B **+0.02…+0.08**; 10+ maç sonra YZ karşı plan olasılığı B **≥ %60**, A **≤ %40**; T2: satır/sütun ort. \|S − 0.5\| ≤ 0.02, maximin ≤ +0.01, hücre ±0.08, zayıf baskın plan yok |
| E-3 | **A:** rakip yıldıza özel markaj · **B:** bölgesel savunma | J: rakip yıldızın topla buluşması, xG+xA; H: markajcı kondisyonu; K: YZ adaptasyonu | Maç içi oyuncu kartı; Neden Raporu "markaj: yıldız buluşma −%30" | Topla buluşma A − B **≤ −%25**; yıldız xG+xA **≤ −%20**; markajcı kondisyonu **−%8 ± 2**; markajcı hücum katkısı **−%10–15**; 3–4 maçta YZ yıldızı kanada kaydırma olasılığı **+%30 ± 10**; gol farkı A − B **+0.03…+0.10** |
| E-4 | **A:** aynı plan 12 hafta · **B:** her hafta büyük taktik değişikliği | E/J: olgunluk ve T; I: oyuncuların TD'ye güveni (−3/değişiklik); K: YZ tanıma (A'da hızlı, bedel) | Taktik ekranı > Olgunluk; Neden Raporu "konum hataları" | Olgunluk farkı **≥ 0.25** (T **≥ +0.02**); gol farkı A − B **+0.10…+0.30**; TD'ye güven A − B **≥ +10**; YZ tanıma skoru A **≥ 0.6** (12. hafta), B **< 0.4** |
