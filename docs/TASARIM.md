# Oyun Tasarım Belgesi (GDD) — Bölüm 1/2

> Proje: kurgusal, derin futbol yönetim simülasyonu (çalışma adı: *Teknik Direktör*).
> Tarih: 6 Aralık 2026. Durum: **taslak v0.1**. Kod yok; yalnız tasarım.
> Kaynaklar: `BRIF.md` (EK t109u dahil), `ARASTIRMA.md`, `TELIF.md`.
> Bu bölüm: **vizyon, ilkeler, oyun döngüsü, ekran akışı, sistemler A–J**.
> Bölüm 2: sistemler K–T (rakip TD YZ, lig/kupa, finans, sponsorluk, stadyum/tesis, akademi, yönetim/taraftar, medya, sezon sonu).

**Belge haritası (bu belgede tekrarlanmayan ayrıntılar):**

| Konu | Belge |
|---|---|
| Maç motoru matematiği, olay modeli, kalibrasyon | `MAC_MOTORU.md` |
| Taktik parametreleri, roller, organizasyonlar, duran top | `TAKTIK.md` |
| Gizli karakter, moral, kimya, hiyerarşi | `OYUNCU_KARAKTERI.md` |
| Modüller, Worker, kayıt/yükleme, performans | `MIMARI.md` |
| Varlıklar, alanlar, nitelik ölçekleri | `VERI_MODELI.md` |
| Kurgusal ülkeler, ligler, kültürler, ad üretimi | `DUNYA.md` |
| Aşamalar, sürümler, test planı | `YOL_HARITASI.md` |

**Belgede kullanılan ölçekler (nihai tanım `VERI_MODELI.md`):**

| Büyüklük | Ölçek | Not |
|---|---|---|
| Oyuncu niteliği | 1–20 | Teknik, zihinsel, fiziksel, kalecilik |
| Gizli karakter özellikleri | 1–20 | Profesyonellik, sakatlık yatkınlığı, büyük maç vb. |
| Güncel Yetenek (GY) | 1–100 | Niteliklerin pozisyona göre ağırlıklı özeti |
| Potansiyel (PO) | 1–100 | Gizli tavan; scout yalnız tahmin eder |
| Moral, kondisyon, maç formu, tanışıklık | 0–100 | Yüzde gibi okunur |
| TD itibarı, kulüp prestiji | 0–100 | Ondalıklı tutulur |
| Para | Kr (kurgusal *Kredi*) | Ülke para birimleri V0.2+; V0.1 tek birim |

> Tüm sayılar **başlangıç değeridir**; uzun sezon bot testleriyle (`YOL_HARITASI.md`, aşama 10) ayarlanır. Parametreler kodda sabit değil, veri dosyasında (denge tablosu) tutulur.

---

## 1. Vizyon

### 1.1 Tek cümle
**Kurgusal bir futbol dünyasında, küçük bir kulübün başına geçen teknik direktör olarak; taktik, oyuncu yetiştirme ve akıllı kulüp yönetimiyle kulübü 15–20 sezonda dünyanın en büyüklerinden birine taşı. Her kararın sahada ve kulübün geleceğinde ölçülebilir bir sonucu olsun.**

### 1.2 Oyunun vaadi (oyuncunun aklında kalması gereken 5 şey)

| # | Vaat | Nasıl karşılanır |
|---|---|---|
| 1 | "Taktiğim maçı değiştirdi, nedenini görüyorum." | 2D maç + maç sonrası **"neden" raporu** (J, `TAKTIK.md`) |
| 2 | "Bu çocuğu ben yetiştirdim." | Yaş eğrisi + antrenman + kiralık + oynama süresi (G, C, B) |
| 3 | "Parayla değil akılla yükseldim." | Ekonomi dengesi, scout bilgi asimetrisi, değer/maaş disiplini (C, D, M) |
| 4 | "Rakip beni çözdü, ben de onu." | Rakip TD YZ analizi (K, bölüm 2) + maç içi müdahale (J) |
| 5 | "Dünya yaşıyor." | Yeni nesil, emeklilik, yükselen/düşen kulüpler (`DUNYA.md`) |

### 1.3 Farklılaştırıcılar (türdeki yaygın şikâyetlere karşılık)

| Türdeki sorun (`ARASTIRMA.md` §6) | Bizim cevabımız |
|---|---|
| "Maça etkim yok" hissi | Taktik → olay olasılıkları zinciri şeffaf; maç sonrası etki dökümü |
| Antrenman/sözleşme/basın angaryası | Şablonlar, toplu işlem, **asistana devret**, gelen kutusunda tek tık yanıt |
| Zayıf YZ transferleri | YZ kulüpler ihtiyaç + bütçe + felsefeye göre karar verir; ligler arası yarış |
| Küçük ligler hiç yükselemez | Yayın geliri dağılımı ve kıtasal katsayı denge testine tabi (bölüm 2, M/L) |
| Tekrar eden gol kalıpları | Konum tabanlı 2D motor + çeşitlilik metrikleri (`MAC_MOTORU.md`) |

---

## 2. Tasarım ilkeleri

| # | İlke | Somut kural |
|---|---|---|
| İ1 | **Karar → sonuç** | Her ekranda en az bir kararın görünür etkisi gösterilir (ör. antrenman ekranında "bu hafta beklenen yük/kazanım"). Etkisi ölçülemeyen ayar eklenmez. |
| İ2 | **Açıklanabilirlik** | Her önemli sonuç (gol, sakatlık, kovulma, transfer reddi) en fazla 3 maddelik bir nedenle gelir. |
| İ3 | **Düşük sürtünme** | Her yönetim alanı "asistana devret" ile otomatik çalışabilir; oyuncu yalnız istediği alanı yönetir. Bir oyun haftası ≤ 3 zorunlu tıklama ile geçebilmeli (maç hariç). |
| İ4 | **Bilgi asimetrisi** | Rakip/yabancı oyuncunun nitelikleri ve tüm gizli özellikleri scout ile açılır (D). |
| İ5 | **Adil yükseliş** | Küçük kulübün 8–12 sezonda üst lig şampiyonluğu yolu bot testlerinde ≥ %5 olasılıkla mümkün olmalı (iyi oynayan insan için çok daha yüksek). |
| İ6 | **Bağımsız maç motoru** | Motor yalnız `MacGirdisi → MacCiktisi` sözleşmesi ile konuşur (`MIMARI.md`). Transfer/ekonomi kodu motoru import etmez. |
| İ7 | **Determinizm** | Aynı tohum (seed) + aynı girdi = aynı maç/sezon. Test ve hata ayıklama için şart. |
| İ8 | **Yaşayan dünya** | Kullanıcının kulübü yokken de dünya aynı kurallarla işler; kullanıcıya özel kural yok. |
| İ9 | **Kurgusallık** | Gerçek ad/görsel/metin yok (`TELIF.md`). |
| İ10 | **Uzun ömür** | 20 sezon sonunda kayıt dosyası ve sezon simülasyon süresi bütçe içinde kalır (`MIMARI.md`). |

---

## 3. Hedef oyuncu

| Profil | Pay (hedef) | Ne ister | Tasarım karşılığı |
|---|---|---|---|
| **Taktik meraklısı** | %40 | Rol, talimat, rakip analizi, maçı izleme | E, F, J, K; tam hız 2D maç |
| **Kulüp kurucu** | %35 | Akademi, transfer, ekonomi, uzun dönem | B, C, D, G, M, O, P |
| **Hızlı oynayan** | %25 | Bir sezonu birkaç saatte bitirmek | Önemli anlar modu, asistana devret, şablonlar |

- Dil: Türkçe öncelikli (çeviri altyapısı V0.2+).
- Platform: masaüstü tarayıcı birincil, tablet ikincil; mobil telefon yalnız "görüntüle + basit karar" (`MIMARI.md`).
- Oturum: 30–90 dk. Hedef sezon süresi: **taktik meraklısı 10–14 saat, kulüp kurucu 6–8 saat, hızlı oyuncu 2–3 saat** (V0.1: 22 lig + 1–5 kupa = 23–27 resmî maç, artı 3–5 hazırlık maçı; V0.1 sezonu daha kısa olduğundan süreler alt uca yakın).

---

## 4. Oyun döngüsü

### 4.1 Dört katmanlı döngü

| Katman | Süre (oyun içi) | Gerçek süre (orta tempo) | Ana kararlar | Geri bildirim |
|---|---|---|---|---|
| **Gün** | 1 gün | 5–60 sn | Gelen kutusu yanıtı, sakatlık kararı, teklif yanıtı | Bildirim, antrenman raporu |
| **Hafta** | 7 gün, 1–2 maç | 8–25 dk | Antrenman planı, kadro/ilk 11, taktik, rakip hazırlığı, transfer adımı | Maç sonucu, form, moral, tablo |
| **Sezon** | 46 haftalık takvim çerçevesi (38 aktif hafta + 8 tatil haftası) | 3–14 saat | Hedefler, bütçe dağılımı, kadro planı, sözleşmeler, akademi alımı | Sıralama, kupa, finans raporu, itibar |
| **Kariyer** | 15–20+ sezon | 60–200 saat | Kulüp değiştirme, lisans, felsefe, tesis yatırımları | Kupa dolabı, efsaneler, dünya sıralaması |

### 4.2 Gün döngüsü
1. "**Devam**" düğmesi bir sonraki güne geçer; **engelleyici karar** (ör. maç kadrosu yok, teklif son günü) varsa durur.
2. Günlük işlemler sırası (deterministik): antrenman uygulanır → kondisyon/yük güncellenir → sakatlık testi → scout ilerlemesi → transfer YZ adımı → finans günlük kalemleri → olaylar/bildirimler.
3. Maç günü: maç öncesi ekranı → maç (J) → maç sonrası rapor → basın (tek tık, S bölüm 2).

### 4.3 Hafta döngüsü (tek maçlı tipik hafta)

| Gün | Varsayılan şablon | Oyuncunun tipik kararı |
|---|---|---|
| Pzt (maç+1) | Toparlanma + dinlenme | Sakat/yorgun listesi kontrolü |
| Salı | Fiziksel + teknik | Bireysel odaklar |
| Çarşamba | Taktik (hücum) + taktik (savunma) | Taktik değişikliği varsa yoğunluk |
| Perşembe | Taktik maç + duran top | — |
| Cuma | Rakip analizi + maç hazırlığı | Rakibe özel talimatlar (K raporu) |
| Cumartesi | **Maç** | İlk 11, yedekler, maç içi müdahale |
| Pazar | Dinlenme | Haftalık rapor okuma |

### 4.4 Sezon takvimi (V0.1 varsayılanı; lig yapısı ülkeye göre değişir, `DUNYA.md`)

| Dönem | Hafta | İçerik |
|---|---|---|
| Sezon öncesi | 1–5 | Yükleme antrenmanı, 3–5 hazırlık maçı, yönetim hedefleri, **yaz transfer penceresi açık** (1–9. hafta) |
| Lig 1. yarı | 6–16 | Lig 1–11. maç günü (hafta sonu); kupa 1. tur 9. hafta, 2. tur 13. hafta (hafta içi) |
| Kış arası | 17–19 | **Kış transfer penceresi (17–20. hafta)**, mini kamp |
| Lig 2. yarı | 20–30 | Lig 12–22. maç günü; kupa çeyrek final 23. hafta, yarı final 27. hafta |
| Kupa finali + sezon kapanışı | 31–34 | Kupa finali (32), yükselme/düşme kesinleşir (V0.1: 2 doğrudan iner, 2 doğrudan çıkar; play-off ve baraj V0.2+), yedek maç haftaları |
| Sezon sonu | 35–38 | Ödüller, değerlendirme, sözleşme bitişleri, emeklilikler (T, bölüm 2) |
| Tatil | 39–46 | Akademi alımı (yeni nesil), yaşlanma işlemi, bütçe yılı kapanışı; antrenman gelişimi işlemez |

