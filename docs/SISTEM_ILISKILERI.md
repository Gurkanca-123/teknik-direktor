# Sistem İlişkileri: Karar → Sonuç Haritası

> Tarih: 6 Aralık 2026 · Durum: Aşama 1 (araştırma + GDD) · Kod yok.
> Dayanak: `BRIF.md` (EK t109u), `ARASTIRMA.md`, `TELIF.md`, `KARSILASTIRMA.md`.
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
  MD --> PD["Performans ↓ (−%3 ile −%10)"]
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
  KM --> CK["Kimya çarpanı K<br/>0.85–1.06"]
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
| 1 | **Sık taktik değişikliği** (haftada >1 büyük değişiklik) | Taktik olgunluk −15–25 puan; pozisyon alma hatası ↑ | 3–5 hafta xG üretimi −%8–12; oyuncuların TD'ye güveni ↓ (−3/değişiklik) | E, J, I, A | Taktik ekranı > Olgunluk göstergesi; Neden Raporu "konum hataları" |
| 2 | Aynı taktikte **10+ maç ısrar** | Olgunluk tavana yakın (%90+) | Rakip YZ tanıma skoru ≥0.6 → karşı plan olasılığı %60+; xG avantajı erir | E, K, J | Rakip raporu > "Rakip seni tanıyor" uyarısı |
| 3 | **Yüksek pres** | Yüksekte top kazanma +%30–40 | Kondisyon tüketimi +%15 → 60' sonrası sprint −%10–14; 4–6 haftada sakatlık riski +%20 | E, J, H, G | Neden Raporu (pres bloğu); Sağlık > Risk |
| 4 | **Yüksek savunma hattı** + yavaş stoperler | Rakip alanında süre ↑ | Rakip YZ arkaya top planını seçer; 3–4 maçta "arkaya atılan top" golleri ↑ | E, J, K | Neden Raporu "hat arkası kayıplar"; ısı haritası |
| 5 | Oyuncuyu **doğal olmayan role** koymak | Rol uyumu %40–70 → karar kalitesi ↓ | Haftalık rol öğrenimi +%3–5; 2–3 ayda çok yönlülük kazanabilir | E, B, G | Oyuncu profili > Rol uyumu yıldızları |
| 6 | **Duran top rutini** antrenmanı | Rutin hazırlık seviyesi ↑ | 6–8 haftada duran top xG +0.05–0.10/maç; rakip YZ en sık rutini fark eder | F, G, K, J | Antrenman > Haftalık özet; Neden Raporu duran top satırı |
| 7 | **Rakibe özel markaj** (yıldızı adam adama) | Rakip yıldızın topla buluşması −%25–35 | Markajcı kondisyonu −%8 ek; kendi hücum katkın ↓; YZ yıldızı kanada kaydırabilir | E, J, K, H | Maç içi oyuncu kartı; Neden Raporu |
| 8 | Değişiklik zamanı (**60'** vs **80'**) | 60': taze bacak, daha uzun etki | Yorgun oyuncu bırakılırsa sakatlık riski ↑; yedeğe dakika → mutluluk | J, H, I | Maç içi kondisyon çubukları |
| 9 | **Deplasmanda kontra planı** | Topa sahip olma ↓, geçiş şutları ↑ | Taraftar kimliği "hücumcu" ise memnuniyet −2/maç | E, J, R | Taraftar > Memnuniyet; Neden Raporu |
| 10 | **Dar genişlik / merkezden hücum** | Merkez yoğunluğu ↑, kanat kullanımı ↓ | Kanat oyuncularının rol memnuniyeti ↓ (4–6 hafta) | E, J, I | Neden Raporu "hücum yönü %" |
| 11 | **Taktiksel antrenman ağırlığı** (%40+) | Olgunluk +4–5/hafta | Fiziksel/teknik gelişim −%20–30 (aynı haftalarda) | G, E, B | Antrenman > Yük dağılımı |
| 12 | **2–3 plan** tutmak (A/B/C) | Plan başına olgunluk bölünür (her biri ~%70–80) | Rakip YZ tahmin isabeti −%20–30 | E, K | Taktik ekranı > Plan olgunlukları |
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
| 25 | **Kavgalı iki oyuncuyu** birlikte oynatmak | Bağlantı verimi −%5–8 (pas, pres senkronu) | Kavga sürerse klik oluşumu; biri transfer ister | I, J | İlişki grafiği; Neden Raporu |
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
| 40 | **6+ yeni ilk 11 oyuncusu** almak | Q ↑ | Olgunluk −%25–35, kimya −%30; 1. sezon etkin güç ↓ (§5) | C, E, I, J | Taktik > Olgunluk; Kimya göstergesi |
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
| 71 | **Sezon sonu ödülüne aday oyuncu** (oynatma kararı) | Ödül → değer +%10–20 | Maaş talebi +%15–25 yenilemede | T, C, M | Sezon Raporu; Oyuncu profili |

