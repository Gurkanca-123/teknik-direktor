# Düzeltme Kaydı — DUNYA görevi (6 Ara 2026)

Kapsam: `docs/DUNYA.md`, `docs/TASARIM.md`, `docs/TASARIM_KULUP.md`, `docs/DENETIM.md`. Kaynak: `KARARLAR.md` K3, K4, K8, K9, K11; `DENETIM_2.md` §1 (K8/K9), §3, §5 Paket B/F; `TELIF.md` P2–P4; `TEST_PLANI.md` §15. Hedefli Edit; baştan yazım yok. Başka dosyaya dokunulmadı.

## 1. DUNYA.md

| Bölüm | ESKİ | YENİ | Neden |
|---|---|---|---|
| §2 giriş | "İlk sürümde hepsi etkin olmayacaktır." | V0.1'de tek etkin ülke Veyruna; diğer 7 ülke V0.2+ şablonu; tablo takım sayıları tam dünya yapısı; sürüm numaraları `YOL_HARITASI.md` §4'e tabi | K8 "tek etkin ülke"; sürüm kanonik kaynağı |
| §2.1 Veyruna | Takvim satırı yok; Kupa "64 takımlı tek maç eleme" | Yeni satır "Lig biçimi ve takvim: çift devre, V0.1 12 takım → 22 lig haftası, `TASARIM.md` §4.4"; Kupa: tam yapı 64 (V0.2+), **V0.1: 24 takım → 32'lik tablo, 8 bay, 23 maç** | K8 (22 hafta, kupa ≈ 23 maç); tek takvime atıf |
| §2.5 Qorvassa | "Üç devreli lig; …" | "**V0.2+ şablonu:** üç devreli lig (12 takım → 33 lig haftası) …; V0.1'de etkin değil" | 3 devre/33 hafta V0.1 değil (DENETIM_2 §2 takvim) |
| §2.9 (yeni) | — | Lig gol profili tablosu (8 ülke, 2.75–3.44 bandında; Veyruna 2.95); K3/K11 güç→sonuç bantları (Elo 200: %60–63; Elo 400: %78–82, zayıf %5–10); taktik/uyum +0.15–0.30 gol; üst ligde başlangıç güç yayılımı ≈ 350–450 Elo (kalibrasyonla ayarlanır) | K3 lig ortalaması parametresi; K11 ilkeleri; "en güçlü en zayıfa nadiren yenilir" lig içinde gözlenebilsin |
| §3 | "Her kulübün 20–24 oyuncusu bulunur." / "Başlangıç oyuncu nüfusu yaklaşık 528–624 kişidir." | K8 tablosu: 1 etkin ülke, 24 kulüp (12+12), 22 lig haftası, kadro **V0.1: 20–24 (ort. 22); V0.3+: 23–28**, 480–576 kulüp oyuncusu + ≈ 60 serbest/akademi = **≈ 600 kayıt (540–640)**, 264 lig + ≈ 23 kupa maçı | K8; DENETIM_2 Paket B "DUNYA kadro kuralı kaynak olsun"; 528–624 yanlış aritmetikti |
| §3 son madde | "V0.2'de Oskelith eklenerek …" | Aynı + "(`YOL_HARITASI.md` §4 V0.2 ile aynı)" | Sürüm atfı |
| §4.1 | Tablo başlığı notsuz; V0.5 "Kıtalar arası dünya kupası"; V1.0 "Sekiz ülke …" | Not: kanonik matris `YOL_HARITASI.md` §4; V0.1 satırına K8 ölçeği; V0.5 ve V1.0 **[SÜRÜM ÇELİŞKİSİ]** (YOL_HARITASI'nda dünya kupası V0.8, V0.5 sponsorluk/tesis; V0.7 dört ülke) | Görev: çelişen sürümleri işaretle, kanonik olana atıf ver (YOL_HARITASI'nı başkası yazıyor) |
| §5.1 adım 3 | "Lig yapıları, takvimler ve kurallar belirlenir." | + takvim şablonu `TASARIM.md` §4.4 (46 hafta çerçeve, 38 aktif + 8 tatil, lig 6–30. haftalarda 22 maç günü); `TASARIM_KULUP.md` L aynı takvime atıf | Üç belge tek takvime atıf yapsın |
| §5.3 | — | Bütçeden türeyen güç yayılımı §2.9 hedefiyle kontrol edilir | K11 bağlantısı |
| §6.1 | "Kadro büyüklüğü … 20–24 oyuncu hedefler." | Tek kural: **V0.1: 20–24 (ort. 22); V0.3+: 23–28**; akademi bu sayıya girmez (≈ 60 havuz); V0.1 kayıt tavanı 25 üretim üst sınırının üstünde | Kadro kuralı tek ifade |
| §6.3 | "Karakter değerleri 1–100 aralığındadır" | 1–20 (`VERI_MODELI.md` `HiddenTrait1to20`), formüle N(a) = (a−1)/19 ile [0,1] | Ölçek kuralı (görev metni; VERI_MODELI "eski 1–100 geçersiz") |
| §7.5 normalleştirme | 7 adım; adım 4'te "boşlukları kaldırma", adım 5'te ek soyma, adım 6'da boşluk teke indirme (çelişkili sıra) | TELIF P2 ile aynı 6 adım: NFKD → küçük harf (Türkçe yerel) → karakter sadeleştirme → noktalama boşluğa, çoklu boşluk teke, **boşluk korunur** → ek soyma (kelime sınırında, kök silinmez) → **sonra boşluk kaldırılır** (`key` + `tokens`) | Ek soyma kelime sınırı ister; TELIF P2 sırası |
| §7.5 yakınlık | "Kısa adlar için … ses benzerliği ve kelime parçası kontrolü de çalışır." | E1–E7 kodları; kısa ad (`len(key) ≤ 4`): Levenshtein yerine E1 + `fon()` (E4) + E2; `≤ 2` üretilmez (TELIF P3 **E6**, `fon()` tanımı TELIF P3) | TELIF P3/E6 atfı |
| §7.5 son madde | "Şüpheli durumda üretim durur ve ad listesi denetim raporuna alınır." | Oyun içi üretim: aynı RNG akışından **yeniden dener, ≤ 20 deneme**, sonra yedek kalıp + `NAME_FALLBACK`; elle yazılmış içerikte tek ret → **CI durur**; reddedilenler rapora (`TEST_PLANI.md` §15.1) | TELIF P4; oyun içinde üretim durmamalı (sonsuz döngü/kilit yok) |
| §7.5 pseudo-code | `normalize → reject/accept` | 20 denemelik döngü + `passes_E1_to_E7` + yedek kalıp | P4 davranışıyla uyum |