V0.1 lig yapısı (kanonik): **Birlik Ligi = 12 kulüp, Kıyı Ligi = 12 kulüp, çift devre = 22 lig maçı/kulüp, 1 ulusal kupa** → bir kulüp sezonda 22 lig + 1–5 kupa (24 takım, 32'lik tablo, 8 bay; bay alan kulüp 1–4, diğerleri 1–5 maç; toplam 8+8+4+2+1 = 23 kupa maçı) + 3–5 hazırlık maçı oynar. **Bu tablo kanonik V0.1 takvimidir**; diğer belgeler buna atıf yapar (`DUNYA.md` §2.1/§3/§5.1, `TASARIM_KULUP.md` §0 ve L3/L6, `YOL_HARITASI.md`). V0.1 ölçeği (KARARLAR K8): 24 kulüp (12+12), tek etkin ülke, 22 lig haftası, kadro **V0.1: 20–24 (ort. 22); V0.3+: 23–28** (kural kaynağı `DUNYA.md` §3/§6.1) → ≈ 528 kulüp oyuncusu + ≈ 60 serbest/akademi havuzu = **≈ 600 oyuncu kaydı (540–640)**; sezonda lig 24×22/2 = 264 maç + kupa ≈ 23 maç.

**Gelişim takvimi (KARARLAR K9):** Sezon 46 haftalık bir takvim çerçevesidir; **antrenman gelişimi yalnız 1–38. haftalarda (38 aktif hafta) işler**, 39–46 tatildir (gelişim 0; yaşlanma/düşüş sezon sonunda tek seferde uygulanır). Yıllık gelişim hedefleri korunmuş, haftalık gelişim katsayıları ×(46/38) = **×1.21** ölçeklenmiştir (G.3.2–G.3.4). Ölçekleme yalnız oyuncu gelişimi katsayılarına (GY, rol, pozisyon öğrenme) uygulanır; taktik tanışıklık ve kondisyon gibi sezon içi hedefleri hafta/maç cinsinden tanımlı büyüklükler değişmez.

### 4.5 Kariyer yayı (hedeflenen deneyim)

| Sezon | Tipik durum | Ana gerilim |
|---|---|---|
| 1–2 | Alt lig/küçük kulüp, Lisans 1–2, itibar 10–20 | Hayatta kalma, ucuz keşif, kovulmamak |
| 3–6 | Yükselme, ilk akademi ürünleri, Lisans 3 | Bütçe vs. hırs, yıldızını satma kararı |
| 7–12 | Üst lig kulübü / büyük kulübe geçiş, Lisans 4 | Kıtasal kupa, rakip YZ seni çözüyor |
| 13–20 | Dünya devi veya kendi kulübünü dev yapmak, Lisans 5 | Nesil yenileme, efsane mirası |

---

## 5. Ekran akışı özeti

```
Ana Menü ─┬─ Yeni Kariyer → TD Profili (ad, geçmiş, lisans) → Ülke/Lig → Kulüp seçimi (veya "işsiz başla")
          ├─ Kayıt Yükle / Dışa-İçe Aktar
          └─ Ayarlar

Ana Pano (Gelen Kutusu + Takvim + "Devam")
  ├─ Kadro (B) ── Oyuncu Profili ── Görüşme / Sözleşme / Antrenman odağı
  ├─ Taktik (E/F) ── Diziliş (hücum/savunma) ── Roller ── Talimatlar ── Duran top
  ├─ Antrenman (G) ── Haftalık takvim ── Bireysel ── Antrenör ekibi ── Yük/Sağlık (H)
  ├─ Transfer (C) ── Arama ── Kısa liste ── Teklifler ── Kiralıklar ── Sözleşmeler
  ├─ Scout (D) ── Atamalar ── Raporlar ── Bölge bilgisi
  ├─ Kulüp (M,N,O,P,R — bölüm 2) ── Finans ── Tesis ── Akademi ── Yönetim
  ├─ Rekabet (L) ── Tablolar ── Fikstür ── İstatistik
  ├─ TD Kariyeri (A) ── Profil ── Lisans/Kurslar ── İş teklifleri ── Geçmiş
  └─ Maç Günü (J) ── Maç Öncesi ── 2D Maç ── Devre Arası ── Maç Sonrası Rapor
```

| Ekran ilkesi | Kural |
|---|---|
| Derinlik | Her ekran 2 katman: **özet** (karar için yeterli) + **ayrıntı** (isteğe bağlı açılır) |
| Tutarlılık | Her oyuncu adı her yerde tıklanabilir → profil; her sayı fareyle → "nereden geldi" ipucu |
| Kısayol | Klavye: `Boşluk` = Devam, `1–9` = ana sekmeler, `Esc` = geri |
| Görsel dil | Kendi prosedürel ikon/renk sistemimiz; başka oyunun düzeni kopyalanmaz (`TELIF.md`) |

---

## 6. Sistemler arası bağ haritası (A–J özet)

| Kaynak → Hedef | Bağ |
|---|---|
| A TD kariyeri → G, E, C | TD nitelikleri antrenman kalitesine, tanışıklık hızına, pazarlığa çarpan verir |
| B kadro → I, J | Oynama süresi → moral/huzursuzluk; seçilen 11 → maç girdisi |
| C transfer → B, M, I | Yeni oyuncu → kadro, maaş yükü, uyum düşüşü |
| D scout → C, K | Bilgi seviyesi → transfer riski; rakip analizi → maç hazırlığı |
| E/F taktik → J, G, H | Taktik → motor parametreleri; tanışıklık antrenmandan; pres → yorgunluk |
| G antrenman → B, H, I | GY artışı; yük → sakatlık; yoğunluk/monotonluk → moral |
| H kondisyon → J, B | Kondisyon/maç formu → maçta performans; sakatlık → kadro |
| I kimya/psikoloji → J, B, A | Moral/uyum → maç çarpanları; huzursuzluk → yönetim güveni |
| J maç → hepsi | Sonuç, puan, yorgunluk, sakatlık, form, itibar, gelir |

---

# 7. Sistemler A–J

Her sistem aynı şablonu kullanır: **Amaç · Oyuncunun kararları · Hesaplanan sonuçlar · Diğer sistemlerle bağ · Ekranlar · V0.1 kapsamı · Riskler.**
V0.1 = ilk oynanabilir sürüm (tek etkin ülke, 2 lig, 24 kulüp (12+12), 22 lig haftası, kadro 20–24 (ort. 22) → 480–576 kulüp oyuncusu + ≈ 60 serbest/akademi havuzu = ≈ 600 oyuncu kaydı (540–640); KARARLAR K8). Kapsamın nihai hâli `YOL_HARITASI.md` §2; sürüm numaraları (V0.2, V0.3 …) `YOL_HARITASI.md` §4'e tabidir, bu belgedeki sonraki sürüm etiketleri geçicidir.

---

## A. Teknik direktör kariyeri

### A.1 Amaç
Oyuncunun kendisini (TD) kulüpten bağımsız, uzun ömürlü bir karakter yapmak. Kulüp değişse de **itibar, lisans, deneyim ve TD nitelikleri** taşınır; büyük kulüplere ulaşmak kazanılır, verilmez.

### A.2 Oyuncunun kararları

| Karar | Ne zaman | Seçenekler |
|---|---|---|
| Başlangıç geçmişi | Kariyer başı | Amatör / Yarı profesyonel / Profesyonel futbolcu / Uluslararası futbolcu / Akademisyen-analist |
| Lisans kursuna kayıt | Sezon başı veya tatil | Bir üst seviye; ücret + zaman maliyeti |
| Mesleki gelişim | Tatil, milli ara | Seminer, yurt dışı staj, dil kursu |
| TD nitelik puanı dağıtımı | Her 50 XP'de 1 puan | 8 TD niteliğinden birine |
| İş teklifini kabul/ret | Her an (pencere dışında kısıtlı) | Kabul, ret, pazarlık (maaş, bütçe, süre) |
| Yönetime söz verme | Mülakat, sezon başı | Hedef seviyesi (ör. "ilk 6") → başlangıç güveni |
| İstifa | Her an | Tazminat yok, itibar −3 |

### A.3 Hesaplanan sonuçlar

**A.3.1 Başlangıç geçmişi**

| Geçmiş | Başlangıç itibarı | Lisans | TD nitelik puanı | Özel |
|---|---|---|---|---|
| Amatör | 5 | 1 | 40 | Kurs ücreti −%20 |
| Yarı profesyonel | 10 | 1 | 44 | — |
| Profesyonel futbolcu | 18 | 2 | 46 | Adam Yönetimi +2 |
| Uluslararası futbolcu | 28 | 2 | 46 | Oyuncu moralinde ilk 10 hafta +5 |
| Akademisyen-analist | 8 | 2 | 50 | Taktik Bilgi +2, Adam Yönetimi −2 |

**A.3.2 Lisans seviyeleri** (kurgusal ad; gerçek federasyon lisans adları kullanılmaz)

| Sv | Ad | Ön koşul | Kurs süresi | Ücret (Kr) | Çalıştırabileceği kulüp (prestij tavanı) | Bonus |
|---|---|---|---|---|---|---|
| 1 | Temel Antrenör Belgesi | — | — | — | ≤ 30 (alt lig, gençlik) | — |
| 2 | Gelişim Belgesi | 50 XP | 6 hafta | 15.000 | ≤ 45 | Antrenman kalitesi +%2 |
| 3 | İleri Belge | 200 XP, 1 sezon | 10 hafta | 40.000 | ≤ 60 | +%4, tanışıklık hızı +%5 |
| 4 | Elit Belge | 500 XP, 3 sezon | 16 hafta | 120.000 | ≤ 80 | +%6, +%10 |
| 5 | Usta Belge | 1.000 XP, 6 sezon | 24 hafta | 300.000 | sınırsız + milli takım | +%8, +%15 |

- Kurs sırasında haftada 1 gün TD yoktur: o günkü antrenman kalitesi **−%10**, maç hazırlığı bonusu **−%25**. Kurs genelde tatil + sezon öncesine yayılırsa maliyet düşük olur (gerçek bir zamanlama kararı).
- Gerekli lisans yoksa kulüp **1 sezonluk muafiyetle** işe alabilir; kurs aynı sezon başlamazsa yönetim güveni −10.
- Kurs ücretini kulüp ödeyebilir (yönetim talebi; kabul olasılığı güvene bağlı).

**A.3.3 Deneyim (XP)**

| Olay | XP |
|---|---|
| Yönetilen resmî maç | +1 |
| Tamamlanan sezon | +5 |
| Yükselme / kupa / lig şampiyonluğu | +8 / +10 / +20 |
| Kıtasal kupa maçı (bölüm 2, L) | +2 |
| Seminer (1 hafta) | +6 |
| Yurt dışı staj (2 hafta, tatil) | +15 |

Her **50 XP → 1 TD nitelik puanı** (nitelik tavanı 20). Örnek: 1. sezon ~30 maç + 5 = 35 XP.

**A.3.4 TD nitelikleri (1–20) ve etkileri**

| Nitelik | Etki (doğrusal; 10 = nötr) |
|---|---|
| Taktik Bilgi | Tanışıklık kazanımı ×(0.8 + 0.02·x); maç içi analist uyarısı doğruluğu |
| Antrenörlük | Antrenman kalitesine TD katkısı: ×(0.9 + 0.01·x) |
| Gençlerle Çalışma | 21 yaş altı kazanım ×(0.9 + 0.01·x) |
| Adam Yönetimi | Oyuncu görüşmesi başarı olasılığı +2 puan/nitelik |
| Motivasyon | Devre arası/maç öncesi konuşma etkisi ×(0.6 + 0.04·x) |
| Disiplin | Kart/huzursuzluk yayılımı −%2/nitelik (10 üstü) |
| Pazarlık | Bonservis/maaş anlaşma aralığı ±%0.8/nitelik |
| Medya | Basın yanıtlarının moral/güven etkisi ×(0.6 + 0.04·x) |

**A.3.5 İtibar (0–100)**

| Aralık | Etiket | Etkisi |
|---|---|---|
| 0–20 | Yerel | Yalnız alt lig teklifleri; oyuncular "proje" sorar |
| 20–40 | Bölgesel | Lig 1 alt yarısı |
| 40–60 | Ulusal | Lig 1 tüm kulüpleri, küçük yabancı ligler |
| 60–80 | Kıtasal | Büyük liglerde orta kulüpler; yıldızlar ilgilenir |
| 80–100 | Dünya | Dev kulüpler, milli takımlar |

Sezon sonu güncelleme:
```
Z        = (beklenen_sıra − gerçek_sıra) / (lig_kulüp_sayısı / 4)
ΔR_sezon = (4·Z + Kupa + Hareket) × LigKatsayısı × (1 − R/120)
Kupa     : lig şampiyonluğu +4, ulusal kupa +2, kıtasal kupa +6
Hareket  : yükselme +2, düşme −4, kovulma −3, istifa −3
LigKatsayısı: 0.6 (zayıf lig) … 1.4 (elit lig)
```
Maç başına küçük oynama: beklentiye göre −0.3…+0.4 (büyük maç galibiyeti üst sınır). `(1 − R/120)` doygunluk terimi tepedeki itibarın enflasyonunu önler. Kullanıcı ile YZ TD'ler aynı formülü kullanır.

**A.3.6 İş teklifleri**

```
Uygunluk = 0.45·(R − KulüpPrestij + 15)/30 + 0.25·Başarı3Sezon + 0.15·FelsefeUyumu + 0.15·LisansUyumu
Teklif koşulu: Uygunluk ≥ 0.55, Lisans ≥ gerekli − 1 (muafiyetle)
```
- Boşalan kulüp 3–10 aday değerlendirir (YZ TD havuzu dahil); kullanıcı ilk 3'teyse teklif gelir.
- TD sözleşmesi: süre **1–3 yıl**, maaş = `TabanTD × e^(0.045·R) × LigÇarpanı` (TabanTD = 1.200 Kr/hafta → R=20: 2.950; R=60: 17.900; R=90: 68.700). Kovulmada tazminat: kalan sözleşmenin **%50'si** (pazarlıkla %100'e kadar).
- Mülakat: yönetim hedefini sorar; TD daha iddialı söz verirse başlangıç güveni +5/+10, ama hedef çıtası yükselir.

**A.3.7 Kovulma (yönetim güveni, ayrıntı bölüm 2 R)**