> Toplam **71** karar satırı. Her satır `YOL_HARITASI.md`'deki test planında bir **"karar etkisi testi"**ne dönüşür: aynı tohumla karar A ve karar B simüle edilir, gecikmeli etkinin yönü ve büyüklüğü beklenen aralıkta mı ölçülür.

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
| 3 | 2. lig / **1.** ↑ | 6.1 | %55 | 1.6 | 3 / **3** | Bir genci **3.5 M¤ + %20 satış payı** ile üst kulübe sat; parayla akademi +1 ve 2 deneyimli oyuncu | Satış kimyayı −%6 düşürdü ama olgunluk yüksek kaldı (taktik değişmedi) → şampiyonluk |
| 4 | 1. lig / 14. | 14.0 | %58 | 3.2 | 3 / 3 | 1. lig yayın geliri ×2.3; 5 yeni oyuncu (sınır: ilk 11'de en fazla 3 yeni) | İlk 10 hafta düşme hattı; **rakip YZ kontra planını tanıdı** (tanıma 0.7) → topa sahip **B planı** eklendi; kalma |
| 5 | 1. lig / 10. | 16.5 | %60 | 4.0 | **4** / 3 | Antrenman tesisi +1; uzman bitiricilik antrenörü | Akademiden ilk 2 oyuncu rotasyonda; TD lisansı 2 → ulusal itibar |
| 6 | 1. lig / 5. | 22.0 | %59 | 5.8 | 4 / **4** | Primli sponsor (taban −%30, başarıda +%50) | 5.lik → kıta kupası ön eleme; primli sponsor +2.1 M¤ fazladan getirdi |
| 7 | 1. lig / 3. | 27.5 | %62 | 4.1 | 4 / 4 | **Stadyum 6.500 → 18.000** inşaat (8 M¤, 3 M¤ peşin + kredi 5 M¤ %7); 3. sezonda satılan gencin büyük transferi → **satış payı 4.2 M¤** | İnşaat yılında kapasite −%15 → maç günü −0.4 M¤; satış payı açığı kapattı |
| 8 | 1. lig / 2. | 36.0 | %61 | 6.3 | **5** / 4 | Yıldız forvete büyük teklif geldi (25 M¤); **reddedip** beklenti sözleşmesiyle "Kilit" rol + maaş +%30 | Mutluluk 81; kimya korundu; maaş/gelir %61 (kural içinde) |
| 9 | 1. lig / **1.** 🏆 | 41.0 | %63 | 8.9 | 5 / **5** | Aynı taktik çekirdeği 3. sezon; kış arası yalnız 1 transfer | Şampiyonluk bileşenleri: ilk 11'de **3 akademi** oyuncusu, olgunluk %92, kimya 0.88 (§5'teki modelle G = 79 vs 2. sıradaki zengin rakip 76) |
| 10 | 1. lig / 2.; kıta kupası grup | 52.0 | %64 | 10.5 | 5 / 5 | Yıldız (31 yaş) 30 M¤'ya satıldı; akademi çıkışı 19 yaşında yerine geçti | İtibar "ulusal → kıta"; gelir hâlâ kıtanın dev kulüplerinin ~%35'i → "dünyanın en büyüklerinden biri" hedefi 15–20 sezon (BRIF EK) |

