# Karşılaştırma: Türün Oyunları × Sistemlerimiz (A–T)

> Tarih: 6 Aralık 2026 · Durum: Aşama 1 (araştırma + GDD) · Kod yok.
> Dayanak: `ARASTIRMA.md` (kaynak linkleri orada), `BRIF.md` (EK t109u dahil), `TELIF.md`.
> İlgili belgeler (içerikleri burada tekrarlanmaz): `MAC_MOTORU.md`, `TAKTIK.md`, `OYUNCU_KARAKTERI.md`, `MIMARI.md`, `VERI_MODELI.md`, `DUNYA.md`, `YOL_HARITASI.md`, `SISTEM_ILISKILERI.md`.
> Telif: Başka oyunlardan yalnız **fikir/mekanik** düzeyinde söz edilir; kod, metin, görsel, arayüz düzeni, veri alınmaz. "Mentalite, rol, pres, CA/PA, bonservis" gibi ortak futbol/tür terimleri serbesttir.

---

## 0. Okuma kılavuzu

### 0.1 Hüküm ölçeği

| Kısaltma | Anlam |
|---|---|
| **D** | Derin: birden çok alt mekanik, diğer sistemlerle bağlantılı, kararın sonucu hissediliyor |
| **O** | Orta: var ve işe yarıyor ama bağlantıları/ayrıntısı sınırlı |
| **Y** | Yüzeysel: var ama dekoratif ya da tek kaydırıcı düzeyinde |
| **—** | Yok (ya da tasarım gereği başka biçimde çözülmüş) |
| **?** | Bilmiyoruz / kaynağımız yok — **uydurmadık** |

### 0.2 Kaynak etiketi

| Etiket | Anlam |
|---|---|
| **[A]** | `ARASTIRMA.md`'de kaynağı olan bilgi |
| **[G]** | Türe dair yaygın genel bilgi; `ARASTIRMA.md`'de doğrudan kaynağı yok → **doğrulanmalı**, karar dayanağı yapılmaz |
| — | Etiketsiz `?` hücreleri hiçbir kaynağa dayanmaz |

### 0.3 Oyunlar ve kapsam notu

| Kısaltma | Oyun | Not |
|---|---|---|
| **FM** | Football Manager (özellikle 2024–26 sürümleri) | `ARASTIRMA.md`'de en çok kaynak bu oyun için var |
| **CM** | Championship Manager (özellikle 01/02) / "Eye" | CM 01/02 için retrospektif kaynaklar var [A]. **"Eye" için `ARASTIRMA.md`'de kaynak yok → ayrı değerlendirilmedi (?)** |
| **HT** | Hattrick | Resmî wiki kaynakları [A]; çok oyunculu, haftalık, tarayıcı |
| **T11** | Top Eleven | Kaynak az [A]; mobil, çevrim içi |
| **SM** | Soccer Manager | `ARASTIRMA.md`'de yalnız "tek oyunculu, reklam destekli, hafif" ifadesi var [A]; ayrıntı çoğunlukla **?** |
| **WAF** | Anstoss / We Are Football | `ARASTIRMA.md`: lisanssız, derin kulüp kurma, oyuncu psikolojisi, antrenman, metin yorumu [A]; "ruh" olarak en yakın referans |

> Dürüstlük notu: 6 oyun × 19 sistem = 114 hücrenin **61'i (%54) `?`** veya `?` içeriyor (çoğu CM, SM, WAF sütunlarında). Bu, karşılaştırmanın zayıf noktası değil, bilgi sınırının açık beyanıdır. Aşama 1 sonunda bu hücreler için hedefli araştırma önerilir (§3, madde 22).

---

## 1. Karşılaştırma matrisi

### 1.1 Sistemler A–J