| Güven (0–100) | Durum |
|---|---|
| ≥ 60 | Rahat; bütçe talepleri olumlu |
| 30–59 | Normal |
| 20–29 | Uyarı (gelen kutusu) |
| 10–19 | **Ültimatom**: sonraki 4 maçta ≥ 5 puan (veya benzeri hedef) |
| < 10 veya ültimatom başarısız | **Kovulma** |

- Haftalık değişim: maç sonucu beklentiye göre −4…+4; finans hedefi ihlali −2/ay; taraftar memnuniyeti ±1.
- İlk 10 resmî maçta negatif değişimler ×0.5 (balayı).
- Sezon sonu **zorunlu hedef** kaçarsa: güven < 50 ise kovulma; ≥ 50 ise güven −25.

**A.3.8 Mesleki gelişim**

| Etkinlik | Süre | Maliyet | Getiri |
|---|---|---|---|
| Seminer: Rakip analizi | 1 hafta | 5.000 | +6 XP, rakip raporu doğruluğu +%5 (1 sezon) |
| Seminer: Spor bilimi | 1 hafta | 5.000 | +6 XP, sakatlık riski −%3 (1 sezon) |
| Yurt dışı staj | 2 hafta (tatil) | 20.000 | +15 XP, o ülke bölge bilgisi +15 |
| Dil kursu | 8 hafta (yarı zamanlı) | 8.000 | O dili konuşan oyuncularla görüşme +%10, yabancı ülkede iş teklifi uygunluğu +0.05 |

