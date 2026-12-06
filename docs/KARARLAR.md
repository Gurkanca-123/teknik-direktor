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
- P_gol|isabet = σ(−0.806 + 1.10·(z_xG − z̄) + 0.60·(N(bitiricilik) − 0.5) − 0.45·(N(kaleci_bileşik) − 0.5)); ortalama 0.309; kurtarış ≈ %69 (hedef ~%70). z̄ = kalibrasyon şut dağılımındaki ortalama z_xG.
- Raporlanan "xG" = aynı şutun, ortalama bitirici ve ortalama kaleci varsayımıyla ağaçtan türeyen gol olasılığı (tüm şutlarda ortalama 0.105); gerçek gol olasılığı ağaçta gerçek bitirici ve kaleci nitelikleriyle hesaplanır.
- Doğrulama: ortalama şut için P(bloksuz)=0.74; SoT/şut=0.34; gol|SoT=0.309; xG/şut=0.105; 29 şut → 3.04 gol.
- Kaleci bileşik niteliği N(kaleci_bileşik) = refleks, 1v1, konumlanma, el kullanımı, ayakla oyun ağırlıklı (belgedeki ağırlıkları koru). Katsayı 0.45 → kaleci 8→16 (tüm bileşenler birlikte) kurtarış %67.1 → %71.1 (+4.0 puan) ≈ +0.20 gol/maç ≈ **+33 Elo** (eski taslakta ≈ +120 Elo idi).

## K3. Nitelik → Elo dönüşümü ve skor dağılımı
- Güç farkı ΔE (Elo puanı) ile beklenen gol oranı: ln(λ_ev / λ_dep) = 0.0045·ΔE + h, toplam gol = λ_ev + λ_dep = 2.95 (lig ortalaması parametresi; lige göre 2.75–3.44), **ev avantajı h = 0.20** (≈ +0.3 gol farkı ≈ +45 Elo).
- Gol sayısı dağılımı TEK ve tutarlı: **negatif binom (gamma-karışımlı Poisson)**; maç-takım gamma çarpanı σ_m = 0.30 (şekil k = 1/σ_m² ≈ 11.1), ortalama 1; ardından düşük skorlar için Dixon–Coles ρ düzeltmesi İSTEĞE BAĞLI (ρ = −0.05 başlangıç) — hızlı modelin zincir üretimi doğal olarak bu dağılımı üretecek şekilde kalibre edilir.
- Deneme sonuçları (nötr saha h=0): ΔE=0 → G %38 B %25 M %38; 100 → G %50 B %24 M %27 (S=0.62); **200 → G %60–63 B %20–21 M %17–19 (beklenen skor S = G + B/2 ≈ 0.705–0.73; [ESKİ/GEÇERSİZ: 0.73–0.76 — bu G/B bantlarıyla türetilemez, tur 3'te düzeltildi])**; **400 → G %78–82 B %13–15, zayıf takımın galibiyeti %5–7 (beklenen skor ≈ 0.85–0.87)**. Elo klasik tablosu 200→0.76, 400→0.91; oyunda futbolun yüksek varyansı için 400'de 0.86 kabul. Eşit güç + ev avantajı h=0.20: ev ≈ %45, beraberlik ≈ %24, deplasman ≈ %30 (hedef bantlar: ev 43–49, ber 18–28, dep 28–34).
- Takım gücü: G = Σ_i w_i · RolEtkinYetenek_i (11 oyuncu, pozisyon ağırlıkları toplamı 1; 0–100 ölçek; 1 nitelik puanı = 5 yetenek puanı); **1 G puanı ≈ 12 Elo**. Tek bir oyuncunun TÜM rol niteliklerinin 8→16 olması: kaleci ≤ +50 Elo, diğer pozisyonlar ≤ +45 Elo; **tek bir niteliğin 8→16 olması ≤ +25 Elo** (test eşiği: hiçbir tek nitelik +100 Elo'ya yaklaşmaz, uyarı eşiği +40).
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