| Sistem | FM | CM (01/02) | HT | T11 | SM | WAF | **Biz (hedef)** |
|---|---|---|---|---|---|---|---|
| **A · TD kariyeri** | O [G] — itibar + antrenörlük lisansları; kovulma yönetim hedefine bağlı [A] | Y? [G] — itibar ve kovulma var; lisans ? | — [G] — oyuncu kulübün sahibidir; kovulma yok | Y? [G] — seviye/XP ilerlemesi | ? | ? | **D** — itibar, lisans, deneyim, iş piyasası, kovulma (§2, `SISTEM_ILISKILERI.md` §1.4) |
| **B · Kadro/oyuncu yönetimi** | D [A] — oynama süresi beklentisi, söz verme, hiyerarşi | O [G] — sade kadro ekranı, karar az ama anlamlı | O [A] — 8 beceri, sade profil | O [G] | Y? [A: "hafif"] | O [A] — oyuncu psikolojisi | **D** — beklenti sözleşmesi, gizli karakter (`OYUNCU_KARAKTERI.md`) |
| **C · Transfer + sözleşme** | D [A] — menajer görüşmesi, imza parası, prim, taksit, satış payı, serbest kalma; ama yenileme **angarya** | O [A] — sevilen sade pazarlık döngüsü | O [G] — açık artırma piyasası, pazarlık yok | O [G] — açık artırma, premium para etkisi | Y? | ? | **D** — menajer kişiliği, kiralık+opsiyon, toplu yenileme |
| **D · Scout** | D [A] — bilgi seviyesine göre aralıklı nitelik, A–E not, **göreli** yıldız; scout sistemi tartışmalı | O [A] — bilgi asimetrisi sevilme nedeni | Y? | Y? | ? | ? | **D** — bölgesel bilgi ağı, belirsizlik bandı, yanılma payı |
| **E · Taktik + diziliş** | D [A] — mentalite, rol/görev, akışkanlık, FM26'da topa sahip/topsuz ayrımı | O [G] — formasyon + temel talimat | O [A] — sektör sistemi + özel taktikler (pres, kontra, uzun şut, yaratıcı) | O [G] — formasyon + stil seçimi | Y? | O? [G] | **D** — hücum/savunma şekli ayrı, rol/görev, taktik olgunluk (`TAKTIK.md`) |
| **F · Hücum/savunma organizasyonu** | D [A] — takım talimatları, duran top 3 rutin, rol otomatik atama | Y? | Y [A] — sektör bazlı; duran top bir beceri | Y? | ? | ? | **D** — geçiş, kanat/merkez organizasyonu, duran top kütüphanesi (`TAKTIK.md`) |
| **G · Antrenman + gelişim** | D [A] — CA/PA, yaş eğrisi, yük yönetimi; kurulum **angarya** şikâyeti | Y/O? | O [A] — haftalık antrenman türü seçimi (wiki) | O [G] — seans/drill; hızlandırma premium | ? | O [A] — antrenman var | **D** — haftalık şablon + asistana devret + taktiksel antrenman |
| **H · Kondisyon + sakatlık** | D [A] — yorgunluk, bıkkınlık, sakatlık yatkınlığı kötüleşir | O? | O [A] — dayanıklılık becerisi | O [G] — kondisyon; premium yenileme | ? | ? | **D** — yük→risk göstergesi görünür (`OYUNCU_KARAKTERI.md`) |
| **I · Kimya + psikoloji** | D [A] — takım uyumu, hiyerarşi, moral yayılımı | Y? | O [A] — takım ruhu orta sahayı, özgüven hücumu etkiler | Y? | ? | O/D [A] — oyuncu psikolojisi | **D** — ilişki grafiği, klikler, mentor, uyum çarpanı |
| **J · Maç simülasyonu** | D [A] — her aksiyon karar; **tekrar eden gol kalıbı** şikâyeti | O [G] — metin yorumu | O [A] — orta saha egemenliği → sektör karşılaştırması; görsel yok | O [A] — sunucu simülasyonu, 3D/metin yalnız sunum | Y? | O [A] — metin yorumu | **D** — 2D olay bazlı, bağımsız modül, kalibrasyonlu (`MAC_MOTORU.md`) |

### 1.2 Sistemler K–T

