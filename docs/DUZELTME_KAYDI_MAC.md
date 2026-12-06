# Düzeltme kaydı — GÖREV: MAC (düzeltme turu 3, 6 Ara 2026)

Kapsam: `docs/MAC_MOTORU.md` (DENETIM_2 Paket A) ve `docs/MAC_MOTORU_ELESTIRI.md` (Paket F'nin eleştiri kısmı). Bağlayıcı kaynak: `docs/KARARLAR.md` K1–K11. Başka dosyaya dokunulmadı. Kod yazılmadı.

## A. `docs/MAC_MOTORU.md`

| Bölüm | ESKİ | YENİ | Neden |
|---|---|---|---|
| Baş "Durum" notu | MUH-4 turu; K1–K7; `DUZELTME_KAYDI_MAC.md`'ye atıf (dosya yoktu) | Tur 3 notu: KARARLAR K1–K11 üstünlüğü, Paket A özeti, ESKİ/GEÇERSİZ etiket kuralı; K11 tasarım ilkesi kutusu (taktik/nitelik etkisi ±0.15–0.30 gol, lig ≈ 3 gol, Elo 400'de zayıf %5–10) | Görev A; K11 |
| §4.6 (yeni) | Formüllerde Türkçe takma adlar (N(teknik_şut), N(bitiricilik), N(kaleci_bileşik) vb.) sözlüğe bağlı değildi | Tek eşleme tablosu: her takma ad → `SOZLUK_ARAYUZ.md` A.1–A.3 kanonik anahtarı (ör. teknik_şut → `shooting`/`long_shots`, bitiricilik → `finishing`, kaleci_bileşik → 0.40 `reflexes` + 0.33 `goalkeeper_positioning` + 0.16 `goalkeeper_agility` + 0.11 `one_on_ones`, kartEğilimi → `card_tendency`, form → MatchInput `form`) | DENETIM_2 §2 "Parametre adları"; Paket E ile hizalama |
| §7.8 θ örneği | "Eski metinde … 0.22 rad YANLIŞTI" | Aynı bilgi **ESKİ/GEÇERSİZ (tarihçe)** etiketiyle; güncel 0.45 rad (K1) | Tarihçe açıkça etiketlensin |
| §7.8 sabit tarihçesi | "2.77 → 1.00 → 0.40" etiketsiz | "Güncel a = 0.40 (K1)"; 2.77 ve 1.00 **ESKİ/GEÇERSİZ (tarihçe), kullanılmaz**; 29 × 0.105 ≈ 3.05 bağlantısı | K1 |
| §7.9 giriş | Eski P_goal/P_save/P_save\|isabet anlatımı etiketsiz | **ESKİ/GEÇERSİZ (tarihçe)** etiketi; "motorda kullanılmaz" | K2 |
| §7.9 (2) ve (3) formülleri | Sözlük karşılığı yok | Her formülün altında "Sözlük anahtarı: …" notu; P_kurtarış\|isabet = 1 − P_gol\|isabet (ort. 0.691) | Görev A; DENETIM_2 §3 P_save |
| §7.9 değişken tablosu | kaleci bileşiği yalnız Türkçe adlarla | Kanonik anahtarlar eklendi | Sözlük eşlemesi |
| §7.9 kaleci etkisi | "(eski taslakta ≈ +120 Elo idi)" | +33 Elo (K2); +120 Elo **ESKİ/GEÇERSİZ (tarihçe)** | K2 |
| §7.10 | "Ayrı kurtarış formülü yoktur" | + P_save\|isabet ≡ 1 − P_gol\|isabet (tanım gereği, bağımsız lojit değil) | DENETIM_2 §3 |
| §7.11 değişken tabloları | "gizli agresiflik varsa ikisinin ortalaması"; anahtar yok | `aggression` (ayrı gizli agresiflik yok, D-07); `discipline`; `card_tendency` | Sözlük D-07 ile çelişki giderildi |
| §8.9, §8.10 | "eski 0.92–1.08 / 0.94–1.06" | Aynı + **ESKİ/GEÇERSİZ** etiketi | Tarihçe etiketi |
| §11.1 | K7 olay profili tablosu yoktu (başlık notu ve §12.1 atıf yapıyordu) | K7 profil tablosu: 55 dk, ≈ 180 zincir, 4.1 aksiyon/zincir, 0.16 şut/zincir → 29 şut, korner 9.6, faul 23.5, sarı 3.5, kırmızı 0.07, ofsayt 3.8, penaltı 0.28, sakatlık 0.06, değişiklik 4.5, σ_ε | K7; DENETIM_2 K7 "Yapılmadı" |
| §12.1 hedef tablosu | Orta: 3.00 gol; xG/şut sütunu yok; xG yalnız "0.10–0.11" | xG/şut sütunu; **orta: ≈ 3.05 gol (= 29 × 0.105), 29 şut, 0.105 xG/şut**; düşük ≈ 0.100, yüksek ≈ 0.112 (türetilmiş); türetim maddesi (0.74 × 0.46 × 0.309); 3.0 / 2.95 / 3.05'in kabul bandında birleştiği açıklaması; eski 3.00 ve "0.34" (isabet/şut, xG değil) **ESKİ/GEÇERSİZ** | K1/K2/K7; DENETIM_2 Paket A |
| §12.1 ek hedefler | Gol dağılımı "Poisson'a yakın"; sürpriz payı niteliksel | Negatif binom σ_m = 0.30, k ≈ 11.1, ρ = −0.05; K2 ağaç oranları; kırmızı 0.07; güç farkı → §12.2 | K2/K3/K7 |
| §12.2 | Yalnız 200 Elo: %64–70 / %17–23 / %12–17; köprü yok | K3 köprüsü (G, 1 G ≈ 12 Elo, ln(λ_ev/λ_dep) = 0.0045ΔE + h, λ toplamı 2.95, negatif binom, nitelik sınırları); **0/100/200/400 tek tablo** (= TEST_PLANI §6.6): W/D/L, S, klasik S, kabul, alarm; 100 → S 0.62; 400 → zayıf %5–10 (kabul %4–10, alarm < %3 veya > %12), S 0.85–0.87, S ≥ 0.91 alarm; klasik Elo 0.91'den sapma gerekçesi (futbol varyansı + negatif binom, K11); eski tablo ESKİ/GEÇERSİZ | K3/K11; DENETIM_2 §4, Paket A/G |
| §12.5 | Tek sütun: şut ±1.0, isabetli ±0.5, isabet ±2, korner ±0.6, sarı ±0.35, Elo 200 ±4 | K3 iki düzeyli kabul/alarm tablosu: gol 0.10/0.25, şut 1.5/3, isabet 1.5/3 puan, korner 0.7/1.5, faul 1.5/3, sarı 0.4/0.8, ev/ber/dep 2.5/5 puan, isabetli şut 0.7/1.4 (türetilmiş), xG/şut 0.005/0.01, ev gol farkı 0.10/0.20; Elo → §12.2; eski tablo ESKİ/GEÇERSİZ | K3; TEST_PLANI §6.1–§6.3 ile aynı |
| §12.7 | "tek gol kategorisi >%45 → inceleme" | K3 tek tanım: (a) 7 gol türü bölmesinden biri ≥ %45, (b) tek (başlangıç → bitiriş bölgesi) kalıbı ≥ %15; ayrı ölçütler; ≥ 10 000 maç; eski kural ESKİ/GEÇERSİZ | K3 |
| §12.9 (yeni) | §7.8 ve §7.10 var olmayan §12.9'a atıf yapıyordu | Penaltı payı AÇIK KONU: penaltı ayrı eklenirse ≈ 3.23 gol (bant dışı); başlangıç kuralı: toplam 3.05 ± 0.10 sabit, ayar gol\|isabet sabitinde (−0.806 → ≈ −0.89; kurtarış ≈ %71) | K11 (gol artırılmaz); kırık atıf |
| §15 özet | Ev "+0.3 gol"; uyum 0.92–1.08; moral 0.90–1.10; form 0.94–1.06; "Aynı gol türü alarmı >%45" | h = 0.20; orta gol hedefi 3.05; a = 0.40; ağaç oranları; uyum/moral/form **0.96–1.04**; birleşik tavan 0.90–1.10; Elo köprüsü; Elo 400 zayıf %5–10; toleranslar §12.5; gol kalıbı (a) ≥ %45 veya (b) ≥ %15; eski satırlar ESKİ/GEÇERSİZ | K1–K4, K11 |

