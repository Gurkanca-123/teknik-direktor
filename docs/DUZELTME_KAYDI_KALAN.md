# Kalan Çelişkiler — Düzeltme Kaydı

6 Ara 2026. Kaynak sırasıyla `docs/KARARLAR.md` K1–K11 bağlayıcıdır. Aşağıdaki ESKİ → YENİ kayıtları hedefli düzeltmeleri gösterir; kod yazılmadı, commit atılmadı.

- `docs/TEST_PLANI.md:252,255–258,287` — ΔE=400 eski gevşek alt/üst sınırlar / farklı S değerleri → K11 kuyruk hedefi %5–10, kabul %4–10, dışı alarm. S her satırda W/D/L bantlarından `S=W+D/2` ile türetilir; ΔE=100: 0,62; 200: 0,705–0,73; 400: 0,845–0,885. T12 de aynı kabul/alarm bandını kullanır.
- `docs/MAC_MOTORU.md:1600–1609` — %3 tabanlı, %12 üstlü eski alarm / T12 <%4 farklılığı → tek K11 bandı: kabul %4–10, bandın dışı alarm; S eşiği W/D/L’den türetilir ve TEST_PLANI §6.6 ile eşleşir.
- `docs/TEST_PLANI.md:251,258` ve `docs/MAC_MOTORU.md:1604,1609` — 200 Elo’da K3 tahmini 0,73–0,76 → bilgi sütunu olarak korunup, eşik tek kural gereği W/D/L’den 0,705–0,73 türetilir. K3’ün 0,76 üst ucu mevcut güçlü galibiyet %60–63 ve beraberlik %20–21 bantlarıyla matematiksel olarak üretilemez; 0,73–0,76’yı eşik saymak `S=W+D/2` kuralını ihlal eder.
- `docs/SISTEM_ILISKILERI.md:644` — `M=1.0935 / 0.9095` eski yaklaşık örnek → K4 tavanıyla adım adım: üstte ΠM=1,04⁴=1,1699; x=1,6986; tanh(x)≈0,9354; M=1,0935. Altta ΠM=0,96⁴=0,8493; x=−1,5065; tanh(x)≈−0,9064; M=0,9094. Q=80 için fark ≈14,73 G ≈177 Elo.
- `docs/SISTEM_ILISKILERI.md:555` — “parasız ±%10 bağlam bandı” tanımsızdı → açıkça K4 birleşik `M_toplam` tavanının yaklaşık etkisi olarak yazıldı; tekil kimya/uyum, form, moral/mental ±%4; seyirci ±%2,5.
- `docs/SOZLUK_ARAYUZ.md:7,19,91,122,284,352,369–400,415–416`, `docs/VERI_MODELI.md:201,238,267–303` ve `docs/PERFORMANS_KAYIT.md:80` — 20 gizli / 6 veya 7 etkin sayımları → tek karar: 49 görünür + 16 saklanan gizli; 12 etkin = 7 maç motoru + 5 motor dışı; 4 pasif. `card_tendency` türetilmiş, kaydedilmez, maç girdisinde etkin; saklanan sayıya eklenmez. Önceki sayıları aktaran satırlara `[ESKİ/GEÇERSİZ]` etiketi kondu; MAC_MOTORU için uygulanma bölümleri bağlandı.
- `docs/SOZLUK_ARAYUZ.md:7` — BRIF’te 20 gizli özellik yazımı → **Gurkan onayına sunulan sapma** kutusu eklendi; bağlayıcı veri sayımı 49+16 olarak belirtildi.
- `docs/DENETIM_2.md:3,71–` — güncel durum gibi okunabilecek tur 2 denetimi → “tarihsel denetim (tur 2 sonu)” notu ve §3 maddelerinde `[tur 3'te giderildi]` işareti eklendi. §3 eski sayı kayıtları tarihsel bulgu niteliğindedir.
- `docs/DENETIM.md:3,54–100` ve `docs/SOZLUK_ARAYUZ.md:19,352,376,399–400` — etiketsiz eski sayı aktarımları → `[ESKİ/GEÇERSİZ]` ile etiketlendi; güncel 12 etkin / 7+5 sayımı yazıldı.
- `docs/TASARIM_KULUP.md:623,637` — atmosferin ±%15 etkisi K4 tavanıyla karışabilirdi → bu oran yalnız ev avantajı `h` içindeki ölçekleme olarak açıklandı; seyirci etkisi yalnız `h` içinde sayılır, K4 `M_toplam` 0,90–1,10 ayrı kalır; K3/K11 ile bağlandı.
- `docs/YOL_HARITASI.md:12,18,67,88–90,232,302,377,555,622,689,409,719,794,840` — XL/L iş büyüklüğü / paket ölçüsü belirsizliği → §1’de tek oturum kabul kontrol listesi; tüm büyük aşama kümeleri S paket olarak yazıldı, XL/L paket sayısı 0 kuralı eklendi. §9 Elo özeti güncel S türetimine bağlandı.
- `docs/SISTEM_ILISKILERI.md:574` — §6 karar testi alt bölümleri için gezinme yoktu → T/N/O/S/scout/D/E A/B → sonuç tablolarına §6 başında içindekiler eklendi.

## Son grep kontrolü

`rg` ile TEST_PLANI ve MAC_MOTORU’nda güncel eşik bağlamlarında `%3`, `>%12`, `<%4` eski kabul ifadesi, `20 gizli / 7 etkin` güncel sayım iddiası ve XL/L paket tahmini tarandı. §3 tarihsel denetim maddeleri ile `[ESKİ/GEÇERSİZ]` tarihçe etiketleri bilerek korunur. `git diff --check` temizdir.

## Ek (Codex denetimi 4, 6 Ara 12:05)
| Dosya | Bölüm | ESKİ → YENİ | Neden |
|---|---|---|---|
| MAC_MOTORU.md | §9/K4 çarpan örneği (~1247) | 1.04³·1.025·1.03 → 1.095/0.909 → SISTEM_ILISKILERI §5 ile aynı dört ±%4 çarpan: 1.0935 / 0.9094 | Seyirci çarpanı h içinde; çift sayım ve iki belgede farklı örnek vardı |
| MAC_MOTORU.md | §12.2 tablo, 200 Elo S bilgi sütunu | 0.73–0.76 → "K3'te yazılı eski tahmin; eşik 0.705–0.73" | Bilgi sütunu ile eşik ayrımı açık |
Kalan (kabul edilen): DUZELTME_KAYDI_MAC/ILISKI içinde eski eşikler tarihçe olarak durur; güncel kural değil.