### A.4 Diğer sistemlerle bağ
G (antrenman kalitesi), E (tanışıklık), C (pazarlık, oyuncunun kulübe gelme isteğinde TD itibarı), I (konuşmalar), R/T (güven, sezon değerlendirmesi), K (YZ TD'ler aynı kariyer modelini kullanır → dünya TD piyasası).

### A.5 Ekranlar
TD Profili (itibar grafiği, XP çubuğu, nitelikler), Lisans & Kurslar, İş Teklifleri (karşılaştırma tablosu), Kariyer Geçmişi (kulüp, sezon, kupa, oynanan maç).

### A.6 V0.1 kapsamı

| Öğe | Durum |
|---|---|
| İtibar, XP, 8 TD niteliği | **Var** |
| Lisans 1–5 + kurs | **Var** (kurs etkisi basit) |
| Kovulma/ültimatom | **Var** |
| İş teklifleri | **Yarım** (yalnız 2 ligdeki 24 kulüp, pazarlık yok) |
| Mesleki gelişim | **Yarım** (yalnız seminer) |
| Milli takım | **Yok** |

### A.7 Riskler
- **Angarya:** puan dağıtımı her 50 XP'de bildirimle; "otomatik dağıt (profilime göre)" seçeneği.
- **Denge:** Lisans tavanı oyuncuyu kilitlememeli → muafiyet kuralı. İtibar enflasyonu → doygunluk terimi; 20 sezon bot testinde itibar ≥ 80 olan TD sayısı dünyadaki TD'lerin %3–5'i hedeflenir.

---

## B. Kadro ve oyuncu yönetimi

### B.1 Amaç
Kimin oynayacağı, kime ne söz verileceği ve kadronun hiyerarşisi üzerinden **kısa vadeli sonuç ile uzun vadeli gelişim/moral arasında** gerilim yaratmak. "Yedek kalan yıldız huzursuzlanır" kuralı burada yaşar.

### B.2 Oyuncunun kararları

| Karar | Ayrıntı |
|---|---|
| Kadro statüsü atama | Kilit / İlk 11 / Rotasyon / Yedek / Gelişim / Satılık |
| İlk 11 + yedekler | Maç kadrosu 11 + 7 yedek (V0.1 varsayılanı; lige göre `DUNYA.md`) |
| Kaptan ve yardımcısı | Liderlik/hiyerarşi etkisi (I) |
| Oyuncu görüşmesi | Oynama süresi, övgü, eleştiri, gelişim hedefi, **söz verme** |
| Disiplin | Uyarı, para cezası (≤ 2 haftalık maaş), A takımdan uzaklaştırma (≤ 2 hafta) |
| Takım toplantısı | Seri sonrası, en fazla 1 / 4 hafta etkili |
| Yedek/U21 takıma gönderme | Maç formu korunur, moral etkisi statüye bağlı |
| Asistana devret | İlk 11 önerisi, rotasyon, görüşme yanıtları |

### B.3 Hesaplanan sonuçlar

**B.3.1 Statü → oynama süresi beklentisi** (son 8 resmî maçın kayan penceresi, dakika payı)

| Statü | Beklenen pay | Tolerans | Huzursuzluk katsayısı k |
|---|---|---|---|
| Kilit | %75 | −%10 | 1.4 |
| İlk 11 | %60 | −%15 | 1.0 |
| Rotasyon | %35 | −%15 | 0.8 |
| Yedek | %15 | −%10 | 0.5 |
| Gelişim (≤ 21 yaş) | %10 (+ yedek takım maçları) | −%10 | 0.4 |
| Yedek kaleci | %5 | — | 0.3 |

**B.3.2 Huzursuzluk (0–100, haftalık)**
```
açık      = max(0, beklenen − gerçek − tolerans)          // yüzde puanı
ΔH_hafta  = 0.6 · açık · k · Ego · (1.2 if form iyi else 1.0) − 4   // −4 doğal sönüm
Ego       = 0.5 + 0.055 · (Hırs + Kibir)/2  →  0.55 … 1.6   (gizli özellikler, OYUNCU_KARAKTERI.md)
```

| H eşiği | Davranış |
|---|---|
| 30 | Görüşme ister (gelen kutusu) |
| 50 | Antrenman performansı −%10, moral −10 |
| 65 | Basına konuşur (S), yönetim güveni −1 |
| 80 | Transfer talebi; etkili oyuncuysa kliğine moral −5/hafta (I) |

Örnek: İlk 11 statülü yıldız (Ego 1.3) son 8 maçta %30 oynadı → açık = 60−30−15 = 15 → ΔH ≈ 0.6·15·1.0·1.3·1.2 − 4 ≈ **+10/hafta** → 3 haftada görüşme, 5 haftada antrenman düşüşü, 7–8 haftada transfer talebi.

**B.3.3 Sözler**

| Söz | Süre | Tutulursa | Bozulursa |
|---|---|---|---|
| "Daha çok oynayacaksın" | 8 hafta | Güven +10, H −20 | Güven −20, H +25, kliğe −5 moral |
| "Yeni sözleşme" | 12 hafta | Güven +10 | Güven −25, sözleşme pazarlığı zorlaşır (menajer sabrı −2) |
| "Transferde destek" | Pencere sonu | Güven +5 | Güven −15 |

Aynı anda en fazla 5 açık söz (angarya ve istismar sınırı).

**B.3.4 Form grafiği**
- Maç puanı 1.0–10.0 (ortalama ≈ 6.6, std ≈ 0.7; motor çıktısı, `MAC_MOTORU.md`).
- **Form** = son 5 maç puanının ağırlıklı ortalaması (ağırlıklar 0.30/0.25/0.20/0.15/0.10). Profilde 20 maçlık çizgi grafik.
- Etki: form ≥ 7.2 → moral +2/maç; ≤ 6.0 → moral −2/maç; seçim önerisinde asistan formu %30 ağırlıkla kullanır.

**B.3.5 Kadro sınırları (V0.1 varsayılanı)**

| Kural | Değer |
|---|---|
| Kadro büyüklüğü (üretim) | **V0.1: 20–24 oyuncu (ort. 22); V0.3+: 23–28** (tek kural, `DUNYA.md` §3/§6.1; KARARLAR K8) |
| A kadro kaydı | V0.1: en fazla 25 oyuncu (21 yaş altı sınırsız ek); V0.3+ tavanı ülke kuralıdır (ör. Tazhiren 25, `DUNYA.md` §2.7) |
| Kulüp yetiştirmesi kotası | Kayıtlı 25'in en az 4'ü (3 sezon kulüpte 15–21 yaş) |
| Yabancı sınırı | Ülkeye göre (`DUNYA.md`); V0.1: maç kadrosunda en fazla 6 |
| Kayıt değişikliği | Yalnız transfer pencerelerinde |

### B.4 Diğer sistemlerle bağ
I (moral, hiyerarşi), J (seçilen 11 + yedekler motora girdi), G (oynama süresi 18+ gelişim çarpanı), C (transfer talebi → satış baskısı), A/R (huzursuz yıldız → güven), S (basına konuşma).

### B.5 Ekranlar
Kadro listesi (sütun seçilebilir; durum ikonları: sakat, cezalı, huzursuz, form oku), Oyuncu Profili (nitelikler/aralık, form grafiği, statü, sözler, sözleşme, geçmiş), Görüşme diyaloğu (3–5 seçenek, beklenen tepki ipucu TD Adam Yönetimi ≥ 12 ise görünür), Kadro planlayıcı (pozisyon başına derinlik, yaş, sözleşme bitişi).

### B.6 V0.1 kapsamı

| Öğe | Durum |
|---|---|
| Statü, oynama beklentisi, huzursuzluk | **Var** |
| Form grafiği | **Var** |
| Görüşme + sözler | **Yarım** (3 konu: süre, övgü, eleştiri; söz: yalnız oynama süresi) |
| Disiplin, kaptan | **Var** (basit) |
| Takım toplantısı | **Yok** |
| Yedek takım ligi | **Yok** (yedek takım maçları soyut: haftalık +4 maç formu) |

### B.7 Riskler
- **Angarya:** 25+ oyuncuya tek tek görüşme → gelen kutusunda yalnız eşik aşanlar; toplu "statü sihirbazı".
- **Denge:** Huzursuzluk çok sert olursa rotasyon cezalanır → sönüm terimi (−4) ve kupa maçlarında beklenti %50 sayılır. Çok yumuşaksa hiç hissedilmez → test hedefi: tipik sezonda 1–3 huzursuz oyuncu.

---

## C. Transfer ve sözleşme

### C.1 Amaç
Kısıtlı bütçede doğru oyuncuyu doğru fiyata almak, değerini artırıp satmak. Kulüpler **birbiriyle yarışır**, menajerler pazarlık eder; kötü sözleşme yıllarca maaş yükü olur.

### C.2 Oyuncunun kararları

| Karar | Seçenekler |
|---|---|
| Teklif yapısı | Bonservis, peşinat %, taksit (0–4 yıl), performans eklentileri, **satış payı** %, oyuncu+para takası |
| Kiralık | Süre (6 ay / 1 sezon / 2 sezon), maaş katkısı %, kiralama bedeli, oynatma şartı, geri çağırma, **satın alma opsiyonu** (isteğe bağlı / şartlı zorunlu) |
| Kişisel şartlar | Haftalık maaş, süre, imza parası, menajer ücreti, primler, yıllık artış, serbest kalma bedeli, statü sözü |
| Satış | Satılık/kiralık listesi, istenen fiyat, gelen teklife karşı teklif |
| Yenileme | Bitiminden 12 ay önce açılır; asistan önerisiyle toplu |
| Serbest oyuncu / ön sözleşme | Sözleşmesinin son 6 ayındaki yabancı kulüp oyuncusuyla |

### C.3 Hesaplanan sonuçlar

**C.3.1 Piyasa değeri**
```
Değer = 600.000 × e^(0.09·(GY − 50)) × YaşÇ × PotÇ × SözÇ × LigÇ × FormÇ
PotÇ  = 1 + 0.03·max(0, PO_algılanan − GY) × (1 if yaş < 24 else 0.3)
FormÇ = 0.85 … 1.15  (son 20 maç puanı)
```

| Yaş | YaşÇ | | Kalan sözleşme | SözÇ | | Lig | LigÇ |
|---|---|---|---|---|---|---|---|
| 16–21 | 1.30 | | ≥ 3 yıl | 1.00 | | V0.1 Lig 2 | 0.35 |
| 22–25 | 1.20 | | 2 yıl | 0.85 | | V0.1 Lig 1 | 1.00 |
| 26–28 | 1.00 | | 1 yıl | 0.60 | | Güçlü yabancı lig | 1.8 |
| 29–30 | 0.75 | | < 6 ay | 0.30 | | Elit lig | 2.5 |
| 31–32 | 0.50 | | | | | | |
| 33+ | 0.25 | | | | | | |

Örnek değerler (26–28 yaş, 3 yıl sözleşme, Lig 1, form nötr): **GY 50 → 0,6 Mn; GY 60 → 1,5 Mn; GY 70 → 3,6 Mn; GY 80 → 8,9 Mn; GY 90 → 22 Mn Kr.** 19 yaşında GY 62 / PO 85 → 600.000·e^1.08·1.3·(1+0.69) ≈ **3,9 Mn**.

**C.3.2 Maaş ölçeği (haftalık)**
```
Maaş_beklenti = 5.000 × e^(0.075·(GY − 50)) × LigÇ_maaş × İtibarÇ × YaşÇ_maaş
LigÇ_maaş: Lig 2 = 0.35, Lig 1 = 1.0, güçlü = 1.6, elit = 2.5
```

| GY | Lig 2 | Lig 1 | Elit lig |
|---|---|---|---|
| 40 | 830 | 2.360 | 5.900 |
| 50 | 1.750 | 5.000 | 12.500 |
| 60 | 3.700 | 10.600 | 26.500 |
| 70 | 7.800 | 22.400 | 56.000 |
| 80 | 16.600 | 47.400 | 118.500 |
| 90 | 35.000 | 100.400 | 251.000 |

- Genç profesyonel (16–18): beklentinin %40'ı; 31+ yaş: pazarlıkta %80'ine iner.
- Kulübün maaş bütçesi M'de (bölüm 2); hiçbir teklif **maaş bütçesi tavanını** aşamaz (yönetim istisnası hariç).

**C.3.3 Sözleşme parametreleri**

| Parametre | Başlangıç değeri |
|---|---|
| Süre | 16–17 yaş: 1–3 yıl; 18+: 1–5 yıl; 30+ tipik 1–2 yıl |
| İmza parası | 0 – 20 haftalık maaş (serbest oyuncuda 30'a kadar) |
| Menajer ücreti | Bonservisin %3–10'u veya 5–30 haftalık maaş (sabit) |
| Maç primi (ilk 11) | Haftalık maaşın %5–25'i |
| Gol / asist primi | Olay başına haftalık maaş × 0.1–0.3 |
| Gol yememe primi (kaleci/defans) | maaş × 0.1–0.2 |
| Yıllık artış | %0–10 |
| Serbest kalma bedeli | Değerin 1.5–4 katı (ülke kuralına bağlı) |
| Satış payı (satan kulüp lehine) | %5–30 sonraki satış kârından |
| Taksit | Peşinat ≥ %25, kalan 1–4 yılda eşit; M'de nakit akışına işlenir |
| Performans eklentisi | "X maç oynarsa +Y", "milli olursa +Y"; tetiklenince borç olur |

**C.3.4 Satan kulübün kabul eşiği (YZ)**
```
Eşik = Değer × Satmaİsteği × PencereÇ × FinansÇ
Satmaİsteği : Kilit 1.6–2.0, İlk 11 1.25, Rotasyon 1.0, Yedek 0.85, Satılık 0.75, transfer talebinde 0.9
PencereÇ    : pencerenin son 3 günü, alıcıda 1.10, satıcı ikame bulmadıysa 1.20
FinansÇ     : satıcı krizdeyse 0.70, zenginse 1.15
Teklif değeri = peşinat + taksitlerin bugünkü değeri (yıllık %8 iskonto) + eklentilerin %50'si + satış payı × tahmini gelecek kâr
```
En fazla **3 karşı teklif turu**; düşük teklif (eşiğin < %60'ı) satıcı ilişkisini bozar: aynı pencerede ikinci teklif −%10 kabul eğilimi.

**C.3.5 Menajer pazarlığı**

| Menajer tipi | Pay | Sabır (tur) | Davranış |
|---|---|---|---|
| Dürüst | %35 | 5 | Beklentiye yakın açar, blöf yok |
| Açgözlü | %25 | 4 | %25 yüksek açar, menajer ücretinde ısrarcı |
| Sadık (oyuncu yanlısı) | %20 | 6 | Oynama süresi ve statü önceliği |
| Kurnaz | %15 | 4 | Rakip teklif blöfü (%30 olasılık sahte) |
| Kulüp dostu | %5 | 6 | Belirli kulüplere kolay yönlendirir |

- Her tur: kullanıcı paketi gönderir → menajer "fayda" hesaplar → kabul / karşı teklif / sabır −1.
- Beklentinin %70'inin altındaki ilk teklif: sabır −2. Sabır 0 → görüşme 2 hafta kapanır.
- TD Pazarlık niteliği anlaşma aralığını ±%0.8/puan kaydırır (A.3.4).

**C.3.6 Oyuncunun kulüp seçimi (kulüplerin yarışı)**
```
Fayda = 0.30·MaaşSkoru + 0.20·OynamaSkoru + 0.15·KulüpPrestiji + 0.10·LigSeviyesi
      + 0.10·TD_İtibarı + 0.08·Proje(son 3 sezon trend) + 0.07·Yakınlık(ülke/dil)
Ağırlıklar kişiliğe göre ±%50 kayar (hırslı → prestij, sadık → mevcut kulüp, paracı → maaş)
```
- Birden fazla kulüp bonservisi kabul edilmişse oyuncu **3–7 gün** içinde karar verir; her kulübe **1 "son teklif"** hakkı.
- YZ kulüpler ihtiyaç (pozisyon derinliği), bütçe ve felsefe ile aynı oyuncuya teklif verir (K/M bölüm 2). Tipik V0.1 yaz penceresi: ~60–90 transfer, kullanıcının hedeflediği oyuncuların ~%30'unda rakip teklif.

**C.3.7 Kiralık + satın alma opsiyonu**

| Öğe | Kural |
|---|---|
| Maaş katkısı | Kiralayan %0–100 öder |
| Oynatma şartı | "Resmî maçların ≥ %X'inde ilk 11" (X = 30–70); ihlalde haftalık ceza = maaşın %50'si veya geri çağırma |
| Geri çağırma | Yalnız kış penceresinde, sözleşmede maddeyse |
| İsteğe bağlı opsiyon | Kiralayan kulüp sezon sonu belirlenen bedelle alabilir |
| Şartlı zorunlu opsiyon | Ör. "≥ %50 maç oynarsa" veya "kulüp yükselirse" otomatik satın alma |
| Gelişim | Kiralık oyuncu kiralayan kulübün antrenman kalitesi + oynama süresiyle gelişir (G); aylık rapor gelir |

Kiralık, 18–21 yaş için "maç tecrübesi" yolu: Lig 2'de %70 oynayan 19 yaşındaki oyuncu, Lig 1'de %10 oynayana göre ≈ **%35 daha hızlı** gelişir (G.3.2 oynama çarpanı).

**C.3.8 Transfer pencereleri**: yaz 9 hafta, kış 4 hafta; serbest oyuncu her zaman; ön sözleşme son 6 ayda yalnız yabancı kulüplerle (ülke kuralına göre).

### C.4 Diğer sistemlerle bağ
D (bilgi seviyesi → aralıklı nitelik, gizli risk), M (bonservis/taksit/maaş nakit akışı, bölüm 2), B (statü sözü), I (yeni oyuncu uyumu düşürür), A (TD itibarı oyuncunun fayda fonksiyonunda), K (YZ kulüplerin transfer davranışı).

### C.5 Ekranlar
Oyuncu arama (filtre: pozisyon, yaş, değer, maaş, bilgi seviyesi), Kısa liste (karşılaştırma), Teklif hazırlama (bonservis paketi; anlık "bugünkü değer" hesabı), Menajer görüşmesi (tur sayacı, sabır göstergesi), Kiralık yönetimi, Sözleşme bitiş takvimi, Pencere günlüğü (dünyadaki transferler).

### C.6 V0.1 kapsamı

| Öğe | Durum |
|---|---|
| Değer & maaş formülü, bonservis teklif/karşı teklif | **Var** |
| Taksit, satış payı, imza parası, menajer ücreti | **Var** |
| Menajer tipleri + sabır | **Yarım** (3 tip: Dürüst, Açgözlü, Sadık) |
| Kiralık + opsiyon | **Yarım** (isteğe bağlı opsiyon var; şartlı zorunlu yok) |
| Rakip kulüp yarışı | **Var** (24 kulüp + kurgusal "dış pazar" serbest havuzu) |
| Performans eklentileri, takas | **Yok** |
| Toplu sözleşme yenileme | **Var** (asistan önerisi) |

### C.7 Riskler
- **Angarya:** yenileme yükü → bitişe 12 ay kala "toplu yenile" listesi; menajer turu ≤ 5.
- **Denge:** transfer enflasyonu (20 sezonda değer ölçeği kayar) → `MIMARI.md`'deki uzun test: ortalama değer sezonluk değişimi ±%3 içinde. YZ'nin "bankaya yıldız doldurması" → K'de kadro derinliği tavanı. Kullanıcı istismarı (ucuz al-pahalı sat döngüsü) → satan YZ de değer artışını görür (PotÇ), sonsuz arbitraj yok.

---

## D. Scout

### D.1 Amaç
Bilgiyi bir kaynak yapmak: **"Ne kadar biliyorsan o kadar az riske girersin."** Keşif hissi (genç yıldız bulma) ve hatalı transfer riski buradan doğar.

### D.2 Oyuncunun kararları

| Karar | Seçenekler |
|---|---|
| Scout işe alma | Nitelikleri ve maaşa göre; kulüp kapasitesi 1–8 (V0.1: 1–4) |
| Atama tipi | Oyuncu izleme, bölge taraması, rakip analizi, gençlik turnuvası |
| Filtre (taramada) | Pozisyon, yaş aralığı, maks. değer/maaş, 1–2 kilit nitelik, rol |
| Süre | 1–12 hafta |
| Sağlık muayenesi | Transfer öncesi: ücret 2.000–10.000 Kr, sakatlık geçmişini/yatkınlığını açar |

### D.3 Hesaplanan sonuçlar

**D.3.1 Scout nitelikleri (1–20):** Yetenek Değerlendirme (YD), Potansiyel Değerlendirme (PD), Bölge Bilgisi (her ülke için 0–100), Ağ (taramada aday sayısı).

**D.3.2 Bilgi seviyesi K (oyuncu başına, kulüp başına, 0–100)**
```
ΔK (canlı maç izleme)  = (8 + 0.6·YD) × (0.5 + 0.007·BölgeBilgisi) × (1 − K/120)
ΔK (video/uzaktan)     = canlı × 0.4
ΔK (rakip olarak oynama)= +6 (otomatik, scout gerekmez)
Kendi oyuncumuz         : +12/hafta, 8 haftada 100'e kilitlenir
Sönüm                   : 26 hafta yeni bilgi yoksa −1/hafta (taban 30)
```
Örnek: YD 14, bölge bilgisi 70 olan scout canlı maçta ≈ 16.4 × 0.99 ≈ **+16** → 4–5 maçta K ≈ 60, ~8 maçta K ≈ 80.

**D.3.3 Maskeleme (ne görünür)**

| K | Görünen |
|---|---|
| 0–19 | Ad, yaş, pozisyon, kulüp, değer tahmini (±%50) |
| 20–39 | Nitelikler **aralık**: ±`round(8·(1 − K/100))` → ±6/±5 |
| 40–59 | Aralık ±4/±3; oyun tarzı etiketleri |
| 60–79 | Aralık ±2/±1; profesyonellik ve tutarlılık **yaklaşık** (düşük/orta/yüksek) |
| 80–100 | Tam değerler; diğer gizli özellikler yaklaşık; sakatlık yatkınlığı yalnız sağlık muayenesiyle |

- **Potansiyel tahmini**: yıldız (0.5–5) olarak, **kendi kadrona göreli** (en iyi 11'in GY ortalamasına göre). Hata: σ = `(21 − PD) × 0.8` GY puanı + aralık ±`25·(1 − K/100)`. PD 8 scout ≈ 10 puan hatalı; PD 18 scout ≈ 2.4 puan.
- Scout tavsiye notu: **A–E** (A: hemen al, E: uzak dur), gerekçeli 3 madde.
- Gerçek değer ile görülen aralık arasında **yanlılık** yok; yalnız gürültü (adil sistem). İstisna: scoutun gizli "iyimser/kötümser" eğilimi ±1 not (yetenekli scoutu seçme kararı).

**D.3.4 Bölge bilgisi**
- Scoutun uyruğundaki ülke: başlangıç 70; diğerleri 10–40.
- Atandığı ülkede +2/hafta (tavan 100); kullanılmayan ülkede −0.5/hafta (taban başlangıç değeri).
- Bölge bilgisi aday kalitesini de etkiler: bölge taraması çıktısındaki aday sayısı = `3 + Ağ/4 + BölgeBilgisi/20` (≈ 5–12 aday / 4 hafta).

**D.3.5 Atamalar**

| Atama | Süre | Çıktı | Maliyet (yurt dışı) |
|---|---|---|---|
| Oyuncu izleme | 1–4 hafta | Haftada ~1 canlı maç → K artışı, rapor | 300 Kr/gün |
| Bölge taraması | 4–12 hafta | Filtreye uyan aday listesi (her biri K ≈ 25) | 200 Kr/gün |
| Rakip analizi | Sonraki maç(lar) | Rakip TD eğilimleri, kilit oyuncu, zayıf bölge → maç hazırlığı (K bölüm 2, `TAKTIK.md`) | Yurt içi 50 Kr/gün |
| Gençlik turnuvası | 1 hafta | 15–20 yaş arası 10–20 oyuncuya K +20 | 1.500 Kr sabit |

### D.4 Diğer sistemlerle bağ
C (değer tahmini, gizli risk), K (rakip analizi doğruluğu → hazırlık bonusu), P (akademi gençlik scoutluğu ayrı personel, bölüm 2), M (scout bütçesi), A (seminer: rakip analizi +%5).

### D.5 Ekranlar
Scout merkezi (atama panosu, takvim), Rapor listesi (A–E not, yıldız, K çubuğu), Oyuncu profilinde **aralıklı nitelik çubukları** (belirsizlik görsel olarak bant), Bölge bilgisi haritası (kurgusal dünya haritası, ısı renkleri).

### D.6 V0.1 kapsamı

| Öğe | Durum |
|---|---|
| Bilgi seviyesi K, maskeleme, aralıklar | **Var** |
| Oyuncu izleme, bölge taraması | **Var** |
| Rakip analizi | **Yarım** (temel rapor: diziliş, kilit oyuncu) |
| Bölge bilgisi | **Yarım** (V0.1'de tek etkin ülke; dış pazar kurgusal serbest havuz) |
| Sağlık muayenesi | **Var** |
| Gençlik turnuvası, scout eğilimi | **Yok** |

### D.7 Riskler
- **Angarya:** 100 rapor okumak → filtreli kısa liste, "yalnız A–B notlarını bildir".
- **Denge:** Maskeleme çok sıkıysa oyuncu körlemesine alır (sinir bozucu); çok gevşekse scout anlamsız. Hedef: K=25 ile alınan oyuncuların %25'i "hayal kırıklığı" (GY tahmininden ≥ 5 düşük), K=80 ile %5.

---

## E. Taktik ve diziliş (özet)

> Tam parametre listesi, roller, matematiksel etkiler: **`TAKTIK.md`**. Burada yalnız oyuncu deneyimi ve bağlar.

### E.1 Amaç
Oyunun **en güçlü** sistemi. Oyuncu, kadrosunun niteliklerine ve rakibe göre bir oyun planı kurar; plan motorda olasılıkları değiştirir ve sonuç **açıklanabilir**dir.

### E.2 Oyuncunun kararları (özet başlıklar)

| Katman | Kararlar |
|---|---|
| Diziliş | **Hücum dizilişi** ve **savunma dizilişi ayrı** (ör. savunmada 4-4-2 blok, hücumda 3-2-5) |
| Oyuncu | Rol + görev (savunma/destek/hücum), bireysel talimatlar, rakibe özel markaj |
| Takım (topa sahipken) | Topa sahip olma anlayışı, pas uzunluğu, tempo, hücum genişliği, merkez/kanat tercihi |
| Takım (topsuzken) | Pres yoğunluğu ve tetikleyici, savunma çizgisi, blok yüksekliği, karşı pres |
| Geçiş | Top kazanınca (kontra / topu sakla), kaybedince (karşı pres / geri çekil) |
| Plan seti | 3 taktik slotu (A/B/C) + maç içi değişiklik |

### E.3 Hesaplanan sonuçlar (yalnız çerçeve)
- **Tanışıklık** (taktik başına, 0–100): taktik antrenmanı ile +3…+6/seans, maçla +1.5, kullanılmazsa −1/hafta; yeni oyuncu 30'dan başlar. Maça etkisi taktik olgunluk çarpanı üzerinden: `T = 0.96 + 0.08 × olgunluk` (olgunluk = tanışıklık/100 ∈ [0,1] → T ∈ 0.96–1.04); T, kimya/form/moral çarpanlarıyla birlikte KARARLAR K4 birleşik tavanına girer: `M_toplam = 1 + 0.10·tanh((ΠM_i − 1)/0.10)` → 0.90–1.10 (ayrıntı `SISTEM_ILISKILERI.md` §5, `TAKTIK.md`). Eski "konum alma/karar niteliklerine −%8'e kadar" cezası kaldırıldı.
- **Rol uyumu**: oyuncunun nitelikleri ile rolün anahtar nitelikleri arasındaki uyum 0–100; motorda karar kalitesi çarpanı.
- Motor girdisi: her oyuncunun hedef bölgeleri, risk iştahı, pres tetikleyicileri (`MAC_MOTORU.md`).

### E.4 Bağlar
J (motor girdisi), G (taktik seansları → tanışıklık), H (pres yoğunluğu → kondisyon kaybı +%10–25), K (rakip YZ senin desenlerini sayar ve karşı plan kurar), B (rol uyumu → seçim önerisi).

### E.5 Ekranlar
Taktik tahtası (iki diziliş sekmesi: topa sahipken/topsuzken, sürükle-bırak), rol kartı (anahtar nitelik eşleşmesi), talimat panelleri, **tahmin önizlemesi** (bu ayarla beklenen pas %, pres sayısı, yorgunluk — motorun hızlı örneklemesi), maç sonrası "taktik etkisi" raporu.

### E.6 V0.1 kapsamı
**Var:** ayrı hücum/savunma dizilişi (6 hücum + 6 savunma şablonu), **arayüzde 8 rol** (pozisyon grubu başına 1–2; motor tüm rol kataloğunu tüketir, diğerleri V0.2'de açılır), **10 takım talimatı** (topa sahip olma anlayışı, pas uzunluğu, tempo, hücum genişliği, kanat/merkez tercihi, pres yoğunluğu, savunma çizgisi, karşı pres, kontra atak, zaman geçirme), tanışıklık, 3 plan slotu. **Yarım:** rakibe özel markaj (yalnız "yakın markaj X"). **Yok (V0.2):** tahmin önizlemesi, blok yüksekliği/genişliği, pres tetikleyicileri, ofsayt tuzağı ve diğer ince talimatlar (motor bunları `SOZLUK_ARAYUZ.md` B'deki varsayılan değerle alır; arayüzde gösterilmez), çok aşamalı (faz bazlı) özel kurgu editörü.

**Tüketim kuralı:** Arayüzde görünen her ayarın `SOZLUK_ARAYUZ.md` B tablosunda motor parametresi ve yönlü testi bulunur; V0.1 karar testleri `SISTEM_ILISKILERI.md` §6.6. Motorun tüketmediği hiçbir ayar arayüzde gösterilmez.

### E.7 Riskler
**Angarya:** "Hazır taktik şablonları" (8–10 kurgusal ad) + asistan önerisi. **Denge:** tek "süper taktik" oluşmamalı → K'nin karşı önlemi ve motorun taş-kâğıt-makas ilişkileri; bot testinde hiçbir taktik ön ayarı lig ortalamasına göre maç başına +0.25 puandan fazla avantaj sağlamamalı (eşit kadroda).

---

## F. Hücum ve savunma organizasyonları (özet)

> Ayrıntı ve parametre tabloları: **`TAKTIK.md`**.

### F.1 Amaç
Taktik ayarlarını tekrar edilebilir **organizasyonlara** dönüştürmek: kanat organizasyonu, merkezden hücum, kontra atak, duran top, pres tuzakları. Oyuncu "nasıl gol atacağız / nasıl yemeyeceğiz" sorusunu somut desenlerle yanıtlar.

### F.2 Oyuncunun kararları

| Organizasyon | Örnek seçimler |
|---|---|
| Kanat | Bindirme / içe kat etme / erken orta / arka direk hedefi |
| Merkez | Yarı alan (half-space) kullanımı, düşen forvet, 10 numaraya bağlantı |
| Kontra | Hedef koşucu, ilk pas yönü, kaç oyuncunun katılacağı (2–5) |
| Pres tuzağı | Kenara yönlendir, tetik (geri pas / kötü ilk dokunuş) |
| Savunma bloğu | Bölgesel / karışık / adam adama ağırlıklı, çizgi ofsayt tuzağı |
| Duran top | Köşe, serbest vuruş, taç: her biri için en fazla 3 rutin, rol ataması, sıklık |

### F.3 Hesaplanan sonuçlar (çerçeve)
- Organizasyonlar motorda **eylem seçimi ağırlıklarını** değiştirir (ör. "erken orta" → kanat bölgesinde orta olasılığı ×1.3).
- Her organizasyonun kendi **tanışıklığı** vardır (duran top rutini: +6/seans, 0'dan başlar).
- Hedef etki ölçeği: iyi kurulmuş duran top organizasyonu lig ortalamasında sezonluk duran top gol payını ~%22'den ~%28–30'a çıkarabilmeli (`MAC_MOTORU.md` kalibrasyonu).

### F.4 Bağlar
J (eylem ağırlıkları), G (organizasyon seansları), D/K (rakip analizi hangi organizasyonun işe yarayacağını söyler), H (kontra/pres → sprint yükü).

### F.5 Ekranlar
Organizasyon kartları (her biri mini 2D animasyon önizlemesi), duran top editörü (oyuncu sürükle, hedef bölge seç), maç sonrası "organizasyon başarısı" tablosu (deneme / şut / gol).

### F.6 V0.1 kapsamı
**Var:** kanat/merkez tercihi, kontra kapalı/seçici/sık, köşe vuruşu (hücum 2 rutin + savunma adam/bölge/karma), penaltı atıcısı. **Yok (V0.2):** serbest vuruş rutinleri, pres tuzağı, taç organizasyonu, mini animasyon önizlemesi (motor bunları varsayılanla oynar).

### F.7 Riskler
Fazla seçenek → karar felci; her organizasyonda "varsayılan (role göre otomatik)" seçeneği. Duran topun aşırı güçlü olması (istismar) → kalibrasyon tavanı.

---

## G. Antrenman ve gelişim

### G.1 Amaç
Oyuncuları **yetiştirmek** ve takımı **taktiğe hazırlamak** arasında haftalık zaman/yük bütçesi kararı. Şampiyonluğun "yetiştirme" ayağı burada; yük yönetimi H ile bağlanır.

### G.2 Oyuncunun kararları

| Karar | Ayrıntı |
|---|---|
| Haftalık program | 7 gün × 2 seans (sabah/öğleden sonra) = 14 slot; maç günü slotları kilitli |
| Seans tipi ve yoğunluk | Düşük / Normal / Yüksek |
| Şablon | Tek maç haftası, çift maç haftası, sezon öncesi yükleme, milli ara, kriz (moral) haftası |
| Bireysel odak | Oyuncu başına 1 nitelik veya 1 rol veya 1 yeni pozisyon |
| Bireysel yük | Oyuncu bazında "yükü azalt %25/%50" veya "ekstra seans" |
| Antrenör ekibi | İşe alım, kategori ataması (her antrenör 1–3 kategori) |
| Asistana devret | Program ve/veya bireysel odakları asistan yönetir (kalitesi asistanın niteliğine bağlı) |

### G.3 Hesaplanan sonuçlar

**G.3.1 Seans tipleri**

| Seans | Etkilediği nitelik grubu | Yük (birim/90 dk, Normal) | Tanışıklık | Ek etki |
|---|---|---|---|---|
| Fiziksel – Dayanıklılık | Dayanıklılık, doğal kondisyon | 1.4 | — | Kronik yük tabanı ↑ |
| Fiziksel – Hız/Güç | Hız, ivmelenme, güç, sıçrama | 1.3 | — | Kas sakatlığı riski ×1.2 o gün |
| Teknik | Pas, ilk dokunuş, dripling, şut, orta | 0.9 | — | — |
| Taktik – Hücum | Pozisyon alma (hücum), karar, vizyon | 0.8 | Hücum +4 | — |
| Taktik – Savunma | Konum, markaj, müdahale, konsantrasyon | 0.8 | Savunma +4 | — |
| Taktik – Geçiş/Pres | Çalışkanlık, önsezi | 1.2 | Geçiş +3 | — |
| Duran top | Duran top nitelikleri, kafa | 0.5 | Rutinler +6 | — |
| Taktik maç (11'e 11) | Tüm gruplar az | 1.1 | Tümü +3 | Maç formu +3, uyum +1 |
| Rakip hazırlığı | — | 0.6 | — | Sonraki maç hazırlık puanı +1 (en fazla 3) |
| Video analiz | Karar (az) | 0.1 | Tümü +2 | — |
| Toparlanma | — | 0.3 | — | Kondisyon iyileşmesi ×1.3 |
| Dinlenme | — | 0 | — | Kondisyon ×1.5, zihinsel yorgunluk −5 |

Yoğunluk çarpanları: **Düşük** kazanım ×0.7 / yük ×0.5; **Normal** ×1.0 / ×1.0; **Yüksek** ×1.3 / ×1.6.
Hazırlık puanı (0–3): sonraki maçta rakibin tercih ettiği eylemlere karşı konum alma +%1/puan (`TAKTIK.md`).

**G.3.2 Gelişim formülü (haftalık GY değişimi; yalnız aktif hafta 1–38'de uygulanır, K9)**
```
ΔGY_hafta = 0.0968 × Yaş(a) × Kalite × Pro × Boşluk × Oynama × Yoğunluk_ort × Moral
            // 0.0968 = 0.08 × 46/38 (eski 46 haftalık katsayı ×1.21); sezonluk toplam = Σ 38 aktif hafta
            // ölçekler: GY 1–100; çarpanların tümü boyutsuz; nitelik girdileri 1–20 ölçeğinde aşağıdaki doğrusal dönüşümlerle
Kalite  = (0.6 + 0.04 × AntrenörOrt_ilgili) × TesisÇ × TD_Antrenörlük_Ç
          AntrenörOrt 1–20 → 0.64 … 1.40 ; TesisÇ (seviye 1–10) = 0.85 + 0.03·(sv−1) → 0.85 … 1.12
Pro     = 0.7 + 0.03 × Profesyonellik (1–20) → 0.73 … 1.30
Boşluk  = clamp((PO − GY)/20, 0, 1)             // potansiyele yaklaştıkça yavaşlar
Oynama  = yaş < 18 : 0.9 + 0.2 × dakika_payı
          yaş ≥ 18 : 0.7 + 0.6 × dakika_payı × SeviyeUyumu   (SeviyeUyumu: lig/rakip seviyesi oyuncuya uygunsa 1.0, çok düşükse 0.6)
Moral   = 0.9 … 1.1   (antrenman verimi çarpanı; maç içi moral çarpanı ayrıdır, K4: ±%4)
Yoğunluk_ort = haftalık seans kazanım çarpanlarının ortalaması (Düşük 0.7 / Normal 1.0 / Yüksek 1.3)
```

**G.3.3 Yaş çarpanı ve düşüş**

| Yaş | Yaş(a) gelişim | Yıllık düşüş (sezon sonu, GY) |
|---|---|---|
| 15–17 | 1.6 | — |
| 18–20 | 1.3 | — |
| 21–23 | 1.0 | — |
| 24–26 | 0.5 | — |
| 27–29 | 0.15 | 0 … −0.5 |
| 30–31 | 0 | −1.0 |
| 32–33 | 0 | −2.0 |
| 34–35 | 0 | −3.5 |
| 36+ | 0 | −5.0 |

Düşüş çarpanı: `× (1.3 − 0.03·Profesyonellik)` → 0.7 … 1.27; kaleciler düşüşü **3 yıl geç** yaşar.

**Nitelik gruplarının zirve ve düşüşü** (GY değişimi niteliklere dağıtılırken kullanılır)

| Grup | Gelişim en hızlı | Zirve | Düşüş başlangıcı | Düşüş (nitelik/yıl, 1–20 ölçek) |
|---|---|---|---|---|
| Fiziksel (hız, ivme) | 16–21 | 23–27 | 28 | 29–31: −0.4, 32–34: −0.8, 35+: −1.2 |
| Fiziksel (güç, dayanıklılık) | 17–23 | 25–29 | 30 | −0.3 / −0.6 / −1.0 |
| Teknik | 16–23 | 25–31 | 31 | −0.2 / −0.4 / −0.7 (dripling ×1.5) |
| Zihinsel | 18–28 | 28–34 | 33 | −0.1 / −0.2 / −0.4 |
| Kalecilik | 18–26 | 28–33 | 33 | −0.2 / −0.4 / −0.8 |

**Örnek tablolar (iyi koşullar: antrenör ort. 13, tesis 6, Pro 14, Boşluk 1, düzenli oynama):**

| Oyuncu | Haftalık ΔGY (aktif hafta) | Sezonluk (38 aktif hafta) |
|---|---|---|
| 17 yaş, GY 55, PO 80, A takımda %30 | 0.0968·1.6·1.12·1.0·1.12·0.96 ≈ 0.187 | **≈ +7.1** |
| 19 yaş, kiralık Lig 2'de %70 oynuyor | 0.0968·1.3·1.12·1.12·1.12 ≈ 0.177 | **≈ +6.7** |
| 19 yaş, Lig 1'de %10 oynuyor | 0.0968·1.3·1.12·1.12·0.76 ≈ 0.120 | **≈ +4.6** |
| 23 yaş, GY 66, PO 72 (Boşluk 0.3) | 0.0968·1.0·1.12·1.12·0.3·1.12 ≈ 0.041 | **≈ +1.6** |
| 28 yaş, potansiyelinde | ≈ 0 | 0 … −0.5 (sezon sonu düşüşü) |

Not (K9): Haftalık değerler eski taslağa göre ×1.21 büyüktür; sezonluk toplamlar aynıdır (ör. 0.154 × 46 ≈ 0.187 × 38 ≈ 7.1). Tatil haftalarında (39–46) ΔGY = 0. Yaş(a) çarpanları ve yıllık düşüş tablosu değişmez (yıllık hedefler korunur). Kabul testi: aynı oyuncu ve koşullarda 38 aktif haftalık toplam, eski 46 haftalık toplamın ±%1'i içinde.

Kalibrasyon hedefi (20 sezon bot testi): PO ≥ 80 olan gençlerin **%35–50'si** 24 yaşında PO'nun 5 puan yakınına ulaşır; geri kalanı koşullar (oynama, antrenör, sakatlık, profesyonellik) yüzünden geride kalır. Böylece yetiştirme **karar** olur, otomatik değil.

**G.3.4 Bireysel odak ve pozisyon öğrenme**
- Nitelik odağı: o niteliğe dağılan GY payı **+%40** (diğerleri orantılı azalır), yük +0.1/gün.
- Rol eğitimi: rolün anahtar niteliklerine +%20 pay, rol uyumu ayrıca **+1.2/aktif hafta** (eski +1/hafta × 1.21, K9).
- Yeni pozisyon yeterliliği (0–100; 30 = *Zayıf*, 60 = *Yetkin*, 85 = *Doğal*): odakla **+1.8/aktif hafta** (eski +1.5 × 1.21, K9), o pozisyonda maçla +0.5/maç (maç başına; ölçeklenmez) → *Yetkin*'e **~21–25 aktif hafta** (≈ 0.55–0.65 sezon; eski "~25–30 hafta / 46" ile aynı sezon payı). Komşu pozisyon (ör. sağ bek → sağ kanat) başlangıçta 30–45.

**G.3.5 Antrenör ekibi**

| Uzmanlık (1–20) | Etkilediği kategori (V0.1'de etkin: Fiziksel, Teknik, Taktik, Kalecilik; diğerleri V0.2) |
|---|---|
| Fiziksel | Fiziksel seanslar, yük toleransı |
| Teknik | Teknik seanslar |
| Taktik (hücum/savunma) | Taktik seanslar, tanışıklık ×(0.8 + 0.02·x) |
| Kalecilik | Kalecilerin tüm gelişimi |
| Duran top | Duran top rutinleri |
| Gençlerle Çalışma | 21 yaş altı kazanımına ×(0.9 + 0.01·x) |
| Spor Bilimi | Sakatlık riski ×(1.15 − 0.015·x) → 0.85 … 1.135; iyileşme süresi (H) |
| Analiz | Rakip analizi doğruluğu, maç içi analist uyarıları |

- Kategori kalitesi = o kategoriye atanmış antrenörlerin ilgili uzmanlık ortalaması. Bir antrenör **> 3 kategoriye** atanırsa tüm kategorilerde **−%15**; kategori boşsa TD'nin niteliği × 0.7 kullanılır.
- Kadro büyüklüğüne göre etkin antrenör sayısı: **1 antrenör / 8 oyuncu** önerilir; altında kalite ×0.9.

| Personel maaşı (haftalık, Lig 1) | Uzmanlık 8 | 12 | 16 | 19 |
|---|---|---|---|---|
| Antrenör | 600 | 1.500 | 3.800 | 7.500 |
| Asistan TD | 900 | 2.200 | 5.500 | 10.000 |

Lig 2 için ×0.4, elit lig ×2.5. Personel sözleşmesi 1–3 yıl, otomatik yenileme seçeneği (angarya azaltma).

**G.3.6 Takım düzeyinde gelişimin üst sınırı**
Haftada toplam taktik tanışıklık kazanımı en fazla **+15** (kategori başına); "her gün taktik" sınırsız değildir ve monotonluk yaratır: aynı seans tipinin haftada 5+ kez tekrarı → moral −2/hafta (I).

### G.4 Diğer sistemlerle bağ
H (yük → kondisyon, sakatlık), E/F (tanışıklık), B (oynama süresi → gelişim çarpanı), C (kiralık yolu), I (profesyonellik, monotonluk → moral), O (tesis seviyesi, bölüm 2), P (akademide aynı formül; akademi antrenörleri ayrı), A (TD Antrenörlük, Gençlerle Çalışma).

### G.5 Ekranlar
Haftalık takvim (sürükle-bırak seans blokları; üstte **beklenen yük** ve **beklenen tanışıklık** göstergeleri), Şablon kütüphanesi, Bireysel gelişim (oyuncu başına odak, son 12 hafta nitelik değişim oku), Antrenör ekibi (kategori matrisi, aşırı yük uyarısı), Gelişim raporu (aylık: en çok gelişen/gerileyen 5 oyuncu ve nedeni).

### G.6 V0.1 kapsamı

| Öğe | Durum |
|---|---|
| Haftalık program, yoğunluk | **Var** — V0.1 dikey dilimde **8 seans tipi**: Fiziksel (Dayanıklılık ve Hız/Güç tek seans: yük 1.35), Teknik, Taktik–Hücum, Taktik–Savunma, Duran top, Taktik maç, Toparlanma, Dinlenme. Geçiş/Pres, Rakip hazırlığı, Video analiz: V0.2 |
| Şablonlar + asistana devret | **Var** (4 şablon) |
| Gelişim formülü (38 aktif hafta, K9), yaş eğrisi, düşüş | **Var** |
| Bireysel nitelik odağı | **Var**; rol eğitimi ve pozisyon öğrenme **V0.2** |
| Antrenör ekibi uzmanlığı | **Yarım** (4 kategori: Fiziksel, Teknik, Taktik, Kalecilik) |
| Monotonluk etkisi | **Yok** |

Kanonik V0.1 kapsamı `YOL_HARITASI.md` §2'dir; bu tablo onun G satırının ayrıntısıdır.

### G.7 Riskler
- **Angarya** (türün 1 numaralı şikâyeti): oyuncu programı hiç açmadan oynayabilmeli; asistan programının kullanıcının iyi programına göre maks. **%10 daha düşük** verimli olması hedef (yönetmek ödüllendirir, zorunlu değildir).
- **Denge:** antrenmanın görünür etkisi küçük olursa "boş menü" olur → aylık gelişim raporunda nedenler gösterilir. "Hep yüksek yoğunluk" istismarı H'deki yük–sakatlık ilişkisiyle cezalanır.

---

## H. Kondisyon ve sakatlık

### H.1 Amaç
Rotasyonu ve yük yönetimini **anlamlı** kılmak: en iyi 11'i her maç oynatmanın bedeli olsun; sakatlıklar hem şans hem karar (yük, erken dönüş) sonucu olsun.

### H.2 Oyuncunun kararları
Rotasyon, maç içi değişiklik zamanı, bireysel yük azaltma, sakat oyuncuyu **erken döndürme** (iyileşmenin %85'inde), ağrı kesiciyle oynatma (kupa finali gibi kritik maçlarda), sağlık ekibine yatırım, sezon öncesi yükleme yoğunluğu.

### H.3 Hesaplanan sonuçlar

**H.3.1 Durum değişkenleri**

| Değişken | Ölçek | Anlam |
|---|---|---|
| Kondisyon | 0–100 | Anlık fiziksel enerji; maç başında ≥ 90 ideal |
| Maç formu (ritim) | 0–100 | Maç temposuna alışkınlık |
| Zihinsel yorgunluk | 0–100 | Uzun yoğun dönem birikimi (bıkkınlık) |
| Akut yük (7 gün), Kronik yük (28 gün ortalaması) | birim | Yük oranı ACWR = akut / kronik |

**H.3.2 Kondisyon**
```
Maç içi kayıp (90 dk) = 30 × (1.3 − 0.03·Dayanıklılık) × PresÇ × TempoÇ × Hava/ZeminÇ
  Dayanıklılık 1–20 → çarpan 1.27 … 0.70 ; PresÇ yüksek pres 1.15–1.25
  Tipik maç sonu: 55–75
Günlük iyileşme      = (10 + 0.5·DoğalKondisyon) × YaşÇ × SeansÇ        // 10.5 … 20 / gün
  YaşÇ: ≤ 23: 1.1, 24–29: 1.0, 30–32: 0.9, 33+: 0.8 ; Dinlenme 1.5, Toparlanma 1.3, Yüksek yoğunluk seansı 0.5
Maça etki: kondisyon < 75 → teknik/fiziksel eylemlere −%0.4/puan; < 50 → sakatlık riski ×1.5
```
Örnek: Cumartesi 62 ile bitiren oyuncu (DoğalKondisyon 13 → 16.5/gün) Pzt dinlenme + Salı toparlanma ile Çarşamba ~100'e döner; **Çarşamba maçı olan çift maç haftasında** ≈ 88–92 ile başlar → rotasyon kararı.

**H.3.3 Maç formu:** 90 dk maç +8, taktik maç seansı +3, yedek takım maçı +4; her gün maçsız −1.5 (antrenman yapıyorsa −1). < 60 iken tüm eylemlerde −%5; sakatlık dönüşünde 30–50 ile başlar.

**H.3.4 Zihinsel yorgunluk:** 90 dk maç +6, yüksek yoğunluk seansı +2, dinlenme günü −5, 7+ gün tatil −30. ≥ 60: moral −, karar kalitesi −%5; ≥ 80: oyuncu "dinlenme ister" (B görüşme).

**H.3.5 Sakatlık olasılığı**
```
p_dk = p0 × Yatkınlık × KondisyonÇ × ACWRÇ × YaşÇ × ZeminÇ × SporBilimiÇ × TekrarÇ
p0 (maç)        = 0.00028 / oyuncu-dakika   (temas ve sprint olaylarında motor ayrıca ağırlık verir)
p0 (antrenman)  = 0.000025 / oyuncu-dakika × yoğunluk (0.5 / 1.0 / 1.6)
Yatkınlık       = 0.6 + 0.06 × SakatlıkYatkınlığı(1–20)  → 0.66 … 1.80   (gizli)
ACWRÇ           : < 0.8 → 1.2 ; 0.8–1.3 → 1.0 ; 1.3–1.5 → 1.4 ; > 1.5 → 2.0
YaşÇ            : ≤ 23 0.9, 24–29 1.0, 30–32 1.15, 33+ 1.3
TekrarÇ         : aynı bölge, dönüşten sonraki 8 hafta 2.0 (erken dönüşte 2.5)
```
Kalibrasyon hedefleri (gerçek profesyonel futbol düzeyine yakın): maç başına iki takım toplamı **≈ 0.4–0.6 zaman kayıplı sakatlık**; oyuncu başına sezonda **1.5–2.0**; kadronun ortalama **%10–14'ü** her an sahalarından uzak; sakatlıkların ~%60'ı maçta, ~%40'ı antrenmanda.

**H.3.6 Sakatlık türleri ve süreleri (başlangıç tablosu)**

| Tür | Pay | Süre (gün) | Tekrar riski | Not |
|---|---|---|---|---|
| Darbe / ezilme | %17 | 2–7 | düşük | Çoğunlukla temas |
| Hastalık (grip vb.) | %9 | 2–7 | — | Bulaşma: aynı hafta +1 olası |
| Arka adale gerilmesi | %15 | 10–28 | yüksek | Sprint, düşük kondisyon |
| Arka adale yırtığı | %5 | 28–60 | yüksek | — |
| Baldır gerilmesi | %6 | 10–25 | orta | 30+ yaşta ×1.5 |
| Kasık / adduktör | %8 | 10–35 | orta | Yüksek yük |
| Ayak bileği burkulması | %12 | 7–28 | orta | — |
| Diz iç yan bağ | %5 | 21–56 | düşük | — |
| Menisküs | %2 | 30–90 | orta | Ameliyat seçimi: süre ×0.8, risk ↓ |
| Ön çapraz bağ | %1.2 | 200–300 | — | Dönüşte hız −1 (kalıcı %40 olasılık) |
| Aşil tendinopatisi | %3 | 14–60 | yüksek | 30+ |
| Bel / sırt | %4 | 5–20 | orta | — |
| Kırık (ayak, kaburga) | %1.5 | 42–120 | düşük | — |
| Beyin sarsıntısı | %2 | 7–14 | — | Zorunlu protokol |
| Omuz çıkığı | %1 | 21–42 | orta | Kalecide ×1.5 süre |
| Diğer küçük | %8.3 | 1–10 | düşük | — |

Şiddet dağılımı hedefi: ≤ 7 gün %40, 8–28 gün %40, > 28 gün %20.
İyileşme süresi çarpanı: `× (1.15 − 0.015 × SporBilimi)` (0.85 … 1.135) × yaş (33+ 1.15).
**Erken dönüş** (%85 iyileşmede): kalan süre kazanılır, TekrarÇ 2.5 ve 2 hafta boyunca performans −%5. **Ağrı kesiciyle oynatma**: yalnız ≤ 14 günlük sakatlıkta, tek maç; sakatlığın 2 kat uzama riski %30.

**H.3.7 Kartlar ve cezalar (varsayılan; lig kuralları L, bölüm 2)**
Sarı birikimi: 5 sarı → 1 maç, 10 → 2 maç, 15 → 3 maç. Kırmızı: çift sarı 1 maç, doğrudan 2 maç, şiddet 3–5 maç. Kart üretimi motorda (`MAC_MOTORU.md`); hedef sarı 3.3–4.3/maç, kırmızı 0.03–0.2/maç.

### H.4 Diğer sistemlerle bağ
G (yük, seans tipi), J (kondisyon/form maç girdisi; motor maç içi kondisyon ve sakatlık olaylarını üretir), B (kadro uygunluğu), I (uzun sakatlık → moral −, kadro statüsü düşer), O (tıp merkezi tesis seviyesi, bölüm 2), C (sağlık muayenesi, sakat oyuncunun değeri ×0.7–0.9).

### H.5 Ekranlar
Sağlık merkezi (sakatlar listesi: tür, tahmini dönüş aralığı, %iyileşme, erken dönüş düğmesi), Yük paneli (oyuncu başına ACWR çubuğu: yeşil 0.8–1.3, sarı 1.3–1.5, kırmızı > 1.5), Kadro listesinde kondisyon/form küçük göstergeleri, Maç öncesi "risk" uyarısı.

### H.6 V0.1 kapsamı

| Öğe | Durum |
|---|---|
| Kondisyon, maç formu, iyileşme | **Var** |
| ACWR yük modeli | **Var** |
| Sakatlık olasılığı + 16 tür tablosu | **Var** |
| Erken dönüş | **Var**; ağrı kesici **Yok** |
| Zihinsel yorgunluk | **Yarım** (yalnız gösterge + dinlenme isteği) |
| Kart birikimi ve cezalar | **Var** |
| Ameliyat seçimi, kalıcı etkiler | **Yok** (ön çapraz bağın kalıcı hız kaybı hariç) |

### H.7 Riskler
- **Angarya:** her gün sakatlık bildirimi → ≤ 7 gün olanlar özet satırında toplanır.
- **Denge:** sakatlık çok sıksa rastgelelik hissi ("şansa kaldı") → yükle ilişkinin açıklanması (sakatlık bildiriminde "ACWR 1.6 idi" nedeni). Çok seyrekse rotasyon gereksiz → kalibrasyon hedefleri H.3.5.

---

## I. Kimya ve psikoloji (özet)

> Gizli karakter özellikleri, moral bileşenleri, hiyerarşi ve ikili kimya modeli: **`OYUNCU_KARAKTERI.md`**.

### I.1 Amaç
Aynı yetenekteki iki oyuncunun **farklı davranması**; uyumlu takımın toplamından fazlasını vermesi; soyunma odası olaylarının kadro kararlarına geri dönmesi.

### I.2 Oyuncunun kararları
Kadro statüleri ve sözler (B), kaptan seçimi, görüşme tonu, devre arası/maç öncesi konuşma tonu (J), transferde karakter riski alma (D: gizli özellik bilgi seviyesi), klikleri bölme/koruma (transfer/satış), takım toplantısı (V0.2).

### I.3 Hesaplanan sonuçlar (çerçeve)

| Değişken | Ölçek | Maçta etkisi (üst sınır) |
|---|---|---|
| Moral (oyuncu) | 0–100 | Moral/mental çarpanı **±%4** (0.96–1.04; K4) |
| Takım uyumu (birlikte oynama) + ikili kimya | uyum 0–100; ikili −2…+2 | Kimya/uyum çarpanı **±%4 toplam** (0.96–1.04; K4): uyum ±%3 + ikili kimya ±%1; yeni transferle uyum −3…−8 |
| Birleşik tavan | — | Tüm bağlamsal çarpanlar (taktik olgunluk T, kimya K, form, moral; ev/seyirci yalnız h içinde) çarpılır, sonra `M_toplam = 1 + 0.10·tanh((ΠM_i − 1)/0.10)` → **0.90–1.10** (K4). Kondisyon ayrı (K5) |
| Gizli özellikler | 1–20 | Büyük maç, baskı altında hata, tutarlılık: maç bazında puan varyansı ve kritik an olasılıkları |

- Uyum: aynı ilk 11 ile oynanan her maç +2, sezon başında −10, her yeni ilk 11 oyuncusu −3 (tavan 100). Hedef: istikrarlı takım 25–30 maçta ~80'e ulaşır.
- Hiyerarşi: lider/etkili oyuncuların morali kliğe %30 ağırlıkla yayılır.
- Gizli özellik örneği: "Büyük maç oyuncusu" 16+ → derbi/final/kıtasal maçta eylem başarısı +%4; "baskı altında hata" 16+ → 75. dakikadan sonra skor farkı ≤ 1 iken hata olasılığı ×1.5.

### I.4 Bağlar
B (huzursuzluk, statü), J (moral/uyum/kimya çarpanları motor girdisinde), C (transfer → uyum düşüşü, karakter riski), G (profesyonellik → gelişim, monotonluk), A (TD Adam Yönetimi/Motivasyon), S (basın tepkileri, bölüm 2).

### I.5 Ekranlar
Takım dinamikleri (hiyerarşi piramidi, klik ağı, uyum göstergesi), oyuncu profilinde moral geçmişi ve nedenleri (son 5 olay), maç öncesi "takım ruhu" özeti.

### I.6 V0.1 kapsamı
**Var:** moral, takım uyumu, 8 gizli özellik, liderlik/hiyerarşi (basit), maç çarpanları. **Yarım:** ikili kimya (yalnız aynı uyruk/dil ve uzun süre birlikte oynama). **Yok:** klik ağı görseli, kişisel ilişki olayları (arkadaşlık/düşmanlık hikâyeleri).

### I.7 Riskler
Görünmez sistem = keyfî his → her moral değişiminin nedeni listelenir. Etkilerin üst sınırları (moral ±%4, kimya/uyum ±%4, birleşik tavan 0.90–1.10; K4) aşılırsa yetenek önemsizleşir; test: moral en yüksek ve en düşük uç arasında maç başına beklenen gol farkı ≤ 0.35.

---

## J. 2D maç simülasyonu (kullanıcı deneyimi)

> Motor matematiği, olay döngüsü, karar modeli, kalibrasyon: **`MAC_MOTORU.md`**. Görselleştirme mimarisi (Worker, çizim, kayıt): **`MIMARI.md`**. Bu bölüm yalnız **oyuncunun maçı nasıl yaşadığını** tanımlar.

### J.1 Amaç
Maçı **görsel olarak izlenebilir** ve **müdahale edilebilir** yapmak: oyuncu 2D sahada konum, koşu, pas, şutu görür; taktik etkisini canlı istatistik ve olay günlüğüyle okur; doğru anda doğru müdahaleyle sonucu değiştirebilir.

### J.2 Oyuncunun kararları

| An | Karar |
|---|---|
| Maç öncesi | İlk 11, 7 yedek, taktik slotu (A/B/C), rakibe özel talimatlar, maç öncesi konuşma (5 ton) |
| Maç içi | İzleme hızı, kamera; değişiklik; taktik slot değiştirme veya tek parametre değiştirme; kenar talimatı (bağırış); oyuncu talimatı; duran top rutini seçimi |
| Devre arası | Konuşma (genel veya bireysel, 5 ton: sakin / teşvik / övgü / hayal kırıklığı / öfke), taktik ve değişiklik |
| Maç sonu | Maç sonrası konuşma (moral), rapor okuma, basın (tek tık) |

**V0.1 tüketim sınırı (`SOZLUK_ARAYUZ.md` D-13/D-18):** Motor maç içi kararları yalnız zaman damgalı asgari komut listesiyle alır: `MatchCommand[] = { substitute, switchTacticSlot, teamTalk }`; komutlar yalnız **oyun durmasında ve devre arasında** uygulanır, ayrıca maç öncesi `benchPlan` (otomatik değişiklik kuralları) tüketilir. Tek parametre değiştirme, kenar talimatı (bağırış), maç içi oyuncu talimatı ve duran top rutini değiştirme **V0.2**'ye ertelenmiştir ve V0.1 arayüzünde gösterilmez. Bu komut sözleşmesinin `MAC_MOTORU.md` §2'ye eklenmesi V0.1 ön koşuludur; eklenmezse devre arası değişiklik dahil maç içi müdahale V0.2'ye kayar.

### J.3 Hesaplanan sonuçlar ve parametreler

**J.3.1 İzleme hızları**

| Mod | 1 maç dakikası | 90 dk gerçek süre | Ne gösterir |
|---|---|---|---|
| Tam (1×) | 20 sn | ~30 dk | Tüm hareketler; taktik meraklısı için |
| Hızlı (3×) | ~6.7 sn | ~10 dk | Tüm hareketler hızlandırılmış |
| Çok hızlı (8×) | 2.5 sn | ~4 dk | Hareket + olay vurgusu |
| Önemli anlar | — | ~2–4 dk | Yalnız tehlikeli ataklar (xT/xG eşiği), goller, kartlar, sakatlıklar; aralar özet çubukla geçer |
| Yalnız sonuç | — | < 2 sn | Anında simülasyon + rapor |

- Hız maç içinde istenince değişir; **Duraklat** her zaman. Hız değişimi simülasyonu etkilemez (determinizm, İ7).
- **Otomatik duraklatma** (ayarlanabilir): gol, kırmızı kart, sakatlık, rakip taktik değişikliği, oyuncu kondisyonu < 60, analist kritik uyarısı.

**J.3.2 Kamera ve görünüm**

| Seçenek | V0.1 |
|---|---|
| Tam saha üstten 2D (varsayılan) | Var |
| Topu takip (yakın, 3 zoom seviyesi) | Var |
| Taktik katmanı: hat çizgileri (savunma/orta/hücum), takım genişliği, boşluklar | Var |
| Oyuncu izleri (son 5 sn koşu çizgisi), pas okları | Var |
| Isı haritası katmanı (canlı, oyuncu veya takım) | Yarım |
| Son 15 sn tekrar (durum tamponundan) | Var |
| İzometrik görünüm | Yok (V0.3 **[SÜRÜM ÇELİŞKİSİ]**: `YOL_HARITASI.md` §4'te V0.3 kıta turnuvası sürümüdür, izometrik görünüm hiçbir sürüme atanmamış; numara orada kesinleşir) |

Görsel dil: oyuncular forma renginde numaralı daireler (prosedürel renkler, `TELIF.md`), top beyaz; topu tutan oyuncu halka ile; seçili oyuncu adı ve kondisyon çubuğu. Renk körlüğü için desenli forma seçeneği.
Performans hedefi: 60 fps çizim; simülasyon sabit adımlı ve çizimden bağımsız (`MIMARI.md`).

**J.3.3 Maç içi müdahale kuralları**

| Müdahale | Kural (varsayılan) |
|---|---|
| Oyuncu değişikliği | 5 oyuncu, en fazla 3 duraklama + devre arası (lige göre, L bölüm 2); oyun durduğunda girer |
| Taktik değişikliği | Hemen kaydedilir; **sahaya yansıması 1–3 maç dakikası** (oyun durması + oyuncuların uyumu); tanışıklığı düşük taktikte ilk 10 dk −%5 eşgüdüm |
| Kenar talimatı (bağırış) — **V0.2** | Ör. "pres artır", "tempo düşür", "kanatları kullan", "konsantre ol": etkisi **10 maç dakikası**, aynı talimat için 5 dk bekleme; çok sık kullanım (maçta > 6) etkiyi ×0.7 |
| Oyuncu talimatı (maç içi) — **V0.2** | Tek oyuncuya kalıcı (maç sonuna kadar) |
| Konuşma (devre arası) | Etki: moral −10…+10, kişilik ve skora göre; TD Motivasyon çarpanı (A.3.4) |

**J.3.4 Canlı istatistik paneli**

| Grup | İçerik |
|---|---|
| Skor/zaman | Skor, dakika, uzatma, xG (kümülatif) |
| Takım | Topa sahip olma %, şut / isabetli, xG, pas isabeti %, pres sayısı (PPDA benzeri metrik), kornerler, fauller, kartlar, ofsayt |
| Akış | **Momentum çizgisi** (5 dk'lık pencerelerde tehdit), xG zaman çizelgesi |
| Oyuncu | Canlı puan (1–10), kondisyon, pas/şut/müdahale sayıları, kart riski göstergesi |
| Bölge | Hangi kanattan atak (sol/merkez/sağ %), rakibin hangi bölgeden geldiği |
| Analist | Asistan/analist uyarıları: "Rakip sol kanadımızdan son 15 dk'da 6 atak yaptı", "8 numara kondisyon 58" — Analiz uzmanlığına göre doğruluk ve sıklık |

**J.3.5 Olay günlüğü**
- Her olay: dakika, tür, oyuncular, kısa açıklama, (tıklanınca) 2D'de o ana atla.
- Türler: gol (asist, xG, gol tipi: orta/kontra/duran top/şut/penaltı), şut (isabetli/dışarı/blok/direk), büyük fırsat kaçırma, kurtarış, kart, faul, ofsayt, sakatlık, değişiklik, taktik değişikliği (iki takım), penaltı, VAR **yok** (sadelik).
- Kısa metin şablonları **özgün** yazılır; başka oyunlardan yorum metni alınmaz (`TELIF.md`).

**J.3.6 Maç sonrası rapor ("neden" raporu)**

| Bölüm | İçerik |
|---|---|
| Özet | Skor, xG, şut, topa sahip olma, maçın adamı |
| Neden | En etkili **3 faktör** (ör. "pres yoğunluğu rakibin 18 top kaybına yol açtı: +0.6 xG", "sol bek tanışıklığı 42: 4 kez arkaya koşu kaçırıldı") |
| Taktik | Organizasyon başarısı (deneme/şut/gol), bölge ısı haritası, pas ağı |
| Oyuncular | Puan, dakika, kondisyon sonu, öne çıkan eylemler |
| Sonuçlar | Sakatlıklar, kart cezaları, moral değişimleri, itibar/güven değişimi |

Faktör analizi motorun olay kayıtlarından ve kısa karşı-olgusal örneklemeden üretilir (`MAC_MOTORU.md`).

**J.3.7 Diğer maçlar**
Aynı anda oynanan diğer maçlar arka planda hızlı modda (görselsiz) simüle edilir; canlı skor şeridi. YZ–YZ maçları aynı motorla (görselsiz) oynanır; kural farkı yok (İ8).

### J.4 Diğer sistemlerle bağ
Girdi: B (11+yedek), E/F (taktik), H (kondisyon, form), I (moral, uyum, kimya, gizli özellikler), G (hazırlık puanı, tanışıklık), K (rakip plan), D (rakip analiz raporu → hangi bilgilerin gösterileceği). Çıktı: L (sonuç, tablo), H (yorgunluk, sakatlık, kart), B (form puanı), I (moral), A/R (itibar, güven), M (bilet geliri, primler), T (istatistikler, ödüller).

### J.5 Ekranlar
Maç öncesi (rakip özeti, kadro, taktik, hava/zemin), 2D maç (saha + alt şerit kontroller + sağ panel istatistik/olay sekmeleri + sol panel kadro/değişiklik), devre arası (istatistik özeti + konuşma + taktik), maç sonrası rapor.

### J.6 V0.1 kapsamı

| Öğe | Durum |
|---|---|
| 2D üstten saha, 5 izleme modu, duraklat | **Var** |
| Kamera: tam saha + takip + taktik katmanı | **Var** |
| Değişiklik + taktik slotu değiştirme (`MatchCommand`, oyun durmasında/devre arasında) | **Var** |
| Kenar talimatları, maç içi tek parametre/oyuncu talimatı | **Yok (V0.2)** |
| Devre arası konuşması (`teamTalk`) | **Var** (genel; bireysel **Yok**) |
| Canlı istatistik + olay günlüğü | **Var** |
| Neden raporu | **Yarım** (3 faktör, sabit faktör kataloğu) |
| Analist uyarıları | **Yok (V0.2)** |
| Isı haritası, pas ağı | **Yarım** (maç sonu var, canlı yok) |
| Son 15 sn tekrar | **Var** |
| İzometrik görünüm, ses/yorumcu sesi | **Yok** |

### J.7 Riskler
- **Angarya/süre:** 30 dk'lık tam maç her hafta yorucu → varsayılan "Hızlı" ve "Önemli anlar"; tercih kayıtlı.
- **Güven:** "Görselde gördüğüm ile sonuç uyuşmuyor" hissi → görüntü motor durumunun birebir yansıması olmalı; `MAC_MOTORU.md` bunu temel kural sayar. V0.1 dikey dilimde sonuç **hızlı olay modelinden** (KARARLAR K7) gelir; 2D görünüm her olayı motorun kaydettiği konum ve oyuncularla gösterir, olaylar arası hareket yalnız enterpolasyondur ve sonuç üretmez (gösterilen pas/şut/gol = motor olayı). Tam uzamsal 22 oyunculu karar modeli V0.2+ (`YOL_HARITASI.md` §2, §4).
- **Denge:** maç içi müdahale çok güçlüyse her maç mikro yönetim gerektirir; çok zayıfsa "etkim yok" → hedef: doğru zamanlanmış taktik değişikliği bot testinde maç başına beklenen puanı +0.05–0.15 artırmalı.
- **Performans:** düşük donanımlı tablette 30 fps altına düşerse oyuncu izleri/ısı katmanı otomatik kapanır.

---

## 8. V0.1 kapsam özeti (A–J)

> Kanonik V0.1 sınırı ve sürüm matrisi: `YOL_HARITASI.md` §2 (tek kişi + yapay zekâ kodlayıcı için daraltılmış dikey dilim) ve §4. Bu tablo onun A–J ayrıntısıdır; çelişkide `YOL_HARITASI.md` geçerlidir.

| Sistem | Var | Yarım | Yok |
|---|---|---|---|
| A TD kariyeri | İtibar, XP, TD nitelikleri, kovulma, sezon sonu iş teklifi | Lisans (seviye kayıtlı; kurs akışı V0.2), mesleki gelişim | Milli takım |
| B Kadro | Statü, huzursuzluk, form, disiplin | Görüşme/sözler | Takım toplantısı, yedek takım ligi |
| C Transfer | Değer/maaş, bonservis, taksit, satış payı, yarış, toplu yenileme | Menajer tipleri, kiralık opsiyonu | Eklentiler, takas |
| D Scout | K, maskeleme, izleme, tarama, sağlık muayenesi | Rakip analizi, bölge bilgisi | Gençlik turnuvası |
| E Taktik | Ayrı diziliş, 8 rol (UI), 10 takım talimatı, tanışıklık (T çarpanı) | Rakibe özel markaj | Önizleme, ince talimatlar, faz editörü (V0.2) |
| F Organizasyon | Kanat/merkez, kontra, köşe (2 rutin) | — | Serbest vuruş, pres tuzağı, taç, animasyon önizleme (V0.2) |
| G Antrenman | Program, 8 seans tipi, gelişim (38 aktif hafta), yaş eğrisi, şablon | Antrenör kategorileri (4) | Rol eğitimi, pozisyon öğrenme (V0.2), monotonluk |
| H Kondisyon | Kondisyon, form, ACWR, sakatlık, kart | Zihinsel yorgunluk | Ameliyat, ağrı kesici |
| I Kimya | Moral, uyum, gizli özellikler | İkili kimya | Klik ağı, ilişki olayları |
| J Maç UX | 2D (hızlı olay modeli + olay konumları), hızlar, değişiklik/slot komutu, istatistik, günlük | Neden raporu, ısı haritası (maç sonu) | Kenar talimatı, analist (V0.2), izometrik (V0.3 **[SÜRÜM ÇELİŞKİSİ]**, bkz. J.3 görünüm tablosu), ses |

---

## 9. Denge ve test hedefleri (A–J, bot simülasyonuyla ölçülür)

| # | Ölçüt | Hedef aralık |
|---|---|---|
| T1 | Oyuncu başına sezonluk sakatlık | 1.5–2.0; kadronun %10–14'ü uzakta |
| T2 | PO ≥ 80 gençlerin 24 yaşında PO−5'e ulaşma oranı | %35–50 |
| T3 | Asistan antrenman programı / iyi kullanıcı programı verimi | ≥ %90 |
| T4 | Tipik sezonda huzursuz (H ≥ 50) oyuncu sayısı | 1–3 / kulüp |
| T5 | K=25 ile yapılan transferlerde hayal kırıklığı oranı | ~%25 (K=80'de ~%5) |
| T6 | Ortalama oyuncu değerinin sezonluk kayması | ±%3 |
| T7 | İtibar ≥ 80 TD oranı (20. sezon) | %3–5 |
| T8 | Hiçbir taktik ön ayarının eşit kadroda avantajı | ≤ +0.25 puan/maç |
| T9 | Moral uçları arası beklenen gol farkı | ≤ 0.35/maç |
| T10 | Küçük kulübün 12 sezonda üst lig şampiyonluğu (iyi bot TD) | ≥ %5 |
| T11 | Maç istatistikleri (gol, şut, kart, ev avantajı) | `MAC_MOTORU.md` kalibrasyon tablosu; lig ortalaması ≈ 3 gol/maç (2.75–3.44, varsayılan 2.95–3.05; ülke değerleri `DUNYA.md` §2.9); gol sayısı oyunu kolaylaştırmak için artırılmaz (K11) |
| T12 | Güç farkı → sonuç (KARARLAR K3/K11) | Nötr saha Elo +200: güçlü %60–63 galibiyet; Elo +400: güçlü %78–82, **zayıfın galibiyeti %5–10** (kabul %4–10). Tek bant tablosu `MAC_MOTORU.md` §12 = `TEST_PLANI.md` §6.6 |
| T13 | Taktik/uyum etkisi (K11) | İyi taktik/uyum ≈ +0.15–0.30 gol farkı/maç; kötü uyum aynı büyüklükte negatif (T8 ön ayar sınırıyla birlikte: tek ön ayar baskın değil, ama doğru seçim ölçülebilir fark yaratır) |

Test altyapısı ve sıklığı `YOL_HARITASI.md` ve `MIMARI.md`'de.

---

## 10. Açık sorular (onay gerektiren)

| # | Soru | Önerilen varsayılan |
|---|---|---|
| S1 | GY/PO ölçeği 1–100 mü, 1–200 mü? | 1–100 (okunurluk); `VERI_MODELI.md` ile uyum |
| S2 | V0.1'de tek para birimi (Kr) yeterli mi? | Evet; çoklu kur V0.2 |
| S3 | Maç kadrosu 11+7 mi 11+9 mu? | Ülke kuralı; V0.1 11+7 |
| S4 | Kurs sırasında TD'nin haftada 1 gün yokluğu angarya mı, anlamlı karar mı? | Anlamlı karar; oyuncu testinde ölçülecek |
| S5 | Kenar talimatı sayısı (6–8) yeterli mi? | 8 ile başla, kullanım verisiyle azalt |
| S6 | "Önemli anlar" modunda xT/xG eşiği | Atak başına xG ≥ 0.05 veya xT artışı ≥ 0.08 |

> **Bölüm 2** (K–T): rakip TD yapay zekâsı, lig/kupa/turnuva, finans ve muhasebe (nakit akışı, borç, iflas), sponsorluk, stadyum/tesis, gençlik akademisi ve yeni nesil, yönetim kurulu ve taraftar, medya/basın, sezon sonu değerlendirme ve ödüller.