## F. `docs/MAC_MOTORU_ELESTIRI.md`

| Bölüm | ESKİ | YENİ | Neden |
|---|---|---|---|
| Baş | Durum notu yoktu | "Durum: tarihsel eleştiri; sayısal örnekler geçersiz olabilir, güncel değerler MAC_MOTORU.md ve KARARLAR.md" + eski örnek → güncel değer → çözüldüğü bölüm tablosu (2.77, 1.00, θ = 0.22, P_save\|isabet, +120 Elo, 200 Elo tablosu) | Görev F |
| KRİTİK xG | 2.77, θ = 0.22, xG 0.44/0.30 etiketsiz | [ESKİ — uygulandı: §7.8, a = 0.40, θ 0.45, 16 m ≈ 0.11, 20 m ≈ 0.07] | K1 |
| KRİTİK xG önerisi | Ara sabit 1.00 ve 0.12/0.07 sağlaması | [ESKİ — uygulandı: 1.00 ≈ 5 gol üretti; yanlış θ ile iyimserdi; a = 0.40] | K1 |
| KRİTİK hızlı model | Profil yok | [ESKİ — uygulandı: §11.1/§12.1 K7 profili] | K7 |
| KRİTİK şut sonucu | P_save / P_save\|isabet çelişkisi | [ESKİ — uygulandı: §7.9–§7.10 tek ağaç; P_save\|isabet ≡ 1 − P_gol\|isabet; önerilen P_onTarget biçimi uygulanmadı] | K2 |
| KRİTİK kart lojiti | Ölçeksiz | [ESKİ — uygulandı: §3.4, §7.11 merkezli K7 lojiti] | K7 |
| KRİTİK kafadan hesap | "Gol ≈ 3.0", FinishAdjustment | [ESKİ — uygulandı: FinishAdjustment yok; 3.05] | K2 |
| ORTA Elo köprüsü | 200 Elo %64–70; öneri %67/21/12 | [ESKİ — uygulandı: §12.2 tek tablo, 200 → %60–63/20–21/17–19, 400 → zayıf %5–10] | K3/K11 |
| ORTA isabet tanımı, ev avantajı | Belirsiz | [ESKİ — uygulandı: §7.10 / §8.11 h = 0.20] | K2/K3 |
| ORTA kondisyon | Öneri FatigueFactor 0.55 + 0.45C, düşüş 8–15 / 18–28 | [ESKİ — kısmen uygulandı: 0.70 + 0.30C korundu; 90' hedefleri 70–75 / 58–62 / 80–82] | K5 (çelişen aktif öneri kalmasın) |
| ORTA yıldız oyuncu | Çarpan maks. 1.15 | [ESKİ — uygulandı: §7.9/§8.14, +12/+18/+33 Elo; +120 eski; tavan 0.90–1.10] | K2/K3/K4 |
| DÜŞÜK semboller | P_save\|isabet karışıklığı | [ESKİ — uygulandı: §7.9–§7.10] | K2 |
| Kafadan hesap §2, §5 | 0.44/0.30, FinishAdjustment 1.00, "hesaplanabilir değil" | [ESKİ — uygulandı] etiketleri ve güncel bölümler | K1/K2/K3/K7 |
| Güçlü-zayıf uç durum | Tavan/taban yok | [ESKİ — uygulandı: §3.4, §12.2] | K3 |

## Açık konular (başka görevlere ya da KARARLAR'a)

1. **S bandı ile W/D/L bandı uyuşmuyor (KARARLAR K3):** S = G + B/2 ile 200'de 0.70–0.74, 400'de 0.85–0.89 çıkıyor; K3'te 0.73–0.76 ve 0.85–0.87 yazıyor. MAC_MOTORU §12.2'de "W/D/L esastır" diye not düşüldü; K3'ün hizalanması önerilir. Aynı tablo TEST_PLANI §6.6'da (Paket G) de güncellenmeli: 400'de zayıf kabul %4–10 ve alarm < %3 / > %12 sütunları.
2. **Penaltı payı (§12.9):** K2'nin "29 şut → 3.04 gol" sağlaması penaltıyı ayrı saymıyor; ayrı sayılırsa ≈ 3.23. Önerilen kural (toplam 3.05 sabit, gol\|isabet sabiti ≈ −0.89) KARARLAR K1/K2'ye eklenmeli.
3. **Kaleci bileşiği bileşenleri:** SOZLUK_ARAYUZ A.1 takma ad paragrafı `handling` ve `distribution` diyor, motor ağırlıkları `goalkeeper_agility` ve `one_on_ones` kullanıyor (K2: "belgedeki ağırlıkları koru"). Sözlük MAC_MOTORU §4.6'ya göre hizalanmalı (Paket E).
4. TEST_PLANI §6.2 orta gol hedefi hâlâ 3,00 yazıyor (gerçek dünya değeri); motor hedefi 3.05 ile kabul bandında uyumlu ama tek değer yazılması önerilir (Paket G).
