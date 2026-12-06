# Düzeltme kaydı — ILISKI (Paket D, `docs/SISTEM_ILISKILERI.md`)

Tarih: 6 Ara 2026 · Dayanak: `KARARLAR.md` K3, K4, K5, K6, K8, K11; `DENETIM_2.md` §1 (K4/K5/K6), §2, §5 Paket D. Dokunulan dosya: yalnız `docs/SISTEM_ILISKILERI.md` (+ bu kayıt). Hesaplar elle, adım adım belgede gösterildi (oyun kodu yok).

| # | Bölüm | ESKİ | YENİ | Neden |
|---|---|---|---|---|
| 1 | Başlık / dayanak | Dayanakta KARARLAR yok; ölçek ve Elo köprüsü yok | KARARLAR K1–K11 bağlayıcı; N(a) = (a−1)/19, bağlam [0,1]; 1 G ≈ 12 Elo; Δgol ≈ 2.95·tanh(0.00225·ΔE) ≈ 0.0066·ΔE; ≈ 0.0035·ΔE puan/maç | K3, K7 ölçek kuralı |
| 2 | §1.3 diyagram | Mutsuzlukta performans −%3 ile −%10; kimya çarpanı K 0.85–1.06 | Moral çarpanı −%1 ile −%4; K 0.96–1.04, T·K·form·moral birlikte tavan 0.90–1.10 | K4 |
| 3 | §2.1 #1 | 3–5 hafta xG üretimi −%8–12 | T −0.012…−0.020 → etkin güç −%1.2–2.0 ≈ −11…−18 Elo ≈ −0.07…−0.12 gol farkı | T = 0.96 + 0.08·olgunluk ile tutarlılık (K4) |
| 4 | §2.1 #2 | "xG avantajı erir" | Uyum matrisi eşleşme avantajı (+0.03…+0.06 S) ≤ 0'a iner; `TAKTIK.md` §14.0/§14.7 bağlantısı | K6, DENETIM_2 §2 |
| 5 | §2.1 #3 yüksek pres | "Kondisyon tüketimi +%15 → 60' sonrası sprint −%10–14" | 90. dk 58–62 (orta 70–75, derin blok 80–82), −12…−15 puan, FatigueFactor 0.916 → 0.88, 60' sonrası −%10–14, sakatlık +%20, matris cezaları (uzun top +0.05, savunma arkası +0.07), test T1/T2 | K5, DENETIM_2 §1 K5 |
| 6 | §2.1 #7 markaj | Bedel nitel ("hücum katkın ↓", "kanada kaydırabilir") | Markajcı hücum −%10–15, kondisyon −%8, YZ kanada kaydırma +%30 (3–4 maç), test §6.6 | K6 |
| 7 | §2.1 #12 | Yalnız plan bölünmesi | Rakibe göre plan seçimi + matris hücresi ±0.08 → +0.03…+0.06 S ≈ +0.17…+0.33 gol; T2 ölçütleri | K6, K11; matris karar tablosuna bağlandı |
| 8 | §2.2 #25 | Bağlantı verimi −%5–8 | İkilinin aksiyonlarında kimya alt uca (0.96–0.97), K4 bandı dışına çıkmaz | K4 |
| 9 | §2.3 #40 | Olgunluk −%25–35, kimya −%30; etkin güç ↓ | Olgunluk −0.30, uyum −0.36, moral −%2…−%4 → M_toplam 1.045 → ≈ 0.97; Q artışının ≈ %30–40'ı yansır | K4; §5.3 yeni hesapla tutarlılık |
| 10 | §2.6 #71 | Değer +%10–20, maaş talebi +%15–25 | Değer +%5–15 (dünya ilk 3 +%25), moral +2, maaş beklentisi +%5–10, kulüp itibarı +0.3 → sponsor | `TASARIM_KULUP.md` T4 ile çelişki giderildi |
| 11 | §2 dipnot | §6 yok | V0.1 karar testleri §6'ya yönlendirme | Paket D |
| 12 | §4.1 Sezon 3 | "Satış kimyayı −%6 düşürdü" | Uyum −0.06 (K −0.005) | Yeni K formülü |
| 13 | §4.2 | K ≈ 1.01; K −0.013; etkin güç −%2.5 ≈ sezonluk −3 puan; seçenek d) −4 puan | K = 1.022 → 1.018 → 1.013; moral 0.985; etkin güç ≈ −%2.3 ≈ −21 Elo ≈ −0.14 gol ≈ −0.07 puan/maç; seçenek d) ≈ −1 puan (12 maç), asıl bedel dolaylı | K4 + K3 köprüsü |
| 14 | §5.1 model | G = Q × T × K × F; T 0.82–1.08, K 0.85–1.06, F kondisyon 0.90–1.02 (tavansız yığılma ≈ 0.70–1.14) | G = Q × M_toplam × C_s; T, K, F(form), Mo her biri 0.96–1.04; M_toplam = 1 + 0.10·tanh((ΠM−1)/0.10) ∈ 0.90–1.10; kondisyon C_s ayrı (0.97–1.01); okuma kuralları tablosu (tek çarpan ±0.24 gol; uçlar 14.7 G ≈ 176 Elo ≈ 1.1 gol) | K4, K5, K11, DENETIM_2 Paket D |
| 15 | §5.2 | Kondisyon "(F)"; kimya payı K + moral | Kondisyon C_s (tavan dışı, K5); kimya payı K + form + moral, T ile birlikte tavan içinde | Adlandırma çakışması (F artık form) |
| 16 | §5.3 tablo | G 78.5 → 72.9 (9 transfer −5.6); başa baş ΔQ ≥ +2.0; toparlanmada G 85.5 | G 78.4 → 79.4 → 81.2 → 81.2 → 81.3 → 83.2 (n = 0/1/3/5/7/9); yansıma %67 → %28–37; plato n = 3–7; başa baş ΔQ ≥ +0.7 (ilk 3), ≥ +1.5 (4.–7.); toparlanma n=5 → 85.8 vs n=0 → 79.5; n = 0 ve n = 9 adım adım | Eski sonuç tavansız yığılmanın ürünüydü; K4 ile yeniden hesap. **Sonuç değişti:** transfer Q getirir ama verimsiz; tavan ekonomik frenlerden ve bağlam bandından gelir |
| 17 | §5.4 | X 72.9/80.2 (ort ≈ 77), Y 81.9/87.7 (ort ≈ 85); "G farkı ≈ 8 ≈ 17–20 puan"; Y 1., X 3.–5. | X 83.2/85.3 (ort ≈ 84.8), Y 80.8/86.3 (ort ≈ 85.2) → sezon 1 başa baş (+0.4 G ≈ 5 Elo ≈ 0.4 puan/22 maç); sezon 2 başı X 82.3 vs Y 87.7 → +5.4 G ≈ 64 Elo ≈ 0.42 gol ≈ +5 puan/22 maç | K4 + K3 köprüsü; 8 G ≈ 96 Elo ≈ 7.4 puan/22 maç olduğundan eski 17–20 tutarsızdı; V0.1 22 hafta (K8) |
| 18 | §5.5 #1–#2 | Nitel | T, K, Mo aralıkları ve K4 tavanı, `MAC_MOTORU.md` §8.13 atfı | K4 |
| 19 | §5.5 tasarım sözü | — | §5.4'ün sezon 1'i başa baş gösterdiği, ≤ %45 hedefinin YZ +%25 fiyat primine dayandığı notu | Dürüstlük: örnek hesap hedefle tam örtüşmüyor |
| 20 | **§6 (yeni)** | Yoktu (`TASARIM_KULUP.md` §6.1–§6.3 ve `TASARIM.md` §6.6 olmayan bölümlere atıf yapıyordu) | §6.1 T (ödül → itibar/değer/maaş/moral/taraftar/sponsor/TD itibarı/güven başlangıç değerleri + T-1…T-3), §6.2 N (N-1, N-2), §6.3 O (O-1, O-2), §6.4 S (S-1, S-2), §6.5 D (D-1, D-2), §6.6 E (K11 "kaç gol farkı" tablosu + E-1 pres, E-2 matris, E-3 markaj, E-4 süreklilik). Her satırda ≥ 2 karar, ≥ 2 dış etki, ekranda neden, A–B eşiği | DENETIM_2 §2 ve Paket D; K5, K6, K11; mevcut kırık atıflar giderildi |

## Açık noktalar (başka paketlere)
- `TAKTIK.md` §10.2 olgunluğu "performans çarpanı değil, K4 yığılmasına girmez" diye tanımlıyor; `TASARIM.md` E.3 ise T = 0.96 + 0.08·olgunluk'u K4 tavanına koyuyor. Bu belgede T, sezon özetinde "eşdeğer çarpan" olarak tavanın içinde tutuldu (§5.1 Not 1). İki belge tekleştirilmeli (TAKTIK/MAC_MOTORU sahibi).
- `TAKTIK.md` §14.0 "+0.10 S ≈ +15 Elo" diyor; K3'e göre ΔE = 0 civarında 0.10 S ≈ 85 Elo. Kontrol edilmeli.
- `TEST_PLANI.md` T5 "400 Elo'da zayıf galibiyet > %3" eşiği K11 kabul bandından (%4–10) gevşek.
- §6'daki "yeni" işaretli başlangıç değerleri (oyuncu itibarı artışları, Yılın TD'si → güven +3 / taraftar +2, 1. ligde sponsor ≈ 1.5·S varsayımı) `TASARIM_KULUP.md`'ye işlenmeli veya orada reddedilmeli.
