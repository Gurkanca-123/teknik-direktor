# Arayüz Sözlüğü

**Durum:** Kanonik sözlük — **KESİNLEŞTİ (TAKTIK düzeltme turu, 6 Ara 2026; VERI turunda sayımlar `VERI_MODELI.md` ile tekleştirildi)**. A bölümündeki nitelik ve gizli özellik sayıları ile adları tek kanonik listedir; `OYUNCU_KARAKTERI.md`, `TAKTIK.md` ve `VERI_MODELI.md` §9 bu sözlüğe göre düzeltildi (bkz. `DUZELTME_KAYDI_TAKTIK.md`, `DUZELTME_KAYDI_VERI.md`). `MAC_MOTORU.md`, `DUNYA.md`, `YOL_HARITASI.md` ve diğer belgelere gidecek düzeltmeler E bölümünde işaretlidir; o belgeleri başka görevler düzeltir. Sayısal kararlarda `docs/KARARLAR.md` (K1–K11) bağlayıcıdır.

> **Gurkan onayına sunulan sapma**
>
> BRIF’te 20 gizli özellik olarak geçen/okunan sayı, kanonik veri kararıyla uyuşmayan bir sapmadır. Bağlayıcı sayım 49 görünür + 16 saklanan gizli özelliktir; V0.1’de 12 gizli özellik etkin (7 maç motoru + 5 motor dışı). `card_tendency` türetilir, kaydedilmez ve maç girdisinde etkindir.

**Ölçek kuralı (tüm formüller):** görünür nitelik ve gizli özellik değerleri 1–20 saklanır, formüle yalnız \(N(a)=(a-1)/19\) ile [0,1] olarak girer; bağlam değişkenleri (baskı, maç önemi, hakem katılığı, taktik kaydırıcılarının motor değeri vb.) [0,1] veya adıyla belirtilen [−1,1]; kondisyon/moral/uyum göstergeleri 0–100 saklanır ve formüle \(S(x)=x/100\) ile girer.

**Sayım özeti (kanonik):**