| Sistem | FM | CM (01/02) | HT | T11 | SM | WAF | **Biz (hedef)** |
|---|---|---|---|---|---|---|---|
| **K · Rakip TD YZ** | Y/? [A] — YZ transferleri zayıf bulunuyor; taktik karşı-analiz derinliği ? | ? | — [G] — rakipler gerçek insanlar | — [G] — rakipler çoğunlukla insan | ? | ? | **D** — YZ senin kalıplarını öğrenir ve karşı plan kurar (§3 m.2) |
| **L · Lig/kupa/turnuva** | D [G] — çok sayıda lig ve kupa | D [G] — geniş veritabanı | O [G] — ülke piramidi + kupa | O [G] — periyodik lig/kupa | ? | O [A] — lisanssız yapı | **O→D** — kurgusal ülkeler, farklı lig formatları (`DUNYA.md`); MVP'de 2 lig |
| **M · Finans + muhasebe** | D [A] — transfer/maaş bütçesi ayrımı, gelir kalemleri, ek bütçe isteme; **zengin-daha-zengin** şikâyeti | O? | O [A] — bilet, sponsor, satış, ödül / maaş, bakım, personel | Y [G] — oyun parası + premium para | Y? | D? [A] — "derin kulüp kurma" | **D** — nakit akışı, borç, faiz, iflas, taksit takvimi |
| **N · Sponsorluk + reklam** | Y/? [A] — gelir kalemi olarak var; pazarlık ? | ? | Y [A] — sponsor geliri | ? | ? | O? [G] | **O** — sözleşme türleri (sabit/prim), itibara bağlı teklif |
| **O · Stadyum + tesis** | O [A] — tesis yükseltme yönetimden talep edilir | Y? | O [A] — stadyum bakımı gideri | Y [G] — yükseltme | ? | D? [G] | **O** — inşaat süresi, kapasite kaybı, tesis→gelişim çarpanı |
| **P · Gençlik akademisi** | D [A] — gençlik alımı tesis + genç antrenörlük + gençlik scoutuna bağlı | O [G] — "wonderkid" efsaneleri | O? [G] | ? | ? | ? | **D** — akademi felsefesi, mentor, kiralık yolu, yetiştirme bedeli |
| **R · Yönetim + taraftar** | D [A] — zorunlu/tercih edilen hedef, ültimatom, kovulma | O? | Y? [G] | ? | ? | O? | **D** — güven puanı, taraftar kimliği/oyun tarzı beklentisi |
| **S · Medya + basın** | O [A] — moral ve medya ilişkisi etkisi; ayrı ekran **angarya** bulunuyor | Y? | ? | — ? | ? | O? [G] | **O** — gelen kutusunda tek tık hızlı yanıt + anlatı motoru |
| **T · Sezon sonu + ödüller** | O? [G] | ? | Y [G] — yükselme/düşme | Y? | ? | ? | **O** — sezon değerlendirmesi, "neden" özeti, miras/kariyer kaydı |

### 1.3 Matristen çıkan 6 gözlem