## 2. TASARIM.md

| Bölüm | ESKİ | YENİ | Neden |
|---|---|---|---|
| §4.4 lig yapısı paragrafı | "22 lig + 0–4 kupa"; "Diğer belgeler bu takvime atıf yapar (…)"; "kadro 20–24 (ort. 22)" | "22 lig + **1–5 kupa** (24 takım, 32'lik tablo, 8 bay; bay alan 1–4, diğerleri 1–5; toplam 23 kupa maçı)"; "**Bu tablo kanonik V0.1 takvimidir**" + atıf yapan bölümler (`DUNYA.md` §2.1/§3/§5.1, `TASARIM_KULUP.md` §0, L3/L6); 22 lig haftası; kadro "V0.1: 20–24 (ort. 22); V0.3+: 23–28" (kaynak DUNYA §3/§6.1) | Kupa: 5 tur (hafta 9, 13, 23, 27, 32), her kulüp en az 1 maç oynar; §3'teki "1–5 kupa" ile çelişiyordu; tek takvim; tek kadro kuralı |
| §7 giriş | "2 lig, 24 kulüp, 480–576 kulüp oyuncusu + ~60 serbest havuz; kapsamın nihai hâli `YOL_HARITASI.md`" | Tek etkin ülke, 24 kulüp (12+12), 22 lig haftası, kadro 20–24 → 480–576 + ≈ 60 = ≈ 600 kayıt (540–640); kapsam YOL_HARITASI §2, sürüm numaraları YOL_HARITASI §4 (bu belgedeki etiketler geçici) | K8 bileşenlerinin tamamı aynı biçimde; sürüm atfı |
| B.3.5 | Yalnız "A kadro kaydı: en fazla 25" | Yeni satır "Kadro büyüklüğü (üretim): V0.1: 20–24 (ort. 22); V0.3+: 23–28"; kayıt satırı: "V0.1: en fazla 25 …; V0.3+ tavanı ülke kuralı (ör. Tazhiren 25)" | Kadro kuralı tek ifade; 25 ile 23–28'in ilişkisi açık |
| J.3 görünüm tablosu | "İzometrik görünüm: Yok (V0.3)" | "Yok (V0.3 **[SÜRÜM ÇELİŞKİSİ]**: YOL_HARITASI §4'te V0.3 kıta turnuvası; izometrik atanmamış)" | Çelişen sürüm işareti |
| §8 J satırı | "izometrik (V0.3)" | "izometrik (V0.3 **[SÜRÜM ÇELİŞKİSİ]**, bkz. J.3)" | Aynı |
| §9 T11 | "`MAC_MOTORU.md` kalibrasyon tablosu" | + lig ort. ≈ 3 gol/maç (2.75–3.44; varsayılan 2.95–3.05; ülke değerleri DUNYA §2.9); gol artırarak kolaylaştırma yok | K3/K11 |
| §9 T12 (yeni) | — | Güç farkı → sonuç: Elo +200 → %60–63; Elo +400 → %78–82, zayıf %5–10 (kabul %4–10); tek tablo MAC_MOTORU §12 = TEST_PLANI §6.6 | K3/K11 "en güçlü en zayıfa nadiren yenilir" |
| §9 T13 (yeni) | — | Taktik/uyum ≈ +0.15–0.30 gol farkı/maç; kötü uyum aynı büyüklükte negatif (T8 ile birlikte) | K11 "taktik ve yetenek etkisi" |

