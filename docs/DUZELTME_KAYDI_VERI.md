# Düzeltme Kaydı — Görev VERI (6 Ara 2026)

Kaynaklar: `docs/KARARLAR.md` (K1–K11, bağlayıcı), `docs/BRIF.md`, `docs/DENETIM_2.md` §1 (K3/K10 durum), §2 (nitelik/gizli özellik sayısı), §4 (Elo iç tutarlılık), §5 Paket E ve G. Yalnız şu dosyalar düzenlendi: `VERI_MODELI.md`, `SOZLUK_ARAYUZ.md`, `TEST_PLANI.md`. Kod yazılmadı.

Ölçek kuralı (tüm formüllerde): oyuncu niteliği ve gizli özellik N(a) = (a − 1)/19 ∈ [0, 1]; bağlam değişkenleri ∈ [0, 1]; ΔE Elo puanı; h lojit-oran birimi.

## 0. Temel karar (E): gizli özellik sayısı

- **Tek sayı:** 49 görünür nitelik + **16** saklanan gizli özellik; V0.1'de **12 etkin** + 4 pasif. Etkin 12'nin 7'si maç motoruna MatchInput üzerinden girer (`pressure_resilience`, `big_match_temperament`, `consistency`, `injury_proneness`, `professionalism`, `ambition`, `discipline`), 5'i motor dışıdır (`loyalty`, `temperament`, `exclusion_sensitivity`, `confidence_stability`, `openness_to_learning`).
- **`card_tendency`:** türetilmiş, saklanmaz (`1 + 19·clip(0,60·(1 − N(discipline)) + 0,40·N(temperament), 0, 1)`). K7 kart lojiti `N(kart_eğilimi)` bunu okuduğu için **V0.1'de etkin**, ama saklanan sayıma girmez. MatchInput'ta `derived.card_tendency` alanında gider.
- **"20 gizli" neden reddedildi:** VERI_MODELI'nin önceki `uint8[20]` dizisi, TAKTIK turunda kesinleşen sözlükle paralel yazılmıştı. Bu 20 = 16 + 2 türetilmiş (`card_tendency`, `experience`) + 2 kaldırılmış (`composure_tendency`, `ego`). SOZLUK_ARAYUZ A.2 ve OYUNCU_KARAKTERI §3.1 zaten 16/12 yazıyor; 20'ye dönmek bu iki belgeyi bozar, türetilmiş alanı ikinci kez saklayıp kaldırılmış alanları geri getirirdi. OYUNCU_KARAKTERI'nin "20 özellik" listesi = 16 gizli + 4 görünür nitelik.

## 1. Yapılan değişiklikler

