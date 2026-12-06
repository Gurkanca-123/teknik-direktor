# Oyun Tasarım Belgesi (GDD) — Bölüm 2/2: Kulüp, Rekabet ve Dünya Sistemleri (K–T)

> Tarih: 6 Aralık 2026 · Durum: Taslak v0.1 (onay bekliyor) · **Kod yok**; yalnızca tasarım, formül ve başlangıç parametreleri.
> Kapsam: Brifteki K–T sistemleri (Q yok). A–J sistemleri GDD bölüm 1/2'dedir.
> İlgili belgeler (içerikleri burada tekrarlanmaz): `MAC_MOTORU.md` (maç matematiği, ev avantajı girdisi), `TAKTIK.md` (taktik parametreleri, karşı önlem uzayı), `OYUNCU_KARAKTERI.md` (gizli özellikler, kişilik), `MIMARI.md` (modüller, arayüz katmanı), `VERI_MODELI.md` (varlıklar, alanlar, kayıt), `DUNYA.md` (ülkeler, lig yapıları, YZ kulüp/TD davranışı), `YOL_HARITASI.md` (aşamalar, test planı), `ARASTIRMA.md`, `TELIF.md`.
> Telif: Tüm lig/kupa/turnuva/ödül adları **çalışma adıdır** ve kurgusaldır; nihai adlar `DUNYA.md` ad üreteci ve `TELIF.md` yasaklı liste denetiminden geçer.

---

## 0. Ortak kabuller

| Konu | Kabul | Not |
|---|---|---|
| Para birimi | **kr** (kurgusal "kredi"); M = milyon, B = milyar | Ülkeye göre **fiyat endeksi E** (0.6–1.5) tüm fiyat ve maaşları ölçekler |
| Zaman adımı | Simülasyon **gün** bazlı, ekonomi **haftalık** biriktirir, **aylık** kapanış yapar | Maaşlar ayda bir ödenir (12 ödeme) |
| Sezon takvimi | **Kanonik V0.1 takvimi `TASARIM.md` §4.4**: 46 haftalık çerçeve = hazırlık 1–5 (yaz penceresi 1–9), lig 1. yarı 6–16, kış arası 17–19 (kış penceresi 17–20), lig 2. yarı 20–30 (toplam 22 lig haftası), kupa finali/kapanış 31–34, sezon sonu 35–38, tatil 39–46. Antrenman gelişimi yalnız 1–38. haftalarda (38 aktif hafta, K9) | Bu belgedeki ay adları (Temmuz hazırlık, Haziran karar anı vb.) yalnız anlatım içindir; bağlayıcı olan hafta numarasıdır. Diğer ülke takvimleri V0.2+ (`DUNYA.md` §2) |
| Ölçekler | İtibar 0–100, Güven 0–100, Memnuniyet 0–100, Tesis seviyesi 1–10 | CA/PA ölçeği `VERI_MODELI.md`'de; bu belgede **0–100** varsayılır, farklıysa doğrusal dönüşüm |
| Parametre adları | `fin.wageRatioWarn` gibi noktalı anahtarlar | Tümü veri dosyasında; denge testinde ayarlanır (bkz. Ek ilkeler §E6) |
| Rastgelelik | Tohumlu PRNG (bkz. `MIMARI.md`) | Aynı tohum = aynı dünya (test için şart) |

### 0.1 Bu bölümün sistemleri ve ana bağları (özet matris)

| Sistem | En çok beslediği | En çok beslendiği | Oyuncunun ana kaldıracı |
|---|---|---|---|
| K Rakip TD YZ | J maç, L lig | E/F taktik, D scout | Taktik çeşitliliği, sürpriz |
| L Lig/kupa | M (ödül/yayın), R (hedef), T | J maç sonuçları | Rotasyon önceliği, kupa ciddiyeti |
| M Finans | Tüm sistemler (bütçe) | L, N, O, C | Maaş yapısı, taksit, borç, satış |
| N Sponsorluk | M | R itibar, L başarı | Sözleşme süresi/şartı, risk kabulü |
| O Stadyum/tesis | M, P, G, H, J (atmosfer) | M yatırım, R onay | Bilet fiyatı, yatırım sırası |
| P Akademi | B kadro, C satış, M | O tesis, personel | Alım seçimi, genç oynatma, kiralık |
| R Yönetim/taraftar | A kariyer (kovulma), M bütçe | L, M, S, P | Hedef pazarlığı, talepler |
| S Medya | I moral, R güven, K rakip motivasyonu | L sonuçlar | Ton seçimi, söz verme |
| T Sezon sonu | A itibar, R değerlendirme, C değer/maaş talebi, N sponsor (itibar yoluyla), tarihçe | Tümü | Ödül adayına son haftalarda dakika verme, sözleşme yenileme zamanlaması (ödül öncesi/sonrası), gelecek sezon odakları (T1, T4.1; karar testleri `SISTEM_ILISKILERI.md` §6.1) |

---

## K. Rakip TD Yapay Zekâsı (özet)

> Ayrıntılı karar ağaçları, arketip parametreleri ve kulüp YZ'si (transfer, finans, TD değiştirme): **`DUNYA.md`**. Karşı önlem uzayı ve taktik parametreleri: **`TAKTIK.md`**. Burada yalnız oyuncuyu doğrudan etkileyen arayüz ve sayılar var.

**Amaç:** Oyuncunun taktiği "bir kez çöz, sonsuza dek kazan" hâline gelmesin; tahmin edilebilir taktik cezalandırılsın, çeşitlilik ve hazırlık ödüllensin (brif: "rakip YZ senin taktiklerini analiz edip karşı önlem alır").

**Oyuncunun kararları**
- Taktik çeşitliliği: aynı ana planı kaç maç üst üste kullandığı.
- Maç öncesi "rakip analizi" raporunu okuyup rakibe özel talimat verme (`TAKTIK.md`).
- Analiz departmanı yatırımı (Sistem O) → kendi rapor kalitesi ve rakibin seni okuma hızına karşı "gizleme" yok; yalnız kendi okuma gücün artar.
- Maç içi değişikliklerle rakibin maç içi uyumunu boşa çıkarma.

**Hesaplanan sonuçlar**

| Bileşen | Formül / kural | Başlangıç değeri |
|---|---|---|
| Okunabilirlik (rakip gözünde) | `R = Σ_{i=1..N} w_i · benzerlik(taktik_i, taktik_şimdi)`; son N maç, ağırlık yeniden eskiye azalır | N = 6, w = 0.30, 0.22, 0.17, 0.13, 0.10, 0.08 |
| Benzerlik | Taktik vektörü (diziliş, blok yüksekliği, pres, tempo, genişlik, pas uzunluğu) kosinüs benzerliği | 0–1 |
| Rakip analiz kalitesi | `Q = 0.5·TD_taktikZekâsı + 0.3·analizDept + 0.2·deneyim` (hepsi 0–1) | Küçük kulüp ~0.35, büyük ~0.75 |
| Karşı önlem gücü | `K = R · Q`; K > 0.35 ise rakip hedefli karşı plan uygular | Eşik `ai.counterThreshold = 0.35` |
| Etki üst sınırı | Karşı planın maç motorundaki etkisi toplam takım gücünün en fazla **±%6**'sı kadar (bölgesel avantaj) | `ai.counterCap = 0.06` |
| Arketipler | Pragmatik, Pres tutkunu, Topa sahip olma, Kontra uzmanı, Kale önü yığını, Romantik hücumcu | Dağılım ülke kültürüne bağlı (`DUNYA.md`) |
| Maç içi uyum | 60. dk ve 75. dk'da skor/xG farkına göre plan değişimi olasılığı | Geride: %55 / %70; önde: %35 / %50 |

**Diğer sistemlerle bağ:** E/F (taktik vektörü), J (karşı plan maç girdisi), D/O (analiz departmanı), S (basında rakibe laf sokmak rakip motivasyonunu +%2 güç sınırında artırabilir), L (büyük maçta YZ daha fazla hazırlık yapar: Q × 1.15).

**Ekranlar:** Maç öncesi "Rakip dosyası" (son 5 maç eğilimi, olası karşı plan uyarısı: "Rakip, kanat bindirmelerinize karşı bek desteği planlıyor olabilir"), maç sonrası "Neden?" raporunda "rakip karşı önlemi" satırı.

**V0.1 kapsamı:** 3 arketip (Pragmatik, Pres, Kontra), okunabilirlik + tek karşı plan katmanı, 60/75. dk değişim kuralı. Kulüp transfer YZ basit (bkz. `DUNYA.md` V0.1).

**Riskler:** (1) Hile hissi — karşı önlem görünür ve açıklanabilir olmalı. (2) Aşırı ceza → oyuncu taktiği her hafta değiştirmeye zorlanır (angarya); bu yüzden üst sınır %6 ve "esneklik" (iki plan dönüşümlü) yeterli olmalı. (3) YZ'nin YZ'ye karşı da aynı kuralı kullanması gerekir, yoksa dünya dengesi bozulur.

---

## L. Lig, Kupa ve Turnuva Sistemi

**Amaç:** Her ülkenin kendine özgü rekabet yapısını (lig sayısı, takım sayısı, devre sayısı, averaj kuralı, play-off) veriyle tanımlamak; fikstürü adil ve kısıtlara uygun üretmek; ödül parası ve yükselme/düşme ile ekonomiye ve kariyere anlam katmak.

### L1. Oyuncunun kararları
- Kupa ciddiyeti: kupada rotasyon mu, en iyi 11 mi (yorgunluk → H; gelir → M).
- Erteleme/tarih talebi yok (gerçekçi değil) — yalnızca kıta turnuvası nedeniyle federasyon otomatik erteler.
- Hazırlık maçı planlaması (Temmuz): rakip seviyesi, deplasman gelir payı, yorgunluk.
- Play-off ve son haftalarda "risk al / al(ma)" kararı (taktik).

### L2. Lig yapısı (veriyle tanımlı)

| Parametre | Aralık | V0.1 örneği (Ülke-1) | Not |
|---|---|---|---|
| Kademe sayısı | 1–4 | 2 | `DUNYA.md` ülke profili |
| Takım sayısı/lig | 8–20 | 1. lig 12, 2. lig 12 (toplam 24; KARARLAR K8) | Brif: 20–30 kulüp |
| Devre sayısı | 2–4 | V0.1: iki lig de 12 takım, 2 devre = 22 hafta (3 devre V0.2+) | Küçük ligde 3–4 devre maç sayısını dengeler |
| Puan | Galibiyet 3, beraberlik 1 | 3/1/0 | Ülke kültürü parametresi değiştirmez (sade tut) |
| Doğrudan yükselme | 0–3 | 2 (2. ligin 1.–2.'si) | |
| Play-off | yok / 3–6 / 2–5 | V0.1: yok (V0.2+: 2. lig 3–6. sıra) | |
| Düşme | 0–4 | V0.1: 1. ligden 2 doğrudan (11.–12.); baraj yok (V0.2+: 10. sıra baraj) | `DUNYA.md` §2.1 ile aynı |
| Bölünmüş sezon | Var/yok | Yok | V0.2+: 2 devreden sonra üst-6/alt-6 grup (12 takımlı ligde) |

### L3. Fikstür üretimi

**Algoritma (çalışma tarifi, kod değil):**
1. **Çember (Berger) yöntemi** ile tek devre üret: n takım (tekse "bay" ekle), n−1 hafta, her hafta n/2 maç.
2. **Takım–slot eşlemesi** rastgele permütasyonla yapılır; ardından kısıt cezası en aza indirilir (yerel değiş-tokuş araması, en fazla 2.000 deneme; tohumlu).
3. İkinci devre: ülke parametresine göre **ayna** (aynı sıra, ev-deplasman ters) veya **kaydırmalı** (ayna + 3 hafta öteleme).
4. Üç/dört devrede ek devreler, ev sahipliği sayısını eşitleyen yeni bir permütasyonla eklenir.

| Kısıt | Tür | Ceza puanı |
|---|---|---|
| Bir takım üst üste en fazla 2 iç saha / 2 deplasman | Sert (devre başı/sonu hariç) | 100 |
| Derbi ilk 3 ve son 2 haftada değil | Yumuşak | 20 |
| Aynı stadı paylaşan iki kulüp aynı hafta iç sahada değil | Sert | 1.000 |
| Kıta turnuvası oynayan takım, hafta içi deplasmanı sonrası hafta sonu iç saha tercihli | Yumuşak | 5 |
| Son hafta tüm maçlar aynı saatte | Sert (takvim kuralı) | — |
| İlk ve son haftada güçlü–güçlü eşleşme sınırı (itibar farkı > 30 en az bir maç) | Yumuşak | 3 |

**Takvim:** Hafta sonu lig, hafta içi kupa/kıta. Kış arası ülke parametresi (0–5 hafta). **V0.1 takvimi `TASARIM.md` §4.4'tür** (lig maç günleri 6–16 ve 20–30. haftalar = 22 hafta; kış arası 17–19; kupa turları 9, 13, 23, 27. haftalar, final 32. hafta); `DUNYA.md` §2.1/§3 aynı takvime atıf yapar. Uluslararası milli takım araları (sonraki sürüm) için takvimde 3–4 boş hafta ayrılır.

### L4. Sıralama ve eşitlik bozma

| Kural seti | Sıra | Kullanım |
|---|---|---|
| **A (genel averaj)** | Puan → averaj → atılan gol → ikili puan → ikili averaj → fair-play puanı → kura | Varsayılan |
| **B (ikili önce)** | Puan → ikili puan → ikili averaj → ikili deplasman golü yok → genel averaj → atılan gol → fair-play → kura | Bazı ülke kültürleri |
| **Şampiyonluk/düşme eşitliği** | A veya B'ye ek: tarafsız sahada tek **karar maçı** (ülke parametresi) | Nadir; heyecan yaratır |

Fair-play puanı: sarı 1, ikinci sarıdan kırmızı 3, direkt kırmızı 3, sarı+direkt kırmızı 4.

### L5. Play-off ve baraj
- **Yükselme play-off (3–6):** Yarı final çift maç (3 vs 6, 4 vs 5; rövanş üst sıradakinin sahasında), toplam eşitse uzatma + penaltı (deplasman golü kuralı **yok**). Final tek maç, tarafsız saha; gişe %40/%40/%20 (federasyon).
- **Baraj (V0.2+):** 12 takımlı 1. ligin 10.'su (16 takımlı ligde 14.'sü) ile play-off kazananı tek maç (1. lig takımı ev sahibi) veya çift maç (ülke parametresi).
- Play-off finali kazanan kulübe federasyondan **0.5 M kr** (E=1) yükselme primi (hazırlık bütçesi için).