Not: §4.1 ve §4.4 zaten 46 hafta çerçeve / 38 aktif hafta (K9) ve 12+12 / 22 hafta içeriyordu; G.3.2/G.3.4'teki "eski 46 haftalık" ifadeleri tarihçe olarak kaldı (aktif katsayı değil).

## 3. TASARIM_KULUP.md

| Bölüm | ESKİ | YENİ | Neden |
|---|---|---|---|
| §0 Sezon takvimi | "Temmuz hazırlık → Ağustos–Mayıs resmi maçlar → Haziran ara/transfer" | Kanonik V0.1 takvimi `TASARIM.md` §4.4 (hazırlık 1–5, yaz penceresi 1–9, lig 6–16 + 20–30 = 22 hafta, kış arası 17–19, kış penceresi 17–20, final/kapanış 31–34, sezon sonu 35–38, tatil 39–46; gelişim 38 aktif hafta); ay adları yalnız anlatım | Tek takvim (DENETIM §2.3, DENETIM_2 K9) |
| L3 Takvim | "Hafta sonu lig, hafta içi kupa/kıta. Kış arası ülke parametresi (0–5 hafta)." | + V0.1 takvimi TASARIM §4.4 (lig 6–16 ve 20–30; kış 17–19; kupa 9, 13, 23, 27; final 32); DUNYA §2.1/§3 aynı takvime atıf | Aynı |
| Ek A L satırı | "V0.1: … play-off, baraj, ulusal kupa, Süper Kupa" / "çoklu ülke (V0.3)" | V0.1: 1 etkin ülke, 12+12 = 24 kulüp, 22 lig haftası, 2 doğrudan yükselme/düşme, ulusal kupa (23 maç). Sonraki: play-off, baraj, üç devre, Süper Kupa, ikinci ülke, bölünmüş sezon (V0.2); kıta (V0.3) | L kapsam paragrafı (play-off/baraj/Süper Kupa V0.2) ve YOL_HARITASI §4 (ikinci ülke V0.2) ile çelişiyordu |
| Ek A giriş notu (yeni) | — | K8 ölçeği; sürüm kanonik kaynağı YOL_HARITASI §4; çelişen numaralar listesi | Sürüm atfı |
| Ek A N/O/R/S/P satırları | "(V0.2)", "(V0.3)" | **[SÜRÜM ÇELİŞKİSİ]** etiketi; P'ye "derin akademi V0.5 → YOL_HARITASI V0.6" | YOL_HARITASI §4: sponsorluk/tesis/yönetim/basın V0.5, derin akademi V0.6 |
| P kapsam paragrafı | "**V0.5:** derin akademi (U19 ligi, kiralık ağları)." | "**V0.5 [SÜRÜM ÇELİŞKİSİ: YOL_HARITASI §4'te V0.6]:** …" | Aynı |
| E1 satır 5 | "25 kayıt, ≥ 6 yerel" | "Kadro V0.1: 20–24 (ort. 22), V0.3+: 23–28 (DUNYA §3); V0.1 kayıt tavanı 25; ≥ 6 yerel (V0.2)" | Tek kadro kuralı |
| E1 satır 7 | "Hedef: lig favorisinin tek maç kazanma olasılığı %55–70" | Sezon ortalaması (tüm rakiplere) %55–70; tek maç bantları K3: Elo +200 → %60–63, Elo +400 → %78–82, zayıf %5–10; taktik/uyum +0.15–0.30 gol; "sıkıştırma kuyruğu bu bantların dışına itmez" | Eski ifade, güçlünün en zayıfa karşı da %70'in altında kalabileceği izlenimi veriyordu (K11 ile çelişki) |
| E1 satır 17 | "Kimya etkisi ±%5 (bölüm 1)" | "Kimya/uyum ±%4 (0.96–1.04); bağlam çarpanları birlikte 0.90–1.10 (K4; eski ±%5 geçersiz)" | K4 |
| E5 | "Yıllık yönetimsel müdahale (30 kulüplük dünya) 0.1–0.5 / sezon" | "V0.1: 24 kulüplük dünya (K8) … 0.08–0.4 / sezon" (orantılı) | K8 ölçeği |

