# BAĞLAYICI KARARLAR (MUH-4 düzeltme turu, 6 Ara 2026)
Kaynak: Teknik Ahmet ikinci görüşü (td-report/runs/ahmet-ikinci-gorus.md), docs/MAC_MOTORU_ELESTIRI.md, docs/DENETIM.md ve aşağıdaki sayısal kalibrasyon denemeleri (Python, td-report/calib/*.py; oyun kodu DEĞİL, tek seferlik hesap). Bu dosyadaki sayılar belgelerdeki eski sayıların ÜSTÜNE geçer. Hangi belge bu sayıyı kullanıyorsa AYNEN bunu yazar.

## K1. Şut konumu ve xG (MAC_MOTORU §7.8)
- Şut konumu dağılımı (hızlı model ve kalibrasyon için): x = 5.5 + Gamma(şekil 2.0, ölçek 5.5) m (kale çizgisine dik uzaklık); y ~ Normal(0, 6 + 0.15x) m, |y| ≤ 30; θ = |atan2(7.32·x, x² + y² − 3.66²)| (kale açıklık açısı, rad); d = √(x²+y²). Ortalama d ≈ 18.5 m, ortalama θ ≈ 0.41 rad. Merkezî 16 m için θ ≈ 0.45 rad (eski belgedeki 0.22 YANLIŞTI).
- Baskı Pressure ~ Beta(2, 3.2) (ort 0.38); Blockers ~ Beta(1.5, 5) (ort 0.23).
- z_xG = a + 0.80·ln(max(θ, 0.08)) − 0.095·d − 0.75·Pressure − 0.35·Blockers + BodyPart + FirstTime + Situation; **a = 0.40** (eski 2.77 → ara değer 1.00 → nihai 0.40). Bu dağılım üzerinde ortalama xG/şut = 0.105.
- Referans noktalar (Pressure 0.3, Blockers 0.2): 6 m merkez 0.40; 11 m (penaltı noktası) 0.21; 16 m merkez 0.11; 16 m kanat (y=12) 0.06; 25 m 0.037; 30 m 0.020. Baskı duyarlılığı (11 m merkez): Pressure 0.1 → 0.24, 0.5 → 0.19 (tabloya tam 0.1/0.3/0.5/0.7 yaz).
- Not: mesafe iki kanaldan cezalanıyor (−0.095d ve ln θ). Bu bilinçli; birlikte kalibre edilir; kalibrasyon parametre listesine (a, 0.80, 0.095) "birlikte ayarlanır" notuyla girer.
- Ahmet'in uyarısı: a=1.00 ile ~5 gol/maç çıkıyordu; bu yüzden a=0.40.

## K2. Tek koşullu şut ağacı (§7.9 ve §7.10 BİRLEŞTİRİLİR; eski P_goal=xG·FinishAdj ve ayrı P_save|isabet kaldırılır)
Ağaç (her şut için sırayla): (1) Blok → (2) isabetsiz (direk/auta) → (3) isabetli: kaleci kurtarışı veya gol. Kaleci GOL YOLUNDA, tek yerde.
- P_block = σ(−1.046 + 1.6·(Blockers − 0.23) + 0.5·(Pressure − 0.38)); ortalama 0.26.
- P_isabet|bloksuz = σ(−0.163 + 1.2·(N(teknik_şut) − 0.5) − 0.8·(Pressure − 0.38) + 0.3·(z_xG − z̄)); ortalama 0.46 → şutların %34'ü isabetli (hedef %31.5–34.4).
- P_gol|isabet = σ(**−1.34** + 1.10·(z_xG − z̄) + 0.60·(N(bitiricilik) − 0.5) − 0.45·(N(kaleci_bileşik) − 0.5)); ağaç ortalaması (penaltı hariç) 0.291; kurtarış ≈ %70 (hedef ~%70). **Gurkan onayı: 6 Ara 2026, 22:23 İstanbul.** Eski değer −0.806 (ara öneri −0.89, MAC_MOTORU §12.9): bu değerler tek bir "ortalama şut" üzerinden türetilmişti; gerçek K1 dağılımında z_xG geniş ve σ dışbükey olduğundan −0.806 ağaç xG/şut 0.133 (penaltı dahil 0.139) → ≈ 3.85–4.0 gol/maç, −0.89 ≈ 3.87 gol veriyordu. −1.34 ile penaltı dahil xG/şut 0.1053, 29 şut → 3.05 gol (motor ölçümü: xG/şut 0.104, gol|isabet 0.30; src/engine/match/calibration.ts SHOT_TREE.goal). **Bağlayıcı hedef xG/şut 0.105 penaltılar DAHİL**; penaltı hariç ağaç ortalaması ≈ 0.099 türetilmiş değerdir. z̄ = kalibrasyon şut dağılımındaki ortalama z_xG.
- Raporlanan "xG" = aynı şutun, ortalama bitirici ve ortalama kaleci varsayımıyla ağaçtan türeyen gol olasılığı (tüm şutlarda ortalama 0.105); gerçek gol olasılığı ağaçta gerçek bitirici ve kaleci nitelikleriyle hesaplanır.
- Doğrulama (motor, 20 000 maç): P(bloksuz)=0.74; SoT/şut=0.34; gol|SoT=0.30; xG/şut=0.104 (penaltı dahil); 29 şut → 3.01–3.05 gol. [ESKİ: "ortalama şut" sağlaması gol|SoT 0.309 / 3.04 gol — dağılım üzerinde tutmuyordu.]
- Kaleci bileşik niteliği N(kaleci_bileşik) = refleks, 1v1, konumlanma, el kullanımı, ayakla oyun ağırlıklı (belgedeki ağırlıkları koru). Katsayı 0.45 → kaleci 8→16 (tüm bileşenler birlikte) ortalama şutta kurtarış ≈ +3.0 puan (sabit −1.34 ile; eski −0.806 ile +4.0 idi); motor ölçümü kalecinin tüm nitelikleri 8→16 = **+41 Elo** (sınır ≤ +50; eski taslakta ≈ +120 Elo idi).

## K3. Nitelik → Elo dönüşümü ve skor dağılımı
- Güç farkı ΔE (Elo puanı) ile beklenen gol oranı: ln(λ_ev / λ_dep) = 0.0045·ΔE + h, toplam gol = λ_ev + λ_dep = 2.95 (lig ortalaması parametresi; lige göre 2.75–3.44), **ev avantajı h = 0.20** (≈ +0.3 gol farkı ≈ +45 Elo).
- Gol sayısı dağılımı TEK ve tutarlı: **negatif binom (gamma-karışımlı Poisson)**; maç-takım gamma çarpanı **σ_m = 0.52** (şekil k = 1/σ_m² ≈ 3.7), ortalama 1 (**Gurkan onayı: 6 Ara 2026, 22:23 İstanbul**; eski değer 0.30, k ≈ 11.1: K3'ün kendi analitik modeli σ_m 0.30'da ΔE=200 için S ≈ 0.75 ve güçlü galibiyeti ≈ %65 veriyor, aşağıdaki %60–63 / S 0.705–0.73 bandı üretilemiyordu; ayrıca 0-0 %5.9 ile gerçekçi %6–10 bandının altındaydı. σ_m 0.52 ile motor: ΔE200 %62.1/20.7/17.2, S 0.724; ΔE400 zayıf %6.8, S 0.851; 0-0 %8.0; toplam gol var/ort 1.39; 5+ gollü maç %21.0); ardından düşük skorlar için Dixon–Coles ρ düzeltmesi İSTEĞE BAĞLI (ρ = −0.05 başlangıç; motorda ρ = 0: S'yi değiştirmiyor, yalnız beraberliği ≈ +1 puan artırıyor ve 400'de beraberlik bandın üst ucunda) — hızlı modelin zincir üretimi doğal olarak bu dağılımı üretecek şekilde kalibre edilir.
- Deneme sonuçları (nötr saha h=0): ΔE=0 → G %38 B %25 M %38; 100 → G %50 B %24 M %27 (S=0.62); **200 → G %60–63 B %20–21 M %17–19 (beklenen skor S = G + B/2 ≈ 0.705–0.73; [ESKİ/GEÇERSİZ: 0.73–0.76 — bu G/B bantlarıyla türetilemez, tur 3'te düzeltildi])**; **400 → G %78–82 B %13–15, zayıf takımın galibiyeti %5–7 (beklenen skor ≈ 0.85–0.87)**. Elo klasik tablosu 200→0.76, 400→0.91; oyunda futbolun yüksek varyansı için 400'de 0.86 kabul. Eşit güç + ev avantajı h=0.20: ev ≈ %45, beraberlik ≈ %24, deplasman ≈ %30 (hedef bantlar: ev 43–49, ber 18–28, dep 28–34).
- Takım gücü: G = Σ_i w_i · RolEtkinYetenek_i (11 oyuncu, pozisyon ağırlıkları toplamı 1; 0–100 ölçek; 1 nitelik puanı = 5 yetenek puanı); **1 G puanı ≈ 12 Elo**.
- **Rol becerisi tanımı (Gurkan onayı: 6 Ara 2026, 22:23 İstanbul):** saha oyuncusunda RolEtkinYetenek = 5 · [(1 − γ)·Σ_rol w_a·a + γ·ortalama(GENEL nitelikler)], **γ = 0.50**; kalecide γ = 0 (yalnız rol nitelikleri). GENEL küme 22 nitelik: passing, first_touch, dribbling, technique, crossing, marking, tackling, aerial_ability, decision_making, vision, composure, anticipation, off_the_ball, positioning, concentration, work_rate, teamwork, acceleration, pace, agility, strength, stamina. Şut ağacı nitelikleri (shooting, finishing, long_shots, penaltı) ve kaleci kurtarış bileşenleri G'ye GİRMEZ (K2 çift sayım yasağı). Tekdüze nitelik farkı yine 1 puan = 5 yetenek puanı verir (Elo tablosu değişmez). Eski tanım (γ = 0, yalnız rol nitelikleri): Σw = 1 ve 1 G = 12 Elo ile 11 oyuncunun tüm rol nitelikleri 8→16 G'den 480 Elo + ağaç ≈ 105 = ≈ 585 Elo ederken oyuncu başı sınırların toplamı 10·45 + 50 = 500'dü; "saha oyuncusu ≤ +45" hiçbir ağırlıkla sağlanamıyordu (ölçüm: DC ≈ 50, AMC ≈ 58, ST ≈ 75 Elo).
- **Mevki ağırlıkları w (Gurkan onayı, aynı tarih):** GK 0.030, DC 0.108, DL 0.110, DR 0.110, DM 0.105, MC 0.099, ML 0.092, MR 0.092, AMC 0.075, ST 0.055 (dizilişte toplam 1'e normalize). Hücum mevkilerinin düşük ağırlığı, etkilerinin büyük kısmının şut ağacından gelmesindendir. Eski: GK 0.025, DC 0.088, DL/DR 0.085, DM/MC/AMC 0.095, ML/MR 0.09, ST 0.10. Rol nitelik ağırlıkları: src/engine/match/calibration.ts ROLE_WEIGHTS (tek nitelik ağırlığı ≤ 0.25). Motor ölçümü (tüm rol nitelikleri 8→16): saha 38–44 Elo (≤ 45), kaleci +41 (≤ 50), en büyük tek nitelik ≈ +10 Elo (≤ 25). Tek bir oyuncunun TÜM rol niteliklerinin 8→16 olması: kaleci ≤ +50 Elo, diğer pozisyonlar ≤ +45 Elo; **tek bir niteliğin 8→16 olması ≤ +25 Elo** (test eşiği: hiçbir tek nitelik +100 Elo'ya yaklaşmaz, uyarı eşiği +40).
- Kalibrasyon toleransları (tek tablo): ev galibiyeti ±2.5 puan (otomatik kalibrasyon kabul bandı), ±5 puan (regresyon alarmı); gol/maç ±0.10 (kabul) ±0.25 (alarm); şut ±1.5/±3; isabet % ±1.5/±3 puan; korner ±0.7/±1.5; faul ±1.5/±3; sarı ±0.4/±0.8.
- Gol kalıbı alarmı TEK tanım: (a) gol-türü bölmelerinden (açık oyun, duran top, kontra, penaltı, uzaktan, hava topu, hızlı geçiş) herhangi birinin payı ≥ %45 → alarm; (b) tek bir (başlangıç bölgesi → bitiriş bölgesi) kalıbının tüm goller içindeki payı ≥ %15 → alarm (eski belgelerdeki %45 vs %15 çelişkisi buydu: ikisi ayrı ölçüt).

## K4. Çarpan yığılması, uyum, form
- Bağlamsal çarpanlar tek aralıkta: kimya/uyum ±%4 (0.96–1.04) (eski ±%8 ve ±%4 → ±%4), form ±%4 (0.96–1.04) (eski ±%6 ve ±%3–5 → ±%4), moral/mental ±%4, seyirci/ev ±%2.5 (ev avantajı ayrıca h içinde; çift sayım yapma: seyirci çarpanı h'nin parçasıdır), kondisyon ayrı (K5).
- **Birleşik tavan:** ΠM_i hesaplanır, sonra M_toplam = 1 + 0.10·tanh((ΠM_i − 1)/0.10) → aralık 0.90–1.10 (eski yığılma 0.759–1.291).

## K5. Kondisyon ve yüksek pres/tempo bedeli
- Kondisyon etkisi: FatigueFactor(C) = 0.70 + 0.30·C/100 (C: 0–100).
- Hedef 90. dakika kondisyonu (ortalama oyuncu, tipik doğal kondisyon): orta tempo/pres ≈ 70–75; yüksek pres + yüksek tempo ≈ 58–62; düşük tempo/derin blok ≈ 80–82. Drenaj katsayıları (10 dk başına puan) bu hedefe göre yeniden türetilecek (eski katsayılar maç sonunda yalnız ~6–10 puan düşürüyordu: gerçekçi değil). Yüksek pres + tempo: 60'tan sonra sprint/pres etkinliği −%10–14, 4–6 haftada sakatlık riski +%20 (SISTEM_ILISKILERI'yle uyumlu).
- Yüksek pres kazanımı (yüksekte top kazanma +%30–40) ile bedel (kondisyon farkı ≈ 12–15 puan) birlikte tablolaştırılır; "bedelsiz taktik" olmamalı.

## K6. Taktik uyum matrisi (MAC_MOTORU §9.1)
- Matris ≈ sıfır toplamlı olmalı (satır ve sütun ortalamaları ≈ 0), hiçbir saldırı planı başka bir plana tüm sütunlarda baskın (weakly dominates) olmamalı, maximin ≈ 0 (en iyi tek plan bile en kötü rakip planında ≈ 0 bonus; "Kanat genişliği" ve "Uzun top" fazla az cezalı, "Derin blok" savunmacıya bedelsiz idi: düzelt). Matris hücre aralığı ±0.08 → yeni değerler tablosu + dominans/sıfır-toplam doğrulama notu. Karşılaştırma için Ahmet'in betiği: /workspace/scratch-td-review/dom.py.
- Rakibe özel markaj: bedel SAYISAL (markajcı kondisyon −%8 ek, kendi hücum katkısı −%10–15, markaj yapılan yıldızın topla buluşması −%25–35) ve rakip YZ adaptasyonuna sayısal etki (yıldızı kanada kaydırma olasılığı +%30, 3–4 maçta).

## K7. Hızlı model başlangıç olay profili (MAC_MOTORU §11.1/§15; her biri "kalibrasyonla ayarlanır")
Etkin oyun süresi 55 dk (topun oyunda olduğu süre). Maç başına (iki takım): sahiplik zinciri ≈ 180 (takım başına ≈ 90; zincir başına ort. 4.1 aksiyon); şut/zincir ≈ 0.16 → 29 şut; korner ≈ 9.6 (korner/şut ≈ 0.33; blok ve isabetsizlerden); faul ≈ 23.5; sarı ≈ 3.5 (0.149/faul); kırmızı ≈ 0.07; ofsayt ≈ 3.8; penaltı ≈ 0.28; sakatlık (maç içi) ≈ 0.06/takım-maç; değişiklik ≈ 4.5/takım. PerformansVaryansı: σ_ε = 0.08·(1.25 − 0.50·N(tutarlılık)) (0.10…0.06); TemelVaryans = 0.08. Tüm girdilerin ölçeği (0–1 mi 1–20 mi) formülün yanında yazılacak: oyuncu nitelikleri N(a) = (a−1)/19; bağlam değişkenleri [0,1].
- Kart lojiti: P_sarı|faul = σ(−1.85 + 1.20·Tehlike + 0.90·N(kart_eğilimi) + 0.70·N(agresiflik) + 0.80·HakemKatılığı − 0.60·AvantajOynandı); Tehlike ve Hakem değerleri [0,1].

## K8. V0.1 ölçeği (tek senaryo, her belgede aynı)
24 kulüp (12+12), tek etkin ülke, 22 lig haftası, kadro 20–24 (ort. 22): kulüp oyuncusu 480–576 (tipik 528) + ≈ 60 serbest/akademi havuzu = **toplam ≈ 600 oyuncu kaydı (540–640 aralığı)**. Cihaz profili tek: "orta sınıf telefon (≈ 2021 orta segment, 4 çekirdek) ve 2020 sonrası dizüstü tarayıcı". Maç sayısı sezonda: lig 24×22/2 = 264 + kupa (≈ 23 maç) + hazırlık.

## K9. Gelişim takvimi
Sezon 46 hafta çerçevesidir; antrenman gelişimi yalnız 1–38. haftalarda işler (39–46 tatil). Yıllık gelişim hedefleri (yaş eğrisi, CA artışı) KORUNUR; haftalık katsayılar ×(46/38) = ×1.21 yukarı ölçeklenir. "Sezonluk (~46 hafta)" ifadeleri "38 aktif hafta" olur.

## K10. Test listesi (Ahmet; TEST_PLANI'na eklenecek)
kaydırıcı ±%25 duyarlılık eğrileri (monoton, aşırı değil); hücum × savunma × kaydırıcı taraması (çift başına 10 000 maç, maximin/dominans raporu); çarpan yığılması testi (0.90–1.10); nitelik 8→16 ΔxG ve ΔElo (tek nitelik ≤ +25, uyarı +40); Elo 0/100/200/400 için W/D/L tablosu (K3 bandı); 1 000+ sezonluk hızlı model simülasyonu (gol dağılımı, puan dağılımı, şampiyon çeşitliliği); golden-seed + sürüm kapısı (parametre değişince golden değişir, kapıdan geçmeden birleştirilmez); baskı 0.1/0.3/0.5/0.7 duyarlılık tablosu; şut konumu dağılımı istatistik testi.

## K11. Gurkan teyidi (t116u, 6 Ara 2026) — tasarım ilkesi olarak sabit
- Taktik ve oyuncu yetenekleri sonuca GERÇEKTEN etki etmeli (ölçülebilir: iyi taktik/uyum ≈ +0.15–0.30 gol farkı/maç, kötü uyum aynı büyüklükte negatif; nitelik farkı K3'teki Elo dönüşümüyle sonuca yansır).
- Lig ortalaması ≈ 3 gol/maç (2.75–3.44 bandı; varsayılan 2.95–3.05). Gol sayısını artırarak oyunu "kolaylaştırma" YOK; çok gol oyunu basitleştirir.
- Güç farkıyla standart dışı skorlar (4-0, 5-1 vb.) normaldir; en güçlünün en zayıfa NADİREN yenilmesi doğrudur. Hedef: Elo farkı 400'de zayıf takımın galibiyeti **%5–10 kuyruk** (otomatik kalibrasyon kabul bandı %4–10; denemelerde %5–7), beklenen skor ≈ 0.85–0.87; Elo 200'de güçlü takım %60–63. Bu bantlar MAC_MOTORU §12 ve TEST_PLANI §6.6'da AYNI tabloda durur.

## K12. Canlı maç (MUH-10 madde 1, 10 Ara 2026)
- Canlı maç aynı `runFastMatch` generator'ı ile oynanır; komutlar yalnız zincir sınırında, RNG çekmeden uygulanır. Komutsuz duraklat/devam = `simulateFast` (500 seed testi).
- Canlı maçta kullanıcı tarafının otomatik planlı değişiklikleri kapalıdır (`manualSubsFor`); sakatlık değişikliği otomatik kalır. Bu nedenle komutsuz canlı maç hızlı oynatmayla birebir aynı değildir; tabloya yazılan sonuç her zaman izlenen oturumun sonucudur.
- **Onay (Gurkan, 10 Ara 2026):** canlı maç sonucu hızlı maçla birebir aynı olmak zorunda değildir; tabloya izlenen sonuç yazılır.
- Değişiklik kuralı: toplam 5 değişiklik, maç içinde en fazla 3 pencere; devre arası pencereye sayılmaz.
- Kalıcılık: kayıt v7 `career.liveMatch` (girdi, komut günlüğü, oynatma dakikası); yeniden yüklemede günlükten replay.
- Görsel iz motor RNG'sinden bağımsızdır (ayrı görsel seed); motor sonucunu değiştirmez.
- Motor sabitleri (calibration.ts) değişmedi.

## K13. Transfer pazarı (MUH-10 madde 2, 10 Ara 2026)
- Transfer pencereleri takvim haftası 1–9 (yaz) ve 17–20 (kış) aralığıdır; pencere dışında teklif ve tescil yapılamaz.
- Pazarlıkta en fazla 2 karşı teklif turu vardır. AI hedef/teklif adımı haftada en fazla 24 adayı inceler, 8 teklif üretir ve 4 AI–AI transferini tamamlar; kullanıcı oyuncularına en fazla 2 AI teklifi üretilir.
- Transfer ve kiralama sonrası kulüp kadrosu 20–24 oyuncu aralığında kalır. Kiralık oyuncu sezon sonunda asıl kulübüne döner.
- Canlı maç sürerken transfer komutları reddedilir. Transfer arayüzü görünür nitelik/güç ve piyasa bilgilerini kullanır; CA, PA ve gizli özellikleri göstermez.
- AI kulübü transferle bir mevkiyi kaybederse maç günü kadrosu deterministik yeniden kurulur: önce kendi dizilişi, sonra diğer dizilişler, son çare mevki dışı oyuncu. Kullanıcı kadrosu her zaman tam doğrulanır.
- Takvim haftası üst şeritte ve ana sayfada `calendarWeek` olarak gösterilir (önceki +1 kayması kaldırıldı); transfer penceresi aynı haftayla denetlenir.

## K14. Antrenman ve gelişim (MUH-10 madde 3, 10 Ara 2026)
- Gelişim ipuçları yalnız yaş ve son dört haftadaki görünür nitelik değişimlerinden türetilir; CA, PA ve `hiddenTraits` hiçbir kullanıcı görünümüne girmez.
- Yüksek yoğunluk daha hızlı nitelik gelişimi sağlar; kondisyon kaybını ve sakatlık olasılığını artırır. Gelişim yalnız sezonun 1–38. haftalarında işler.
- Kullanıcının ilk 11'inde sakatlanan/ayrılan oyuncu varsa yalnız uygun olmayan oyuncu aynı yuvaya kadrodaki en uygun yedekle değiştirilir; diğer seçimler korunur ve sakatlık değişimi kariyer haberi olur. Eksik yuva maç günü doğrulamasında reddedilir. AI kadroları deterministik yeniden kurulur.
- Kariyer haberleri okunmamış vurgusu ve kalıcı kapatma durumu taşır. Kadrodan ayrılma haberi ana sayfa ile maç günü ekranında aynı haber kaydından görünür; kapatılması iki ekrandan da kaldırır.

### K14 ekleri (koordinatör)
- Haftalık kondisyon/fitness toparlanması: düşük 30, normal 24, yüksek 14 puan + (doğal kondisyon − 10) × 0,8; sakat oyuncuda 1/3. Yüksek yoğunlukta tavan 90 (antrenman yorgunluğu).
- Takım/bireysel antrenman ayarları yalnız kullanıcı kulübüne uygulanır; AI kulüpleri dengeli/normal çalışır.
- Gelişim olasılık katsayısı 0,22, düşüş 0,12 (oyun içinde gözle görülür gelişim için). Motor sabitleri değişmedi.

## K15. Kulüp yönetimi ve ekonomi (MUH-10 madde 4, Gurkan onayı)
- `Club.balance` tek nakit doğruluk kaynağıdır. `transferBudget` nakit değil, yönetim harcama tavanıdır ve
  hiçbir zaman kasayı aşamaz. `wageBudgetWeekly` haftalık ücret taahhüdü tavanıdır; transfer, kiralama ve
  sözleşme yenilemesi sonrası toplam bu sınırı aşamaz. Tescilde kasa, transfer bütçesi ve defter aynı saf
  işlemde güncellenir.
- Ekonomi haftalık sabitler: lig yayın havuzu sezon başına üst lig 4.000.000, alt lig 2.200.000;
  ana sponsor haftalık `itibar² × 75 / 46`; maaşlar mevcut sözleşmelerin toplamı; seyirci oranı
  `clamp(0,12, 0,82, 0,12 + itibar/180 + sadakat/400 + rakip itibar/1.200)` ve bilet fiyatı
  `12 + itibar × 0,16`. Transfer/maaş bütçesi ve değerleme katsayıları maç motorundan bağımsızdır.
- Yönetim güveni 0–100 aralığındadır. Güven 25'in altında art arda 3 haftalık tick kovulma üretir;
  ciddi sezon hedefi ıskalanması ayrıca 20 güven düşürür. Kovulmada itibara en yakın 3 kurgusal kulüp
  teklifi sunulur; kabul aynı kariyer ve dünyada kullanıcı kulübünü değiştirir.
- Haftalık güven değişimi maç galibiyeti/beraberliği/mağlubiyeti için +2/0/−2, lig hedefi
  karşılanıyorsa +1, karşılanmıyorsa −1, maaş veya kasa disiplini bozulduysa −2'dir; haftalık toplam
  −5…+5, güven 0…100 aralığına kırpılır.
- Sezon sonunda lig sırası ve kupa ödülü kimlikli tekil deftere yazılır. Sözleşmesi biten oyuncu serbest
  oyuncu olur; kulüp kadrosu 20'nin altına düşecekse en yüksek görünür piyasa değerli uygun oyuncular,
  maaş tavanına bağlı olarak bir sezon yenilenir. Hidden traits, CA ve PA ekonomi/yönetim projeksiyonlarına
  girmez. 24 kulüplü sabit seed sezon kabul aralığı: kulüp iflası 0 ve kullanıcı kasa oranı başlangıca göre
  0,75–1,25.
- Sezon hedefi, kulüp itibarı (%65) ile yalnız görünür kadro niteliği ortalamasının (%35) lig içi
  sıralamasından belirlenir.
- İlk sabit seed ölçümünde `transferBudget / kadro piyasa değeri` oranı 3,954–25,575 çıktı; bu değer
  tarihsel başlangıç ölçümüdür. v11 göçü mevcut kasa ve bütçeleri aynen korur; göç eklenmez. Yeni
  kariyerde ve sezon başı yönetim tahsisinde hedef oran kadro piyasa değerinin 0,3–1,0 katıdır; kasa
  transfer tavanının en az %40'ını işletme rezervi olarak korur. Başlangıç kasası görünür kadro değeri
  ve haftalık maaş yükünden türetilir; haftalık maaş tavanı mevcut taahhüdün %125'idir. Sabit seed
  kabulinde gözlenen bütçe/değer oranı 0,600, kullanıcı kasa oranı 1,112 ve iflas 0/24'tür.

### K15 ekleri (koordinatör, M4-B tamamlama)
- Sözleşme maaş talebi görünür veriden: mevcut maaş (sözleşmesizde görünür nitelik ortalaması × 585) × yaş
  (≤20: 1,05; 21–29: 1,12; 30–33: 1,00; 34+: 0,85) × moral (0,9–1,1) × form (±%10); 10 kr'a yuvarlanır.
  Teklif talebe eşit/üstündeyse kabul, altındaysa oyuncu karşı teklif verir (kabul/ret). Yalnız kullanıcı
  kulübünün sözleşmeli, kiralık olmayan oyuncuları için oyuncu kartında yenileme açılır.
- Maç notu gösterimi: `6 + raw / 20`, 1–10, bir ondalık; ham 0 (oynamadı/boş kayıt) gösterilmez.
- Kovulma: güven 25 altında art arda 3 haftalık tick → görev sona erer (sezon ortası) veya sezon sonunda
  hedef ıskalanıp güven 40 altındaysa / 25 altındaysa. Kovulunca yalnız oyun sonu ekranı açılır: itibara
  yakın 3 kulüp teklifi (kabul → aynı dünyada yeni kulüp, güven 65) veya yeni kariyer.
- Ekonomi ölçeği düzeltmesi: M4-A sezon testi bilet ve lig ödüllerini içermiyordu; gerçek maç başı bilet
  ~1 milyon kr çıkıp kasayı sezonda ~2,4 katına çıkarıyordu. Bilet fiyatı koltuk başı
  1,2 + itibar × 0,016 kr, yayın geliri 1. lig 3,0 M / 2. lig 1,7 M kr/sezon. Test artık tüm lig iç saha
  biletlerini ve sezon sonu ödüllerini içerir: kullanıcı kasa oranı 1,210, tüm kulüpler 0,847–1,210, iflas 0/24.

## K16. Taktik tahtası ve kartlı ana sayfa (MUH-10 madde 5, 10 Ara 2026)
- Referans görsellerden yalnız yerleşim alındı; armalar `crestSeed`'den üretilen kendi SVG kalkanlarımız,
  mevki kısaltmaları kendi Türkçe kodlarımız (KL, STP, SLB, SĞB, ÖL, OS, SLK, SĞK, OOS, FV). Varlık/logo/isim yok.
- Taktik ekranı: sol yeşil saha + 11 kart (görünür güç 1–20, mevki kodu, kondisyon çubuğu, form ikonu
  ▲/●/▼); kenar rengi mevki uyumu: ≥75 yeşil, 40–74 turuncu, <40 kırmızı. Sağda Kadro/Diziliş/Talimatlar/
  Roller sekmeleri. Takım puanı = 11 yuvanın (görünür güç × 5 × uyum katsayısı 1/0,93/0,82/0,6) ortalaması.
- Etkileşim: dokun-seç (kart → hedef) her boyutta; masaüstünde ayrıca HTML5 sürükle-bırak. Yuva↔yuva yer
  değiştirir; yedek→yuva yerine çıkanı yedeğe alır; kadro→yuva çıkanı kadroya döner; yedek↔kadro değişim;
  yedek/kadro alanına bırakma yedeğe alır/kadrodan çıkarır. Tüm hamleler mevcut kadro doğrulamasından geçer
  (sakat/cezalı, mevki uygunsuz, yabancı sınırı, 7 yedek). Seçili yuva için en uygun 3 kadro dışı oyuncu vurgulanır.
- Diziliş taslağı kayıtlı dizilişten farklıyken saha önizlemedir (etkileşim kapalı); kaydedince ilk 11 kurulur.
- Ana sayfa: haber şeridi, büyük sıradaki maç kartı (iki arma, lig/hafta, Cumartesi, fikstür kimliğinden
  deterministik başlama saati, ev sahibinin şehir stadyumu ve kapasitesi, Takım/Taktikler/Maç günü), öne çıkan
  oyuncu, gelen kutusu, yönetim, lig özeti (kendi sıramızın çevresi), son transferler, sakat/cezalı, finans
  özeti, tesisler ve kulüp. Reklam/mağaza alanı yok.

## K17. Takvim ve maç günü bağı (Gurkan oyun testi, 10 Ara 2026)

- Takvim haftası W'nin maçı, W haftasının **cumartesi** günü oynanır (`MATCH_DAY_OF_WEEK = 5`). Eski
  "cumartesi = bir sonraki haftanın maçı" kayması kaldırıldı.
- Sıradaki maç takvimden değil, oynanmamış ilk maç haftasından (`currentWeek` sonrası) türetilir
  (`src/sim/world/match-day/schedule.ts` → `matchDayStatus`).
- Kullanıcının maçı varken maç günü (ya da gecikmiş eski kayıtta sonrası) gün ilerletilemez:
  `advanceCareerDay` → `MAC_GUNU`. Üst çubuktaki "İleri" düğmesi "Maç günü" olur, ana sayfada "Maç günü"
  şeridi "Maçı izle" ve "Maçı oyna (hızlı)" seçenekleriyle öne çıkar. Canlı maç sürerken de ilerletilemez.
- Kullanıcının maçı olmayan hafta (ör. elendikten sonraki kupa turu) gün geçerken otomatik oynatılır.
- Maç erken oynanırsa (Maç günü ekranındaki "Haftayı oyna") takvim o haftanın cumartesisine sıçrar;
  geç oynanırsa takvim geri gitmez. Kayıt şeması değişmedi (v11); `calendarWeek`/`dayOfWeek` zaten kayıtlı.

## K18. Talimat etki önizlemesi (Gurkan oyun testi, 10 Ara 2026)

- `src/sim/world/squad/tactics/effects.ts` sayıları uydurmaz; motorun `FATIGUE`, `TACTIC_EFFECTS`, `POSSESSION`
  katsayılarından, 50 (dengeli) değerine göre değişim olarak hesaplar. Gol etkileri ln λ ofsetinin
  `exp(ofset) − 1` yüzdesi; yorgunluk saha oyuncusunun 10 dakikalık kondisyon kaybının (ortalama koşu yükü)
  yüzde değişimi; topa sahip olma yüzde puan. Rakip varsayılan (50) kabul edilir; rakibe bağlı terimler
  ("pres yapan rakibe", "önde oynayan rakibe") en uç rakip değeriyle etiketlenir. Pres kazancı maçta
  yorgunlukla sönümlenir; etiket "dinçken" der. Örnek: pres 100 → yorgunluk +%25,6, gol beklentimiz +%5,1.

## K19 — Oyuncu detayı ve gelişim geçmişi (şema v12)
- Gelişim grafiği için `career.playerHistory` (oyuncu başına haftalık {sezon, hafta, genel, teknik, zihinsel,
  fiziksel}; yalnız görünür 1–20 değerler, gizli CA/PA tutulmaz). Yalnız kullanıcı kulübü oyuncuları için, haftalık
  sistem tikinde (`tickWeeklySystemsThrough`) ve kulüp seçiminde yazılır; aynı hafta ikinci kez yazılmaz; oyuncu
  başına en çok 92 nokta (≈2 sezon).
- Şema v11 → v12: mevcut kullanıcı kadrosunun bugünkü noktasıyla başlatılır (`history-fields.ts`; hem
  `migrateRecord` hem `migrateExportPayload`). Doğrulama `validPlayerHistory`.
- Gizli karakter özellikleri sayı olarak gösterilmez; yalnız belirgin uçlar (≥16 / ≤5) cümleye dönüşür, en çok 3.
  Rakip oyuncular için ipucu üretilmez (bilgi sızıntısı yok).
- Taktik tahtasında seçili karta "oyuncu detayı" düğmesi; kart dokunuşu yerleştirme için ayrılmış kalır.

## K20 — Finans grafiği ve ana sayfa nabzı
- Finans: son 14 haftanın gelir / (maaş+gider) çubukları (`finance-chart.ts`). "Sezon sonu tahmini kasa" =
  kasa + kalan hafta (46 − geçen) × sezon ortalaması net tekrar eden akış; transfer ve kiralama tek seferlik, hariç.
- Ana sayfa: "Son 5 maç" G/B/M noktaları (arşiv + sonuçlar) ve takım kimyası çubuğu = ilk 11 moral %45 +
  mevki uyumu %35 + kondisyon %20 (eksik yuva oranıyla ölçeklenir). Yeni kayıt alanı yok (şema v12).

## K21 — Geri bildirim turu 2: giriş, kulüp seçimi, ana sayfa, taktik, transfer, menü
- Giriş ekranı: kendi SVG logosu, "Yeni kariyer", 3 kayıt kartı, "Devam et", "Gelişmiş" (tohum, içe/dışa aktar).
- Kulüp seçimi küçük kartlar + "Bu kulüple başla" onayı. Ana sayfada sıradaki maç kartı en üstte.
- İlk 11 ve taktik tek tahtada: sahada 11, yedekler kart olarak; sürükle-bırak ve dokun-seç. Her oyuncu her mevkiye
  konabilir; ceza motorda `familiarityFactor` ile (taban 0,75), doğrulamada engel yok. Testi `out-of-position.test.ts`.
- Transfer "Sat / Kirala": kadro sahada, oyuncuya dokun → tek dokunuşla ilana ekle; istenen bedel ilan listesinde.
  `askingPrice` AI teklif tavanını belirler (`chooseListedTargets`). Şema v12 aynı (alan isteğe bağlı).
- Alt menü: Ana · Maç · Taktik · Kadro · Transfer · Menü (maç günü, taktik, transfer 1 dokunuş; fikstür/lig Menü'de).

## K22 — Geri bildirim turu 3
- Dokunma hissi: tüm tıklanabilir elemanlar basılınca brightness + scale(0.96) + iç gölge; `is-pressed` sınıfı
  (pointerdown/touchstart, iOS :active için touchstart dinleyicisi); azaltılmış harekette scale yok.
- Oyuncu kartı: 6 kutulu özet, 5 öne çıkan nitelik (kalecide kaleci karşılıkları), gerisi kapalı "Detaylı nitelikler".
  Sözleşme yanında "Transfer listesine ekle" / "Kiralık listesine ekle" / "Listeden çıkar" (yalnız kendi oyuncusu).
- Transfer: her sekmede kadro durumu satırı; kapalı düğmelerde kural + mevcut/limit + çözüm.
- Canlı kontrol: önceki tur yayında, service worker/önbellek yok. Eski/içe aktarılan kayıtta veya boş yuvada
  kullanıcı ilk 11'i yüklemede tamamlanır (`ensureUserSelection`). netlify.toml: HTML no-cache, /assets immutable.

## K23 — Diziliş hatları, görevler ve maç içi hızlı taktik (Tur 3)
- `src/engine/match/shape.ts`: her yuvanın savunma/orta/hücum hattı kütlesi (`LINE_WEIGHTS`), oyuncu becerisine göre
  ölçeklenir; görev (savunma/destek/hücum) kütlenin %25'ini geri/ileri taşır. Fark 4-4-2 destek referansına göre ölçülür
  (referans dizilişin etkisi sıfır). Orta saha üstünlüğü topa sahip olmayı, hücum kütlesi üretilen ve yenen xG'yi etkiler.
- Kontra: sabırlı rakibe karşı ek etki (`counterVsPatience`), az ama kaliteli şut (`counterQualityDz`).
- `TacticPackage.duties` isteğe bağlıdır; şema sürümü değişmedi (v12). Taktik slotları yerel depoda tutulur (kayıtta değil).
- 600 maçlık toplu simülasyonda hiçbir ayar eşit takımlar arasında galibiyet oranını ±10 puandan fazla değiştirmez
  (`tests/engine/tactic-batch.test.ts`, `TACTIC_BATCH=1` ile tablo).
- Canlı maçta "⚡ Taktik" düğmesi tek dokunuşla hızlı taktik sayfasını açar: hazır mentaliteler, mentalite/pres/çizgi,
  oyuncu değişikliği. Her değişiklik anında 'taktik' komutu olur ve maç akışına dakikasıyla yazılır.