| Küme | Sayı | Not |
|---|---:|---|
| Görünür nitelik (`attributes: uint8[49]`) | **49** | Teknik 17 + Zihinsel 14 + Fiziksel 9 + Kaleci 9 (A.1); `VERI_MODELI.md` §9.4 A dizinleri |
| Saklanan gizli karakter özelliği (`hiddenTraits: uint8[16]`) | **16** | A.2; `VERI_MODELI.md` §9.4 B dizinleri (dizin = # − 1) |
| — V0.1 etkin (saklanan) | **12** | Motorun MatchInput'tan okuduğu **7** (#1–#6, #8) + motor dışı **5** (#7 sadakat, #9 mizaç, #10–#12) |
| — V0.1 pasif (saklanan) | **4** | #13–#16; formüllerde nötr N = 0.5 |
| Karakter belgesinin kullandığı ama görünür nitelik olan alan | 5 | `leadership`, `aggression`, `teamwork`, `versatility`, `determination` (49'un içinde; çift kayıt yok) |
| Türetilmiş (saklanmaz) | 3 | `speed` (hız), `card_tendency` (kart eğilimi), `experience` (tecrübe) — A.3. V0.1'de `speed` ve `card_tendency` **etkin** (K7 kart lojiti `N(kart_eğilimi)` okur), `experience` pasif |
| Kaldırılan | 2 | `composure_tendency` (görünür `composure` kullanılır), `ego` (V0.2 adayı; sözlükte yok) |

**Tek sayı kuralı:** 49 görünür + 16 saklanan gizli özellik; V0.1 etkin gizli sayım 12’dir (7 maç motoru + 5 motor dışı; saklanan anahtar sayımı). Türetilmiş `card_tendency` etkin bir motor girdisidir ama saklanmadığından bu sayıya **eklenmez**; 12 etkin özellik sayımı 7 maç motoru + 5 motor dışı bileşenidir; MatchInput gizli alanlardan yalnız 7 maç motoru alanını alır. [ESKİ/GEÇERSİZ] "20 gizli" sayısı (önceki `VERI_MODELI.md` `uint8[20]` dizisi ve `DENETIM_2.md` §2) = 16 + 2 türetilmiş (`card_tendency`, `experience`) + 2 kaldırılmış (`composure_tendency`, `ego`) idi; geçersizdir (D-28).

`OYUNCU_KARAKTERI.md` §3.1’deki “20 özellik” = 16 gizli + 4 görünür nitelik (`leadership`, `aggression`, `versatility`, `teamwork`) olarak okunur; "en az 16 / 20 / 16 etkin" ifadeleri bu tabloya göre düzeltildi. Kayıtta oyuncu başına karakter/nitelik baytı: 49 + 16 = 65.

## A. Nitelik sözlüğü

### A.1 Görünür nitelikler

Motor ve veri modelindeki yinelenen kavramlar tek anahtarda birleştirildi. Ölçek tüm görünür futbol niteliklerinde **1–20**’dir. “Kaleci” sütunundaki nitelikler kaleci grubuna aittir; saha oyuncusu grubundaki aynı ada sahip niteliklerle karıştırılmamalıdır.

| Grup | Kanonik anahtar | Türkçe ad | Ölçek | Karar / kapsam notu |
|---|---|---|---:|---|
| Teknik | `passing` | Pas | 1–20 | Pas isabeti ve hedefe uygun hız |
| Teknik | `first_touch` | İlk kontrol | 1–20 | Gelen topu kontrol etme |
| Teknik | `dribbling` | Top sürme | 1–20 | Topla ilerleme ve bire bir |
| Teknik | `dribbling_technique` | Top sürme tekniği | 1–20 | Dar alanda topu koruma ve yön değiştirme |
| Teknik | `shooting` | Şut | 1–20 | Şut yönü ve vuruş kalitesi |
| Teknik | `finishing` | Bitiricilik | 1–20 | Şut sonrası isabet ve gol dönüşümüne katkı |
| Teknik | `long_shots` | Uzun şut | 1–20 | Ceza sahası dışı şut |
| Teknik | `crossing` | Orta | 1–20 | Kanat ortası kalitesi |
| Teknik | `long_passing` | Uzun pas | 1–20 | Mesafeli ve çapraz pas |
| Teknik | `technique` | Teknik | 1–20 | Zor pas, kontrol ve şut uygulaması |
| Teknik | `marking` | Markaj | 1–20 | Rakibin top alma alanını kısıtlama |
| Teknik | `tackling` | Top kapma | 1–20 | Müdahale zamanlaması ve temiz kazanım |
| Teknik | `duelling` | Mücadele | 1–20 | Temaslı ikili mücadele |
| Teknik | `aerial_ability` | Hava hâkimiyeti | 1–20 | Hava topuna çıkış ve yönlendirme |
| Teknik | `set_piece_taking` | Duran top | 1–20 | Serbest vuruş ve korner servisi |
| Teknik | `penalties` | Penaltı | 1–20 | Penaltı vuruşu |
| Teknik | `versatility` | Çok yönlülük | 1–20 | Doğal olmayan pozisyon cezasını azaltma |
| Zihinsel | `decision_making` | Karar verme | 1–20 | Aksiyon seçimi |
| Zihinsel | `vision` | Görüş | 1–20 | Pas seçeneklerini algılama |
| Zihinsel | `composure` | Soğukkanlılık | 1–20 | Baskı altında karar ve uygulama |
| Zihinsel | `anticipation` | Öngörü | 1–20 | Pas yönünü ve ikinci topu okuma |
| Zihinsel | `off_the_ball` | Topsuz alan | 1–20 | Topsuz koşu ve boşluk bulma |
| Zihinsel | `positioning` | Pozisyon alma | 1–20 | Savunma ve destek konumu |
| Zihinsel | `concentration` | Konsantrasyon | 1–20 | Maç boyu hata kontrolü |
| Zihinsel | `work_rate` | Çalışkanlık | 1–20 | Pres ve geri koşu eforu |
| Zihinsel | `bravery` | Cesaret | 1–20 | Temas ve hava mücadelesine katılma |
| Zihinsel | `teamwork` | Takım oyunu | 1–20 | Takım arkadaşına uygun aksiyon seçimi |
| Zihinsel | `leadership` | Liderlik | 1–20 | Yakın çevrede koordinasyon ve yönlendirme |
| Zihinsel | `determination` | Kararlılık | 1–20 | Gerideyken çabayı koruma |
| Zihinsel | `creativity` | Yaratıcılık | 1–20 | Standart dışı hücum çözümü üretme |
| Zihinsel | `aggression` | Agresiflik | 1–20 | Mücadele sıklığı; faul/kart bedeliyle birlikte |
| Fiziksel | `acceleration` | Hızlanma | 1–20 | İlk metrelerde hız kazanma |
| Fiziksel | `pace` | Üst hız | 1–20 | Uzun koşu hızı |
| Fiziksel | `agility` | Çeviklik | 1–20 | Dar alanda yön değiştirme |
| Fiziksel | `balance` | Denge | 1–20 | Temas altında ayakta kalma |
| Fiziksel | `strength` | Kuvvet | 1–20 | Temas ve hava mücadelesi |
| Fiziksel | `stamina` | Dayanıklılık | 1–20 | Eforu sürdürme |
| Fiziksel | `jumping` | Sıçrama | 1–20 | Hava topuna erişim |
| Fiziksel | `natural_fitness` | Doğal kondisyon | 1–20 | Eforla kondisyon kaybı |
| Fiziksel | `injury_resistance` | Sakatlanma dayanıklılığı | 1–20 | Yük altında sakatlık riskini azaltma |
| Kaleci | `reflexes` | Refleks | 1–20 | Yakın ve ani şutlara tepki |
| Kaleci | `goalkeeper_positioning` | Kaleci pozisyonu | 1–20 | Şut hattını ve açıları kapatma |
| Kaleci | `one_on_ones` | Bire bir | 1–20 | Karşı karşıya açı daraltma |
| Kaleci | `handling` | Top tutma | 1–20 | Kurtarış sonrası topu kontrol etme |
| Kaleci | `goalkeeper_aerial_ability` | Kaleci hava hâkimiyeti | 1–20 | Orta ve duran topu yakalama/yumruklama |
| Kaleci | `distribution` | Dağıtım | 1–20 | Elle veya ayakla ilk pas |
| Kaleci | `command_of_area` | Alan hâkimiyeti | 1–20 | Ceza alanından çıkış kararı |
| Kaleci | `goalkeeper_decision_making` | Kaleci karar verme | 1–20 | Çıkma, bekleme, tutma veya yumruklama |
| Kaleci | `goalkeeper_agility` | Kaleci çevikliği | 1–20 | Yana uzanma ve yerden şut kurtarma |

**Karar gerekçesi:** `VERI_MODELI.md` §18.1’deki 30 nitelik sayısı, `MAC_MOTORU.md` §4’teki kümelerin toplamıyla ve `DUNYA.md` §6.3’teki özet listeyle uyuşmuyor; motorun tanımladığı **49** ayrı beceri anahtarı (teknik 17, zihinsel 14, fiziksel 9, kaleci 9; eski metindeki "50" sayım hatasıydı, `DENETIM.md` §2.5'teki "zihinsel 15" de motor tablosunda 14 satırdır) korunup “30” sayımı kaldırılmalıdır. Kaleci ile saha oyuncusundaki aynı adlı kavramlar (pozisyon alma, hava hâkimiyeti, karar verme, çeviklik) ayrı anahtardır ve ayrı sayılır.

**Motor formüllerindeki takma adların kanonik karşılığı (K2/K7):** `N(teknik_şut)` → `N(shooting)`; `N(bitiricilik)` → `N(finishing)`; `N(kaleci_bileşik)` → `reflexes`, `one_on_ones`, `goalkeeper_positioning`, `handling`, `distribution` ağırlıklı bileşiği (ağırlıklar `MAC_MOTORU.md` §7.10'da); `N(agresiflik)` → `N(aggression)`; `N(kart_eğilimi)` → A.3 türetilmiş `card_tendency`; `N(hız)` → A.3 türetilmiş `speed`; `N(disiplin)` → A.2 `discipline`; `N(tutarlılık)` → `consistency`; `N(baskıDayanımı)` → `pressure_resilience`; `N(hırs)` → `ambition`. Kalıcı alan dizinleri `VERI_MODELI.md` §9.5 sonundaki eşleme satırındadır. (MAC_MOTORU §7.11'deki "gizli agresiflik varsa ikisinin ortalaması" ifadesi geçersizdir: gizli agresiflik alanı yoktur, D-07; düzeltme MAC görevinde.)

### A.2 Gizli karakter özellikleri

Temel ölçek **1–20**’dir; formüle \(N(\cdot)\) ile girer. `DUNYA.md` §6.3’teki **1–100** ifadesi, diğer karakter/veri belgeleriyle çeliştiği için kaldırılmalıdır.

**V0.1 etkinlik tanımı:** özellik, V0.1'de çalışan bir sistemin (maç motoru, antrenman, moral, transfer kabulü) adı geçen formülüne girer **ve** yönlü kabul testi vardır → "Evet". "Pasif" özellik yine üretilir ve saklanır (kayıt uyumu, scout raporu), fakat V0.1 formüllerinde nötr değer (N = 0.5) kabul edilir; V0.2'de açılınca kayıt göçü gerekmez.

**Kanonik gizli karakter listesi — 16 alan (`hiddenTraits: uint8[16]`, sıra = dizi sırası; dizin = # − 1, `VERI_MODELI.md` §9.4 B). V0.1: 12 etkin (7 motor + 5 motor dışı) + 4 pasif:**

| # | Kanonik anahtar | Türkçe ad | Ölçek | V0.1 | Tüketen formül (ölçekli) | Test (yön) |
|---:|---|---|---:|---|---|---|
| 1 | `pressure_resilience` | Baskı dayanımı | 1–20 | **Evet** | Motor §4.5/§6.4: \(b_p=0.12(1-N)\); \(B_{personality}\) içinde \(-b_{pressure}(a)(1-N)\) | `pressure_resilience_reduces_pressure_errors` (↑N → baskı hatası ↓) |
| 2 | `big_match_temperament` | Büyük maç dayanımı | 1–20 | **Evet** | Motor §4.5: \(b_m=0.06(N-0.5)\cdot importance\), importance ∈ [0,1]; mental kanala, K4 birleşik tavanın içinde | `big_match_shifts_performance_when_important` (importance=0 → etki 0) |
| 3 | `consistency` | Tutarlılık | 1–20 | **Evet** | K7: \(\sigma_\epsilon=0.08(1.25-0.50N)\) → 0.10…0.06 | `consistency_narrows_rating_variance` |
| 4 | `injury_proneness` | Sakatlık yatkınlığı | 1–20 | **Evet** | Motor §10.2 lojit: \(+0.90N\) (1→20 ≈ ×2.46 oran) | `injury_proneness_raises_injury_rate` |
| 5 | `professionalism` | Profesyonellik | 1–20 | **Evet** | Motor §8.6 \(Recovery\) içinde \(+0.05N\); antrenman \(0.75+0.50N\) | `professionalism_raises_recovery_and_training_gain` |
| 6 | `ambition` | Hırs | 1–20 | **Evet** | Motor §6.4 \(b_{risk}(a)\cdot N\); moral: yedek huzursuzluğu eşiği | `ambition_raises_risky_action_share` |
| 7 | `loyalty` | Sadakat | 1–20 | **Evet** (motor dışı) | Transfer kabulü: `TeklifÇekiciliği` içinde `SadakatUyumu` (ağırlık 0.10) | `loyalty_raises_stay_probability` |
| 8 | `discipline` | Disiplin | 1–20 | **Evet** | Motor §7.11 faul lojiti \(-0.70N\); A.3 `card_tendency` türetimi | `discipline_reduces_fouls` |
| 9 | `temperament` | Öfke / mizaç | 1–20 | **Evet** (motor dışı; motora yalnız türetilmiş `card_tendency` üzerinden girer) | A.3 `card_tendency` türetimi; moral olay hassasiyeti | `temperament_raises_card_rate` |
| 10 | `exclusion_sensitivity` | Dışlanma hassasiyeti | 1–20 | **Evet** (motor dışı) | Moral: `Hassasiyet = 0.70 + 0.60N` | `exclusion_sensitivity_amplifies_bench_morale_loss` |
| 11 | `confidence_stability` | Öz güven istikrarı | 1–20 | **Evet** (motor dışı) | Moral/güven: kötü form sonrası `teamState.confidence` düşüşünü \((1-0.5N)\) ile ölçekler | `confidence_stability_damps_confidence_drop` |
| 12 | `openness_to_learning` | Öğrenme açıklığı | 1–20 | **Evet** (motor dışı) | Antrenman: \(0.85+0.30N\) | `openness_raises_training_gain` |
| 13 | `greed` | Paragözlük | 1–20 | Pasif | V0.2: maaş ağırlığı 0.30 → en fazla 0.45 (V0.1'de sabit 0.30) | — |
| 14 | `adaptability` | Adaptasyon | 1–20 | Pasif | V0.2: yeni ülke/dil/rol uyum hızı (V0.1 tek ülke) | — |
| 15 | `competitiveness` | Rekabetçilik | 1–20 | Pasif | V0.2: forma rekabeti tepkisi | — |
| 16 | `promise_sensitivity` | Söz hassasiyeti | 1–20 | Pasif | V0.2: tutulmayan söz tepkisi çarpanı (V0.1'de söz ihlali sabit ağırlıkla sayılır) | — |

**Görünür nitelik olarak tutulan karakter kavramları (çift alan YOK):** `leadership` (Liderlik), `aggression` (Agresiflik), `teamwork` (Takım oyunu; karakter belgesindeki "Takımcılık"), `versatility` (Çok yönlülük), `determination` (Kararlılık). Bunlar A.1'de sayılır; scout belirsizliği gizli özelliklerle aynı biçimde uygulanabilir, çünkü gizlilik alanın değil arayüz görünürlüğünün özelliğidir (D-07).

### A.3 Türetilmiş alanlar (saklanmaz, maç girdisi hazırlanırken hesaplanır)

| Anahtar | Ölçek | Türetme | Kullanım |
|---|---:|---|---|
| `speed` | 1–20 | \((acceleration+pace)/2\) | Motor \(N(hız)\) |
| `card_tendency` | 1–20 | \(1+19\cdot clip(0.60(1-N(discipline))+0.40N(temperament),0,1)\) — ortalama oyuncu (disiplin 11, mizaç 9) ≈ 9.6 | **V0.1 etkin (türetilmiş; saklanan sayıma girmez).** MatchInput `derived.card_tendency`. K7 kart lojiti \(+0.90N(card\_tendency)\). Agresiflik türetmeye girmez; K7'de ayrı terim \(+0.70N(aggression)\) olduğundan çift sayım olmaz |
| `experience` | 1–20 | Kariyer resmî maç sayısından: \(1+19\cdot\min(1,\ maç/400)\) | Motor §4.5 "Tecrübe" (maç sonu karar gürültüsü). V0.1'de **pasif** (motorda sayısal katsayı yok) |

**Sayım kararı (kesin):** gizli karakter sözlüğü **16 saklanan alan**dır; V0.1'de **12 etkin + 4 pasif**. MatchInput `hiddenTraits` yalnız motorun okuduğu 7 etkin alanı taşır (#1–#6, #8); türetilmiş `card_tendency` ve `speed` `derived` alanında gider (C.1). `OYUNCU_KARAKTERI.md` §3.1'deki 20'lik liste = bu 16 + 4 görünür nitelik. Motor §4.5'teki 16 satırlık liste farklı bir kümedir: 8'i gizli alan (#1–#8), 4'ü görünür nitelik (liderlik, agresiflik, kararlılık, takım oyunculuğu), 2'si türetilmiş (kart eğilimi, tecrübe), 1'i görünür niteliğe birleşti (soğukkanlılık eğilimi → `composure`), 1'i kaldırıldı (kibir). Bu eşleme `MAC_MOTORU.md` §4.5 ve §7.10–§7.11’de uygulandı.

## B. Motor arayüzü ↔ taktik eşlemesi

**Varsayılan kural (güncellendi):** İlk taslakta `TAKTIK.md` varsayılan vermiyordu; TAKTIK turunda her takım talimatının varsayılanı `TAKTIK.md` §5.2'de kesinleştirildi ve B.1a'ya işlendi. B.1'deki "Belirlenmemiş" ifadeleri tarihsel kayıttır; geçerli değer B.1a'dır. Test adları mevcut değilse önerilen doğrulama adı açıkça **öneri** olarak gösterilmiştir.

### B.1 Takım talimatları

| TAKTIK.md alanı / ayar | Tip / aralık | Varsayılan | Motorun okuduğu parametre | Etkisi | V0.1 | Test |
|---|---|---|---|---|---|---|
| Topa sahip olma anlayışı | Kaydırıcı 0–100 | Belirlenmemiş; 50 dengeli | `possession_patience` (0–1) | Kısa pas, destek açısı, risk | Evet | Öneri: `possession_patience_changes_pass_choice` |
| Pas uzunluğu | Kaydırıcı 0–100 | Belirlenmemiş; 50 karışık | `pass_length_bias` (−1…1) | Hedef mesafesi ve direktlik | Evet | `pass_length_changes_target_distance` |
| Tempo | Kaydırıcı 0–100 | Belirlenmemiş; 50 dengeli | `tempo_intent` (0–1) | Karar süresi, dolaşım ve risk temposu | Evet | `tempo_changes_action_rate` |
| Hücum genişliği | Kaydırıcı 0–100 | Belirlenmemiş; 50 dengeli | `attack_width` (0–1) | Yatay dağılım ve kanat kullanımı | Evet | `attack_width_changes_player_spread` |
| Pres yoğunluğu | Kaydırıcı 0–100 | Belirlenmemiş; 50 ölçülü | `press_intensity` (0–1) | Pres katılımı/eşiği | Evet | `press_intensity_changes_press_rate` |
| Savunma çizgisi | Kaydırıcı 0–100 | Belirlenmemiş; 50 dengeli | `defensive_line_height` (0–1) | Savunma başlangıç koordinatı | Evet | `line_height_changes_defensive_x` |
| Karşı pres | Kapalı/ölçülü/yoğun | Belirlenmemiş | `counterpress_intent` (0/0,5/1) | Top kaybı sonrası baskı | Evet | `counterpress_changes_post_loss_press` |
| Hızlı geçiş | Kapalı/dengeli/açık | Belirlenmemiş | `transition_speed` (0–1) | Top kazanımında ileri koşu/ilk pas | Evet | `transition_speed_changes_forward_actions` |
| Yavaş geçiş | Kapalı/dengeli/açık | Belirlenmemiş | `transition_control` (0–1) | Yerleşme ve güvenli pas | Evet | `transition_control_changes_settlement` |
| Kanat organizasyonları | Çizgi/dengeli/iç koridor | Belirlenmemiş | `wing_route_bias` (−1…1) | Dış/yarı alan pas yönü | Evet | `wing_route_changes_attack_corridor` |
| Merkezden hücum | Kaydırıcı 0–100 | Belirlenmemiş; 50 dengeli | `central_attack_bias` (0–1) | Merkez bağlantısı ve dikey pas | Evet | `central_bias_changes_attack_corridor` |
| Kontra atak | Kapalı/seçici/sık | Belirlenmemiş | `counterattack_intent` (0/0,5/1) | Rakip yerleşmeden ileri yönelme | Evet | `counterattack_changes_post_recovery_actions` |
| Ofsayt tuzağı | Kapalı/ölçülü/sık | Belirlenmemiş | `offside_trap_intent` (0–1) | Eş zamanlı hat çıkışı | Evet | `offside_trap_changes_line_step` |
| Zaman geçirme | Kaydırıcı 0–100 | Belirlenmemiş; 50 duruma bağlı | `time_waste_intent` (0–1) | Duran oyunlarda gecikme | Evet | `time_waste_changes_restart_delay` |
| Markaj yaklaşımı | Bireysel/bölgesel/karma | Belirlenmemiş | `marking_scheme` (enum) | Eşleşme mantığı | Evet | `marking_scheme_changes_assignment` |
| Rakibe özel markaj | Kapalı veya eşleşme listesi | Kapalı önerilir; belgede kesin değil | `opponent_marking` (oyuncu/hedef/öncelik/sınır yapısı) | Belirli rakibi takip | Evet | `opponent_marking_tracks_target` |
| Hücum geçiş riski | Kaydırıcı 0–100 | Belirlenmemiş; 50 nötr varsayımı belgede garanti değil | `transition_risk` (0–1) | İleri pas/koşu riski | Evet | `transition_risk_changes_forward_risk` |
| Savunma blok yüksekliği | Kaydırıcı 0–100 | Belirlenmemiş | `block_height` (0–1) | Orta saha-savunma derinliği | Evet | `block_height_changes_team_shape` |
| Savunma blok genişliği | Kaydırıcı 0–100 | Belirlenmemiş | `block_width` (0–1) | Merkez/kenar alan dağılımı | Evet | `block_width_changes_team_shape` |
| Baskı tetikleyicisi | Çoklu seçim: kaleci/geri pas/çizgi/zayıf ayak | Belirlenmemiş | `press_triggers[]` (enum[]) | Bağlama bağlı pres | Evet | `press_trigger_fires_on_selected_event` |
| Top kazanma riski | Kaydırıcı 0–100 | Belirlenmemiş | `challenge_risk` (0–1) | Müdahaleye çıkma/alan koruma | Evet | `challenge_risk_changes_tackle_attempts` |
| Hücumda oyuncu sayısı | Kaydırıcı 0–100 | Belirlenmemiş | `attacking_commitment` (0–1) | İleri katılım niyeti | Evet | `commitment_changes_forward_support` |
| Kale vuruşu dağıtımı | Kısa/karışık/uzun | Belirlenmemiş | `goal_kick_route` (enum) | İlk pas hedefi | Evet | `goal_kick_route_changes_restart_target` |
| Taç kullanımı | Hızlı/güvenli/ileri | Belirlenmemiş | `throw_in_intent` (enum) | Yeniden başlama hızı/hedefi | Evet | `throw_in_intent_changes_restart` |
| Hücum faul çizgisi | Düşük/dengeli/sert | Belirlenmemiş | `challenge_intensity` (0–1) | Mücadele niyeti, faul/kart riski | Evet | `challenge_intensity_changes_foul_risk` |

### B.1a Takım talimatı → `TacticsInput` yolu → `MAC_MOTORU.md` formül değişkeni (kesin eşleme)

Kural: UI ham değeri `raw` (0–100 veya enum) ve motor değeri `value` birlikte saklanır; yol `homeTeam.tactics.team.<alan>` biçimindedir. "Motor değişkeni" sütunu `MAC_MOTORU.md`'nin formülde **okuduğu** adı verir; motor bu adı değiştirirse bu tablo ve `TAKTIK.md` §5.2 birlikte güncellenir. Varsayılanlar `TAKTIK.md` §5.2'de kesinleşti (B.1'deki "belirlenmemiş" ifadelerinin yerine geçer).

| `TacticsInput` yolu | Motor değeri | Varsayılan (raw → value) | `MAC_MOTORU.md` değişkeni (§) | Durum |
|---|---|---|---|---|
| `team.possession_patience` | [0,1] = raw/100 | 50 → 0.50 | \(B_{instruction}(a)\) kısa/geri pas bonusu (§6.2, §8.7) | Eşleşti (motor değişken adı genel; U-07) |
| `team.pass_length_bias` | [−1,1] = (raw−50)/50 | 50 → 0 | \(B_{instruction}(a)\) uzun top/kısa pas bonusu (§6.2, §8.7) | Eşleşti (U-07) |
| `team.tempo_intent` | [0,1] | 50 → 0.50 | `Tempo` (§8.6 \(\Delta C_i\)) | **Tam eşleşme** |
| `team.attack_width` | [0,1] | 50 → 0.50 | `W` (§5.6 genişlik) | **Tam eşleşme** (ad farkı: W) |
| `team.press_intensity` | [0,1] | 50 → 0.50 | `Press` (§8.6 \(\Delta C_i\)); `Effort` (§8.2 PressPower) | **Tam eşleşme** |
| `team.defensive_line_height` | [0,1] | 50 → 0.50 | `L` (§5.6 \(x_{line}=15+68L\)) ve `HighLine` (§8.3 \(P_{lineError}\)) | Eşleşti; motorda iki ad (U-01) |
| `team.counterpress_intent` | {0, 0.5, 1} | ölçülü → 0.5 | Karşı pres penceresi (§8.5, 6 s); formülde adı yok | U-02 |
| `team.transition_speed` | [0,1] | dengeli → 0.5 | `CounterInstruction` (§8.5 \(U_{transition}\)) | U-03 (kontra ile aynı değişkeni paylaşıyor) |
| `team.transition_control` | [0,1] | dengeli → 0.5 | `ShapeReadiness` (§8.5) | U-03 |
| `team.wing_route_bias` | [−1,1] | dengeli → 0 | \(T_i\) talimat vektörü (§5.5) | Eşleşti (vektör girdisi) |
| `team.central_attack_bias` | [0,1] | 50 → 0.50 | \(T_i\) (§5.5), \(B_{instruction}\) (§6.2) | Eşleşti |
| `team.counterattack_intent` | {0, 0.5, 1} | seçici → 0.5 | `CounterInstruction` (§8.5) | **Tam eşleşme** |
| `team.offside_trap_intent` | [0,1] | kapalı → 0 | §8.3 metinde var, \(P_{lineError}\) formülünde terim yok | U-04 |
| `team.time_waste_intent` | [0,1] | 50 → 0.50 (duruma bağlı) | Motorda yok | U-05 (V0.1'de yeniden başlama gecikmesi olarak eklenmeli ya da UI'dan çıkmalı) |
| `team.marking_scheme` | enum {individual, zonal, mixed} | zonal | §8.8 duran top markajı; açık oyunda adı yok | U-06 |
| `team.opponent_marking[]` | yapı | boş | Motorda yok; maliyetler `TAKTIK.md` §7.3 (K6) | U-06 |
| `team.transition_risk` | [0,1] | 50 → 0.50 | `Risk(a)` ağırlığı / \(C_{transition}\) (§6.3) | Eşleşti |
| `team.block_height` | [0,1] | 50 → 0.50 | Motorda ayrı değişken yok; `L` + orta saha ofseti | U-01 |
| `team.block_width` | [0,1] | 50 → 0.50 | `C` kompaktlık hedefi (§5.6, \(R_{max}\) ölçeği) | Eşleşti (ters yönlü: geniş blok = düşük C) |
| `team.press_triggers[]` | enum[] | {kaleciye pas, geri pas} | §8.2 tetikleyici listesi (kötü kontrol, geriye pas, çizgi, kaleciye pas, zayıf ayak) | **Tam eşleşme** (enum adları §8.2 ile aynı) |
| `team.challenge_risk` | [0,1] | 50 → 0.50 | Motorda ayrı değişken yok; `TackleIntensity` ile birleşmeli | U-08 |
| `team.attacking_commitment` | [0,1] | 50 → 0.50 | \(R_i\)/\(T_i\) ileri kayma (§5.5) | Eşleşti |
| `team.goal_kick_route` | enum {short, mixed, long} | mixed | §8.8 yeniden başlama; adı yok | U-06 |
| `team.throw_in_intent` | enum {quick, safe, forward} | safe | Motorda yok | U-06 |
| `team.challenge_intensity` | [0,1] | dengeli → 0.5 | `TackleIntensity` (§7.11 \(P_{foul}\)) | **Tam eşleşme** (ad farkı) |

### B.2 Oyuncu talimatları

| TAKTIK.md alanı / ayarı | Tip / aralık | Varsayılan | Motor parametresi | Etki | V0.1 | Test |
|---|---|---|---|---|---|---|
| Daha dar/geniş konumlan | enum: dar/nötr/geniş | Varsayılan (takım ayarını devral) | `player_width_override` | Yatay koridor | Evet | `player_width_override_changes_lane` |
| İleri çık/geride kal | enum: az/nötr/çok | Rol/görev varsayılanı | `forward_commitment` | İleri koşu ve geride kalma | Evet | `forward_commitment_changes_runs` |
| Çizgide kal/içe kat et | enum: çizgi/nötr/iç | Rol varsayılanı | `lane_preference` | Koridor tercihi | Evet | `lane_preference_changes_lane` |
| Topla ileri git | enum: az/nötr/çok | Rol varsayılanı | `carry_intent` | Top sürerek ilerleme | Evet | `carry_intent_changes_carries` |
| Topu çabuk bırak | enum: yavaş/nötr/hızlı | Takım/rol varsayılanı | `release_speed` | Topu aktarım süresi | Evet | `release_speed_changes_hold_time` |
| Riskli pas dene | enum: az/nötr/çok | Takım ayarını devral | `pass_risk` | İleri/dar pas seçimi | Evet | `pass_risk_changes_attempts` |
| Güvenli pas yap | enum: az/nötr/çok | Takım ayarını devral | `pass_safety` | Düşük riskli hedef seçimi | Evet | `pass_safety_changes_target_choice` |
| Şut ara/şutu ertele | enum: ertele/nötr/ara | Rol varsayılanı | `shooting_intent` | Şut karar eşiği | Evet | `shooting_intent_changes_shot_choice` |
| Ceza alanına koş | enum: az/nötr/çok | Rol varsayılanı | `box_run_intent` | Ceza alanına katılım | Evet | `box_run_intent_changes_box_entries` |
| Ceza alanı dışında kal | enum: hayır/nötr/evet | Rol varsayılanı | `box_positioning` | İkinci top/geri pas alanı | Evet | `box_positioning_changes_location` |
| Savunma arkasına koş | enum: az/nötr/çok | Rol varsayılanı | `run_in_behind` | Derin koşular | Evet | `run_in_behind_changes_runs` |
| Top almaya yaklaş | enum: az/nötr/çok | Rol varsayılanı | `come_short` | Derine yaklaşma | Evet | `come_short_changes_support_position` |
| Rakip kaleciye baskı | bool | Varsayılan kapalı | `keeper_press` | Kaleci pasında pres | Evet | `keeper_press_triggers_on_keeper_possession` |
| Presi tetikle | seçim/hedef listesi | Takım tetikleyicisini devral | `press_trigger_override` | Özel baskı başlatma | Evet | `press_trigger_override_fires` |
| Markaj hedefi | rakip oyuncu ID veya null | null | `mark_target` | Oyuncu eşlemesi | Evet | `mark_target_tracks_player` |
| Alanı koru | bool/enum | Rol varsayılanı | `hold_zone` | Bölgeyi terk etmeme | Evet | `hold_zone_reduces_displacement` |
| Daha sert mücadele | enum: az/nötr/çok | Takım ayarını devral | `challenge_intensity` | Müdahale/faul/kart | Evet | `player_challenge_changes_foul_risk` |
| Müdahaleden kaçın | bool/enum | Varsayılan kapalı | `challenge_avoidance` | Temas azaltıp alan koruma | Evet | `challenge_avoidance_reduces_tackles` |
| Ortayı erken aç | enum: erken/nötr/geç | Rol varsayılanı | `cross_timing` | Orta zamanı | Evet | `cross_timing_changes_cross_location` |
| Ortayı çizgiye inince aç | enum: erken/nötr/geç | Rol varsayılanı | `cross_timing` | Aynı alan; üsttekiyle çakışan alternatif etiket | Evet | `cross_timing_changes_cross_location` |
| Orta hedefi | enum: ön direk/merkez/arka direk/geriye | Rol varsayılanı | `cross_target_zone` | Orta hedef bölgesi | Evet | `cross_target_zone_changes_target` |
| Rakip ayağını kapat | enum: iç/dış/nötr | Rol varsayılanı | `show_direction` | Savunma yaklaşma açısı | Evet | `show_direction_changes_press_angle` |
| Topu tut/çabuk dağıt | enum: tut/nötr/çabuk | Varsayılan kaleci rolü | `keeper_release_speed` | Yeniden başlama temposu | Evet | `keeper_release_speed_changes_delay` |
| Kısa/uzun dağıt | enum: kısa/karışık/uzun | Kaleci rolü | `keeper_distribution_length` | Dağıtım mesafesi | Evet | `keeper_distribution_length_changes_target_distance` |
| Hücum konumunu değiştir | slot/konum ID | Diziliş konumu | `attacking_slot_override` | Hücum konumu | Evet | `attacking_slot_override_changes_position` |
| Savunma konumunu değiştir | slot/konum ID | Diziliş konumu | `defending_slot_override` | Savunma konumu | Evet | `defending_slot_override_changes_position` |

### B.3 Roller, görevler ve duran top ayarları

| Talimat/rol grubu | TAKTIK alanı | Tip/aralık | Varsayılan | Motor girdisi | Etki | V0.1 | Test |
|---|---|---|---|---|---|---|---|
| Hücum/savunma dizilişi | `attacking_shape`, `defending_shape` (kanonik; eski öneri `attacking_formation`/`defending_formation` kaldırıldı — `TAKTIK.md` §3.1 adı esas) | Geçerli diziliş ve 11 pozisyon yuvası | Paket şablonu | Motor §5.4 \(P_i^{att}\), \(P_i^{def}\) | Toplu konum hedefi | Evet | `formation_changes_base_positions` |
| Oyuncu rolü | `role_assignments[].role_id` | Katalogdan tek rol/oyuncu | Diziliş şablonu | Rol vektörü `R_i` | Hareket/aksiyon tercihleri | Evet | `role_changes_role_action` |
| Görev | `role_assignments[].duty` | Koruma/destek/ileri; kaleci savunma/denge/süpürücü | Rol varsayılanı | Rol/görev vektörü `R_i` | Risk, destek, ileri çıkış | Evet | `duty_changes_commitment` |
| Rol uygunluğu | `role_assignments[].role_fit` | 0–100 | Oyuncu/rol hesabı | Uygunluk katsayısı | Rol davranışını yerine getirme | Evet | `role_fit_modulates_execution` |
| Pozisyon aşinalığı | `role_assignments[].position_familiarity` | 0–100 | Oyuncu verisi | Pozisyon uygunluk katsayısı | Konum verimi | Evet | `familiarity_modulates_execution` |
| Takım uyumu / olgunluğu | `tactical_maturity_snapshot`, `team_balance` | 0–100 | Yeni paket 30; şablondan başlatılan paket 40 | `teamState.cohesion` → motor `Chemistry` (§8.9; K4: 0.96–1.04) ve taktik metaverisi | Plan uygulama/hat dengesi | Evet | `maturity_modulates_instruction_effect` |
| Markaj/eşleşme | `marking_plan[]` (kanonik; `TAKTIK.md` §3.1) | oyuncu/alan/rakip ID ve öncelik | Bölgesel takım düzeni | `marking_scheme`, `opponent_marking` | Takip ve alan kapama | Evet | `marking_assignment_changes_matchup` |
| Korner hücumu | `set_pieces.corners.attacking` | Rutin + servis + hedef/koşucu/geri güvenlik rolleri | Belgede belirlenmemiş | Set-piece rutin paketi | Servis, koşu, hava tehdidi, ikinci top | Evet | `corner_routine_assigns_valid_roles` |
| Korner savunması | `set_pieces.corners.defending` | Adam/bölge/karma; oyuncu yerleşimleri | Belgede belirlenmemiş | Set-piece rutin paketi | Hedef ve alan savunması | Evet | `corner_defense_assigns_markers` |
| Serbest vuruş hücumu | `set_pieces.free_kicks.attacking` | Sol/sağ geniş, merkezî, kısa pas; servis ve oyuncu rolleri | Belgede belirlenmemiş | Set-piece rutin paketi | Şut/servis/koşu düzeni | Evet | `free_kick_routine_selects_server` |
| Serbest vuruş savunması | `set_pieces.free_kicks.defending` | Merkezî/geniş, kısa pas savunması, duvar/markaj | Belgede belirlenmemiş | Set-piece rutin paketi | Duvar ve hedef savunması | Evet | `free_kick_defense_assigns_wall` |
| Taç | `set_pieces.throw_ins` | Kısa, uzun, hızlı; hedef bölgesi/oyuncu | Belgede belirlenmemiş | `throw_in_intent` ve rutin | Yeniden başlama ve ikinci top | Evet | `throw_in_routine_changes_target` |
| Kale vuruşu | `set_pieces.goal_kicks` | Kısa/karışık/uzun | Belgede belirlenmemiş | `goal_kick_route` | İlk pas hedefi | Evet | `goal_kick_route_changes_target` |
| Penaltı kullanan | `set_pieces.penalties.taker_id` | Uygun oyuncu ID | En yüksek `penalties` nitelikli oyuncu önerisi; belgede varsayılan yok | Duran top atıcısı | Penaltı vuruşu | Evet | `penalty_taker_uses_penalties_attribute` |

**Rol kataloğu (TAKTIK.md §4.2):** Rol alanı tekil `role_id` enumudur. Aşağıdaki tüm etiketler aynı `role_assignments[].role_id` alanına eşlenir; her rolün davranış etkisi katalog açıklamasıdır. Motor belgesi her rol için ayrı parametre adı vermediğinden `R_i` rol/görev vektörü kanonik tüketim noktasıdır.

| Pozisyon grubu | `role_id` değerleri |
|---|---|
| Kaleci | `safe_goalkeeper` Güvenli kaleci; `initiating_goalkeeper` Başlatıcı kaleci; `sweeper_goalkeeper` Süpürücü kaleci |
| Stoper | `fixed_centre_back` Sabit stoper; `stepping_centre_back` Öne çıkan stoper; `passing_centre_back` Pasör stoper; `carrying_centre_back` Taşıyıcı stoper |
| Bek | `wide_fullback` Geniş bek; `attacking_fullback` İleri bek; `inverted_fullback` İç bek; `protective_fullback` Koruyucu bek; `overlapping_fullback` Çakışan bek; `narrowing_fullback` Kapanan bek |
| Orta saha | `holding_midfielder` Alan tutucu orta saha; `passing_option` Pas istasyonu; `deep_playmaker` Derin kurucu; `press_resistant_midfielder` Baskı kırıcı; `transition_collector` Geçiş toplayıcı; `box_to_box_midfielder` İki yönlü orta saha; `box_runner` Ceza alanına koşucu; `link_player` Bağlantı oyuncusu |
| Kanat | `wide_playmaker` Geniş oyun kurucu; `touchline_winger` Çizgi kanatçısı; `inverted_attacker` İçe kat eden hücumcu; `supporting_winger` Kanat destekçisi; `creative_winger` Yaratıcı kanat; `recovering_winger` Geri dönüş kanadı |
| Forvet | `pressing_forward` Ön alan avcısı; `linking_forward` Derin bağlantı forveti; `channel_runner` Savunma arkası koşucusu; `target_forward` Hedef santrfor; `box_finisher` Ceza alanı bitiricisi; `mobile_striker` Hareketli santrfor; `second_striker` İkinci forvet; `near_post_attacker` Ön direk hücumcusu |

**Erteleme kuralı:** “Maç içi kenar talimatları” ve “maç içi rol/değişiklik kuralları” `TAKTIK.md` §9’da tarifli, fakat `MatchInput` içinde zaman damgalı değişiklik kuyruğu/komut alanı tanımlı değildir. V0.1’de tüketilmiyor sayılmalı ve arayüzden çıkarılmalı veya V0.2’ye ertelenmelidir.

## C. MatchInput / MatchOutput kanonik sözleşmesi

Kanonik sözleşme `MAC_MOTORU.md` §2’deki `MatchInput` ve `MatchOutput` adlarını temel alır. Taktik belgesindeki `tactics` paketi, `homeTeam`/`awayTeam` içindeki `tactics` alanına bağlanır. Kaynak belgelerde farklı üst düzey adlar varsa bu tablo kanonik eşlemeyi verir.

### C.1 MatchInput

| Kanonik alan | Tip | Açıklama / eşleme |
|---|---|---|
| `matchId` | string/EntityId | Maç kimliği; `VERI_MODELI.md` `Fixture.id` ve `matchEventRef` ile ilişkili maç kaydı. |
| `seed` | uint32 veya uint64 | Deterministik maç tohumu; Fixture’daki `matchSeed` buraya aktarılır. |
| `homeTeam` | TeamInput | Ev takımı; içeride `teamId`, `lineup`, `substitutes`, `tactics`, `teamState`, `captainId`, `benchPlan`, `formationVersion`. |
| `awayTeam` | TeamInput | Deplasman takımı; aynı takım şeması. |
| `environment` | EnvironmentInput | Hava, saha, ev avantajı, seyirci, maç önemi ve hakem. |
| `modelMode` | enum: `fast`/`spatial` | “Hızlı/uzamsal model” adlarının makine karşılığı. |
| `spatialCapture` | boolean | `positionFrames[]` üretimini ister. |
| `duration` | yapı | Normal süre, uzatma ve devre arası ayarları; tek bir dakika sayısına indirgenmemeli. |

**TeamInput / PlayerInput:**

| Kanonik alan | Tip | Açıklama / eşleme |
|---|---|---|
| `teamId` | EntityId | Takım/kulüp kimliği. |
| `lineup` | PlayerInput[11] | `lineup[11]` ifadesinin kanonik yazımı; kaleci dahil ilk 11. |
| `substitutes` | PlayerInput[] | Yedekler; başlangıç hedefi 9, sabit uzunluk değildir. |
| `tactics` | TacticsInput | Hücum/savunma dizilişi, rol/görevler, talimatlar, markaj ve duran toplar. |
| `teamState` | yapı | Takım uyumu, moral, güven; anlık ve sürümlü değerler. |
| `captainId` | EntityId | Kaptan. |
| `benchPlan` | BenchPlan/null | Otomatik değişiklik koşulları; motorun bunları çalıştırması V0.1’de ayrıca doğrulanmalı. |
| `formationVersion` | string/uint | Kullanılan taktik paketi sürümü. |
| `playerId` | EntityId | Oyuncu kimliği. |
| `attributes` | AttributeSet | A bölümündeki görünür 1–20 alanların kanonik anahtarlarla değerleri. |
| `hiddenTraits` | HiddenTraitSet | A.2'deki 12 etkin gizli özelliğin motorun okuduğu 7 alanı (#1–#6, #8: `pressure_resilience`, `big_match_temperament`, `consistency`, `injury_proneness`, `professionalism`, `ambition`, `discipline`), 1–20. Motor dışı 5 etkin alan ve 4 pasif alan gönderilmez (`VERI_MODELI.md` §9.5). |
| `derived` | `{speed, card_tendency, experience}`, her biri 1–20 | A.3 türetilmiş alanlar; MatchInput hazırlanırken hesaplanır, saklanmaz. `experience` V0.1'de pasif (motor okumaz). |
| `form` | 1–20 veya normalize float | Motor belgesi 1–20, diğer belgeler 0–100/−100…100 biçimleri kullanıyor. Sözleşme 1–20 seçer; kaynak durum `form10`/maç geçmişinden dönüştürülür: \(form=1+19\cdot Form10/100\) (Form10 0–100; `OYUNCU_KARAKTERI.md` §9.2). Bu, `VERI_MODELI.md` §9.5'teki \(form=clamp(round(1+19(m+100)/200),1,20)\) ile **aynı** dönüşümdür (Form10 = (m+100)/2, m = `formHistory` ortalaması −100…100; D-29). Motor etkisi K4: \(0.96+0.08N(form)\). |
| `condition` | uint8 0–100 | Maç başı kondisyon. |
| `sharpness` | uint8 0–100 | Maç keskinliği. |
| `morale` | uint8 0–100 | Oyuncu morali. |
| `positions` | PositionRating[]; 0–100 | Pozisyon aşinalığı/yatkınlığı; taktik `position_familiarity` ile aynı kavram. |
| `preferredFoot` | enum: `left`/`right`/`both` | Baskın ayak; Veri Modeli adlandırması korunur. |
| `heightCm` | uint8/uint16, cm | Hava topu hesabı. |
| `weightKg` | sayı/null, kg | İsteğe bağlı fiziksel profil. |
| `injuryState` | yapı | Sakatlık/kısıtlama; Veri Modeli `injuryStatus` ve `injuryDaysRemaining` değerlerinden üretilir. |
| `minutesRecent` | sayı, dakika | Son dönem yük/dakika. |
| `relationshipVector` | oyuncu ID → 0–100 | Takım arkadaşları uyumu. |
| `disciplineState` | yapı | Kart/faul geçmiş durumu; sarı/kırmızı kart ve askı bağlamı. |
| `roleAssignments` | liste | Taktik `role_assignments`; her oyuncunun rolü, görevi, rol uyumu ve pozisyon aşinalığı. |

**EnvironmentInput:**

| Kanonik alan | Tip | Kaynak/etki |
|---|---|---|
| `weather.temperatureC` | sayı, −5…40 | Sıcaklık/yorgunluk |
| `weather.rain` | float 0–1 | Kontrol ve pas hatası |
| `weather.windMs` | sayı 0–20 | Uzun pas/orta sapması |
| `pitch.quality` | uint8 0–100 | Kontrol, pas, sakatlık |
| `pitch.wetness` | float 0–1 | Kayma/top hızı |
| `homeAdvantage` | float 0–1 | İç saha etkisi |
| `crowdIntensity` | float 0–1 | Baskı/moral |
| `matchImportance` | float 0–1 | Büyük maç etkisi |
| `referee.strictness` | float 0–1 | Faul/kart eşiği |
| `referee.contactTolerance` | float 0–1 | Temas faul eşiği |

### C.2 MatchOutput

| Kanonik alan | Tip | Açıklama / kaynak ad eşlemesi |
|---|---|---|
| `score` | `{homeGoals:uint8, awayGoals:uint8}` | Skor; Fixture `homeGoals`/`awayGoals` alanlarına yazılır. |
| `events` | MatchEvent[] | Kronolojik olay akışı; sunum metni değil yapılandırılmış veri. |
| `teamStats` | TeamStats[2] | Takım istatistikleri: sahip olma, şut, isabet, xG, korner, faul, kart vb. |
| `playerStats` | PlayerStats[] | Oyuncu bazında pas, müdahale, şut, koşu, düello. |
| `playerRatings` | PlayerRating[] | Oyuncu notu ve bileşenleri. |
| `injuries` | InjuryEvent[] | Sakatlık olayı ve şiddeti. |
| `cards` | CardEvent[] | Sarı/kırmızı kart olayları. |
| `substitutions` | SubstitutionEvent[] | Değişiklik ve nedeni. |
| `fatigue` | PlayerFatigue[] | Oyuncu bazında maç sonu yorgunluğu. |
| `tacticalFingerprint` | iki takım için metrik yapı | “Tactical fingerprint” ölçülen takım davranışı; TD kariyerindeki `tacticalFingerprint` ile aynı tip değildir, isim çakışması giderilmelidir (`teamBehaviorMetrics` önerilir). |
| `positionFrames` | PositionFrame[]/null | `spatialCapture=true` ise kareler; aksi hâlde boş/null. |
| `replayLog` | ReplayLog | Seed, karar ve olay kayıtları; tekrar üretilebilirlik. |

### C.3 Diğer ad eşlemeleri

| Belgelerde geçen ad | Kanonik ad | Karar |
|---|---|---|
| `lineup[11]` | `lineup` | Alan tipi zaten 11 elemanlı dizidir; köşeli gösterim alan adı değildir. |
| `injuryStatus` / `injuryState` | `injuryState` | Kalıcı oyuncu durumu ile maçlık motor girdisi ayrımı açıklanır; girdiye normalize edilmiş yapı girer. |
| `form` / `form10` / “maç formu” | `form` (MatchInput, 1–20); `formHistory` (kalıcı veri) | Son 10 maç geçmişi ve motora giren kısa dönem ölçek birbirinden ayrılır. |
| `positions` / `position_familiarity` | `positions` + taktik `position_familiarity` | Oyuncunun pozisyon puanı kaynağı `positions`; maça seçili pozisyonun değeri `position_familiarity` olarak taşınır. |
| `formationVersion` / `schemaVersion` | Ayrı alanlar | İlki taktik paket sürümü, ikincisi kayıt şeması sürümüdür. |
| `tacticalFingerprint` (TD) / takımın ölçülen davranışı | `manager.tacticalFingerprint` / `teamBehaviorMetrics` | Aynı ada sahip iki farklı veri türü ayrıştırılır. |
| `matchSeed` / `seed` | Fixture `matchSeed` → MatchInput `seed` | Kalıcı fikstür tohumu motora aktarılır. |
| `positionFrames` / `spatialCapture` | Çıktı / girdi bayrağı | İstek bayrağı ve üretilen kareler ayrı alanlardır. |

## D. Uyuşmazlık günlüğü

| ID | Çelişki | Karar |
|---|---|---|
| D-01 | `VERI_MODELI.md` §18.1 “30 nitelik”; motor §4 toplamı bundan fazla ve yinelenen/örtüşen kavramlar net sayılmıyor. | Kanonik sözlük alan anahtarı üzerinden sayılır; motor §4 envanteri esas alınır, “30” iddiası kaldırılır. |
| D-02 | Görünür adlar: “hız” / “hızlanma, sürat”; “şut” / “bitiricilik, şut tekniği”; “kontrol” / “ilk kontrol”; “pozisyon alma” saha/kaleci. | Ayrı anlamlar ayrı anahtara; eş anlamlar tek anahtara bağlanır. |
| D-03 | `DUNYA.md` karakter ölçeği 1–100; `VERI_MODELI.md` ve `OYUNCU_KARAKTERI.md` 1–20. | 1–20 tek ölçek; arayüz tahmin aralıkları ayrıca 0–100 güven yüzdesi olabilir. |
| D-04 | [ESKİ/GEÇERSİZ] Gizli özellik sayısı 16/20; listeler ve motor envanteri birbirine uymuyor. | **Kesin:** 49 görünür nitelik + 16 saklanan gizli alan (V0.1: 12 etkin + 4 pasif) + 3 türetilmiş alan (A.2/A.3); 5 görünür karakter niteliği 49'un içindedir. `OYUNCU_KARAKTERI.md` ve `VERI_MODELI.md` §9 aynı sayıyı yazar (VERI turu, D-28). |
| D-05 | Motor §4.5 “baskı dayanımı”, karakter §3.1 “baskı yönetimi”, Dünya “baskı hatası”. | Tek alan `pressure_resilience`; gösterim adı “Baskı dayanımı”. |
| D-06 | “Büyük maç oyuncusu” / “büyük maç dayanımı”. | Tek alan `big_match_temperament`; gösterim adı “Büyük maç dayanımı”. |
| D-07 | Gizli liderlik/agresiflik/kararlılık/takım oyunculuğu, görünür nitelik kümelerinde aynı kavramlarla tekrar ediyor. | Tek sayısal alan tutulur; gizlilik, alanın değil UI görünürlüğünün özelliğidir. |
| D-08 | `TAKTIK.md` motor parametreleri “önerilen”; `MAC_MOTORU.md` genel `tactics` alanı veriyor ama alan bazlı eşleme yok. | Taktik alanları `TacticsInput` altında kanonikleşir; motor parametre yolu sözlük tablosudur. |
| D-09 | Talimat varsayılanlarının çoğu tanımlanmamış. | **Çözüldü:** `TAKTIK.md` §5.2 "Varsayılan" sütunu; B.1a. |
| D-10 | `cross_timing` iki talimata atanmış (“ortayı erken aç” ve “çizgiye inince aç”). | Tek enum alanı; değerler erken/nötr/geç olarak düzenlenir, iki ayrı UI talimatı birleştirilir. |
| D-11 | Aynı `challenge_intensity` takım ve oyuncu seviyesinde kullanılıyor. | Takım alanı `team.challenge_intensity`, oyuncu alanı `player.challenge_intensity`; hiyerarşi/override açık yazılır. |
| D-12 | Duran top türleri Taktik’te anlatılıyor, motor sözleşmesinde yalnız genel paket deniyor. | `tactics.set_pieces` alt şeması eklenir; rutin türleri ve atıcı/rol eşlemeleri açıkça tanımlanır. |
| D-13 | Taktik §9’da maç içi kenar talimatları var; MatchInput’ta maç içi komut kuyruğu yok. | V0.1 dışı; V0.2’ye ertelenir veya `MatchCommand[]` sözleşmesi eklenir. |
| D-14 | Oyuncu `form` motor girdisi 1–20; Veri Modeli `form` −100…100 son 10 maç dizisi, karakter belgesi 0–100/1–10 sunumları kullanıyor. | `formHistory` kalıcı kayıt, `form` motor girdisi; dönüşüm belirtilip test edilir. |
| D-15 | Oyuncu `injuryStatus` (enum) ve motordaki `injuryState` (yapı) isim/tip farkı. | Kalıcı alan `injuryStatus`; MatchInput’a `injuryState` yapısı dönüştürülür. |
| D-16 | `tacticalFingerprint` hem TD tercih vektörü hem maçta ölçülen takım davranış metriği için kullanılıyor. | TD alanı korunur; MatchOutput `teamBehaviorMetrics` olarak adlandırılır. |
| D-17 | Rol kataloğunda 32 rol, motor formülünde tek rol vektörü; rol başına parametre sözleşmesi yok. | `role_id` enum değerleri ve katalog davranışı motor `R_i` girdisine bağlanır; her rol için aksiyon testi gerekir. |
| D-18 | Maç motoru `benchPlan` ve değişiklikleri tanımlıyor; talimat kataloğu maç içi değişiklikleri de içeriyor fakat komut zamanlaması belirsiz. | V0.1 otomatik değişiklikler yalnız başlama öncesi sabit plan olarak çalışırsa kapsama alınır; maç içi düzenleme V0.2. |
| D-19 | `duration` “dakika” diye tanımlı; aynı zamanda normal süre, uzatma ve devre arası ayarlarını içeriyor. | `duration` yapı tipidir; tek sayı değildir. |
| D-20 | `MatchOutput.tacticalFingerprint` takım metriği, TD modelindeki aynı adlı oyuncu/menajer tercih dizisiyle karışıyor. | D-16’daki çözüm uygulanır; çıktı adı `teamBehaviorMetrics`. |
| D-21 | Motor §8.9 `Chemistry = 0.92 + 0.16·rel/100` (0.92–1.08) ve §15 "0.92–1.08"; K4 uyum ±%4. | **K4 bağlayıcı:** `Chemistry = 0.96 + 0.08·S(cohesion)` → 0.96–1.04; `cohesion` = `teamState` 0–100 (`OYUNCU_KARAKTERI.md` §8.3). `MAC_MOTORU.md` §8.9 ve §15’te uygulandı; K4 sonuçları için bkz. §8.13 ve §15. |
| D-22 | Motor §8.10 `FormFactor = 0.94 + 0.12N(form)` (0.94–1.06) ve §15; karakter belgesi "±%3–5"; K4 form ±%4. | **K4:** `FormFactor = 0.96 + 0.08·N(form)` → 0.96–1.04. `OYUNCU_KARAKTERI.md` §9.3 düzeltildi; motor düzeltmesi `MAC_MOTORU.md` §8.10 ve §15’te uygulandı. |
| D-23 | Motor §8.9 `MentalFactor` 0.90–1.10; K4 moral/mental ±%4. | **K4:** `MentalFactor = 1 + 0.025·(moral−50)/50 + 0.015·(confidence−50)/50` → 0.96–1.04 (moral, confidence 0–100). Tüm bağlam çarpanları sonra K4 birleşik tavanından geçer: \(M_{toplam}=1+0.10\tanh((\prod M_i-1)/0.10)\) → 0.90–1.10. MAC_MOTORU.md §8.13, §12.2 ve §15’te uygulandı; ilgili motor bölümlerine bağlandı. |
| D-24 | Karakter belgesi ilişki ölçeği −100…+100 (§8.1); `MatchInput.relationshipVector` 0–100. | Kalıcı kayıt −100…+100; motor girdisine \(rel_{0-100}=(r+100)/2\) ile dönüştürülür. |
| D-25 | Karakter §4.1 `BaskıKoruma = 0.60·BY + 0.25·ÖGİ + 0.15·BMD` bileşiği; motor §4.5/§6.4 yalnız `baskıDayanımı` okur → büyük maç iki kez sayılıyordu. | Motor yalnız \(N(pressure\_resilience)\) okur; öz güven istikrarı moral/güven kanalından (`teamState.confidence`) dolaylı etki eder; bileşik kaldırıldı (`OYUNCU_KARAKTERI.md` §4.1). |
| D-26 | Karakter §4.8 çarpımsal `RiskGirdisi = SY × Yük × Yorgunluk × Temas`; motor §10.2 toplamsal lojit. | Motor biçimi kanonik: lojitte \(+0.90N(injury\_proneness)\); karakter belgesi yalnız bu terimi sağlar (`OYUNCU_KARAKTERI.md` §4.8 düzeltildi). |
| D-27 | Karakter §9.1 `σ` içinde `MaçBağlamı` (büyük maç varyansı küçültür) + motor \(b_m\) ortalama kayması → büyük maç çift sayım. | `MaçBağlamı` kaldırıldı (=1); varyans yalnız K7 \(\sigma_\epsilon\), büyük maç yalnız \(b_m\). |
| D-28 | `VERI_MODELI.md` önceki taslağındaki [ESKİ/GEÇERSİZ] `hiddenTraits: uint8[20]`, §9.1 [ESKİ/GEÇERSİZ] etkin 6, §9.3/§9.5 [ESKİ/GEÇERSİZ] etkin 7; `card_tendency` saklanan dizin 6 ve "etkin" iken bu sözlükte türetilmiş; `DENETIM_2.md` §2’deki [ESKİ/GEÇERSİZ] “görünür 49, gizli 20”. Ayrıca önceki turda "A.2 card_tendency V0.1 Hayır" iddiası yazılmıştı (A.2'de böyle bir satır yoktu; alan A.3'te türetilmişti). | **Çözüldü (VERI turu):** 49 görünür + **16** saklanan gizli; V0.1 **12 etkin** (tek sayı) + 4 pasif. `card_tendency` **türetilmiş, saklanmaz, V0.1'de etkin** (K7 `N(kart_eğilimi)`), saklanan sayıma girmez. MatchInput: 7 motor alanı + `derived`. `VERI_MODELI.md` §3, §9.1, §9.3–§9.5, §18.1 (20 → 16 bayt, yapısal ≈ 265 B) bu kararla düzeltildi. Başka belgelerde kalan eski sayı ayrı denetim kaydında izlenir. |
| D-29 | Form dönüşümü iki biçimde: C.1 \(form=1+19\cdot Form10/100\) ve `VERI_MODELI.md` §9.5 \(1+19(m+100)/200\). | Çelişki yok: Form10 = (m+100)/2 ile iki formül aynıdır; kalıcı kaynak `formHistory` (m), Form10 yalnız sunum ara değeridir. Yuvarlama/sınır (`clamp(round(·),1,20)`) VERI §9.5'teki gibidir. |
| U-01 | Savunma çizgisi motorda iki adla (`L` §5.6, `HighLine` §8.3); `block_height` için motorda değişken yok. | `HighLine ≡ L ≡ defensive_line_height.value`. `block_height` → orta saha hattı \(x_{mid}=x_{line}+8+14\cdot block\_height\) (m) olarak motor §5.6'ya eklenmeli. `MAC_MOTORU.md` §8.9 ve §15’te uygulandı; K4 sonuçları için bkz. §8.13 ve §15. |
| U-02 | `counterpress_intent` motor §8.5'te yalnız "pencere 6 s" metni; değişken yok. | Motor: pencere süresi \(=4+4\cdot counterpress\_intent\) s (0 → 4 s, 0.5 → 6 s, 1 → 8 s); pencere içi `Press` \(=\max(Press, 0.5+0.5\cdot counterpress\_intent)\). MAC_MOTORU.md §8.13, §12.2 ve §15’te uygulandı; ilgili motor bölümlerine bağlandı. |
| U-03 | `transition_speed` ve `counterattack_intent` motorda aynı `CounterInstruction`'a düşüyor; `transition_control` → `ShapeReadiness` belirsiz. | `CounterInstruction = 0.6·counterattack_intent + 0.4·transition_speed`; `ShapeReadiness`'e `+0.5·transition_control` eklenir (ikisi [0,1]). MAC_MOTORU.md §8.13, §12.2 ve §15’te uygulandı; ilgili motor bölümlerine bağlandı. |
| U-04 | `offside_trap_intent` motorda formül terimi yok. | §8.3 \(P_{lineError}\)'a `+0.30·OffsideTrap` (hata riski) ve ofsayt yakalama olasılığına `+0.40·OffsideTrap` eklenmeli. MAC_MOTORU.md §8.13, §12.2 ve §15’te uygulandı; ilgili motor bölümlerine bağlandı. |
| U-05 | `time_waste_intent` motor tüketmiyor. | V0.1: yeniden başlama gecikmesi \(+6\cdot time\_waste\) s ve hakem sarı kart eşiği; aksi hâlde UI'dan çıkar. Motor kararı — başka görev (MAC) yapıyor. |
| U-06 | `marking_scheme`, `opponent_marking`, `goal_kick_route`, `throw_in_intent` motor formüllerinde ad olarak geçmiyor (§8.8 yalnız metin). | `tactics.set_pieces` ve `tactics.team.opponent_marking` alt şemaları motor §2.2/§8.8'e eklenmeli; maliyet sayıları `TAKTIK.md` §7.3'te (K6). |
| U-07 | `possession_patience` ve `pass_length_bias` motor §6.2'de yalnız genel \(B_{instruction}(a)\). | \(B_{instruction}(kısa\ pas)=0.15(2\cdot possession\_patience-1)\); \(B_{instruction}(uzun\ top)=0.15\cdot pass\_length\_bias\); toplam rol/talimat sınırı ±0.35 (§6.2) korunur. MAC_MOTORU.md §8.13, §12.2 ve §15’te uygulandı; ilgili motor bölümlerine bağlandı. |
| U-08 | `challenge_risk` (takım) ve `challenge_intensity` (takım/oyuncu) motorda tek `TackleIntensity`. | `TackleIntensity = clip(0.6·team.challenge_intensity + 0.4·team.challenge_risk + 0.25·o_p, 0, 1)`; \(o_p\) oyuncu talimatı az/nötr/çok → −1/0/+1, yani oyuncu değeri takımı ±0.25 kaydırır (D-11). Takım değerleri [0,1]. |

## E. Belgelere uygulanacak düzeltmeler

Durum etiketi (dosya adının yanında): **UYGULANDI** = yapıldı (hangi turda yapıldığı parantezde; kayıt `DUZELTME_KAYDI_<GÖREV>.md`); **AÇIK — başka görev yapıyor (<GÖREV>)** = bu sözlüğün sahibi olmayan paralel görev düzeltiyor, sonucu o görevin kaydındadır; **AÇIK** = henüz atanmamış.

| Dosya | Bölüm | Değişiklik |
|---|---|---|
| `docs/MAC_MOTORU.md` (UYGULANDI — MAC düzeltme turu) | §4.5 | Gizli özellik tablosunu A.2/A.3'e eşle: soğukkanlılık eğilimi → görünür `composure`; kibir satırını kaldır; kart eğilimi ve tecrübe "türetilmiş (A.3)"; liderlik/agresiflik/kararlılık/takım oyunculuğu "görünür nitelik" notu. |
| `docs/MAC_MOTORU.md` (UYGULANDI — MAC düzeltme turu) | §8.9, §8.10, §15 | K4: `Chemistry = 0.96 + 0.08·S(cohesion)` (0.96–1.04); `FormFactor = 0.96 + 0.08·N(form)`; `MentalFactor` 0.96–1.04 (D-23); birleşik tavan \(M_{toplam}\) 0.90–1.10; §15 satırlarını güncelle. |
| `docs/MAC_MOTORU.md` (UYGULANDI — MAC düzeltme turu) | §8.6 | K5: drenaj katsayılarını 90. dk hedeflerine göre yeniden türet (orta 70–75, yüksek pres+tempo 58–62, derin blok 80–82); `TAKTIK.md` §14.0 tablosu hedef değerleri verir. |
| `docs/MAC_MOTORU.md` (UYGULANDI — MAC düzeltme turu) | §9.1 | K6: uyum matrisini `TAKTIK.md` §14.7'deki sıfır toplamlı, dominanssız matrisle değiştir (satır/sütun ortalaması 0, maximin ≈ 0). |
| `docs/MAC_MOTORU.md` (UYGULANDI — MAC düzeltme turu) | §5.6, §8.3, §8.5, §6.2, §7.11 | D bölümündeki U-01…U-04, U-07, U-08 formül terimlerini ekle; U-05, U-06 için karar ver. |
| `docs/VERI_MODELI.md` (UYGULANDI — TEST turu) | §3, §9.1, §9.3, §18.1 | A bölümündeki görünür ve karakter alan anahtarlarını tek sözlük olarak ekle; nitelik dizilerinin dizin sırasını sabitle; “30 nitelik” sayısını kaldır; `formHistory`, kalıcı `injuryStatus` ve motor `injuryState` ayrımını yaz. |
| `docs/VERI_MODELI.md` (UYGULANDI — VERI turu) | §3, §9.1, §9.3–§9.5, §18.1 | Gizli dizi `uint8[20]` → `uint8[16]` (A.2 sırası); V0.1 etkin sayısı tek: 12 (+ 4 pasif); `card_tendency` türetilmiş/etkin/saklanmaz; MatchInput alt kümesi (7 motor alanı + `derived`); motor takma adı → kanonik anahtar → dizin eşlemesi; yapısal bayt ≈ 265 B (D-28). |
| `docs/PERFORMANS_KAYIT.md` (UYGULANDI — KALAN düzeltme turu) | §3 bellek tablosu | [ESKİ/GEÇERSİZ] "49 görünür + 20 gizli alan" → "49 görünür + 16 saklanan gizli alan"; `card_tendency` türetilmiş ve kaydedilmez (D-28). |
| `docs/MAC_MOTORU.md` (UYGULANDI — MAC düzeltme turu) | §2.1–2.5 | C bölümündeki kanonik `MatchInput`/`MatchOutput` alan ve tiplerini kullan; `duration` yapı tipini açıkla; `teamBehaviorMetrics` adını benimse; `form`, `injuryState`, `roleAssignments` dönüşümlerini ekle. |
| `docs/MAC_MOTORU.md` (UYGULANDI — MAC düzeltme turu) | §4.1–4.5 | A sözlüğü ile grup/ad/anahtarları eşleştir; görünür/gizli tekrarları kaldır; kaleci ve saha oyuncusu için ayrı anahtarları, ölçeği ve kullanımı sabitle. |
| `docs/MAC_MOTORU.md` (UYGULANDI — MAC düzeltme turu) | §2.2 / §9.6 / §10 | `tactics` içindeki takım/oyuncu talimatı, rol, markaj ve duran top nested alanlarını tanımla; her parametrenin tüketim testi bağlantısını ekle. |
| `docs/MAC_MOTORU.md` (UYGULANDI — MAC düzeltme turu) | §4.5, §7.10, §7.11, §12.2 | Formül takma adlarını A.1 kanonik anahtarlarına bağla (`N(teknik_şut)` → `shooting` vb.); §7.11 "gizli agresiflik varsa ortalaması" ifadesini kaldır (gizli agresiflik yok); kart lojitinde `N(kart_eğilimi)` = MatchInput `derived.card_tendency`; §12.2 Elo sonuç bantlarını `TEST_PLANI.md` §6.6 tek tablosuna atıfla bağla (K11). |
| `docs/TAKTIK.md` (UYGULANDI) | §2.1–2.3 | Taktik girişlerini `TacticsInput` alan yollarına bağla; ölçek dönüşümü, sürüm ve varsayılan alanlarını tüm kayıtlı paketlerde zorunlu kıl. |
| `docs/TAKTIK.md` (UYGULANDI) | §4.1–4.3 | Rol ve görev enum değerlerini makine anahtarıyla listele; rol kataloğunu `role_id` sözlüğü yap; 32 rolün her biri için rol davranışı kabul testini belirt. |
| `docs/TAKTIK.md` (UYGULANDI) | §5.2–5.4 | B.1’deki parametre adları/tipleri/etkileri/testleri kullan; eksik varsayılanları belirle; `cross_timing` çakışmasını birleştir; takım/oyuncu `challenge_intensity` hiyerarşisini açıkla. |
| `docs/TAKTIK.md` (UYGULANDI) | §6 | Oyuncu talimatı alanlarını B.2’deki tip ve enumlarla eşle; rol/takım devralma varsayılanını tanımla. |
| `docs/TAKTIK.md` (UYGULANDI) | Duran top bölümü (§8; eski metindeki "§7" atfı hatalıydı, §7 markajdır) | Hücum/savunma korneri, serbest vuruş, taç, kale vuruşu ve penaltı ayarları için tam alan şeması, varsayılan, motor etkisi ve test ekle. |
| `docs/TAKTIK.md` (UYGULANDI) | §9 | V0.1’de maç içi düzenleme/kenar talimatlarını kapsam dışı işaretle veya zaman damgalı `MatchCommand[]` sözleşmesini ekleyip V0.1 testlerini tanımla. |
| `docs/OYUNCU_KARAKTERI.md` (UYGULANDI) | §2.1, §3.1, §3.2, §4, §8.4, §9, §10.2, §17 | Gizli karakter sözlüğünü A.2 ile aynı anahtar, ad, 1–20 ölçek ve etkinlik bayrağına getir; 16/20 iddiasını düzelt; görünür niteliklerle yinelenen alanları tekilleştir. |
| `docs/DUNYA.md` (AÇIK — başka görev yapıyor: DUNYA) | §6.3 | 1–100 ölçeğini 1–20 olarak değiştir; yalnız kanonik görünür/gizli sözlüğe başvur; “hız”, “şut”, “hava topu”, “pozisyon alma” ayrımlarını anahtarlarla belirt. |
| `docs/DENETIM.md` (AÇIK — DENETIM_2 Paket F) | §2.5–2.7, P0-2, P0-3 | Bu sözlüğü denetim çözümü olarak kaydet; nitelik sayımı ve etkin karakter özelliklerini doğrulanmış/kararlaştırılmış durumuyla güncelle; taktik alan eşleme açığını ve ertelenen alanları listele. |
| `docs/TEST_PLANI.md` (UYGULANDI — TEST turu) | Maç motoru/taktik/karakter testleri (§6.5) | B tablolarındaki test adlarını kayıtlı test planına ekle; tek tek talimat değişiminin beklenen yönlü etkisini, deterministik seed’lerle ve kalibrasyon sınırlarıyla ölç. |
| `docs/TEST_PLANI.md` (UYGULANDI — TEST düzeltme turu) | §6.6, §6.7 T4/T5, §6.8, §6.9, §16, §21, §22.2, §23.2 | Elo 0/100/200/400 tek tablo (W/D/L, S, klasik S, kabul/alarm; sapma gerekçesi); 400'de zayıf galibiyet %4–10 (K11; eski > %3 kaldırıldı); K11 testleri T10–T12; T1–T12 durum tablosu (hepsi "planlandı"). |
| `docs/YOL_HARITASI.md` (UYGULANDI — YOL düzeltme turu) | V0.1 / Aşama 4–5 iş paketleri | `TEST_PLANI.md` §6.6–§6.9 testlerini (T1–T12, K10 + K11) ilgili iş paketlerinin çıkış kapısına bağla; sürüm matrisinde V0.1 kalibrasyon kapısı = T5, T10–T12 "geçti". |