| # | Gözlem | Kanıt (matris) | Bizim için anlamı |
|---|---|---|---|
| 1 | Derinlik tek oyunda (FM) toplanmış; diğerleri 2–4 sistemde orta | FM: 13 D; HT: 0 D; T11: 0 D | "Her şey derin" yerine **bağlantı yoğunluğu** ile derinlik kurmalıyız |
| 2 | Çok oyunculu oyunlarda (HT, T11) **rakip YZ yok** | K satırı | Tek oyunculu oyunda YZ'nin kalitesi oyunun kalitesidir; K bizde P0 |
| 3 | Derin sistemlerin bedeli **angarya** (FM'de C, G, S şikâyetleri) | [A] §2, §3, §5 | Derinliği koru, kurulum maliyetini sil (§3 m.5) |
| 4 | Basit modeller (HT sektör, CM metin) yine de sevildi | [A] §1, §6 | Sevgi, model karmaşıklığından değil **karar → sonuç okunurluğundan** geliyor |
| 5 | Ekonomide "zengin daha zengin" türün ortak açığı | [A] §4, §6 | Kısır döngü kırıcıları tasarım başında (`SISTEM_ILISKILERI.md` §3) |
| 6 | Bilgi asimetrisi (scout maskesi) 20+ yıldır sevilen nadir mekanik | [A] §3 | Belirsizliği koru, ama **yanılma payını** da modelle |

---

## 2. Sistem bazında: alıyoruz / farklı yapıyoruz / atıyoruz

> "Alıyoruz" = **fikir/mekanik** olarak; uygulama, sayılar, metinler ve arayüz tamamen bizim.

| Sistem | Neyi alıyoruz (fikir) | Neyi farklı yapıyoruz | Neyi atıyoruz |
|---|---|---|---|
| **A · TD kariyeri** | İtibar + lisans + kovulma kavramı (FM [G]) | Kariyer **iş piyasası**: YZ kulüpler TD'leri de transfer eder; senin itibarın, oyun tarzın ve "proje sicilin" (gençlik, finans) ayrı ayrı puanlanır; lisans seviyesi bazı liglerde zorunlu | XP/seviye çubuğu (T11 tarzı oyunlaştırma); lisansın yalnız menüde bir rozet olması |
| **B · Kadro** | Oynama süresi beklentisi, söz verme, hiyerarşi (FM [A]) | **Beklenti sözleşmesi**: imza anında yazılı rol (Kilit/İlk 11/Rotasyon/Gelişim) + kaç maçta bir ihlal sayılacağı görünür; ihlal mutluluk sarmalını başlatır (`SISTEM_ILISKILERI.md` §4.2) | Gizli, tahmin edilemez "mutsuzluk" tetikleyicileri |
| **C · Transfer** | Menajer görüşmesi, imza parası, satış payı, taksit, serbest kalma (FM [A]); sade pazarlık akışı (CM [A]) | Menajerin kişiliği ve hafızası (sert pazarlık → ilişki düşer); **YZ kulüpler gerçekten yarışır** (karşı teklif, fiyat yükseltme); kiralık + satın alma opsiyonu (zorunlu/isteğe bağlı) | Açık artırma piyasası (HT/T11) — gerçekçi pazarlığı öldürür; premium para |
| **D · Scout** | Bilgi seviyesine göre aralıklı nitelik, göreli değerlendirme (FM [A]); keşif hissi (CM [A]) | Scout'un kendi **yanılma eğilimi** (ör. fiziğe aşırı değer veren scout); bölgesel bilgi ağı yatırımı 1–2 sezonda olgunlaşır; aralık genişliği raporda sayıyla görünür | Bilgi %100'e ulaşınca her şeyin kesin görünmesi (gizli karakter bir kısmı ancak oynatınca açılır) |
| **E · Taktik** | Rol + görev, takım/oyuncu talimatı, topa sahip/topsuz ayrımı (FM [A]); sektör mantığının okunurluğu (HT [A]) | **Taktik olgunluk** (öğrenme eğrisi) ve **açıklanabilirlik**: maç sonrası "neden" raporu her talimatın ölçülen etkisini gösterir (`TAKTIK.md`) | "Gizli sihirli formül" hissi; tek kaydırıcıda saklı çoklu etki |
| **F · Organizasyon** | Duran top rutinleri, rol otomatik doldurma (FM [A]) | Duran top **kütüphanesi** antrenmanla öğrenilir; rakip YZ en çok kullandığın rutini fark eder ve savunmasını ayarlar | Sınırsız rutin (bilişsel yük, exploit) |
| **G · Antrenman** | CA/PA, yaş eğrisi, 18 altı antrenman / 18+ maç tecrübesi, yük yönetimi (FM [A]) | Haftalık **şablon** + asistana devret + toplu atama; antrenör uzmanlığı gelişim çarpanına doğrudan bağlı; "bu antrenman şunu yaptı" haftalık özet | Blok blok elle kurulum; söylediğini yapmayan antrenman türü |
| **H · Kondisyon** | Yorgunluk, bıkkınlık, sakatlık yatkınlığının kötüleşmesi (FM [A]) | **Risk göstergesi**: her oyuncu için "bu maç oynarsa sakatlık riski %x" (belirsizlik bandıyla); sağlık ekibi kalitesi bandı daraltır | Rastgele ve açıklamasız sakatlık hissi |
| **I · Kimya** | Takım uyumu, hiyerarşi, moral yayılımı (FM [A]); takım ruhu → oyun etkisi (HT [A]) | **İlişki grafiği**: oyuncu-oyuncu bağları (dil, kültür, mentor, kavga); bağlantılı oyuncular sahada pas/pres verimi kazanır | Tek "takım uyumu" çubuğu |
| **J · Maç motoru** | Her aksiyonun karar olması (FM [A]); simülasyon ile sunumun ayrılması (T11 [A]) | Bağımsız modül, deterministik tohum, **kalibrasyon hedefleri** (gol/maç 2.75–3.44 vb.), **gol kalıbı çeşitlilik testi** (`MAC_MOTORU.md`) | 3D; tek sonuçlu zar atıcı; "direkten dönen şut" gibi tekrar eden yapay drama |
| **K · Rakip YZ** | — (referans oyunlarda zayıf/yok) | YZ TD'nin **taktik profili + öğrenme hafızası**: senin son 5–8 maçını analiz eder, karşı plan kurar; kulüp kişilikleri (satıcı, akademi, holding) | YZ'nin hile ile (gizli bonus) zorlaşması |
| **L · Lig/kupa** | Piramit, yükselme/düşme, kupa | Her kurgusal ülkede **farklı format** (play-off, ikili lig, kış arası) ve kültür (`DUNYA.md`) | Gerçek lig adları/yapılarının kopyası (TELIF) |
| **M · Finans** | Transfer/maaş bütçesi ayrımı; ek bütçe isteme; aylık zarar normaldir, sezon projeksiyonu önemlidir (FM [A]) | **Nakit akışı + borç vadesi + faiz** ekranı; iflas yolu adım adım (uyarı → kısıt → puan silme → kayyum); kısır döngü kırıcıları | Bütçenin "sihirli" yenilenmesi; premium para |
| **N · Sponsorluk** | Sponsor geliri kalemi (FM/HT [A]) | Sözleşme türü seçimi: sabit (güvenli) vs başarı primli (riskli, yükselişte kârlı); itibara göre teklif | Reklam izletme mekaniği (SM tarzı model) |
| **O · Stadyum/tesis** | Yönetimden tesis talebi (FM [A]); bakım gideri (HT [A]) | İnşaat **süresi ve geçici kapasite kaybı**; tesis seviyesi gelişim/akademi çarpanlarına sayısal bağlı | Anında yükseltme |
| **P · Gençlik** | Akademi kalitesi = tesis + genç antrenör + genç scout (FM [A]); wonderkid hikâyesi | **Akademi felsefesi** (teknik/fizik/zihinsel odak) ve mentor; kiralık yolu raporu; satılan gence **yetiştirme bedeli + satış payı** geliri | Her sezon garanti "dünya yıldızı" çıkması |
| **R · Yönetim/taraftar** | Zorunlu/tercih edilen hedef, ültimatom (FM [A]) | **Güven puanı** sayıyla görünür + taraftar kimliği (oyun tarzı beklentisi: hücumcu kültürde savunmacı oyun → memnuniyet −) | Açıklamasız ani kovulma |
| **S · Medya** | Basının moral ve ilişkiye etkisi (FM [A]) | Gelen kutusunda **tek tık hızlı yanıt** (ton seçimi); anlatı motoru (seri, derbi, eski kulübe dönüş) | Her maç sonrası zorunlu ayrı ekran |
| **T · Sezon sonu** | Ödüller, yükselme/düşme | **Sezon "neden" raporu**: puanların kaynağı (taktik/kimya/gelişim/şans), finans özeti, gelecek sezon riski | Yalnız kupa listesi |

---

## 3. Eksik / geliştirilebilir sistemler (22 madde)

**Öncelik:** P0 = MVP'de olmalı (`YOL_HARITASI.md` Aşama 4–8), P1 = ilk genişleme, P2 = sonra.
**Fayda / Maliyet:** 1–5 ölçeği (5 = çok). **F/M** = Fayda ÷ Maliyet (≥1.5 ise "ucuz kazanç").

| # | Sistem | Türdeki sorun [kaynak] | Önerimiz (özet) | Öncelik | Fayda | Maliyet | F/M | İlgili belge |
|---|---|---|---|---|---|---|---|---|
| 1 | **Taktik açıklanabilirliği** | "Maça etkim yok" hissi [A §6] | Maç sonrası **Neden Raporu**: her talimatın ölçülen etkisi (ör. "yüksek pres: 11 top kazanma, 3'ü şutla bitti, +0.41 xG; bedeli: 68. dk sonrası sprint −%14"); devre arası 3 maddelik özet | P0 | 5 | 3 | 1.67 | `TAKTIK.md`, `MAC_MOTORU.md` |
| 2 | **YZ'nin taktik analizi** | YZ yöneticiler zayıf [A §3, §6] | YZ TD son 5–8 maçından **kalıp profili** çıkarır (sol kanat yüklenme %, duran top tercihi, pres yüksekliği); tanıma skoru ≥0.6 ise karşı plan (ör. sol kanadı ikiye katla); oyuncuya scout raporunda "rakip bunu biliyor" uyarısı | P0 | 5 | 4 | 1.25 | `TAKTIK.md`, `MIMARI.md` |
| 3 | **Yedek yıldız huzursuzluğu** | Mutsuzluk tetikleyicileri belirsiz [A §5] | Beklenti sözleşmesi + 4 aşamalı sarmal (rahatsız → şikâyet → transfer talebi → soyunma odası yayılımı); hız kişiliğe bağlı (hırs, sadakat, profesyonellik) | P0 | 4 | 2 | 2.00 | `OYUNCU_KARAKTERI.md`, `SISTEM_ILISKILERI.md` §4.2 |
| 4 | **Para–başarı kısır döngüsü** | Küçük ligler asla yükselemez [A §4, §6] | Yayın gelirinde eşit pay tabanı, paraşüt ödemesi, yetiştirme bedeli, maaş/gelir kuralı, kimya/olgunluk tavanları (`SISTEM_ILISKILERI.md` §3) | P0 | 5 | 3 | 1.67 | `SISTEM_ILISKILERI.md`, `DUNYA.md` |
| 5 | **Angarya azaltma** | Antrenman kurulumu, sözleşme yenileme, basın [A §2, §3, §5, §6] | Hedef: maçlar arası **≤3 zorunlu karar**; haftalık şablon, toplu sözleşme yenileme (kurallı: "≤%10 artışla 25 yaş altı herkesi uzat"), basına tek tık, her alanda "asistana devret" | P0 | 5 | 2 | 2.50 | `MIMARI.md` |
| 6 | **Wonderkid ekonomisi** | Bul-geliştir-sat döngüsü çekici ama exploit'e açık [A §3] | Potansiyel bir **aralık** (ör. 140–175) ve gelişim riski (sakatlık, kişilik, oynama süresi); YZ kulüpler de wonderkid avlar → fiyat yükselir; kurgusal değer enflasyon tavanı; satışta satış payı | P1 | 4 | 3 | 1.33 | `OYUNCU_KARAKTERI.md`, `VERI_MODELI.md` |
| 7 | **Tekrar eden gol kalıbı** | Aynı gol kalıpları, kalecilerin hep yüksek not alması [A §6] | **Çeşitlilik bütçesi**: gol türü dağılımı hedefi (açık oyun / kontra / duran top / penaltı / uzak şut) her sezon testte ölçülür; tek kalıp >%30 ise başarısız test; exploit dedektörü (bir taktik 1000 maçta >%75 kazanıyorsa alarm) | P0 | 5 | 3 | 1.67 | `MAC_MOTORU.md`, `YOL_HARITASI.md` |
| 8 | **Taktik olgunluk / öğrenme eğrisi** | Taktik değişikliğinin bedeli yok | Takım ve oyuncu bazında olgunluk %0–100; büyük değişiklik −15–25 puan; taktiksel antrenman ile +3–5/hafta | P0 | 5 | 2 | 2.50 | `TAKTIK.md` |
| 9 | **Nakit akışı + borç vadeleri** | Bakiye tek sayı; vade/likidite görünmez [A §4] | 12 aylık nakit projeksiyonu, taksit takvimi, faiz, kredi limiti; "bu transfer Mart'ta nakdi eksiye düşürür" uyarısı | P0 | 5 | 3 | 1.67 | `VERI_MODELI.md` |
| 10 | **Menajer (ajan) kişiliği ve hafızası** | Pazarlık tekdüze | 4 ajan profili (açgözlü, sadık, kurnaz, profesyonel); ilişki puanı gelecek pazarlıkları etkiler | P1 | 3 | 2 | 1.50 | `OYUNCU_KARAKTERI.md` |
| 11 | **Antrenör ekibi uzmanlığı** | Personel seçimi soyut | Uzmanlık alanı × seviye → ilgili nitelik gelişim çarpanı (ör. ×0.85–×1.20); felsefe uyumu | P1 | 4 | 2 | 2.00 | `OYUNCU_KARAKTERI.md` |
| 12 | **Takım içi ilişki grafiği** | Tek uyum çubuğu | Bağ türleri (dostluk, mentor, rekabet, kavga); klik oluşumu; bağlı ikililere saha içi verim bonusu | P1 | 4 | 3 | 1.33 | `OYUNCU_KARAKTERI.md` |
| 13 | **TD iş piyasası** | Kariyer pasif | YZ kulüpler TD kovar/alır; senin itibarın, oyun tarzın, sicilin; kulüp teklifleri | P1 | 4 | 3 | 1.33 | `DUNYA.md` |
| 14 | **YZ kulüp kişilikleri** | YZ transferi anlamsız [A §3, §6] | Kulüp stratejisi profili: satıcı / akademi / holding / yükselen / batan; transfer, gençlik, finans kararları buna uyar | P0 | 5 | 3 | 1.67 | `MIMARI.md`, `DUNYA.md` |
| 15 | **Taraftar kimliği** | Taraftar = bilet satışı | Kulüp kültürü (hücumcu, mücadeleci, gençlikçi); uyumsuz oyun tarzı memnuniyeti düşürür | P1 | 3 | 2 | 1.50 | `DUNYA.md` |
| 16 | **Sakatlık risk görünürlüğü** | Rastgele sakatlık hissi [A §2] | Oyuncu başına risk yüzdesi + bant; sağlık ekibi bandı daraltır | P1 | 4 | 2 | 2.00 | `OYUNCU_KARAKTERI.md` |
| 17 | **Kiralık geri bildirimi** | Kiralığa gönderilen genç "kaybolur" | Aylık kiralık raporu (dakika, rol, gelişim); oynatmayan kulübe geri çağırma hakkı | P1 | 3 | 1 | 3.00 | `VERI_MODELI.md` |
| 18 | **Dünya sağlığı göstergeleri (geliştirici aracı)** | Uzun kayıtta enflasyon/tekelleşme | 20 sezonluk bot testinde: değer enflasyonu ≤%3/yıl, şampiyon çeşitliliği (20 sezonda ≥5 farklı şampiyon/lig), iflas oranı %1–4/sezon | P0 | 5 | 3 | 1.67 | `YOL_HARITASI.md` |
| 19 | **Medya anlatı motoru** | Basın tekdüze, angarya [A §5] | Hikâye tetikleyicileri (seri, derbi, eski kulüp, yükselen genç); tek tık ton seçimi | P2 | 3 | 3 | 1.00 | — |
| 20 | **Maç içi asistan önerileri** | Maç içinde bilgi eksik | "Rakip sağ bek yoruldu (%62 kondisyon): kanat hücumunu sağa kaydır" — gerekçeli, kabul/ret | P2 | 3 | 2 | 1.50 | `MAC_MOTORU.md` |
| 21 | **Kariyer mirası kaydı** | Uzun vadeli anlam | TD'nin yetiştirdiği oyuncular, kulüpler arası etki, rekorlar; sezon sonu "miras puanı" | P2 | 2 | 1 | 2.00 | `VERI_MODELI.md` |
| 22 | **Araştırma boşluğu kapatma** | Matriste 61 `?` içeren hücre | CM/Eye, SM, WAF için hedefli kaynak taraması (yalnız mekanik fikir düzeyinde) | P1 | 2 | 1 | 2.00 | `ARASTIRMA.md` |

**Öncelik dağılımı:** P0 = 10 madde (#1, 2, 3, 4, 5, 7, 8, 9, 14, 18), P1 = 9, P2 = 3 (#19, 20, 21); toplam 22. En yüksek F/M: #17 (3.00), #5 ve #8 (2.50). Brifte özellikle istenen 7 başlık #1–#7'dir.

---

## 4. Özgün farklılaştırıcılar ve çekirdek oyun döngüsü

### 4.1 Farklılaştırıcılar (türde ya yok ya zayıf)

| # | Farklılaştırıcı | Neden özgün | Ölçülebilir hedef |
|---|---|---|---|
| 1 | **Açıklanabilir taktik** | Referans oyunlarda "neden" sorusunun cevabı topluluk rehberlerinde [A §1] | Her maç sonrası ≥5 nedensel madde; oyuncu testinde "taktiğimin etkisini anladım" ≥%70 |
| 2 | **Seni çalışan rakip YZ** | HT/T11'de YZ yok; FM'de zayıf bulunuyor [A] | Aynı taktikle 8+ maç oynayan oyuncuya karşı YZ'nin karşı plan kullanma oranı ≥%60 |
| 3 | **Beklenti sözleşmesi + karakter** | Mutsuzluk görünür ve öngörülebilir; aynı yetenekte iki oyuncu farklı tepki verir (BRIF önerim 2) | Her huzursuzluk olayının UI'da tetikleyicisi gösterilir (%100) |
| 4 | **Transfer tavanı** | Para tek başına şampiyonluk getirmez (`SISTEM_ILISKILERI.md` §5) | Bot testinde "yalnız harcayan" strateji, dengeli stratejiyi ilk sezonda ≤%45 oranında geçer |
| 5 | **Gerçek nakit ve iflas** | Finans kriz yolu adım adım | Kötü yönetilen bot kulüplerde iflas yolu tetiklenir; iyi yönetilen kulüpte ≤%1 |
| 6 | **Yaşayan dünya (15–20 sezon)** | Dünya oyuncu yokken sürer (BRIF önerim 3) | 20 sezonda ≥5 farklı şampiyon/lig; kurgusal yeni nesil yıldızlar |
| 7 | **Angarya bütçesi** | Derinlik + düşük sürtünme [A §6] | Maçlar arası ortalama zorunlu karar ≤3, hafta başına aktif yönetim 3–6 dk |
| 8 | **2D görsel ama hafif** | 3D yok, web'de performans (bağlam: teknoloji bulguları) | Maç izleme hızlı modda 4–8 dk; simülasyon Web Worker'da (`MIMARI.md`) |

### 4.2 Çekirdek oyun döngüsü (4 zaman ölçeği)

```mermaid
flowchart LR
  subgraph G["Günlük / maç günü (dakikalar)"]
    g1["Rakip raporu oku"] --> g2["İlk 11 + plan"] --> g3["Maçı izle / müdahale et"] --> g4["Neden Raporu"]
  end
  subgraph H["Haftalık (10-20 dk)"]
    h1["Antrenman şablonu onay"] --> h2["Mutluluk/risk uyarıları"] --> h3["Gelen kutusu tek tık"] --> h4["Form + olgunluk grafiği"]
  end
  subgraph S["Sezonluk (6-10 saat)"]
    s1["Hedef pazarlığı"] --> s2["Transfer penceresi"] --> s3["Lig + kupa"] --> s4["Sezon Neden Raporu"]
  end
  subgraph K["Kariyer (15-20 sezon)"]
    k1["İtibar + lisans"] --> k2["Kulüp yükselt / değiştir"] --> k3["Akademi kuşakları"] --> k4["Miras"]
  end
  g4 --> h1
  h4 --> g1
  s4 --> s1
  g4 -.-> s3
  s4 -.-> k1
  k4 -.-> s1
```

| Döngü | Süre (hedef) | Ana kararlar | Ödül (geri bildirim) | Bağımlılık kancası | Sıkmama mekanizması |
|---|---|---|---|---|---|
| **Günlük / maç** | Hazırlık 1–3 dk + maç 4–8 dk (hızlı) | İlk 11, plan A/B, maç içi değişiklik (ort. 2–4) | Skor + Neden Raporu (≥5 madde) | Değişken ödül: maç belirsiz ama kararla ilişkili | Gol kalıbı çeşitliliği (§3 m.7); rakip YZ her maçı farklı kılar |
| **Haftalık** | 3–6 dk aktif | Antrenman odağı, rotasyon, sorunlu oyuncu, 1–2 gelen kutusu | Gelişim oku (+/−), olgunluk %, form grafiği | "Bir hafta daha": genç oyuncunun +1 niteliği | Şablon + asistana devret; zorunlu karar ≤3 |
| **Sezonluk** | 6–10 saat (≈40–50 maç) | Hedef pazarlığı, transfer, kiralık, tesis yatırımı, bütçe | Lig sırası, kupa, gelir, akademi çıkışı | Uzun hedef: yükselme, kıta kupası | Dünya değişir: YZ kulüpler yükselir/düşer, yıldızlar yaşlanır |
| **Kariyer** | 15–20 sezon (≈100–200 saat) | Kulüp değiştirme, felsefe, akademi kuşakları | İtibar seviyesi, kupa dolabı, miras | "Küçükten devlere" anlatısı (BRIF EK) | Kuşak değişimi kadroyu zorla yeniler; yeni ülkeler/ligler |

### 4.3 Neden bağımlılık yapar (sağlıklı anlamda)

| Psikolojik kaldıraç | Oyundaki karşılığı | Sayısal hedef |
|---|---|---|
| **Yetkinlik** | Neden Raporu → kararın etkisini anlamak → daha iyi karar | Oyuncunun taktik isabeti (beklenen puan farkı) sezonlar içinde ölçülebilir artmalı |
| **Özerklik** | Aynı hedefe 3+ yol (taktik / akademi / finans) | Bot testinde ≥3 farklı strateji şampiyonluk kazanabilmeli |
| **Değişken ödül** | Maç sonucu, genç gelişimi, scout keşfi belirsiz ama kararla bağlantılı | Favori kazanma oranı %55–70 (tamamen öngörülebilir değil) |
| **Hikâye sahipliği** | Kendi akademinden çıkan yıldız, eski kulübe dönüş | 10 sezonda ilk 11'de ≥2 akademi oyuncusu hedeflenebilir olmalı |
| **Yakın hedef zinciri** | Her an bir sonraki küçük hedef görünür (kalma → play-off → yükselme) | Her ekranın köşesinde "sıradaki hedef" (3 hedef) |

### 4.4 Neden sıkmaz

| Sıkıcılık kaynağı [A §6] | Çözüm | Test ölçütü |
|---|---|---|
| Tekrar eden gol kalıbı | Çeşitlilik bütçesi + kalibrasyon (`MAC_MOTORU.md`) | Hiçbir gol türü sezon toplamının %30'unu aşmaz |
| "Etkim yok" hissi | Açıklanabilirlik + olgunluk | Neden Raporu kullanımı ve oyuncu anketi |
| Maçlar arası angarya | Angarya bütçesi (§3 m.5) | Zorunlu karar ≤3 / hafta |
| Dominant strateji | YZ karşı-analizi + exploit dedektörü | Tek taktikle 1000 bot maçında kazanma ≤%75 |
| Durağan dünya | 15–20 sezon yaşayan dünya | 20 sezonda ≥5 farklı şampiyon |
| "Para her şey" | Transfer tavanı + kırıcılar | `SISTEM_ILISKILERI.md` §5 sayısal örneği |
| Bilgi karmaşası | Önce özet, ayrıntı tıkla açılır (`MIMARI.md`) | Kritik bilgi ≤2 tık |
