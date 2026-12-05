# Telif ve Ad Kuralları

Bu proje bir **bağımsız, kurgusal** futbol yönetim oyunudur. Hiçbir gerçek lig, kulüp, kupa, stadyum, oyuncu, teknik direktör veya marka adı kullanılmaz.

## Mutlak kurallar
1. **Lig, kulüp, kupa, stadyum, ülke, kıta turnuvası adları** hiçbir zaman gerçekle aynı veya "neredeyse aynı" olmaz (ör. "Premier" + "Lig" kombinasyonları, gerçek kulüp kısaltmaları, gerçek renk+şehir kalıpları).
2. **Oyuncu ve personel adları rastgele üretilir** (hece/fonem tabanlı üreteç + kültür kümeleri). Üretilen ad ünlü gerçek bir futbolcu/teknik direktör adıyla birebir eşleşmemelidir.
3. **Başka oyunların** (Football Manager, Championship Manager, Hattrick, Top Eleven, Anstoss/We Are Football, Soccer Manager vb.) **görselleri, ikonları, kodu, metinleri, arayüz birebir düzeni ve veri tabanları kopyalanmaz.** Mekanikler ve oyun hissi (ör. formasyon + rol + talimat, antrenman, scout, finans) serbesttir; çünkü bunlar fikirdir.
4. Gerçek kişi/kulüp verisi (kadro listeleri, istatistik veritabanları) içe aktarılmaz.
5. Logolar ve formalar oyun içinde **prosedürel** (renk + basit şekil) üretilir; gerçek armalara benzemesi denetlenir.
6. Üçüncü taraf font/ikon/ses kullanılırsa lisansı `docs/LISANSLAR.md`'ye yazılır (açık lisans: OFL, MIT, CC0).

## Denetim yaklaşımı (otomatik)
- `data/yasakli/` altında kategori başına bir yasaklı liste tutulur: gerçek kulüpler, ligler, kupalar, stadyumlar, ülke+lig kalıpları, ünlü oyuncu/teknik direktör soyadları (öncelikle tam ad eşleşmesi), marka adları.
- Eşleştirme normalleştirilmiş yapılır: küçük harf, Türkçe karakterleri sadeleştirme, boşluk/noktalama kaldırma, "FK/SK/Spor/United/City" gibi eklerin soyulması, **Levenshtein ≤ 1–2** yakınlık.
- Üretim zamanında çakışma bulunursa ad yeniden üretilir; testte on binlerce ad üretilip yasaklı listeyle karşılaştırılır (`vitest`: çakışma = 0).
- Yasaklı listeyi dağıtırken yeniden dağıtım sorunu olmasın diye listeler **sadece kısa ad dizeleri** içerir (olgusal adlar), açıklama/istatistik içermez.
- Kurgusal ad üretimi kendi içinde tekil olmalıdır (aynı kulüp adı iki kez çıkmaz).

## Gözden geçirme
Her sürümden önce bir "telif denetimi" maddesi çalıştırılır: yeni eklenen adlar, görseller ve metinler bu belgeyle kontrol edilir. Şüpheli durumda ad değiştirilir.

> Bu belge hukuki danışmanlık değildir; amaç riski en aza indiren sağduyulu bir çalışma kuralı koymaktır.