### L6. Ulusal kupa
| Parametre | Kural |
|---|---|
| Katılım | Ülkenin tüm profesyonel kulüpleri (+ sonraki sürümde amatör kura takımları) |
| Tablo boyutu | 2'nin bir sonraki kuvveti; eksik yerlere **bay**: önceki sezon ligi en üstte bitirenler alır |
| Kura | Her tur **açık torba** (seri başı yok) — sürpriz için; çeyrek finale kadar **alt lig takımı ev sahibi** kuralı, aynı ligdeyse ilk çekilen |
| Maç tipi | Tek maç, berabere: uzatma (2×15) + penaltı; yarı final ülke parametresiyle çift maç |
| Final | Tarafsız saha (ülkenin en büyük kapasiteli, finalist olmayan stadı) |
| Gişe | Ev %45 / Deplasman %45 / Federasyon %10 (yarı finale kadar) |
| Kazananın hakkı | İkinci kıta turnuvası kotası + Süper Kupa (lig şampiyonuna karşı, sezon açılışı tek maç) |

### L7. Kıta turnuvası (çalışma adı: "Kıta Kulüpler Turnuvası" ve alt kademe "Kıta Kupası")
- **Ülke katsayısı:** Son 5 sezon; her sezon ülke puanı = (galibiyet×2 + beraberlik×1 + tur atlama bonusu 1 + grup birinciliği 2) / o ülkeden katılan kulüp sayısı. 5 sezon toplamı sıralamayı belirler.
- **Kota:** Katsayı sırası 1–3: 4 + 2 kota; 4–6: 3 + 2; 7–12: 2 + 1; 13+: 1 (ön eleme) + 1 (ön eleme).
- **Format (üst turnuva):** 32 takım; 8 grup × 4, çift devre (6 maç); ilk 2 son 16'ya, grup 3.'leri alt turnuvanın son 16 öncesi turuna. Son 16 → yarı final çift maç, final tek maç tarafsız saha.
- **Kura:** 4 torba (katsayı + kulüp kıta puanına göre), aynı ülkeden takımlar aynı grupta değil.
- **Kulüp kıta puanı:** Son 5 sezon kulüp sonuçları; torba yerleşimi ve TD itibarını etkiler.

### L8. Ödül parası (başlangıç değerleri, E = 1)

| Yarışma | Kalem | Tutar (M kr) |
|---|---|---|
| Ülke-1 1. lig | Şampiyonluk federasyon primi | 2.0 |
| | Sıralama payı | Yayın havuzunun "sıralama" dilimi (bkz. M3) |
| Ülke-1 2. lig | Şampiyonluk primi | 0.3 |
| Ulusal kupa | 1. tur / 2. tur / son 16 / çeyrek / yarı | 0.02 / 0.04 / 0.08 / 0.15 / 0.35 |
| | Finalist / Şampiyon | 0.8 / 1.6 |
| Kıta Kulüpler Turnuvası | Grup katılımı | 15.0 |
| | Galibiyet / beraberlik (grup) | 2.5 / 0.8 |
| | Son 16 / Çeyrek / Yarı / Final | 9 / 11 / 13 / 16 (kümülatif eklenir) |
| | Şampiyon ek | 5.0 |
| | Kıta yayın payı (pazar havuzu) | Ülke yayın değeri × katılım (0.5–25 M) |
| Kıta Kupası (alt) | Katılım / galibiyet / şampiyon | 3.5 / 0.6 / 4.0 |

Ülke ödülleri **ülke yayın havuzu ile orantılı** ölçeklenir (zengin ülke × 3–6); kıta ödülleri herkes için sabittir — küçük ülke kulübü için kıta turnuvası **dönüştürücü** gelirdir (kasıtlı; kısır döngüyü kırar, bkz. Ek ilkeler).

**Diğer sistemlerle bağ:** M (ödül, gişe, yayın görünürlüğü), R (hedefler sıralamaya bağlı), A (TD itibarı yarışma seviyesine göre), H (fikstür yoğunluğu → yorgunluk), K (büyük maç hazırlığı), T (ödüller, tarihçe), `DUNYA.md` (YZ kulüplerin kupa rotasyonu).

**Ekranlar:** Puan tablosu (canlı, form sütunu, xG tablosu), fikstür takvimi (ay görünümü, yoğunluk ısı şeridi), kupa ağacı, kıta grup tabloları, "kura" ekranı (animasyonsuz hızlı mod + isteğe bağlı kısa animasyon), ödül/gelir önizlemesi ("Çeyrek finale kalırsan +0.15 M").