**Bu senaryonun öğrettiği:** 10 sezonda toplam transfer harcaması ≈ 24 M¤, toplam satış + satış payı ≈ 45 M¤ (3 büyük kalem 3.5 + 4.2 + 30 = 37.7 M¤, kalanı küçük satışlar). Şampiyonluk, en çok harcayan değil **en tutarlı** (taktik çekirdeği 6 sezon aynı; ilk 11 sezon başına en fazla 3 değişiklik) kulübe geldi.

### 4.2 Senaryo B — Yıldızı yedek bırakmak

**Oyuncu V:** forvet, 29 yaş, Q katkısı +3.2, beklenti sözleşmesi **"Kilit oyuncu"** (her 4 maçın en az 3'ünde ilk 11). Gizli karakter: hırs 17/20, sadakat 8/20, profesyonellik 12/20, liderlik 15/20 (`OYUNCU_KARAKTERI.md`). Başlangıç mutluluğu 74. Takım kimyası 0.78 (K çarpanı ≈ 1.01).

**Tetik:** TD yeni 4-3-3 planında 20 yaşındaki akademi forvetini oynatmak istiyor.

| Hafta | Olay | Mutluluk V | Takım etkisi | UI'da görünen |
|---|---|---|---|---|
| 1 | V yedek | 74 → 66 (−6 × hırs çarpanı 1.3) | — | Kadro > Mutluluk sarı ok |
| 2 | V yedek (ihlal: 4 maçta 2) | 66 → 58 **rahatsız** | Antrenman performansı −%3 | Gelen kutusu: "V rolünden memnun değil" |
| 3 | V 15 dk oyuna girdi | 58 → 52 | — | Oyuncu profili > Beklenti ihlali 2/3 |
| 4 | Menajer aradı | 52 → 44 **şikâyet** | V'nin dil kliğindeki 2 oyuncu −4 | Gelen kutusu: menajer mesajı (karar istenir) |
| 5 | **Transfer talebi** + basına sızma | 44 → 37 | Piyasa değeri 18 → 14.4 M¤ (−%20); kimya 0.78 → 0.72 (K −0.013) | Medya > Haber; Transfer > Talep |
| 6 | Yayılım (liderlik 15 → çarpan ×1.4) | 37 → 31 | Klikte 4 oyuncu −6; takım kimyası 0.72 → 0.66; etkin güç −%2.5 ≈ sezonluk −3 puan hızında | Kimya göstergesi kırmızı; Neden Raporu "pres senkronu −%7" |

**Hafta 4'teki karar dalları:**

| Seçenek | Hemen | 4–8 hafta sonra | Sezon sonu |
|---|---|---|---|
| a) V'yi ilk 11'e geri al | V +12; genç forvet −5 (beklenti "Gelişim" → tolere eder) | Kimya toparlanır 0.74 → 0.78; genç gelişimi ×0.8 (az dakika) | Puan kaybı yok; genç değeri beklenenden −0.6 M¤ |
| b) **Söz ver**: "3 hafta içinde rotasyona döner" | V +10 | Tutulursa +5 ek güven; **tutulmazsa −20**, transfer talebi kesinleşir, TD'ye güven tüm kadroda −3 | Söze bağlı |
| c) Hemen sat (kış arası) | Nakit +14.4 M¤ (talep yüzünden −%20) | Klik oyuncuları −3 daha; taraftar −8 (sevilen oyuncu) | Q −3.2; genç 18 maç oynar, değeri 2 → 7 M¤ |
| d) Disiplin / görmezden gel | V −8 (profesyonellik 12 → %25 isyan olasılığı) | Hafta 6 yayılımı gerçekleşir | Etkin güç −%2.5 × 12 maç ≈ −4 puan |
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

### 5.1 Etkin güç modeli (gösterim amaçlı)