Not: L2, L5, L kapsam paragrafı ve L risk (3) zaten 12+12 / 22 hafta / üç devre V0.2+ içeriyordu; değiştirilmedi.

## 4. DENETIM.md

| Bölüm | ESKİ | YENİ | Neden |
|---|---|---|---|
| Başlık altı (yeni) | — | "Durum: ilk denetim (tarihsel kayıt); sayısal öneriler (kulüp 24/26, takvim vb.) DENETIM_2.md ve KARARLAR.md ile güncellendi" + K8 özeti, takvim ve sürüm kaynağı; eski öğeler [ESKİ/GEÇERSİZ] | Görev (F) |
| §2.1 | 26 kulüp, 14+12, 26/33 hafta, ≈ 700, 528–624 gözlem ve alternatif öneriler | "Çözüldü (K8)" notu; eski gözlemler ve 26 kulüp/14+12 alternatifleri **[ESKİ/GEÇERSİZ]**; oyuncu sayısı ≈ 600 (540–640) | K8 |
| §2.2 | TASARIM D.6 "2 ülke + dış pazar" | **[ESKİ/GEÇERSİZ]** + düzeltilmiş hâli (tek etkin ülke, kurgusal dış pazar) | K8 |
| §2.3 | Takvim çelişkileri ve "üç devre 33 hafta" seçeneği | "Çözüldü" notu (TASARIM §4.4); eski satırlar ve 33 hafta seçeneği **[ESKİ/GEÇERSİZ]** | K8/K9 |
| §2.4 | Kadro önerisi açık | "Çözüldü": V0.1 20–24 (ort. 22), V0.3+ 23–28; kayıt tavanı 25; maç kadrosu 11+7 | Tek kadro kuralı |
| §2.5 | "16 etkin + 4 sonraki sürüm" örneği | **[ESKİ/GEÇERSİZ örnek]** — güncel VERI_MODELI §9.3–§9.4 (49 görünür, 20 gizli, 1–20; V0.1 etkin sayısı Paket E) | VERI_MODELI güncel durumu |
| §2.6 | PERFORMANS "30 kulüp/500 oyuncu" | **[ESKİ/GEÇERSİZ]** (K8: 24 kulüp, ≈ 600 kayıt) | K8 |
| §2.10 | — | Güncel durum: kanonik matris YOL_HARITASI §4; DUNYA/TASARIM_KULUP çelişkileri [SÜRÜM ÇELİŞKİSİ] etiketli | Sürüm atfı |
| §3.1 | "yaklaşık 500 civarı oyuncu" | **[ESKİ/GEÇERSİZ]** (≈ 600, 540–640) | K8 |
| §3.2 | Cihaz profili çelişkisi | **[ESKİ]** K8 tek profil | K8 |
| §6 madde 1, 4, 5, 9 | Açık P0/P1 maddeler | 1 ve 4 **[ÇÖZÜLDÜ]**; 5 **[KISMEN]**; 9'da 26/30 kulüp **ESKİ/GEÇERSİZ** | K8/K9, sürüm matrisi |

## 5. Açık kalanlar (bu görevin dosyalarında, başka paketin kararı gerekiyor)

| Konu | Yer | Durum |
|---|---|---|
| CA/PA ölçeği | `DUNYA.md` §6.2 "1–100", `TASARIM.md` ölçek tablosu "1–100", `VERI_MODELI.md` `ca/pa` "1–200" | Dokunulmadı; VERI_MODELI/Paket E kararı bekleniyor |
| Sürüm numaraları | DUNYA §4.1 (V0.5, V1.0), TASARIM J.3/§8 (izometrik V0.3), TASARIM_KULUP Ek A (N/O/R/S/P) | [SÜRÜM ÇELİŞKİSİ] etiketli; uzlaştırma YOL_HARITASI §4 sahibinde |
| §2.9 ülke gol ortalamaları ve güç yayılımı (≈ 350–450 Elo) | DUNYA §2.9 | Yeni başlangıç değerleri; K3 bandı içinde; kalibrasyon testiyle (TEST_PLANI §6.2/§6.6) doğrulanacak |
| Yerel yetişmiş kotası | TASARIM B.3.5 "≥ 4 / 25", TASARIM_KULUP P "≥ 6 (V0.2)" | Görev kapsamı dışı; ayrı tekleştirme gerekir |