**V0.1 kapsamı:** 1 ülke, 2 lig (12 + 12 = 24 kulüp, KARARLAR K8), çift devre fikstür (22 hafta) + kısıtlar, A kural seti, 2 doğrudan yükselme/2 doğrudan düşme, ulusal kupa (24 takım → 32'lik tablo, 8 bay; 8 + 8 + 4 + 2 + 1 = 23 maç). Play-off, baraj, üç devre, Süper Kupa: **V0.2**; kıta turnuvası: **V0.3** (`YOL_HARITASI.md` §4).

**Riskler:** (1) Kısıt çözücü sonsuz döngü — deneme sınırı ve "en az cezalı çözüm" garantisi. (2) Kıta ödüllerinin küçük ülkeyi bir anda zenginleştirip ligini tek takımlı yapması → MİK (M7) ve yayın eşit payı ile dengelenir; 20 sezon testinde izlenir. (3) (V0.2+) 3 devreli lig ev/deplasman eşitsizliği (bir takım 17, diğeri 16 iç saha) — 3. devre ev sahipliği önceki sezon sıralamasıyla dönüşümlü.

---

## M. Finans ve Muhasebe

**Amaç:** Brifteki "gerçekçi ve sürdürülebilir" ekonomi: her gelir/gider kalemi bir kararla bağlı; **nakit** (kasada para) ile **muhasebe kârı** (amortisman, MİK) ayrı izlenir; kriz, borç ve iflas gerçek bir risk ama okunabilir uyarılarla gelir.

### M1. Oyuncunun kararları

| Karar | Kısa vadeli etki | Uzun vadeli etki |
|---|---|---|
| Maaş yapısı (sabit vs prim ağırlıklı) | Sabit maaş öngörülebilir; prim başarıda pahalı | Prim ağırlıklı yapı kötü sezonda gideri düşürür |
| Transfer ödeme planı (peşin / taksit) | Taksit nakdi korur | Taksit toplam maliyeti artırır; gelecek bütçeyi kilitler |
| Satış payı / geri alım maddesi ile satış | Daha düşük peşin bedel | Gelecek gelir opsiyonu |
| Kredi çekme (yatırım/köprü) | Nakit | Faiz, risk primi, yönetim güveni |
| Bütçe dağılımı (transfer ↔ maaş kaydırma) | Esneklik | Maaş kaydırma tekrarlayan yük |
| Tesis/akademi yatırımı | Nakit çıkışı | MİK'te muaf; uzun vadeli değer |
| Bilet/kombine fiyatı (Sistem O) | Gelir | Memnuniyet, atmosfer |

### M2. Gelir ve gider kalemleri (formül özeti)

| # | Kalem | Formül (başlangıç) | Nakit zamanlaması |
|---|---|---|---|
| G1 | Bilet | Maç başına `min(D(p), Kap − Kombine) · p` (O3) | Maç günü |
| G2 | Kombine | `KombineSayısı · p_kombine` (O3) | %70 Temmuz, %30 Ocak |
| G3 | Yayın | Lig havuzu payı (M3) + kıta yayın payı | 4 taksit: Ağu, Kas, Şub, May; sıralama payı Haziran |
| G4 | Sponsorluk | Slot sözleşmeleri (N3) | Sözleşmeye göre 2–4 taksit |
| G5 | Ticari (ürün + maç günü harcama) | `ToplamTaraftar · 2·e^(0.03·İtibar) · E · YıldızÇarpanı` + seyirci başı `3·E` kr maç günü harcaması | Aylık |
| G6 | Ödül | L8 | Yarışma sonu / tur sonu |
| G7 | Oyuncu satışı | Bedel (peşin + taksit), satış payı, yetiştirme tazminatı (P6) | Sözleşmeye göre |
| G8 | Diğer | Kiralık ücreti, hazırlık maçı gişesi, belediye/yerel destek (küçük kulüp ≤ %5 gelir) | Değişken |
| C1 | Oyuncu maaşı | Sözleşme (GDD bölüm 1, Sistem C) | Aylık |
| C2 | Primler | Galibiyet/gol/kupa/imza primleri | Olay sonrası ay kapanışı |
| C3 | Teknik ekip/personel | Personel sözleşmeleri | Aylık |
| C4 | Transfer taksitleri | Alım planı (M5) | Plan tarihlerinde |
| C5 | Menajer ücreti | Bedelin %5–12'si veya sabit | İmza anında |
| C6 | Tesis bakımı | O4 tablosu (seviye başı yıllık) | Aylık |
| C7 | Stadyum işletme | `0.6·E` kr × kapasite × ev maçı / 1 + sabit `0.04·E` M/yıl | Aylık |
| C8 | Akademi | Seviye bakımı + genç maaşları (P) | Aylık |
| C9 | Scout ağı | Bölge başı yıllık ücret (Sistem D) | Aylık |
| C10 | Operasyon/seyahat | `0.015 M · E` × deplasman maçı + kıta maçı başı `0.12 M` | Maç sonrası |
| C11 | Faiz | M6 | Aylık |
| C12 | Vergi/cezalar | MİK ve disiplin cezaları | Olay |

### M3. Yayın geliri dağılımı

`Pay_i = H · [ a · (1/n) + b · SıraAğırlığı_i / ΣSıraAğırlığı + c · Görünürlük_i / ΣGörünürlük ]`

| Parametre | Başlangıç | Açıklama |
|---|---|---|
| a (eşit pay) | **0.50** | Ülke kültürü 0.40–0.65 |
| b (sıralama) | 0.30 | SıraAğırlığı: 1. sıra n, son sıra 1 (doğrusal) |
| c (görünürlük) | 0.20 | Canlı yayın seçilme sayısı ∝ `0.6·İtibar + 0.4·Form` |
| Dayanışma | 1. lig havuzunun **%4**'ü 2. lige eşit dağıtılır | |
| Paraşüt | Düşen kulübe 1. yıl eşit payın %50'si, 2. yıl %25'i | Yalnızca 1. ligde en az 2 sezon kalanlara 2. yıl |
| Havuz yenileme | Her 3 sezonda `H_yeni = H · (1 + 0.6·Δ(lig katsayısı)%) · (1 + enflasyon)` | Başarılı lig büyür |
| En üst/en alt oranı (denetim) | ≤ **1.8×** (a=0.5, b=0.3 ve eşit görünürlükte oran ≈ 1.7×) | Kısır döngü freni |

Örnek (Ülke-1, 1. lig, H = 180 M, n = 14): eşit pay 6.43 M; 7. sıra sıralama payı 54 × 8/105 = 4.11 M; ortalama görünürlük 2.57 M → **≈13.1 M**. Şampiyon ≈ 6.43 + 7.2 + 4.5 = **18.1 M**; sonuncu ≈ 6.43 + 0.51 + 1.0 = **7.9 M** (oran 2.3× — görünürlük nedeniyle tavanı aşar; bu yüzden c, `fin.tvTopBottomCap = 1.8` aşılırsa görünürlük dilimi eşitlenerek kırpılır).

### M4. Örnek yıllık bilançolar (üç ölçek, E = 1, M kr)

Kulüp profilleri: **Küçük** = Ülke-1 2. lig, kapasite 8.000, itibar 25, toplam taraftar 60 B. **Orta** = Ülke-1 1. lig orta sıra, 25.000, itibar 55, 300 B taraftar. **Büyük** = zengin ülke 1. ligi (20 takım, havuz 1.6 B), kıta turnuvası son 16, 60.000, itibar 90, 1.8 M taraftar.

| Gelir kalemi | Küçük | Orta | Büyük |
|---|---:|---:|---:|
| Bilet | 0.65 | 4.5 | 38 |
| Kombine | 0.25 | 2.5 | 22 |
| Yayın (lig + kıta) | 1.20 | 14.0 | 120 |
| Sponsorluk | 0.80 | 7.0 | 85 |
| Ticari | 0.30 | 3.0 | 60 |
| Ödül | 0.15 | 1.5 | 35 |
| **Faaliyet geliri (satış hariç)** | **3.35** | **32.5** | **360** |
| Oyuncu satışı (değişken) | 0.60 | 5.0 | 30 |
| Diğer | 0.15 | 0.5 | 5 |
| **Toplam gelir** | **4.10** | **38.0** | **395** |

| Gider kalemi | Küçük | Orta | Büyük |
|---|---:|---:|---:|
| Oyuncu maaşları | 2.30 | 19.0 | 210 |
| Primler | 0.20 | 1.5 | 18 |
| Teknik ekip/personel | 0.40 | 2.0 | 12 |
| Akademi | 0.25 | 1.5 | 8 |
| Scout | 0.05 | 0.5 | 4 |
| Tesis bakımı | 0.20 | 1.2 | 8 |
| Stadyum işletme | 0.25 | 1.5 | 10 |
| Operasyon/seyahat | 0.25 | 1.3 | 9 |
| Transfer amortismanı | 0.10 | 6.0 | 70 |
| Faiz | 0.05 | 0.8 | 6 |
| **Toplam gider** | **4.05** | **35.3** | **355** |
| **Muhasebe sonucu** | **+0.05** | **+2.7** | **+40** |

| Gösterge | Küçük | Orta | Büyük | Hedef/eşik |
|---|---:|---:|---:|---|
| Maaş+prim / faaliyet geliri | %75 | %63 | %63 | Sağlıklı ≤ %65, uyarı %70, alarm %85 |
| Kadro maliyeti (maaş+prim+amortisman) / toplam gelir | %63 | %70 | %75 | MİK sınırı %80 (kıta katılımcısı %70) |
| Borç / faaliyet geliri | 0.3 | 0.4 | 0.5 | Uyarı 1.0, kriz 1.5, müdahale 2.0 |
| Nakit tamponu (ay maaşı) | 2 ay | 3 ay | 4 ay | < 1 ay: kırmızı |

> Küçük kulübün oyuncu satışına bağımlılığı (gelirin %15'i) bilinçlidir: akademi + scout ile "yetiştir-sat" en verimli büyüme yoludur (P, Ek ilkeler).

### M5. Transfer ödemeleri, taksit ve amortisman
- **Taksitli alım:** Peşin oranı %20–100; kalan en fazla **8 yarıyıllık taksit** (4 yıl). Satıcı YZ taksiti şu primle kabul eder: `toplam = bedel · (1 + 0.03 · yıl_sayısı)` (satıcının nakit tercihi; nakit sıkıntısındaki satıcı peşin için %10'a kadar indirim verir).
- **Koşullu bedeller:** "X maç sonra +Y", "şampiyonlukta +Z" — muhasebede olasılıkla değil, gerçekleşince kaydedilir; ekranda "olası yükümlülük" olarak gösterilir.
- **Amortisman:** `Yıllık amortisman = (bonservis + menajer ücreti) / sözleşme yılı`. Sözleşme uzatılırsa kalan defter değeri yeni süreye yayılır.
- **Satış kârı (muhasebe):** `Satış bedeli − kalan defter değeri`. Akademi oyuncusunun defter değeri **0** → satış tamamen kâr (yetiştirme teşviki).
- **Kiralık:** Kiralama ücreti + maaş paylaşımı (%0–100); satın alma opsiyonu/zorunluluğu koşulları (GDD bölüm 1, Sistem C).

### M6. Borç, kredi ve faiz

| Araç | Limit | Faiz | Kural |
|---|---|---|---|
| Kredili hesap (eksi bakiye) | Faaliyet gelirinin %15'i | r + %4 | Otomatik; ay sonu eksi bakiyede işler |
| Banka kredisi (1–5 yıl) | Borç/gelir ≤ 1.0 olana kadar | r | Yönetim onayı gerekir (R) |
| Altyapı/stadyum kredisi (10–20 yıl) | Proje maliyetinin %70'i | r − %1 | Yalnız O yatırımları için |
| Sahip kredisi (YZ/yönetim profiline bağlı) | Profil | %0–3 | "Zengin sahip" profilinde; MİK'te sermaye sayılmaz |
| Gelecek yayın gelirini teminat (faktoring) | Sonraki 2 yayın taksiti | %8 iskonto | Acil durum; yönetim güveni −3 |

`r = r_baz + 0.06 · max(0, Borç/Gelir − 0.5) + 0.03 · [MİK ihlali] ; r_baz = 0.04 ; r ≤ 0.18`

### M7. Mali İstikrar Kuralı (MİK — finansal adil oyun benzeri, kurgusal federasyon düzenlemesi)

| Kural | Değer (başlangıç) |
|---|---|
| Değerlendirme dönemi | Son 3 sezon kümülatif |
| Düzeltilmiş zarar tanımı | Muhasebe sonucu − (akademi + tesis + stadyum yatırımları + tesis amortismanı) |
| İzin verilen zarar | max(3 sezon faaliyet gelirinin %10'u, lig sabiti: 1. lig 5 M / 2. lig 1 M) |
| Sahip sermaye katkısıyla ek | +%10 (sermaye borç değil, geri ödenmez) |
| Kadro maliyet oranı | ≤ %80; kıta katılımcıları ≤ %70 |
| Ölçüm zamanı | Sezon sonu (Haziran); ara kontrol Ocak (yalnız uyarı) |

**Yaptırım merdiveni** (her basamak bir önceki ihlal tekrarlanırsa):

| Basamak | Yaptırım |
|---|---|
| 1 | Resmî uyarı + yönetim güveni −5 + "izlemede" etiketi |
| 2 | Para cezası faaliyet gelirinin %2'si; net transfer harcaması 0 ile sınırlı (bir pencere) |
| 3 | Yeni kayıt yalnız kadro maliyetini artırmıyorsa; kıta kadro listesi 21 kişi |
| 4 | Kıta turnuvalarından 1 sezon men |
| 5 | Ulusal ligde **3–9 puan silme** (ihlal büyüklüğüne göre) |

Uzlaşma seçeneği: Kulüp 3 yıllık plan imzalar (maaş/gelir hedefi), yaptırım basamağı askıya alınır; plan kaçırılırsa 2 basamak birden uygulanır.

### M8. Kriz, iflas ve yönetimsel müdahale

| Aşama | Tetik | Sonuç |
|---|---|---|
| Sarı | Nakit tamponu < 1 ay maaş veya 12 aylık projeksiyon eksi | Uyarı, yönetim transferleri kısar, asistan "satış listesi" önerir |
| Turuncu | Kredili hesap limitinin %80'i kullanıldı | Yönetim acil satış ister (en değerli 3 oyuncudan biri için teklif kabul eşiği piyasa değerinin %80'i), bonus ödemeleri ertelenir |
| Kırmızı | Maaşlar 1 ay gecikti | Tüm oyuncularda moral −2 (0–20 ölçeği, Sistem I), profesyonelliği düşük oyuncular performans −%3 |
| Kriz | Maaşlar 2 ay gecikti | Oyuncular sözleşme fesih hakkı kazanır (her oyuncu için olasılık `0.15 + 0.5·hırs`); federasyon transfer yasağı |
| **Yönetimsel müdahale** | 3 ay gecikme **veya** borç/faaliyet geliri > 2.0 ve kredi kapalı | **−10 puan** (ülke parametresi 6–12), 2 transfer penceresi yasak (yalnız serbest, maaş tavanlı), maaş bütçesi −%25, kayyum %70 piyasa değeri üzeri teklifleri otomatik kabul eder |
| Çıkış | 12–24 ay içinde alacaklı uzlaşması | Borcun %40–70'i silinir; yeni sahip/yönetim profili rastgele (`DUNYA.md`); itibar −10 |
| Tasfiye | 24 ayda çıkış yok veya ikinci müdahale (5 sezon içinde) | Kulüp en alt kademeye düşer ve yeniden kurulur; tarihçe korunur ("yeniden kuruluş" işareti) |

**TD açısından:** Kriz TD'yi otomatik kovmaz; ama TD itibarı "mali kriz yönetimi" etiketiyle ölçülür: krizden kulübü çıkaran TD +itibar (A sistemi), krize sokan (aşırı harcama talebi sonrası) −itibar.

### M9. Bütçe (yönetimin izin verdiği harcama) — kasadaki para değil
- `MaaşBütçesi_yıllık = ProjeksiyonFaaliyetGeliri · HedefOran(profil: 0.55–0.70) − mevcut taahhütler payı`
- `TransferBütçesi = max(0, Nakit − Tampon(3 ay gider)) · Risk(profil 0.3–0.8) + Satış geliri payı (profil %30–80) + Onaylı ek bütçe`
- **Kaydırma:** Transfer bütçesinin 1 kr'si ↔ yıllık maaşın `1 / ortalama kalan sözleşme yılı` kr'si (≈ 1 : 0.33). Ekranda iki yönlü kaydırıcı.

**Diğer sistemlerle bağ:** C (sözleşme, taksit, maaş beklentisi), L (ödül/gişe/yayın), N (sponsor), O (bilet, yatırım), P (akademi gideri, satış kârı), R (bütçe onayı, güven), A (TD itibarı), `DUNYA.md` (YZ kulüp finans kararları aynı kurallarla), `VERI_MODELI.md` (defter kayıtları: her hareket tek satır, aylık özet sıkıştırma).

**Ekranlar:** (1) Finans özeti: kasa, 12 aylık nakit akışı projeksiyonu (çizgi + uyarı bandı), maaş/gelir göstergesi. (2) Gelir-gider tablosu (sezon, ay, kalem kırılımı; geçen sezonla kıyas). (3) Yükümlülükler: taksit takvimi, koşullu bedeller, krediler. (4) MİK paneli: 3 sezon kümülatif, sınır çubuğu. (5) "Bu karar ne yapar?" önizlemesi: transfer teklifinde 3 yıllık nakit ve MİK etkisi.

**V0.1 kapsamı (dikey dilim, `YOL_HARITASI.md` §2):** Nakit defteri (her hareket kalem + karar kaynağıyla), maaş, bonservis peşin + taksit (en fazla 4), bilet/kombine, yayın dağılımı (a/b/c), sponsor geliri (N), tek banka kredisi, kriz aşamaları sarı→kriz (uyarı + transfer bütçesi kısıtı). **V0.2:** amortisman/muhasebe kârı görünümü, kredili hesap, MİK uyarısı, yönetimsel müdahale (−10 puan). **V0.3:** faktoring, sahip kredisi, MİK yaptırım 3–5, tasfiye.

**Riskler:** (1) Oyuncunun finans ekranlarını okumaması → kriz sürpriz gelir; çözüm: gelen kutusu uyarıları ve "asistan finans direktörü" tek satır özeti. (2) Dünya genelinde enflasyon/deflasyon kayması (Ek ilkeler E5). (3) Amortisman kavramı oyuncuya karışık gelebilir — "nakit" ve "muhasebe" sekmeleri ayrı, varsayılan nakit. (4) YZ kulüplerin topluca iflası → `DUNYA.md` YZ finans kuralları aynı eşiklerle test edilir.

---

## N. Sponsorluk ve Reklam

**Amaç:** Kulübün ticari değerini (itibar, taraftar, görünürlük) gelire çeviren, **süre–tutar–risk** üçgeninde gerçek karar sunan bir sistem. Başarıdan önce uzun sözleşme imzalamak ucuza bağlar; kısa sözleşme risklidir.

### N1. Oyuncunun kararları
- Hangi teklifi kabul edeceği (her slot için genelde 2–4 teklif).
- Süre (1–5 yıl): uzun = güvence, kısa = başarı sonrası yeniden fiyatlama.
- Sabit/şartlı oranı: şartlı bonuslar başarıda fazla, başarısızlıkta az getirir.
- Riskli sektör sponsoru kabulü (yüksek ödeme, taraftar/itibar riski).
- Stadyum isim hakkını satıp satmama (gelir vs taraftar memnuniyeti).
- Asistana devretme ("en yüksek beklenen değer" veya "en düşük risk" politikası).

### N2. Ticari güç

`TicariGüç = 25 · E · ToplamTaraftar · (0.5 + İtibar/100)^2 · LigGörünürlük`

| Değişken | Açıklama | Aralık |
|---|---|---|
| ToplamTaraftar | Yerel + uzak taraftar (R6) | 20 B – 5 M |
| LigGörünürlük | Ligin yayın değeri endeksi (`DUNYA.md`) | 0.6–1.3 |
| Kontrol | Küçük: 25·60 B·0.5625·1.0 ≈ **0.84 M**; Orta: 25·300 B·1.1025·0.9 ≈ **7.4 M**; Büyük: 25·1.8 M·1.96·1.0 ≈ **88 M** | M4 ile uyumlu |

### N3. Slotlar ve dağılım

| Slot | TicariGüç payı | Süre | Not |
|---|---:|---|---|
| Göğüs forma | %40 | 1–5 yıl | En görünür; şart maddeleri en zengin |
| Teknik malzeme | %20 | 3–6 yıl | Ürün satışına +%5–10 etki (kalite seviyesi) |
| Stadyum isim hakkı | %15 | 5–10 yıl | Satılırsa taraftar memnuniyeti −4 (bir kerelik) ve köklü kulüplerde −8 |
| Kol | %8 | 1–3 yıl | |
| Antrenman forması | %7 | 1–3 yıl | |
| İkincil paket (LED, bölgesel) | %10 | 1 yıl | Otomatik yenilenir, asistan yönetir |

Tekliflerin değeri: `Teklif = Slot payı · TicariGüç · (1 + 0.15·N(0,1)) · SüreÇarpanı`, `SüreÇarpanı = 1 − 0.03·(yıl − 1)` (uzun süre yıllık tutarı düşürür; sponsor güvence fiyatlar). Gelecek beklentisi yüksekse (yeni yükselen kulüp) sponsor kısa sözleşmeye daha az ödeme önerir.

### N4. Şartlı bonuslar ve maddeler (örnek havuz)

| Madde | Değer | Etki |
|---|---|---|
| Lig şampiyonluğu | Yıllık bedelin +%25'i | |
| Kıta turnuvası grup aşaması | +%15 | |
| Kupa şampiyonluğu | +%10 | |
| Yükselme | +%30 ve sonraki yıl otomatik yeniden fiyatlama | |
| Düşme | −%30 veya sponsorun fesih hakkı | Düşmede gelir şoku |
| Yerli oyuncu/akademi görünürlüğü | Akademi oyuncusu ≥ 1.500 dk: +%5 | P ile bağ |
| Yıldız oyuncu maddesi | Belirli oyuncu satılırsa −%10 | Satış kararına maliyet |
| Hazırlık turu zorunluluğu | Sezon öncesi uzak bölge turu: +%10, yorgunluk +, uzak taraftar +%2 | H, R bağı |

### N5. İtibar bağlantısı ve risk
- **Sponsor itibarı** (kurgusal markalar, 0–100). Düşük itibarlı (riskli sektör) sponsor +%20–40 öder; kulübe her sezon taraftar memnuniyeti −3, yönetim profiline göre güven −2…+2.
- **Sponsor krizi:** Yıllık olasılık `%1 + %4·(1 − sponsorİtibarı/100)`; kriz olursa ödemeler durur (kalan sözleşme alacağının %30'u tahsil edilir), basında olumsuz haber (S).
- **Erken fesih:** Kulüp feshederse kalan bedelin %25'i tazminat; daha iyi teklif için mantıklı olabilir.
- **Yeniden fiyatlama hakkı:** Sözleşmeye eklenirse yıllık bedel −%8; itibar sözleşme süresince ≥ 15 artarsa kulüp yeniden pazarlık açabilir.

**Diğer sistemlerle bağ:** M (gelir), R (itibar, taraftar, yönetim profili), L (şart maddeleri), P (akademi maddesi), C (yıldız maddesi satışı etkiler), S (kriz haberleri), O (stadyum isim hakkı).

**Ekranlar:** Sponsor panosu (slotlar, kalan süre, yıllık değer, şart ilerlemesi), teklif karşılaştırma tablosu (3 yıllık beklenen değer, en kötü/en iyi senaryo), "asistan önerisi" satırı.

**V0.1 kapsamı:** Yılda 1 karar anı (Haziran): **göğüs sponsoru için 2 teklif** — Sabit (S/yıl, 1–3 yıl) ve Şartlı (taban 0.70·S + yükselme +0.30·S ve ertesi yıl yeniden fiyatlama + şampiyonluk +0.25·S + kupa +0.10·S; düşme −0.30·S; bonus tavanı 0.60·S); teknik malzeme ve ikincil paket otomatik (asistan). Karar testi `SISTEM_ILISKILERI.md` §6.2. Sponsor krizi yok. **V0.2:** stadyum isim hakkı, riskli sektör, yeniden fiyatlama hakkı, sponsor krizi, ek slotlar.

**Riskler:** (1) Sponsor teklif değerlendirmesi angaryaya dönüşmesin — yılda en çok 2 karar anı (Haziran, Ocak). (2) Şartlı bonusların başarılı kulübü katlayarak zenginleştirmesi → bonus tavanı yıllık bedelin %60'ı.

---

## O. Stadyum ve Tesisler

**Amaç:** Uzun vadeli yatırım kararları (kapasite, tesis seviyeleri) ile kısa vadeli işletme kararlarını (bilet fiyatı) birleştirmek; yatırımın getirisi gecikmeli ama kalıcı olmalı.

### O1. Oyuncunun kararları
- Bilet ve kombine fiyatı (kategori başına), indirimli maç seçimi (kupa, düşük talepli maç).
- Kapasite genişletme / yeni stadyum / tribün kapatma (çatı).
- Tesis yükseltme talepleri (yönetim onayı, Sistem R) ve sırası.
- Finansman: nakit, altyapı kredisi, belediye ortaklığı.

### O2. Kapasite genişletme (E = 1)

| Proje | Birim maliyet | Süre | Kısıt |
|---|---|---|---|
| Açık tribün ekleme | 1.000 kr/koltuk | 1.000 koltuk: 4 ay; her ek 1.000: +1 ay (en fazla 6.000/proje) | İnşaat sırasında kapasite −%10 |
| Kapalı tribün (çatı) | 1.800 kr/koltuk (mevcut tribünü kapatma 600 kr/koltuk) | 6–9 ay | Atmosfer +0.05, hava cezası yok |
| Loca/VIP | 25.000 kr/koltuk; gelir koltuk başı sezonluk 1.500–6.000 kr | 6 ay | Kapasitenin en fazla %3'ü |
| Yeni stadyum | 4.000 kr/koltuk + arsa 5–40 M (şehir büyüklüğü) | 30–40 ay | Eski stadyum satışı 0.5–0.8 × arsa değeri; ilk 2 sezon "yeni stadyum" taraftar heyecanı +5 |
| Belediye ortaklığı | Maliyetin %50'si kamudan | +6 ay onay | Bilet gelirinin %20'si 15 yıl belediyeye; isim hakkı satılamaz |

Örnek: Küçük kulüp 8.000 → 12.000 (açık tribün): 4 M kr, 7 ay. Ek gelir (doluluk %75 varsayımıyla): 3.000 seyirci × 15 maç × 8.5 kr (p_ref, itibar 25) ≈ 0.38 M + maç günü harcama 0.13 M ≈ 0.51 M/yıl → **geri dönüş ≈ 8 sezon** (talep yoksa hiç). Bu yüzden genişletme **talep kanıtı** (son 2 sezon ortalama doluluk ≥ %90) olmadan yönetim tarafından reddedilir.

### O3. Bilet fiyatı ve talep esnekliği

Talep (maç başına seyirci isteği):

`D(p) = 2 · T_baz / (1 + (p / p_ref)^ε)`

| Terim | Formül / değer |
|---|---|
| `T_baz` | `YerelTaraftar · 0.10 · M_form · M_rakip · M_önem · M_gün` |
| `M_form` | Son 5 iç saha maçı puan ortalamasına göre 0.80–1.20 |
| `M_rakip` | Rakip itibarına göre 0.90–1.50; derbi 1.60 |
| `M_önem` | Normal 1.0; şampiyonluk/düşme yarışı son 5 hafta 1.25; kupa yarı final 1.40; final/play-off 1.60 |
| `M_gün` | Hafta sonu 1.00, hafta içi 0.85, kış ayı açık stadyum 0.92 |
| `p_ref` | `4 · e^(0.03·İtibar) · E` → itibar 25: 8.5; 55: 20.8; 90: 59.5 kr |
| `ε` | Normal maç **2.0**; derbi/büyük maç 1.4; final 1.1 |

- ε = 2.0'de gelir enbüyükleyen fiyat `p = p_ref` (talep = T_baz); ε = 1.4'te `p ≈ 1.92·p_ref`. Kapasite bağlıysa en kârlı fiyat stadı tam dolduran fiyattır.
- **Bilinçli gerilim:** Daha düşük fiyat → doluluk ↑ → atmosfer (R7) ↑, maç günü harcaması (`3·E` kr/seyirci) ↑, memnuniyet ↑. Fiyat `> 1.25·p_ref` olduğunda her iç saha maçında taraftar memnuniyeti −0.3 (sezonda ≈ −4.5).
- **Kombine:** `KombineSayısı = min(0.60·Kap, YerelTaraftar · 0.04 · (Memnuniyet/60) · (p_kombine_ref / p_kombine))`; `p_kombine = ev lig maçı sayısı · p · (1 − indirim)`, varsayılan indirim %30. Kombine sahibi koltukları satılamaz ama kötü sezonda da gelir garantidir.
- **Bilet kategorileri (V0.2):** Kale arkası (%45, fiyat 0.7×), yan tribün (%45, 1.2×), VIP (%3–10, 4×).
- **Otomatik fiyat (angarya azaltma):** Asistan, "doluluk hedefi %90" veya "gelir enbüyükleme" politikasıyla fiyatı her maç için ayarlar.

### O4. Tesis seviyeleri (1–10) ve etkileri

| Tesis | Yükseltme maliyeti (seviye L→L+1) | Süre | Yıllık bakım | Etki (seviye başı) |
|---|---|---|---|---|
| Antrenman tesisi | `0.4 M · 1.45^(L−1) · E` | 6 ay (L ≥ 7: 9 ay) | `0.03 M · 1.40^(L−1)` | Gelişim hızı çarpanı `0.85 + 0.035·L` (L1: 0.885, L10: 1.20); sakatlık riski −%1.5 |
| Gençlik tesisi | `0.3 M · 1.45^(L−1) · E` | 6 ay | `0.02 M · 1.40^(L−1)` | Alım PA ortalaması +1.2 (P3); U18 gelişim +%2 |
| Tıp/rehabilitasyon merkezi | `0.2 M · 1.40^(L−1)` | 4 ay | `0.015 M · 1.35^(L−1)` | Sakatlık süresi −%4; tekrar sakatlanma −%3 (H) |
| Analiz departmanı | `0.15 M · 1.40^(L−1)` | 3 ay | personel maaşı | Rakip raporu doğruluğu (K), maç sonrası "Neden?" raporu ayrıntısı |
| Gençlik scout ağı (bölge) | Bölge açma 0.1–0.6 M | anlık | `0.05–0.3 M`/bölge | Aday havuzu genişliği, yabancı genç oranı (P4) |
| Stadyum konforu | `0.25 M · 1.35^(L−1)` | 3 ay (yaz) | `0.02 M · 1.30^(L−1)` | Maç günü harcama +%4, kombine talebi +%2 |

Örnek: Antrenman tesisi 3 → 4: 0.4 · 1.45² ≈ **0.84 M**; 8 → 9: 0.4 · 1.45⁷ ≈ **5.4 M**. Bakım L9: 0.03 · 1.40⁸ ≈ **0.44 M/yıl**.
- **Bozulma:** Bakım bütçesi kesilirse 2 sezonda 1 seviye kaybedilir.
- **Başlangıç seviyeleri:** Küçük 2–3, orta 5–6, büyük 8–9 (dünya üretimi, `DUNYA.md`).

**Diğer sistemlerle bağ:** M (yatırım/bakım, kredi), R (yönetim onayı; taraftar), J/MAC_MOTORU (atmosfer → ev avantajı girdisi), G (gelişim çarpanı), H (sakatlık), P (alım kalitesi), K (analiz).

**Ekranlar:** Stadyum (kapasite, doluluk geçmişi grafiği, fiyat kaydırıcısı ve "tahmini seyirci/gelir" canlı önizlemesi), Tesisler (seviye kartları, yükseltme maliyet/süre/etki, inşaat zaman çizelgesi), Yatırım karşılaştırma ("4 M ile: tribün mü, antrenman tesisi 2 seviye mi?" — 5 yıllık etki tahmini).

**V0.1 kapsamı:** Tek bilet fiyatı + kombine, esneklik modeli, otomatik fiyat; **yükseltilebilir tek tesis: antrenman tesisi** (seviye 1–10); gençlik ve tıp tesisleri dünya üretimindeki seviyede sabit (formüllere girer, yükseltilemez). Karar testi `SISTEM_ILISKILERI.md` §6.3. **V0.2:** açık tribün genişletme, gençlik/tıp tesisi yükseltme, bilet kategorileri, analiz departmanı. **V0.3:** yeni stadyum, VIP, belediye ortaklığı.

**Riskler:** (1) Tek doğru fiyatın bulunup unutulması → talep çarpanlarının maç maç değişmesi ve otomatik fiyat bunu zaten çözer. (2) Tesis yatırımının "her zaman doğru" olması → bakım maliyeti üstel, yüksek seviye getirisi azalan.

---

## P. Gençlik Akademisi

**Amaç:** Brifin "altyapıdan yıldız yetiştirme" farklılaştırıcısı; küçük kulübün para olmadan rekabete girme yolu. Akademi yatırımı yavaş, belirsiz ama büyük ödüllü olmalı (5–8 yıllık hikâye).

### P1. Oyuncunun kararları
- Akademi bütçesi ve tesis seviyesi talepleri.
- Akademi direktörü ve genç antrenörler (uzmanlık, felsefe).
- Gençlik scout bölgeleri (yerel / komşu ülke / uzak).
- Yıllık alım gününde hangi adaylara profesyonel sözleşme (seçim; kota).
- Genç oynatma (dakika planı), kiralık seçimi, U19/U21 takım takvimi.
- Satış veya tutma (wonderkid ekonomisi, P6).

### P2. Yıllık alım
- **Zaman:** Mart'ın 3. haftası (ülke parametresi). 2 hafta önce "akademi ön raporu" ("bu yıl bir forvet dikkat çekiyor").
- **Aday sayısı:** `N = 8 + round(0.6·GençlikTesisi + 0.4·ScoutBölgeSayısı) ` → küçük (L3, 1 bölge) 10; büyük (L9, 5 bölge) 16.
- **Sözleşme kotası:** Yılda en fazla 8 yeni profesyonel genç (geri kalan bırakılır, YZ kulüplere gider).
- **Yaş:** 15 (%35), 16 (%50), 17 (%15).
- **Pozisyon dağılımı:** Kaleci %8, stoper %16, bek %16, orta saha %32, kanat %14, forvet %14 (ülke kültürü ±%5 kaydırır; ör. "teknik orta saha kültürü").

### P3. Potansiyel (PA) dağılımı (0–100 ölçeği)

`PA ~ N(μ, σ)`, kırpma [20, 98]; `μ = 36 + 1.2·GençlikTesisi + 0.8·GençAntrenörKalitesi(1–10) + ÜlkeYetenekHavuzu(−6…+8) + BölgeBonusu`; `σ = 11`.
Yerel genç yetenek ayrıca **yerel bölge altın nesil** olayıyla (her ülke-şehir için 10 yılda ~1, süre 3 yıl) μ +6.

| Profil | μ | PA ≥ 60 (iyi lig oyuncusu) | PA ≥ 75 (üst düzey) | PA ≥ 85 (dünya yıldızı) | 1 alımda en az 1 PA ≥ 75 olasılığı |
|---|---:|---:|---:|---:|---:|
| Küçük (tesis 3, ant. 3, havuz 0) | 42.0 | %5.1 | %0.13 | <%0.01 | %1.3 (10 aday) |
| Orta (5, 5, +2) | 48.0 | %13.8 | %0.71 | %0.04 | %8.1 (12 aday) |
| Büyük (9, 8, +4) | 57.2 | %40.0 | %5.3 | %0.58 | %58 (16 aday) |

- **Kuyruk düzeltmesi:** Her adayda ayrıca %0.4 "doğal yetenek" sürprizi: PA = max(PA, U(72, 92)) — küçük kulüp için de yılda ≈ %4 şans (10 aday). Kasıtlı: 15 sezonda küçük kulübün en az bir gerçek yıldız çıkarma olasılığı ≈ 1 − 0.96^15 ≈ **%46**.
- **CA başlangıcı:** `CA = PA · U(0.25, 0.45)`.
- **Gizli özellikler:** Profesyonellik, hırs vb. (`OYUNCU_KARAKTERI.md`); akademi direktörünün "kişilik etkisi" profesyonellik ortalamasını ±1.5 (0–20) kaydırır.
- **PA kesin değil:** PA "tavan"dır; gerçekleşme oranı antrenman, dakika, kişilik, sakatlıkla belirlenir (GDD bölüm 1, Sistem G). Ortalama gerçekleşme ~%85, profesyonelliği yüksek ve iyi yönetilen genç %95+.

### P4. Kalite parametreleri

| Parametre | Ölçek | Etki |
|---|---|---|
| Gençlik tesisi | 1–10 | μ +1.2/seviye, aday sayısı, U18 gelişim |
| Genç antrenör kalitesi | 1–10 (personelin genç gelişimi + öğretme özelliği) | μ +0.8/seviye; U18 haftalık gelişim +%2.5/seviye (5 baz) |
| Akademi direktörü felsefesi | Teknik / Fiziksel / Zihinsel / Dengeli | İlgili özellik grubunda başlangıç +%8, diğerlerinde −%3 |
| Scout bölgeleri | Yerel (bedava) + en fazla 6 | Her bölge: aday +0.4, bölgenin yetenek havuzundan çekim; uzak bölge genci uyum riski (Sistem I) |
| Akademi bütçesi | Bakım + genç maaşları | Bütçe < önerilenin %80'i ise μ −2, genç antrenör ayrılma riski |
| Yerel çekim | Kulübün yerel itibarı | Büyük kulüp yakın bölgedeyse küçük kulübün en iyi yerel adayını çalma olasılığı %20 (yerel bağlılık özelliği bunu düşürür) |

### P5. Gelişim yolları: U19 / U21 / kiralık
- 15–17: Akademi antrenmanı (tesis + genç antrenör belirleyici).
- 18+: Maç dakikası en önemli girdi (ARASTIRMA §2). Yıllık hedef **≥ 1.500 dk** uygun seviyede; < 500 dk ise gelişim −%30.
- **Kiralık:** Kulüp seviyesi eşleştirme: `UygunSeviye = |hedef kulüp lig gücü − oyuncu CA| ≤ 10` → gelişim tam; çok yüksek seviye → az dakika riski, çok düşük → gelişim −%15. Kiralık sözleşmesinde **asgari dakika maddesi** (ör. maçların %50'si ilk 11, uyulmazsa geri çağırma hakkı) ve maaş payı.
- **Yerel yetişmiş kuralı:** Kadro kaydında ≥ 6 "kulüpte/ülkede 15–21 yaş arası 3 yıl geçirmiş" oyuncu (V0.2). Akademiye kalıcı talep yaratır.

### P6. Wonderkid ekonomisi
- **Piyasa değeri** (genç için): `Değer = Baz(CA) · PotansiyelPrimi · YaşÇarpanı · İtibarÇarpanı`, `PotansiyelPrimi = 1 + 0.06·max(0, AlgılananPA − CA)` (algılanan PA scout bilgisine bağlı; Sistem D bilgi asimetrisi). 18 yaşında algılanan PA 85, CA 55 bir oyuncu: prim 2.8×.
- **Satış payı / geri alım maddesi:** Satışta %10–30 satış payı veya 2–3 yıl geçerli geri alım bedeli (satış bedeli × 1.5–2.5).
- **Yetiştirme tazminatı (dayanışma):** Her transfer bedelinin **%5**'i, oyuncunun 12–23 yaş arasında kayıtlı olduğu kulüplere yıl başına eşit pay olarak dağıtılır (12–15 yaş yılları yarım ağırlık). Küçük akademi kulübüne kuşaklar boyu gelir.
- **İlk profesyonel sözleşme tazminatı:** Genç, sözleşme yapılmadan başka kulübe giderse eğitim bedeli `0.05–0.5 M · E` (kulübün akademi seviyesine göre).
- **Huzursuzluk:** Hırsı yüksek ve A takımda oynamayan wonderkid 12 ayda "transfer talebi" (Sistem I); büyük kulüp ilgisi basında haber (S).
- **Akademi ürünü bonusu:** Kendi akademisinden A takımda ≥ 50 maç oynayan oyuncu: taraftar memnuniyeti +3 (bir kerelik), satışında memnuniyet −5 (sadakat bağı); kulüp itibarı "akademi itibarı" alt skoru +2.

### P7. Akademi itibarı
Ayrı alt skor (0–100), son 10 yılda A takıma çıkan + satılan akademi oyuncularının toplam değerine göre. Etkisi: üst düzey yerel adayların kulübü seçme eğilimi (+%1 μ / 20 puan) ve yetiştirme tazminatı ilgisi. Küçük kulübün **"yetenek fabrikası"** kimliği büyük kulüplere karşı gerçek bir rekabet avantajıdır.

**Diğer sistemlerle bağ:** G (gelişim), B (kadro, U19/U21), C (kiralık, satış, ilk sözleşme), D (scout bilgi asimetrisi), O (tesis), M (gider, satış kârı, yetiştirme tazminatı), N (akademi sponsor maddesi), R (taraftar akademi sevgisi, yönetim hedefi "yılda 1 genç A takıma"), I (genç–mentor ilişkisi), `OYUNCU_KARAKTERI.md` (gizli özellikler), `DUNYA.md` (nesil üretimi; oyuncu yokken de akademiler çalışır).

**Ekranlar:** Akademi panosu (alım takvimi, bütçe, tesis, direktör), alım günü ekranı (adaylar, scout aralıklı PA tahmini "★★★–★★★★★", sözleşme kotası), genç gelişim izleyici (CA eğrisi, dakika hedef çubuğu), kiralıktaki oyuncular (dakika, puan, gelişim; geri çağırma).

**V0.1 kapsamı:** Yıllık alım (N formülü; kota yılda en fazla 4), PA dağılımı + kuyruk sürprizi, gençlik tesisi (sabit) + genç antrenör kalitesi, kiralık (basit, asgari dakika yok). Akademi oyuncuları A takım kayıt sayısına girmez (≈ 60 kişilik serbest/akademi havuzunun parçası, K8). **V0.2:** U19 takımı, yetiştirme tazminatı, scout bölgeleri, felsefe, akademi itibarı, yerel yetişmiş kuralı. **V0.5 [SÜRÜM ÇELİŞKİSİ: `YOL_HARITASI.md` §4'te derin akademi ve kiralık ağları V0.6]:** derin akademi (U19 ligi, kiralık ağları).

**Riskler:** (1) Akademi tek baskın strateji olursa transfer önemsizleşir — μ farkları ve gerçekleşme oranı ile sınırlı; denge testinde "akademi yüzdesi" şampiyon kadrolarında %20–40 hedefi. (2) Dünya oyuncu enflasyonu: yeni nesil sayısı ≥ emeklilik sayısı olmalı (`DUNYA.md` nüfus dengesi). (3) Bilgi asimetrisi gizli PA'yı oyuncuya sızdırmamalı (aralık göster).

---

## R. Yönetim Kurulu ve Taraftar

**Amaç:** TD'nin hesap verdiği iki güç: **yönetim** (hedef, bütçe, kovulma) ve **taraftar** (memnuniyet, baskı, atmosfer). Beklenti yönetimi oyunun bir parçası: hedef pazarlığı ve iletişim.

### R1. Oyuncunun kararları
- Sezon başı **hedef pazarlığı** (beklentiyi bir kademe aşağı/yukarı çekmeye çalışma; güven bedeli).
- Bütçe, tesis, personel, kredi talepleri.
- Kulüp felsefesine uyum (gençlere şans, hücum futbolu, yerli oyuncu vb.).
- Taraftara yönelik: bilet fiyatı (O), yıldız satışı, oyun tarzı, basın tonu (S).

### R2. Yönetim profilleri

| Profil | Sabır | Hedef tipi | MİK tutumu | Bütçe eğilimi | Kovulma eşiği kayması |
|---|---|---|---|---|---|
| Üye kulübü (taraftar seçimli) | Orta | Sportif + taraftar | Katı | Muhafazakâr (maaş/gelir hedef %60) | Taraftar memnuniyeti ağırlığı ×2 |
| Kâr odaklı sahip | Yüksek | Finansal + satış | Katı | Düşük, satış payı %40 | Finansal başarısızlıkta hızlı |
| Hırslı zengin sahip | Düşük | Kupa | Esnek (sermaye katkısı) | Yüksek, %70 + sermaye | −10 (daha kolay kovar) |
| Topluluk/yerel sahip | Yüksek | Gençlik + istikrar | Orta | Orta | Akademi hedefi zorunlu |

### R3. Hedefler
- **Zorunlu** (1–2): ör. "1. ligde kal", "ilk 6".
- **Tercih edilen** (2–3): kupa çeyrek finali, maaş/gelir ≤ %65, 2 akademi oyuncusuna ≥ 1.000 dk, hücum futbolu (maç başı ≥ 12 şut).
- **Beklenen sıra** = dünya güç sıralaması (kadro gücü, `DUNYA.md`) + profil kayması. Medya tahmini (S) ile birlikte gösterilir.
- **Pazarlık:** Hedefi 1 kademe düşürme talebi kabul olasılığı `σ((Güven − 60)/10)`; reddedilirse güven −3, kabulde başlangıç güveni −2 ("çekingen TD" algısı); yükseltme önerisi güven +3, tutturulursa ek +5.
- **Uzun vadeli vizyon (3–5 yıl):** "3 sezonda 1. lige yüksel", "5 sezonda kıta turnuvası"; ara kilometre taşı kaçırılınca güven −5.

### R4. Güven (0–100)

`Güven = 0.40·Sonuç + 0.20·Finans + 0.15·Felsefe + 0.10·Gençlik + 0.15·Taraftar` (bileşenler 0–100; profil ağırlıkları ±%50 değiştirir)

| Bileşen | Hesap | Güncelleme |
|---|---|---|
| Sonuç | Beklenen puan vs gerçek puan (son 10 maç EMA, α = 0.2) + kupa | Her maç |
| Finans | Maaş/gelir, nakit tamponu, MİK durumu | Aylık |
| Felsefe | Hedeflenen oyun tarzı göstergeleri (şut, topa sahip olma, yerli dakikası) | Aylık |
| Gençlik | Akademi oyuncularının dakikası, satış kârı | Aylık |
| Taraftar | R6 memnuniyeti | Haftalık |

**Kovulma kuralı:**

| Durum | Tetik | Sonuç |
|---|---|---|
| Koruma | Göreve gelişten itibaren ilk 10 resmi maç | Güven < 5 olmadıkça kovulmaz |
| Uyarı | Güven < 30 | Gelen kutusu: "Yönetim endişeli" |
| Ültimatom | Güven < 18 | Sonraki 5 maçta ≥ 7 puan (veya kupa turu) |
| Kovulma | Ültimatom başarısız **veya** güven < 8 **veya** sezon sonu zorunlu hedef kaçırıldı | Sezon sonu kovulma olasılığı: hedef 1 kademe kaçırıldıysa %35–60 (profil), 2+ kademe %80–95 |
| Tazminat | Kalan sözleşme maaşının %50'si (TD sözleşme maddesine göre) | A sistemi: TD itibarı −, "kovuldu" kaydı |
| İstifa | TD istediği zaman | Tazminat yok; itibar kaybı kovulmadan daha az (kriz anında) |

### R5. Bütçe ve tesis talepleri
`P(kabul) = σ( (Güven − 50)/12 + 3·FinansalMarj − 2·TalepOranı − 0.7·SonRedSayısı(12 ay) + 0.5·[son 5 maç ≥ 10 puan] )`
- `FinansalMarj` = (projeksiyon fazlası / faaliyet geliri), `TalepOranı` = (talep / mevcut bütçe).
- Ret: güven −2 (aynı talebi 3 ay içinde tekrarlamak −5). Kabul edilmiş talep sonrası hedef sıkılaşabilir (+1 kademe olasılığı %25).
- Talep penceresi: ayda 1 talep (angarya ve spam önleme).

### R6. Taraftar

| Değişken | Açıklama | Başlangıç / güncelleme |
|---|---|---|
| Yerel taraftar | Şehir nüfusu payı | Küçük 45 B, orta 200 B, büyük 400 B |
| Uzak taraftar | Ülke/dünya geneli | Küçük 15 B, orta 100 B, büyük 1.4 M |
| Memnuniyet (0–100) | Haftalık güncelleme | Başlangıç 60 |
| Sadakat (0–100) | Kötü sonuçlara dayanıklılık; tarihçe ile yavaş artar | Köklü kulüp 70–90 |

**Memnuniyet haftalık değişimi:** `Δ = 2.0·(Puan − BeklenenPuan) + 0.8·OyunTarzıUyumu + Derbi(±4) + Fiyat cezası (O3) + Olaylar` ve 60'a doğru haftalık %3 geri çekilme. Olaylar: yıldız satışı −3…−8 (oyuncunun taraftar sevgisine göre), akademi oyuncusunun ilk golü +1, kupa +5…+15, düşme −20 (sadakat ile yumuşatılır: `× (1 − Sadakat/200)`).

**Taraftar tabanı büyümesi (sezon sonu):**
- `Δ Yerel% = 0.5 + 3.0·SürprizBaşarı + 1.5·[kupa] + 2.0·[yükselme] − 3.0·[düşme]` (sürpriz = (beklenen sıra − gerçek sıra)/takım sayısı; tavan ±%8/sezon, şehir nüfusunun %25'i üst sınır).
- `Δ Uzak% = 6·Δİtibar/10 + 4·[kıta son 16] + YıldızEtkisi(0–5)`; tavan %25/sezon.
- 15 sezonluk hikâye kontrolü: Küçük (60 B toplam) kulüp istikrarlı başarıyla 15 sezonda ≈ 500 B–1 M toplam taraftara ulaşabilir (büyük kulüp ölçeğinin %30–55'i; itibar ve kıta başarısı ile tamamlanır).

**Taraftar baskısı:** Memnuniyet < 30 → protesto olayları (maç günü: atmosfer −0.15, ev avantajı düşer; yönetim güveni Taraftar bileşeni sert düşer). < 15 ve üye kulübü profili → **olağanüstü genel kurul** riski (%20/ay): yönetim değişir, TD güveni 40'a sıfırlanır ve yeni hedef.

### R7. Atmosfer
`Atmosfer = Doluluk^0.7 · (0.5 + Memnuniyet/200) · TribünÇarpanı(açık 1.0, kapalı 1.1) · M_önem^0.5`, 0–1'e kırpılır.
**MAC_MOTORU.md girdisi:** atmosfer ±%15 yalnız ev avantajı h üzerindeki ara ölçeklemedir; K4 birleşik oyuncu/bağlam tavanı M_toplam 0,90–1,10'a eklenmez. Seyirci etkisi ayrıca yalnız h içinde sayılır; ayrı maç çarpanı uygulanmaz (çift sayım yok). K3 temel ev avantajı h=0,20 (≈+0,3 gol, ≈+45 Elo); atmosfer bu ev avantajını h bileşeni içinde sınırlar, K11 sonuç bantlarını değiştirmez. Kalibrasyon hedefi: lig ortalaması ev galibiyet %43–49.

### R8. Kulüp itibarı (0–100)
`İtibar_yeni = İtibar + 0.15·(PerformansPuanı − İtibar)`, sezon sonu; `PerformansPuanı = LigSeviyeTabanı + SıraBonusu + Kupa + Kıta` (örn. Ülke-1 1. lig şampiyonu ≈ 72, kıta yarı finali +15).
- Tarihsel taban: `İtibar ≥ 0.5 · max(İtibar, son 20 sezon)` → büyük kulüp çöküşü yavaş.
- 25'ten başlayan kulüp her sezon 95 performans gösterse: 10 sezonda ≈ 81, 15 sezonda ≈ 89 → "küçükten dünyanın en büyüğüne" 15–20 sezonluk eğri.

**Diğer sistemlerle bağ:** A (kovulma, TD itibarı, iş teklifleri), M (bütçe), O (bilet, atmosfer, tesis onayı), N (ticari güç), P (felsefe/gençlik), S (basın tonu → güven/memnuniyet), L (hedefler), I (oyuncu moral – taraftar baskısı), MAC_MOTORU (ev avantajı).

**Ekranlar:** Yönetim (güven göstergesi + bileşen çubukları, hedefler, vizyon zaman çizelgesi, talep formu), Taraftar (memnuniyet trendi, segment haritası, "taraftar ne istiyor" 3 madde), Kulüp profili (itibar geçmişi, tarihçe).

**V0.1 kapsamı:** 2 profil (Üye kulübü, Kâr odaklı), zorunlu (1) + tercih (1–2) hedefleri, güven formülü, kovulma kuralları, memnuniyet + taraftar tabanı büyümesi, atmosfer → ev avantajı (h ölçeklemesi, R7), itibar güncellemesi. **V0.2:** bütçe/tesis talebi, vizyon planı, genel kurul, protesto olayları.

**Riskler:** (1) Kovulmanın keyfi görünmesi → her güven değişiminin nedeni okunabilir (tıklanınca olay listesi). (2) Hedef pazarlığının sömürülmesi (sürekli düşür) → başlangıç güveni bedeli ve "çekingen TD" etiketi TD itibarına yansır. (3) Atmosfer ev avantajını abartırsa kalibrasyon bozulur → atmosferin h içindeki ölçeklemesi ±%15; K4 M_toplam tavanı 0,90–1,10 olarak ayrı uygulanır.

---

## S. Medya ve Basın

**Amaç:** Brifteki "basın toplantısı" sistemini **angarya olmadan** sunmak: kısa, anlamlı, etkisi görünür kararlar. ARASTIRMA §5: ayrı basın ekranı angarya → **gelen kutusunda hızlı yanıt**.

### S1. Oyuncunun kararları
- Hızlı yanıt kartlarında ton seçimi (3 seçenek + "asistan yanıtlasın").
- Söz verme (oyuncuya dakika, taraftara hedef) — tutulursa güven, bozulursa öfke (Sistem I).
- Rakip TD'ye karşı psikolojik oyun (kışkırtma / övgü).
- Basın politikası (otomatik mod): "sakin", "koruyucu" (oyuncularını savun), "iddialı".

### S2. Hızlı yanıt mekaniği

| Kural | Değer |
|---|---|
| Biçim | Gelen kutusunda tek kart: 1 soru, 3 ton düğmesi (Sakin / İddialı / Koruyucu-Eleştirel), "Atla" |
| Sıklık | Maç öncesi: yalnız büyük maçlar (derbi, kupa yarı final+, kıta, şampiyonluk/düşme yarışı) — sezonda ≈ 8–12; maç sonrası: her maç 1 kart (isteğe bağlı) |
| Süre hedefi | Haftada ≤ 10 saniye etkileşim |
| Atlama cezası | Yok (asistan "Sakin" ton seçer); büyük maçta medya ilişkisi −1 |
| Tam basın toplantısı | İsteğe bağlı (3–5 soru) — sezon başı, yeni TD, kriz anı |

### S3. Etkiler (tek kart için, başlangıç değerleri)

| Ton | Takım morali (0–20) | Hedef oyuncu morali | Yönetim güveni | Taraftar memnuniyeti | Medya ilişkisi | Rakip etkisi |
|---|---|---|---|---|---|---|
| Sakin | 0 | 0 | 0 | 0 | +1 | 0 |
| İddialı | +0.3 (liderler +0.5) | +0.5 | +1 kazanırsa / −2 kaybederse | +1 / −2 | 0 | Rakip motivasyonu +%1 güç (maç), K |
| Koruyucu | +0.2 | +0.8 (eleştirilen oyuncu) | 0 | −0.5 (kötü sonuç sonrası) | −1 | 0 |
| Eleştirel (oyuncu/hakem) | −0.3 (hedef −1.0; "baskı altında hata" özelliğinde −1.5) | −1.0 | +0.5 (profil: kâr odaklı 0) | +0.5 | −1; hakem eleştirisi %10 olasılıkla disiplin cezası 10–50 B kr | 0 |

- **Kişilik filtresi:** Etkiler oyuncu kişiliğiyle çarpılır (`OYUNCU_KARAKTERI.md`): profesyonelliği yüksek → etki ×0.6; duygusal/değişken → ×1.4.
- **Azalan etki:** Aynı ton art arda 3 kez → etki ×0.5 (tekrarlanan söylem anlamını yitirir).
- **Söz verme:** "Bu oyuncu daha çok oynayacak" → 6 hafta içinde dakika ≥ %50; tutulmazsa oyuncu morali −3 ve TD'ye güven (I) −; tutulursa +1.5.

### S4. Medya ilişkisi ve haber akışı
- Medya ilişkisi (0–100): Düşükse söylenti ve olumsuz haber oranı artar (`%10 + 0.3·(50 − ilişki)` bazlı), yönetim güvenine aylık −1 baskı (ilişki < 25).
- **Medya tahmini:** Sezon başı sıra tahmini (güç sıralaması + gürültü ±2), "sürpriz başarı" ölçütü olarak R ve T'de kullanılır.
- **Haberler:** Transfer söylentileri (C ile bağ: söylenti oyuncunun huzursuzluğunu artırabilir), kriz haberleri (M), sponsor krizi (N), akademi parlayan yıldız (P). Haber metinleri **kendi şablon kütüphanemizden** prosedürel üretilir (TELIF).

### S5. Angarya azaltma (tüm kulüp sistemleri için)

| Angarya | Çözüm | Sistem |
|---|---|---|
| Basın toplantısı | Tek kart, otomatik politika | S |
| Bilet fiyatı her maç | Otomatik fiyat politikası | O |
| Sponsor yenileme | Yılda 2 karar anı, asistan önerisi | N |
| Bütçe/MİK takibi | Gelen kutusu eşik uyarıları, tek satır finans özeti | M |
| Akademi alımı | Asistan sıralaması + "önerileri kabul et" | P |
| Personel sözleşmeleri | Toplu yenileme, otomatik yenile kuralı | A/B (bölüm 1) |
| Sezon sonu | Tek "sezon raporu" akışı, 5 ekran (T) | T |

Kural: Her ekran "kararı devret" seçeneği taşır; devredilen kararların sonucu sezon raporunda "asistan kararları" başlığında listelenir (şeffaflık).

**Diğer sistemlerle bağ:** I (moral, söz), R (güven, memnuniyet), K (rakip motivasyonu), C (söylenti), M/N/P (haberler), A (TD medya profili → iş teklifleri).

**Ekranlar:** Gelen kutusu hızlı yanıt kartı; haber akışı (filtreli); isteğe bağlı tam basın toplantısı modalı; medya ilişkisi göstergesi (kulüp profili altında).

**V0.1 kapsamı:** Maç sonrası hızlı yanıt kartı (3 ton), azalan etki, kişilik filtresi, medya tahmini, basit haber akışı (sonuç, transfer). Söz verme, hakem cezası, tam basın toplantısı, söylenti: V0.2.

**Riskler:** (1) Etkiler çok küçükse sistem anlamsız, çok büyükse "doğru cevabı ezberle" → kişilik filtresi ve azalan etki çeşitlilik sağlar; denge testinde tek ton stratejisinin avantajı ≤ %1 puan/sezon. (2) Metin tekrarı → şablon havuzu her soru tipi için ≥ 8 varyasyon.

---

## T. Sezon Sonu Değerlendirme ve Ödüller

**Amaç:** Sezonu anlamlandırmak ("neden böyle oldu?"), uzun dönem hikâyeyi kaydetmek (tarihçe, rekorlar, onur listesi) ve dünyanın oyuncu yokken de yaşadığını göstermek.

### T1. Oyuncunun kararları
- Yönetim değerlendirmesi sonrası: sözleşme uzatma görüşmesi / iş tekliflerini değerlendirme / istifa.
- Sezon raporundan "gelecek sezon odakları" seçimi (en fazla 3 odak; asistan ve yönetimle paylaşılır, yönetim hedeflerine bağlanabilir).
- Ödül adaylarını yalnızca izler (oy kullanmaz).

### T2. Sezon sonu akışı (5 ekran, ≤ 2 dakika)

| Sıra | Ekran | İçerik |
|---|---|---|
| 1 | Sezon özeti | Sıralama, kupalar, hedef karşılaştırması, medya tahminine göre sapma |
| 2 | "Neden?" raporu | En etkili 5 etken: taktik verimi (xG farkı), sakatlık kayıp dakikası, form grafiği, rakip karşı önlemleri (K), finansal kısıt; `MAC_MOTORU.md` istatistiklerinden |
| 3 | Yönetim değerlendirmesi | Güven bileşenleri, karar (devam/uyarı/kovulma), yeni sezon hedef taslağı |
| 4 | Kadro ve gelişim | En çok gelişen 5, düşüş yaşayan 5, emeklilik ilanları, sözleşmesi bitenler, akademiden çıkanlar |
| 5 | Ödüller ve tarihçe | Lig/ülke/kıta ödülleri, kulüp rekorları, onur listesine girenler |

### T3. Ödül listesi (çalışma adları; nihai adlar TELIF denetimli)

| Kapsam | Ödül | Ölçüt |
|---|---|---|
| Lig | Şampiyon, gol kralı, asist kralı | İstatistik; eşitlikte daha az dakika |
| Lig | En iyi kaleci | Gol yememe + kurtarış yüzdesi (≥ %50 dakika) |
| Lig | Yılın oyuncusu | Oy formülü (T4) |
| Lig | Yılın genç oyuncusu | ≤ 21 yaş, oy formülü |
| Lig | Yılın TD'si | Beklentiye göre sürpriz + kupa (T4) |
| Lig | Sezonun 11'i | Pozisyon başı en yüksek oy (4-3-3 kalıbı) |
| Lig | Ayın oyuncusu / ayın TD'si | Aylık (S ile haber, R güven +1) |
| Ülke | Yılın oyuncusu (tüm ligler) | Lig ödüllerinden ağırlıklı |
| Kıta | Turnuvanın oyuncusu, gol kralı | |
| Dünya | **Dünya yılın oyuncusu ödülü** (çalışma adı: "Dünya Yıldızı Ödülü"), ilk 30 listesi | Oy formülü + kıta/ülke ağırlığı |
| Dünya | Dünyanın en iyi genç oyuncusu (≤ 21), en iyi TD | |
| Kulüp | Kulübün sezon oyuncusu (taraftar oyu), akademi oyuncusu ödülü | Taraftar oyu: puan + sevgi + akademi bonusu |
| Fair-play | Fair-play takımı | L4 fair-play puanı |

### T4. Oy formülleri

`OyuncuOyu = 0.40·z(ortalama maç puanı) + 0.25·z(pozisyon ağırlıklı katkı) + 0.20·TakımBaşarısı + 0.10·BüyükMaç + 0.05·Görünürlük + N(0, 0.15)`
- Pozisyon ağırlıklı katkı: forvet (gol×1.0, asist×0.6, xG+xA), orta saha (asist, anahtar pas, top kazanma), defans (top kazanma, ikili mücadele, gol yememe), kaleci (kurtarış yüzdesi, gol önleme).
- Uygunluk: lig dakikasının ≥ %50'si.
- Görünürlük = kulüp itibarı (büyük kulüp yanlılığı **kasıtlı ama sınırlı**: %5).
- Jüri gürültüsü `N(0, 0.15)` → ödüller tartışmalı ama makul.

`TDOyu = 0.45·(Medya tahmin sırası − Gerçek sıra)/n + 0.30·Kupa + 0.15·Oyun tarzı (xG farkı) + 0.10·Gençlik dakikası`
→ Küçük kulübü 5. sıraya taşıyan TD, büyük kulübü şampiyon yapan TD'yi geçebilir.

**Ödül etkileri:** Oyuncu piyasa değeri +%5–15 (dünya ödülü ilk 3: +%25), maaş beklentisi +%5–10, moral +2; TD itibarı (A): yılın TD'si +4, ayın TD'si +0.5; kulüp itibarı: ödül alan oyuncu sayısı × 0.3 (sezon sonu performans puanına ek).

### T5. Kariyer istatistikleri ve tarihçe

| Kayıt | Ayrıntı | Saklama (bkz. `VERI_MODELI.md`) |
|---|---|---|
| Oyuncu sezon satırı | Kulüp, yarışma, maç, ilk 11, dakika, gol, asist, xG, xA, ortalama puan, kart, sakatlık günü, piyasa değeri | Sezon başı tek satır/yarışma; maç ayrıntısı 2 sezon sonra özetlenir |
| Oyuncu kariyer özeti | Toplamlar, kupalar, ödüller, transfer geçmişi (bedel) | Kalıcı |
| TD kariyeri | Kulüpler, maç, G/B/M, kupa, kovulma/istifa, itibar eğrisi, akademiden A takıma çıkan sayısı, net transfer harcaması, satış kârı | Kalıcı |
| Kulüp tarihçesi | Her sezon: lig, sıra, puan, kupa sonucu, en golcü, seyirci ortalaması, gelir, TD | Kalıcı (sezon başı ~200 bayt) |
| Lig tarihçesi | Şampiyon, yükselen/düşen, gol kralı, rekorlar | Kalıcı |
| Rekorlar | Kulüp/lig: en büyük galibiyet, en uzun yenilmezlik, sezon gol rekoru, en pahalı transfer, en genç golcü | Olay anında güncellenir; kırılınca haber (S) |

### T6. Onur listesi (Hall of Fame)

**Kulüp efsaneleri:** Kulüpte ≥ 250 resmi maç **veya** ≥ 8 sezon + en az bir büyük kupa **veya** ≥ 100 gol. Etki: emekliliğinde kulüpte personel olma teklifi (genç antrenör/akademi direktörü; ilişki bonusu), taraftar sevgisi kalıcı.

**Dünya onur listesi** (emeklilikten 1 sezon sonra değerlendirilir):
`OnurPuanı = maç/60 + 3·ligŞampiyonluğu + 2·ulusalKupa + 6·kıtaŞampiyonluğu + 5·dünyaÖdülü(ilk 3: 2) + 2·ligYılınOyuncusu + 1.5·golKrallığı + 0.5·sezonun11'i`
Eşik **≥ 30** (beklenen: dünya nüfusunun ~%0.5'i). TD onur listesi: `kupa ağırlıklı + itibar zirvesi + kulüp yükseltme bonusu (+4/kademe)`; eşik ≥ 25.

**Diğer sistemlerle bağ:** A (TD itibarı, iş teklifleri), R (değerlendirme), C (piyasa değeri/maaş beklentisi), I (moral), P (akademi ödülü), S (haber), L (tarihçe), `DUNYA.md` (emeklilik, nesil), `VERI_MODELI.md` (tarihçe sıkıştırma), `MIMARI.md` (sezon sonu işleme sırası).

**Ekranlar:** Sezon raporu akışı (5 ekran), ödül töreni ekranı (hızlı, liste), oyuncu/TD kariyer sayfası, kulüp müzesi (tarihçe zaman çizelgesi, kupa dolabı, efsaneler), lig/dünya rekor kitabı, onur listesi.

**V0.1 kapsamı:** 5 ekranlı sezon sonu akışı (kıta/dünya hariç), lig ödülleri (şampiyon, gol/asist kralı, yılın oyuncusu, genç, TD, sezonun 11'i), kariyer istatistikleri, kulüp/lig tarihçesi, temel rekorlar. Dünya ödülleri ve onur listesi: V0.3.

**Riskler:** (1) Uzun dönem kayıt boyutu → sezon başı özet satırları; 20 sezon hedefi `VERI_MODELI.md`'de. (2) "Neden?" raporunun yanlış nedensellik kurması → yalnız ölçülmüş katkılar (xG, kayıp dakika) kullanılır, yorum dili temkinli.

---

## Ek ilkeler: Ekonomi sürdürülebilirliği ve para–başarı kısır döngüsünü kırmak

**Sorun:** Para → iyi oyuncu → başarı → daha çok para. Türün en çok şikâyet edilen yanlarından biri (ARASTIRMA §4, §6: "küçük ligler asla yükselemez"). Hedefimiz brifin vaadi: **küçük kulüpten dünyanın en büyüklerinden birine**, ama "para bastı, kazandı" ile değil; **taktik + yetiştirme + akıllı yönetim** ile.

### E1. Döngü kırıcı mekanizmalar (tasarım envanteri)

| # | Mekanizma | Nerede | Etkisi | Başlangıç parametresi |
|---|---|---|---|---|
| 1 | Yayın havuzu **eşit payı** ve üst/alt oran tavanı | M3 | Lig içi gelir farkını sınırlar | a = 0.50, tavan 1.8× |
| 2 | **Dayanışma** ve **paraşüt** | M3 | Alt lige nefes; düşen kulüp çökmeden yeniden kurulur | %4; %50/%25 |
| 3 | **MİK** (harcama ≤ gelir + sınırlı zarar) | M7 | Zengin sahip bile sınırsız harcayamaz; büyüme kazanılmalı | Zarar %10 + sermaye %10 |
| 4 | **Azalan getiri**: kalite arttıkça maaş üstel artar | C (bölüm 1) | Aynı para ile marjinal güç kazancı büyük kulüpte daha az | Maaş ∝ e^(0.07·CA) (bölüm 1'de nihai) |
| 5 | **Kadro sınırı** ve yerel yetişmiş kuralı | B / P5 | Yıldız istiflemek mümkün değil | Kadro V0.1: 20–24 (ort. 22), V0.3+: 23–28 (`DUNYA.md` §3); V0.1 kayıt tavanı 25; ≥ 6 yerel (V0.2) |
| 6 | **Yedek yıldız huzursuzluğu** | I (bölüm 1) | Büyük kadronun yönetim maliyeti | Oynama süresi beklentisi |
| 7 | **Taktik ve maç motoru güç farkını sıkıştırır** | `MAC_MOTORU.md`, `TAKTIK.md` | Daha zayıf ama iyi kurulmuş takım şans bulur; ama güç farkı büyüdükçe sürpriz **nadirdir** (K11) | Hedef: lig favorisinin **sezon ortalaması** tek maç galibiyet olasılığı %55–70 (tüm rakiplere karşı). Tek maç bantları KARARLAR K3: nötr saha Elo +200 → %60–63; Elo +400 → %78–82, zayıfın galibiyeti %5–10. İyi taktik/uyum ≈ +0.15–0.30 gol farkı/maç; sıkıştırma kuyruğu bu bantların dışına itmez |
| 8 | **Rakip YZ karşı önlemi** | K | Tek baskın taktik yok; büyük kulüp de okunur | Tavan %6 |
| 9 | **Akademi kuyruk sürprizi** ve yerel altın nesil | P3 | Küçük kulüp de yıldız çıkarabilir | %0.4/aday; 10 yılda ~1 altın nesil |
| 10 | **Yetiştirme tazminatı** + satış payı + akademi defter değeri 0 | P6 / M5 | Yetiştirmek kâr; küçük kulüp büyüklerin harcamasından pay alır | %5 dayanışma |
| 11 | **Sabit kıta ödülü** | L8 | Küçük ülke kulübü için dönüştürücü gelir | Grup katılımı 15 M (herkes için aynı) |
| 12 | **Kupada alt lig ev sahibi** + gişe paylaşımı | L6 | Sürpriz ve gelir fırsatı | 45/45/10 |
| 13 | **Beklenti yükü**: büyük kulüpte sabırsız yönetim, yüksek taraftar beklentisi | R | Büyük kulübün TD'si sık değişir → YZ büyük kulüpler istikrarsızlaşabilir | Hırslı sahip kovulma eşiği −10 |
| 14 | **Yaşlanma ve sözleşme bitişi** | `DUNYA.md` / C | Yıldızlar sonsuza dek kalmaz; serbest kalan oyuncuyu küçük kulüp de alabilir | Yaş eğrisi bölüm 1 |
| 15 | **Göreli maaş beklentisi**: oyuncu, ligin gelir dağılımındaki kulüp yüzdeliğine göre maaş ister | C / M | Küçük ligde maaşlar yerel gelirle uyumlu kalır | Bölüm 1 |
| 16 | **Bilgi asimetrisi** (scout) | D | Para değil bilgi avantajı: iyi scout ağı ucuz yetenek bulur | Bölüm 1 |
| 17 | **Büyük kulübün iç sürtünmesi**: yıldız egoları, kimya (uyumlu oyuncular performansı artırır) | I | Uyumlu orta kadro, uyumsuz yıldız kadroyu yenebilir | Kimya/uyum etkisi ±%4 (0.96–1.04); tüm bağlam çarpanları birlikte 0.90–1.10 tavanında (KARARLAR K4; eski ±%5 geçersiz) |

> **Denge kuralı:** Kırıcıların hiçbiri "lastik bant" (öndekini keyfî yavaşlatma) değildir; hepsi **gerçek futbol ekonomisinden** esinlenen ve oyuncunun da faydalanabileceği/maruz kalacağı kurallardır. YZ kulüpler aynı kurallara tabidir.

### E2. Küçükten büyüğe beklenen yol (tasarım hedefi, 15–20 sezon)

| Evre | Sezon | Kulüp ölçeği | Ana kaldıraç | Ana risk |
|---|---|---|---|---|
| 1. Hayatta kal | 1–3 | Gelir 4–6 M, itibar 25–35 | Taktik verim, serbest/kiralık oyuncu, akademi ilk alımları, ucuz scout | Düşme, nakit krizi |
| 2. Yüksel | 3–6 | 1. lig, gelir 15–30 M | Yayın sıçraması (×10), ilk akademi satışı, tesis L5 | Paraşütsüz geri düşüş; maaş patlaması |
| 3. Yerleş | 6–10 | 1. lig ilk 6, gelir 30–60 M, itibar 55–65 | Kupa, kıta ön eleme, stadyum genişletme, sponsor yeniden fiyatlama | MİK, kadro yaşlanması |
| 4. Kıta | 10–15 | Kıta grup aşaması, gelir 60–150 M | Kıta ödülü + uzak taraftar, akademi itibarı, wonderkid satışı | Büyük kulüplerin yıldızlarını çalması |
| 5. Dev | 15–20 | Gelir 150–400 M, itibar 85–92 | Yeni stadyum, küresel taraftar, cazibe | Beklenti yükü, kovulma |

Not: Ülke-1 gibi küçük bir ülkeden "dünyanın en büyüğü" olmak, lig yayın havuzu sınırlı olduğundan **kıta başarısı ve ticari büyüme** ile mümkündür; havuz yenilemesi (M3) başarılı ligi de zamanla büyütür. Alternatif yol: TD kariyeri (A) ile büyük kulübe geçmek — iki yol da geçerli.

### E3. Para kaynakları ve yutakları (dünya para dengesi)

| Kaynak (dünyaya giren para) | Yutak (dünyadan çıkan para) |
|---|---|
| Yayın havuzları, sponsorluk, ticari, bilet/kombine, kıta ödülleri, federasyon primleri | Maaşlar (oyuncu + personel), tesis/stadyum inşaat + bakım, faiz, operasyon, cezalar, menajer ücretleri, akademi |
| **Transfer bedelleri dünyaya para eklemez** (kulüpler arası transfer; yetiştirme tazminatı da öyle) | İflas tasfiyesinde silinen borç (alacaklı tarafı dünya dışı bankalar) |

İlke: Dünyaya giren para = kulüp faaliyet gelirleri; **toplam kulüp nakdi** uzun vadede `enflasyon` hızında büyümeli, patlamamalı.

### E4. Enflasyon ve otomatik dengeleyiciler
- **Hedef:** Dünya ortalama maaş ve transfer bedelleri sezon başı **%2–4** artış.
- **Maaş endeksi:** Oyuncu maaş beklentileri, ülke faaliyet gelirlerinin 3 sezonluk ortalama değişimiyle güncellenir (ne sabit ne serbest).
- **Yayın havuzu yenileme** enflasyon + lig katsayısı değişimi ile (M3).
- **Fiyat endeksi E** ülke ekonomisi olaylarıyla (`DUNYA.md`, 10 yılda ±%15 sınırlı) değişir.
- **Dengeleyici:** Dünya toplam kulüp nakdi 3 sezon üst üste hedef bandın %25 üstündeyse YZ kulüplerin transfer risk iştahı ve sponsor teklifi çarpanı %5 düşer; altındaysa %5 artar (oyuncuya da aynı şekilde uygulanır, görünür "piyasa durumu" göstergesiyle).

### E5. Sürdürülebilirlik ölçütleri (20 sezonluk bot simülasyonu testi)

| Ölçüt | Hedef aralık | Ölçüm |
|---|---|---|
| 1. lig farklı şampiyon sayısı (20 sezon) | ≥ 5 | Lig tarihçesi |
| En çok şampiyonluk payı (tek kulüp) | ≤ %45 | Lig tarihçesi |
| Lig içi gelir Gini katsayısı | 0.25–0.45 | Sezon sonu |
| Yükselip 2 sezon kalan kulüp oranı | %35–60 | Tarihçe |
| İtibarı 20 sezonda ≥ +25 artan kulüp (dünyada) | ≥ 2 | Kulüp tarihçesi |
| Yıllık yönetimsel müdahale (V0.1: 24 kulüplük dünya, K8; eski "30 kulüp" başına 0.1–0.5 ölçeğinden orantılı) | 0.08–0.4 / sezon | Olay günlüğü |
| Kasası eksi kulüp oranı (herhangi bir an) | %5–15 | Aylık |
| Ortalama maaş artışı | %2–4 / sezon | Endeks |
| Şampiyon kadrosunda akademi oyuncusu dakika payı | %10–35 | Maç istatistikleri |
| "Para gücü sırası" ile final sırası korelasyonu (Spearman) | 0.55–0.75 | Sezon sonu (1.0 = para her şey; 0 = rastgele) |
| Oyuncu-benzeri bot (iyi taktik + akademi stratejisi) küçük kulüpten 15 sezonda 1. lig ilk 3 | %20–40 çalıştırmada | Strateji botu |

Test bot türleri: "harcamacı", "akademici", "satıcı", "taktik iyi/kaynak kısıtlı", "pasif". Hiçbir tek strateji tüm diğerlerini %90+ çalıştırmada geçmemeli (baskın strateji yok). Ayrıntılı test planı: `YOL_HARITASI.md`.

### E6. Ayar ve gözlem ilkeleri
1. Tüm katsayılar veri dosyasında (`VERI_MODELI.md`), sürümlenir; kayıt dosyası hangi parametre sürümüyle başladığını taşır.
2. Her denge değişikliği E5 tablosunun tamamıyla yeniden ölçülür (regresyon).
3. Oyuncuya **görünür nedensellik**: her para hareketi kalem + karar kaynağı ile listelenir ("Kombine geliri −%12: memnuniyet 48, fiyat +%20").
4. Ülke kültürü parametreleri (a eşit pay, puan silme miktarı, devre sayısı, averaj kuralı) dünyalar arası **çeşitlilik** sağlar; aynı ekonomi kuralları, farklı ayarlar.
5. Kırıcıların gücü "küçük kulübün imkânsız değil, zor" olacağı noktada tutulur: hedef **%20–40** başarı oranı (E5 son satır).

---

## Ek A: V0.1 kapsam özeti (K–T)

> V0.1 ölçeği KARARLAR K8: 24 kulüp (12+12), tek etkin ülke, 22 lig haftası, kadro 20–24 (ort. 22; V0.3+: 23–28), ≈ 600 oyuncu kaydı (540–640). **Sürüm numaralarının kanonik kaynağı `YOL_HARITASI.md` §4'tür**; bu tablodaki "sonraki sürüm" etiketleri geçicidir. Mevcut §4 ile çelişenler: N/O/R/S için V0.2–V0.3 (YOL_HARITASI §4'te sponsorluk, tesis, yönetim kurulu, basın **V0.5**), P derin akademi V0.5 (YOL_HARITASI §4'te **V0.6**). Bunlar **[SÜRÜM ÇELİŞKİSİ]** olarak işaretlidir; uzlaştırma YOL_HARITASI'nda yapılır.

| Sistem | V0.1'de var | Sonraki sürüm |
|---|---|---|
| K | 3 arketip, okunabilirlik + karşı plan, 60/75. dk uyum | 6 arketip, rakip analiz departmanı karşılaştırması (V0.2) |
| L | 1 etkin ülke, 2 lig (12+12 = 24 kulüp), çift devre 22 lig haftası (`TASARIM.md` §4.4), fikstür kısıtları, 2 doğrudan yükselme/düşme, ulusal kupa (23 maç) | Play-off, baraj, üç devre, Süper Kupa, ikinci ülke, bölünmüş sezon (V0.2); kıta turnuvaları (V0.3) |
| M | Tüm ana kalemler, yayın dağılımı, amortisman, taksit, kredi, MİK uyarı, kriz → müdahale | Faktoring, sahip kredisi, MİK yaptırım 3–5, tasfiye (V0.3) |
| N | 3 slot, 3 şart maddesi | İsim hakkı, riskli sektör, sponsor krizi (V0.2 **[SÜRÜM ÇELİŞKİSİ]**) |
| O | Bilet + kombine, esneklik, açık tribün, 3 tesis, otomatik fiyat | VIP, yeni stadyum, belediye ortaklığı (V0.3 **[SÜRÜM ÇELİŞKİSİ]**) |
| P | Alım, PA dağılımı, tesis + genç antrenör, U19, basit kiralık, tazminat | Scout bölgeleri, felsefe, akademi itibarı, yerel kuralı (V0.2); derin akademi (V0.5 **[SÜRÜM ÇELİŞKİSİ]**: YOL_HARITASI §4'te V0.6) |
| R | 2 profil, hedef, güven, kovulma, bütçe talebi, taraftar, atmosfer, itibar | Vizyon, genel kurul, protesto (V0.2 **[SÜRÜM ÇELİŞKİSİ]**) |
| S | Maç sonrası hızlı yanıt, kişilik filtresi, medya tahmini, basit haber | Söz verme, söylenti, tam basın (V0.2 **[SÜRÜM ÇELİŞKİSİ]**) |
| T | 5 ekran akışı, lig ödülleri, kariyer istatistikleri, tarihçe, rekorlar | Dünya ödülleri, onur listesi, müze (V0.3) |

## Ek B: Açık sorular (onay için)

| # | Soru | Önerilen varsayılan |
|---|---|---|
| 1 | Para birimi tek mi (kr), ülkeye özgü kurgusal birimler mi? | Tek birim + fiyat endeksi E (sadelik) |
| 2 | V0.1'de puan silme (müdahale −10) gösterilsin mi, yoksa yalnız uyarı mı? | Göster (brif: "finansal kriz ve iflas riski") |
| 3 | Muhasebe (amortisman) görünümü V0.1'de mi? | Evet, ama varsayılan sekme "Nakit" |
| 4 | Kıta turnuvası V0.1'e "davet turnuvası" olarak hafif girsin mi? | Hayır; V0.3 (2 lig odak) |
| 5 | Basın kartlarında serbest metin? | Hayır; 3 ton + şablon (angarya ve telif güvenliği) |
