# Teknik Direktör

Derin, kurgusal bir **futbol menajerlik + kulüp yöneticiliği** simülasyonu. Küçük bir kulüpten başlayıp taktik, oyuncu yetiştirme, transfer, finans ve akıllı yönetimle dünyanın en büyük kulüplerinden biri olmayı hedefler. Tek oyunculu, Türkçe arayüzlü, telefon + masaüstü tarayıcı.

> **Durum: Aşama 2 geliştirmesi.** Kapsam ve ilerleme için `docs/YOL_HARITASI.md` ile `PROGRESS.md` dosyalarına bakın.

## Temel ilkeler
- Derinlik menü sayısından değil, **kararların sahada ve kulübün geleceğindeki gerçek sonuçlarından** gelir (`docs/SISTEM_ILISKILERI.md`).
- Şampiyonluk yalnız iyi oyuncu almakla değil; doğru taktik + oyuncu yetiştirme + akıllı yönetimle gelir.
- Maç motoru bağımsız, saf ve deterministik bir modüldür (`docs/MAC_MOTORU.md`); maçlar 2D sahada oyuncu hareketleriyle izlenir, 3D yoktur.
- Her futbolcunun gizli karakteri vardır; rakip YZ taktiğini analiz eder; dünya 15-20 sezon boyunca oyuncusuz da yaşar.
- **Her şey kurgusaldır:** gerçek lig, kulüp, oyuncu, logo adı yoktur; isimler üretilir (`docs/TELIF.md`).

## Belgeler (`docs/`)
| Belge | İçerik |
|---|---|
| `BRIF.md` | Gurkan'ın tam brifi ve ek ilkeleri |
| `ARASTIRMA.md` | Tür araştırması (kaynaklı) |
| `KARSILASTIRMA.md` | Benzer oyunların mekanik karşılaştırması, eksik/geliştirilebilir sistemler |
| `TASARIM.md`, `TASARIM_KULUP.md` | Oyun tasarım belgesi: A–T sistemleri |
| `SISTEM_ILISKILERI.md` | Mermaid diyagramlar, karar→sonuç matrisi, senaryolar |
| `TAKTIK.md` | Taktik sistemi (en güçlü bölüm) |
| `OYUNCU_KARAKTERI.md` | Gizli karakter, moral, kimya, form, gelişim |
| `MAC_MOTORU.md`, `MAC_MOTORU_ELESTIRI.md` | Maç motoru matematiği ve eleştirisi |
| `DUNYA.md` | Kurgusal ülkeler, isim üretimi, YZ kulüpler |
| `MIMARI.md` | Teknoloji kararı, modül yapısı |
| `VERI_MODELI.md` | Veri modeli |
| `PERFORMANS_KAYIT.md` | Performans bütçesi, uzun dönem kayıt planı |
| `YOL_HARITASI.md`, `TEST_PLANI.md` | 10 aşamalı yol haritası ve test planı |
| `SOZLUK_ARAYUZ.md` | Nitelik sözlüğü, taktik↔motor arayüz eşlemesi (öneri; belgelere işlenecek) |
| `DENETIM.md`, `DENETIM_2.md` | Bağımsız (Codex) tasarım denetimleri; açık düzeltme paketleri |
| `DUZELTME_KAYDI_TEST.md` | Düzeltme turu kaydı (eski → yeni) |
| `TELIF.md` | Ad ve telif kuralları |

## Çalışma düzeni
Codex planlar ve denetler; Claude dar iş paketleriyle yazar; Mühendis koordine eder. Her aşama test kriterlidir, çalışan bozulmaz (`docs/YOL_HARITASI.md`). İlerleme: `PROGRESS.md`.

## Geliştirme

- `npm run dev` geliştirme sunucusunu başlatır.
- `npm run build` üretim derlemesini oluşturur; `npm run preview` derlemeyi sunar.
- `npm run typecheck` TypeScript denetimini, `npm test` testleri çalıştırır.
