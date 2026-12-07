# Aşama 4 taktik ölçümü

Koşu: `tests/engine/tactics.integration.test.ts`, fast-0.2.0 / `orta-v0.2-k1k11`.
Her satır aynı kadroyu ve aynı rakibi kullanır; maçlar `a4-06-paired-i` seed akışında
eşleştirilmiştir. İncelenen plan `through_balls` (iyi eşleşme) ile `wing_play`
(zayıf eşleşme); rakip savunması `high_press`.

| Ölçüt (10.000 maç / varyant) | İyi eşleşme | Zayıf eşleşme | Eşleşmiş fark (%95 GA) |
|---|---:|---:|---:|
| Beklenen gol (xG) / maç | 1.7695 | 1.5089 | +0.2606 [+0.2521, +0.2692] |
| Gol / maç | 1.772 | 1.514 | +0.258 |
| Yenen gol / maç | 1.500 | 1.490 | +0.010 |
| Galibiyet / beraberlik / mağlubiyet | 4.329 / 2.230 / 3.441 | 3.912 / 2.317 / 3.771 | — |
| Puan / maç | — | — | +0.03735 [+0.0297, +0.0450] |

İki varyantta toplam lig gol ortalaması **3.1384**; kabul aralığı 2.75–3.44.
Taktik xG farkı K11 hedefi 0.15–0.30 içinde, puan farkı %95 aralıkta sıfırdan
ayrışıyor.

K6 kapısı aynı testte matrisin her satır ve sütun toplamını sıfır, hücre mutlak
değerini en çok 0.07 (sınır 0.08), zayıf dominansı yok ve maximin'i −0.02
(üst sınır +0.01) olarak doğrular.

Bu ölçüm sabit motor/kalibrasyon profiline aittir. Motor sabitleri değiştirilmedi.

## A4-08 hafta performansı

`tests/world/match-day.test.ts` içinde maç motorunun 12 maçlık çağrısı warm-up sonrası
60 kez ölçüldü (20 ölçüm × 3 grup). Bu geliştirme makinesinde ortalama **6.68 ms**,
p95 **7.89 ms** oldu.
Ölçüm motor çağrılarını kapsar; dünya durumunu kaydetme ve UI çizimi dahil değildir.
Telefon hedefi p95 ≤ 250 ms'dir ve gerçek cihazda ayrıca ölçülmelidir.

## Sınırlar

- Taktik etkisi ölçümü, `through_balls` ile `wing_play` için tek plan karşılaştırmasını
  kapsar. Farklı talimatların ve rollerin bağımsız etkisi bu raporda ölçülmedi.
- Hafta performansı geliştirme makinesindeki motor çağrılarından ölçüldü; dünya durumu
  güncellemesi, kayıt ve arayüz çizimi bu süreye dahil değildir.
- Gerçek telefon ölçümü yapılmadı. Telefon p95 hedefi bu raporla doğrulanmış sayılmaz.
- Playwright ile tam maç akışı ve 22 haftalık arayüz sezon testi yapılmadı.