Kesin formüller `TAKTIK.md` (olgunluk), `OYUNCU_KARAKTERI.md` (kimya, gelişim) ve `MAC_MOTORU.md`'de (çarpanların maç olaylarına girişi) tanımlanır. Burada yalnız **ilişki biçimi** gösterilir:

```
Etkin güç  G = Q × T × K × F

Q = ham kadro kalitesi (ilk 11 + rotasyon ağırlıklı, 0–100); sezon içinde gelişimle değişir (ΔQ_gel)
T = taktik uyum çarpanı  = 0.82 + 0.26 × olgunluk        (olgunluk 0–1  → T: 0.82–1.08)
K = kimya çarpanı        = 0.85 + 0.21 × uyum            (uyum 0–1      → K: 0.85–1.06)
F = kondisyon/rotasyon   = 0.90–1.02 (yük yönetimine bağlı)
```

Not: G maç motoruna tek sayı olarak girmez; T ve K, motorun içinde konum alma, pas isabeti, pres senkronu ve hata olasılığı üzerinden etki eder. G yalnız **sezon ortalaması** düzeyinde açıklayıcı bir özettir.

### 5.2 Şampiyonluk bileşenleri (tasarım hedefi)

Bot testlerinde lig puanı varyansının bileşenlere dağılımı şu aralıklara kalibre edilir:

| Bileşen | Puan varyansındaki payı (hedef) | Kaynak sistemler | Oyuncunun kaldıracı | Zaman ölçeği |
|---|---|---|---|---|
| Ham kadro kalitesi (Q) | **%40–50** | B, C, D | Transfer, scout | Hemen |
| **Taktik uyum payı** (T + rakibe uygunluk) | **%15–20** | E, F, K, G | Taktik tutarlılığı, taktiksel antrenman, karşı plan | 4–12 hafta |
| **Kimya payı** (K + moral) | **%10–15** | I, B, S | Beklenti yönetimi, kadro istikrarı, mentor | 1 sezon |
| **Gelişim payı** (sezon içi ΔQ + gençler) | **%8–12** | G, P, O | Antrenman, oynama süresi, tesis | 1–3 sezon |
| Kondisyon / rotasyon (F) | %4–6 | H, G | Yük yönetimi | Hafta |
| Şans (varyans) | %7–10 | J | — | Maç |
| **Finansal sürdürülebilirlik** | Bu sezonun puanına doğrudan **%0**; sonraki 3 sezonun Q, tesis ve kadro istikrarını belirler | M, N, O, R | Maaş/gelir, borç, satış zamanlaması | 1–5 sezon |

**Sonuç:** Oyuncunun **doğrudan transferle** kontrol ettiği pay en fazla ~%50'dir; geri kalan ~%50'nin ~%40'ı taktik, kimya, gelişim ve kondisyon kararlarından gelir.

### 5.3 Yalnız transferle neden tavan var — sayısal örnek

**Varsayım:** Başlangıç Q = 75, olgunluk 0.80, uyum 0.80, F = 1.00 → G = 75 × 1.028 × 1.018 = **78.5**.
Her yeni ilk 11 oyuncusu: **Q +1.5** (iyi bir yükseltme), takım olgunluğu **−0.05**, uyum **−0.06** (sezon başı değerleri).

| Yeni ilk 11 oyuncusu (n) | Q | Olgunluk | T | Uyum | K | **G (sezon başı)** | Fark |
|---|---|---|---|---|---|---|---|
| 0 | 75.0 | 0.80 | 1.028 | 0.80 | 1.018 | **78.5** | — |
| 1 | 76.5 | 0.75 | 1.015 | 0.74 | 1.005 | **78.1** | −0.4 |
| 3 | 79.5 | 0.65 | 0.989 | 0.62 | 0.980 | **77.1** | −1.4 |
| 5 | 82.5 | 0.55 | 0.963 | 0.50 | 0.955 | **75.9** | −2.6 |
| 7 | 85.5 | 0.45 | 0.937 | 0.38 | 0.930 | **74.5** | −4.0 |
| 9 | 88.5 | 0.35 | 0.911 | 0.26 | 0.905 | **72.9** | −5.6 |