| Dosya | Bölüm | ESKİ | YENİ | Neden |
|---|---|---|---|---|
| VERI_MODELI | §3 `HiddenTrait1to20` | "20 kanonik anahtar" | "16 saklanan kanonik anahtar (§9.4 B; SOZLUK A.2)" | Paket E; D-28 |
| VERI_MODELI | §9.1 `hiddenTraits` | `uint8[20]`; "motor yalnız etkin = Evet olan 6 anahtarı okur" | `uint8[16]`; 16'sı da üretilir ve saklanır; V0.1 12 etkin + 4 pasif; türetilmiş alanlar saklanmaz; MatchInput alt kümesi §9.5 | §9.1 "6" ile §9.3/§9.5 "7" çelişkisi (DENETIM_2 §2) |
| VERI_MODELI | §9.3 tablo | Gizli karakter 20, "V0.1 etkin: 7" | Gizli karakter 16, "V0.1 etkin: 12 (+4 pasif); `card_tendency` etkin ama saklanmaz"; yeni satır "Türetilmiş (saklanmaz) 3" | Tek sayı (12); SOZLUK sayım özetiyle aynı |
| VERI_MODELI | §9.4 B tablo | 20 dizin (0–19): `card_tendency` 6 (Evet), `composure_tendency` 9, `ego` 10, `experience` 11; yalnız 0–6 "Evet" | 16 dizin (0–15) = SOZLUK A.2 sırası (dizin = # − 1); "V0.1" (Etkin/Pasif) ve "Motor" (Evet/Hayır + hangi sistem) sütunları; sayım satırı (7 motor + 5 motor dışı + 4 pasif) | SOZLUK A.2 ile birebir; motor/motor dışı ayrımı MatchInput'u belirler |
| VERI_MODELI | §9.4 B notları | "25 satır − 5 = 20 gizli anahtar"; `card_tendency` notu: "SOZLUK A.2 Hayır işaretler, burada etkin sayıldı" | 5 görünür karakter niteliği 49'un içinde; "20 gizli alan" ifadesi geçersiz; eski 20'lik dizinin dökümü; `card_tendency` = türetilmiş, saklanmaz, K7 nedeniyle etkin; `N(agresiflik)` = görünür `aggression`, türetmeye girmez (çift sayım yok) | Kayıtlı mı türetilmiş mi sorusu kapandı; önceki not yanlış alıntıydı (A.2'de `card_tendency` satırı yoktu, alan A.3'teydi) |
| VERI_MODELI | §9.5 `hiddenTraits` satırı | `hiddenTraits[20]` → "etkin = Evet olan 7 anahtar gönderilir" | `hiddenTraits[16]` → motorun okuduğu 7 etkin anahtar adlarıyla; motor dışı 5 + pasif 4 gönderilmez | MatchInput sözleşmesi (SOZLUK C.1) |
| VERI_MODELI | §9.5 yeni satırlar | — | `derived.card_tendency`, `derived.speed`, `derived.experience` dönüşüm formülleri | Türetilmiş alanların MatchInput yolu |
| VERI_MODELI | §9.5 sonu (yeni paragraf) | — | Motor takma adı → kanonik anahtar → kalıcı dizin eşlemesi (`N(teknik_şut)` → `shooting` → `attributes[4]`, `N(kaleci_bileşik)` → `attributes[40, 42, 41, 43, 45]`, `N(disiplin)` → `hiddenTraits[7]` vb.) | Paket E ikinci maddesi |
| VERI_MODELI | §18.1 | Gizli karakter 20 B; yapısal toplam ≈ 270 B | 16 B; ≈ 265 B (hedef ≤ 320 B değişmedi) | 16 anahtar |
| SOZLUK_ARAYUZ | Durum satırı | "TAKTIK turu"; VERI_MODELI "başka görev düzeltecek"; KARARLAR K1–K10, `td-report/calib/` | VERI turunda sayımlar tekleştirildi; VERI_MODELI §9 da sözlüğe göre düzeltildi; MAC/DUNYA/YOL başka görevlerde; `docs/KARARLAR.md` K1–K11 | Güncel durum |
| SOZLUK_ARAYUZ | Sayım özeti | 49 / 16 (12 etkin + 4 pasif) / 5 / 3 / 2 | Dizi tipleriyle (`uint8[49]`, `uint8[16]`); alt satırlar "V0.1 etkin 12 = 7 motor + 5 motor dışı" ve "pasif 4"; türetilmişlerin etkinliği (`speed`, `card_tendency` etkin; `experience` pasif); **tek sayı kuralı** paragrafı (12; 13 ya da 7 yazılmaz; eski "20 gizli"nin dökümü); 49 + 16 = 65 bayt | (E) tek sayı; DENETIM_2 §2 |
| SOZLUK_ARAYUZ | A.1 takma adlar | 6 takma ad | + `N(disiplin)`, `N(tutarlılık)`, `N(baskıDayanımı)`, `N(hırs)`; VERI §9.5 dizin eşlemesine atıf; MAC §7.11 "gizli agresiflik varsa ortalaması" geçersiz (MAC görevi) | Paket E |
| SOZLUK_ARAYUZ | A.2 başlık, #9 `temperament` | "16 alan (sıra = dizi dizini)"; #9 "Evet" | "dizin = # − 1, VERI §9.4 B; 12 etkin (7 motor + 5 motor dışı) + 4 pasif"; #9 "Evet (motor dışı; motora yalnız `card_tendency` üzerinden girer)" | VERI_MODELI ile dizin uyumu; motor alt kümesinin net olması |
| SOZLUK_ARAYUZ | A.3 `card_tendency` | Kullanım: K7 terimi | "V0.1 etkin (türetilmiş; saklanan sayıma girmez). MatchInput `derived.card_tendency`" eklendi | (E) K7 kart lojiti → etkin |
| SOZLUK_ARAYUZ | A.3 sonu "Sayım kararı" | 16; 12 + 4 | + MatchInput `hiddenTraits` = 7 motor alanı; türetilmişler `derived` alanında | C.1 ile uyum |
| SOZLUK_ARAYUZ | C.1 `hiddenTraits` | "A.2'deki etkin gizli alanlar" | 7 motor alanı adlarıyla; motor dışı 5 ve pasif 4 gönderilmez | VERI §9.5 ile aynı |
| SOZLUK_ARAYUZ | C.1 yeni `derived` | — | `{speed, card_tendency, experience}` 1–20 | Türetilmiş alanların sözleşmedeki yeri |
| SOZLUK_ARAYUZ | C.1 `form` | Yalnız Form10 formülü | VERI §9.5 formülüyle aynı olduğunun ispatı (Form10 = (m+100)/2) | Görünür çelişkiyi kapatma (D-29) |
| SOZLUK_ARAYUZ | D-04 | 16 + 5 görünür + 3 türetilmiş | 49 görünür + 16 gizli (12 + 4) + 3 türetilmiş; 5 görünür karakter niteliği 49'un içinde; VERI_MODELI de aynı sayıyı yazıyor | (E) |
| SOZLUK_ARAYUZ | D-21, D-22, D-23, U-01–U-05, U-07 | "Motor/MAC_MOTORU düzeltecek", "Motor kararı verecek" | "— başka görev (MAC) yapıyor" | Görev talimatı |
| SOZLUK_ARAYUZ | D-28 (yeni) | — | VERI_MODELI 20/6/7 ve `card_tendency` çelişkisi → çözüldü; kalan: PERFORMANS_KAYIT §3 "20 gizli" | (E) |
| SOZLUK_ARAYUZ | D-29 (yeni) | — | Form dönüşümü iki biçimi aynı | Uyuşmazlık günlüğü |
| SOZLUK_ARAYUZ | E durum açıklaması | UYGULANDI = TAKTIK turu; AÇIK = başka görev | UYGULANDI (hangi tur); "AÇIK — başka görev yapıyor (GÖREV)"; AÇIK = atanmamış | Görev talimatı |
| SOZLUK_ARAYUZ | E satırları | MAC satırlarının bir kısmı "(AÇIK)", bir kısmı etiketsiz; VERI_MODELI, DUNYA, DENETIM, TEST_PLANI etiketsiz | Tüm MAC satırları "AÇIK — başka görev yapıyor: MAC"; yeni MAC satırı (§4.5/§7.10/§7.11/§12.2: takma adlar, gizli agresiflik, `derived.card_tendency`, §12.2 → TEST_PLANI §6.6); VERI_MODELI "UYGULANDI — TEST turu" + yeni "UYGULANDI — VERI turu" satırı; DUNYA "başka görev: DUNYA"; yeni YOL_HARITASI satırı "başka görev: YOL"; DENETIM "AÇIK — Paket F"; TEST_PLANI "UYGULANDI — TEST turu" + yeni "UYGULANDI — VERI turu" satırı; yeni PERFORMANS_KAYIT satırı "AÇIK"; TAKTIK/OYUNCU zaten UYGULANDI | Görev talimatı |
| TEST_PLANI | §6.6 | 5 sütunlu tablo (ΔE, G, B, Z, S); tolerans ayrı madde; "ΔE = 400'de zayıf galibiyet > %3"; "0,86 kabul" | **Tek kaynak** tablosu: ΔE, λ_güçlü/λ_zayıf (1,48/1,48; 1,80/1,15; 2,10/0,85; 2,53/0,42), G/B/Z, S (model), klasik Elo S (0,50/0,64/0,76/0,91), kabul eşiği, alarm eşiği. 400 satırı: Z kabul = alarm sınırı **%4–10** (K11), S ≥ 0,90 alarm. Nötr saha / ev avantajı hariç ifadesi; örneklem ve standart hata; S toleransının türetilmesi; K11 kuyruk ilkesi; klasik Elo'dan sapmanın 4 maddelik gerekçesi (düşük skor + beraberlik, negatif binom σ_m = 0,30 ile doyum, 0,0045 eğiminin orta farklarda klasiğe yakın seçilmesi, nötr saha); MAC_MOTORU §12.2'nin bu tabloya bağlanacağı (MAC görevi) | Paket G; K3; K11 |
| TEST_PLANI | §6.6 tutarlılık notu (yeni) | — | 200 satırında G/B/Z'den hesaplanan S = 0,705–0,735, K3 bandı 0,73–0,76 → S kabulü 0,705–0,785; G/B/Z birincil ölçüt | DENETIM_2 §4 tarzı iç tutarlılık kontrolü; aşağıdaki açık konu |
| TEST_PLANI | §6.7 T4 | "S = 1/(1+10^(−ΔE/400)) eşdeğeri, K3 tablosuyla" | S → ΔE dönüşümü §6.6 model eğrisinin tersiyle; klasik formül küçük farkları ≈ %15 eksik okurdu (0,62 → ≈ 85 Elo) | §6.6 ile tutarlılık |
| TEST_PLANI | §6.7 T5 | "±2,5 / ±5; ΔE = 400'de zayıf galibiyet > %3" | §6.6 kabul/alarm eşikleri; 400'de zayıf galibiyet **%4–10**; S ≥ 0,90 alarm | K11 |
| TEST_PLANI | §6.8 (yeni) | — | K11 testleri: **T10** taktik ve yetenek etkisi (iyi uyum +0,15…+0,30, kötü −0,15…−0,30 gol farkı/maç, simetri ≤ 0,05; alarm < 0,10 / > 0,40; ΔG = 10 → ΔE 120 ± %20); **T11** lig ortalaması gol 2,95–3,05 (uyarı 2,75–2,95 / 3,05–3,25; alarm ±0,25; KARARLAR revizyonu olmadan ortalamayı 3,05'in üstüne taşıyan değişiklik birleştirilmez); **T12** güçlü-zayıf kuyruğu (400'de Z %4–10, 200'de G %60–63; ≥ 3 farklı galibiyet payı raporlanır) | K11 |
| TEST_PLANI | §6.9 (yeni) | Durum alanı yoktu | T1–T12 durum tablosu (planlandı / çalıştırıldı / geçti; tanımlar; değişiklik yalnız kapı raporuyla); şimdi hepsi "planlandı"; td-report/calib denemeleri "çalıştırıldı" sayılmaz | Paket G ikinci maddesi; Paket H |
| TEST_PLANI | §16 Aşama 5 | T1–T9, §6.6 | + §6.8 T10–T12, durum §6.9 | K11 |
| TEST_PLANI | §21 | "§6.7 T1–T9 yeşil" | "T1–T9 ve T10–T12 yeşil (§6.9'da geçti)" | K11 |
| TEST_PLANI | §22.2 kapı raporu | T1–T9 | T1–T12; §6.9 güncellenir | K11 |
| TEST_PLANI | §23.2 Gol/maç | 3,00; kabul ±0,10, alarm ±0,25 | Kabul 2,95–3,05 (K11, T11), uyarı 2,75–2,95 / 3,05–3,25, alarm < 2,75 / > 3,25 | K11 |

## 2. Açık konular (bu görevin dosyaları dışında veya karar gerektiren)

| Konu | Yer | Öneri / sahibi |
|---|---|---|
| K3 200 Elo satırı iç tutarlılığı: G %60–63, B %20–21 → S = G + B/2 = 0,705–0,735; K3 metni "S ≈ 0,73–0,76" | `KARARLAR.md` K3 | KARARLAR sahibi: S bandını 0,71–0,74'e indirmeli ya da G/B/Z hücrelerini düzeltmeli. TEST_PLANI şimdilik G/B/Z'yi birincil, S'yi 0,705–0,785 kabul bandıyla türetilmiş ölçüt sayıyor. (100 ve 400 satırları tutarlı: 0,62; ≈ 0,85–0,885.) |
| "49 görünür + 20 gizli alan" ifadesi | `PERFORMANS_KAYIT.md` §3 bellek tablosu | 16 olarak düzeltilmeli (bellek tahmini değişmez); SOZLUK E'de AÇIK |
| MAC_MOTORU §7.11 "gizli agresiflik varsa ikisinin ortalaması"; §4.5 gizli özellik tablosu; §12.2 Elo bantları | `MAC_MOTORU.md` | MAC görevi (SOZLUK E satırları) |
| "görünür 49, gizli 20" ifadesi | `DENETIM_2.md` §2 | Denetim belgesi (tarihsel); D-28 ile çözüldüğü not edildi |
| §6.6 W/D/L sayıları bu turda yeniden simüle edilmedi | — | Sayılar K3 kalibrasyonundan aynen alındı. λ değerleri (2,95 toplam, 0,0045·ΔE) elle hesaplandı; Poisson yaklaşımıyla yapılan elle kontrol (400 → S ≈ 0,89 Poisson, negatif binomla daha düşük) K3 bandıyla uyumlu |