**Okuma:** Q'yu **+13.5** artıran 9 transfer, sezon başında etkin gücü **−5.6** düşürür. Başa baş noktası: tek bir transferin anında kâr getirmesi için **Q'yu ≥ +2.0** artırması gerekir (gerçek yıldız yükseltmesi); ortalama "iyi" transfer ancak olgunluk ve uyum toparlandıkça kâra geçer.

**Toparlanma hızı** (örnek): olgunluk +0.03/hafta (taktiksel antrenmanla +0.05), uyum +0.01/birlikte oynanan maç. n = 5 kadro 12 hafta sonra: olgunluk 0.55 → 0.91 (tavan 0.92), uyum 0.50 → 0.62 → G = 82.5 × 1.057 × 0.980 = **85.5** → transfer sezon ortasında karşılığını verir. **Ama** her yaz yine 5+ oyuncu değiştiren kulüp her sezonun ilk 12 haftasını ~76 ile oynar.

### 5.4 Tam bir sezonda iki kulüp

| | **Kulüp X** (yalnız transfer) | **Kulüp Y** (dengeli) |
|---|---|---|
| Yaz | 9 yeni ilk 11 oyuncusu, 120 M¤ | 2 yeni oyuncu, 18 M¤; 3 akademi oyuncusu rotasyonda |
| Q (sezon başı → ortası) | 88.5 → 89.0 | 77.0 → 80.0 (gelişim payı +3) |
| Olgunluk (başı → ortası) | 0.35 → 0.60 (9 yeni oyuncuda öğrenme hızı yarıya iner: çoğunluk aynı anda öğreniyor) | 0.85 → 0.92 |
| Uyum (başı → ortası) | 0.26 → 0.35 (3 yedek yıldız mutsuz → toparlanma yavaş) | 0.82 → 0.88 |
| G (başı / ortası) | **72.9 / 80.2** | **81.9 / 87.7** |
| Sezon ortalama G (yaklaşık) | ≈ 77 | ≈ 85 |
| Maaş/gelir | %88 → yönetim kısıtı, kış arası transfer yasak | %62 |
| Beklenen sıra (G farkı ≈ 8 ≈ 17–20 puan, kalibrasyon hedefi) | 3.–5. | **1.** |
| Ertesi yaz | Satış zorunlu (maaş kuralı) → yine kadro değişimi → döngü | Aynı çekirdek, olgunluk tavanda; satış payı/akademi geliri |

### 5.5 Transfer tavanını oluşturan 6 mekanizma (özet)

| # | Mekanizma | Ne zaman devreye girer | Detay belgesi |
|---|---|---|---|
| 1 | Taktik olgunluk sıfırlanması | Her yeni oyuncu / büyük taktik değişikliği | `TAKTIK.md` |
| 2 | Kimya/uyum düşüşü | Yeni oyuncu, yoğun rotasyon | `OYUNCU_KARAKTERI.md` |
| 3 | Oynama süresi huzursuzluğu | Aynı pozisyonda >1 "Kilit" beklentili oyuncu | `OYUNCU_KARAKTERI.md`, §4.2 |
| 4 | Maaş/gelir kuralı ve yönetim kısıtı | Maaş/gelir ≥ %70 uyarı, ≥ %85 kısıt | §4.3, `VERI_MODELI.md` |
| 5 | YZ kulüplerin fiyat primi | Bilinen zengin alıcıya +%25 | `MIMARI.md` (YZ modülü) |
| 6 | Azalan getiri | Sahada yalnız 11 oyuncu; 12.–25. oyuncunun G'ye etkisi rotasyon ağırlığıyla sınırlı (~%15) | `MAC_MOTORU.md` |

> **Tasarım sözü:** Bot testlerinde "yalnız harcayan" strateji, aynı bütçenin %40'ını kullanan "dengeli" stratejiyi 5 sezonluk toplam puanda geçmemelidir; ilk sezonda geçme oranı ≤ %45 olmalıdır (`KARSILASTIRMA.md` §4.1 m.4, `YOL_HARITASI.md` denge testleri).
