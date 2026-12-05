# Araştırma: Futbol Menajerlik Türü

> Tarih: 6 Aralık 2026. Amaç: türün oynanış dinamiklerini, neyin sevildiğini ve neyin sıkıcı bulunduğunu çıkarmak.
> Kural: Başka oyunların **mekanikleri ve hissi** referans alınır; **görsel, kod, metin ve gerçek adlar alınmaz** (bkz. `TELIF.md`).
> Linkler arama sırasında okunan sayfalardır; sayısal değerler oyun sürümüne göre değişir, burada yön gösterici olarak kullanılır.

## 1. Maç motoru

**Football Manager (FM):**
- Her aksiyon bir karardır: oyuncunun konumu, nitelikleri, mental durumu, taktik talimatlar ve risk/ödül olasılığı birlikte belirler.
- **Mentalite** 1–20 arası bir ölçek gibi düşünülür; baskı yoğunluğu, savunma hattı, tempo, genişlik, direktlik ve zaman geçirmeyi "kaputun altında" ayarlar.
- **Roller ve görevler:** Hücum / Destek / Savunma görevi, rolün riskini ve hareketini değiştirir. Nitelikleri role uymayan oyuncuda verim azalır.
- **Takım akışkanlığı (fluidity):** görev dağılımından çıkar. 7 hücum + 3 savunma görevi "çok katı" bir yapı verir; destek görevleri akışkanlığı artırır.
- **Takım talimatları** (hücum genişliği, tempo, pas direktliği, pres, savunma hattı, final üçüncüsü) ve **oyuncu talimatları** kaydırıcı mantığıyla çalışır.
- FM26'da taktik "topa sahipken / topsuzken" ayrıldı; oyuncular çok sevdi, ama maç motorunu "aynı şey, yeni boya" bulanlar da var.
- Roller takım arkadaşlarının kararını da etkiler; roller tek başına koşan senaryolar değildir.
- **Duran toplar:** köşe ve serbest vuruş için en fazla 3 rutin, her birine sıklık verilir, roller (hava tehdidi, kutu tehdidi, geri dönüş savunmacısı, yaratıcı) en uygun oyuncuyla otomatik dolar.
- **Maç içi:** değişiklik, taktik değişikliği, yaklaşık 10 dakika etkili dakika-kenarı bağırışları, devre arası konuşması.

Kaynaklar:
- https://community.sports-interactive.com/sigames-manual/football-manager-2024/tactics-r4960/
- https://community.sports-interactive.com/sigames-manual/football-manager-2024/playing-a-match-r4966/
- https://fmultimate.com/fm26-match-engine-masterclass/
- https://fm-arena.com/threads/inside-the-fm27-match-engine-how-it-actually-works.140/page-2
- https://community.sports-interactive.com/forums/topic/320512-tricking-the-wizard-%E2%80%93-guide-for-understanding-the-tactical-creator-dynamics/
- https://www.fmscout.com/a-fm24-set-pieces-guide.html
- https://www.passion4fm.com/how-to-use-touchline-shouts-in-football-manager/

**Hattrick (haftalık, sektör karşılaştırmalı model):**
- 8 beceri: dayanıklılık, oyun kurma, golcülük, kanat, kalecilik, pas, savunma, duran top.
- Maç **orta saha egemenliği** ile başlar (topa sahip olma); sonra her sektör saldırısı rakibin karşı sektör savunmasıyla karşılaştırılır; merkez saldırıları en sık gelir.
- Özel taktikler: pres, kontra atak, uzun şut, yaratıcı oyun. Takım ruhu orta sahayı, özgüven hücumu etkiler.
- Gelirler: bilet, sponsor, oyuncu satışı, ödül. Giderler: maaş, stadyum bakımı, personel, transfer.

Kaynaklar:
- https://wiki.hattrick.org/wiki/Rules
- https://wiki.hattrick.org/wiki/Attack
- https://wiki.hattrick.org/wiki/Tactics
- https://wiki.hattrick.org/wiki/Training
- https://wiki.hattrick.org/wiki/Team_Spirit

**Top Eleven / Soccer Manager / We Are Football:**
- Top Eleven'de metin modu aynı sunucu simülasyonunun yorum görünümüdür; 3D yalnızca sunumdur. Ayrı bir simülasyon yoktur. Bu, bizim "metin + istatistik akışı" yaklaşımımızı destekler.
- Soccer Manager tek oyunculu, reklam destekli, hafif bir yönetim oyunudur.
- We Are Football (Anstoss ekibi) lisanssız, derin kulüp kurma, oyuncu psikolojisi, antrenman ve metin yorumuna sahiptir; bizim için en yakın "ruh" referansıdır.

Kaynaklar:
- https://sga.rs/en/news/13-years-of-top-eleven-from-text-matches-to-a-3d-football-engine/
- https://www.manageroffootball.com/blog/fm-mobile-vs-top-eleven-vs-soccer-manager/
- https://stadt-bremerhaven.de/we-are-football-der-neue-fussball-manager-der-anstoss-macher/

**Bağımsız maç modeli yaklaşımları (kendi motorumuz için):**
- Katmanlı model: bölge savaşından şans sayısı → şut kalitesi (xG) → Poisson ile gol. Güçlü-zayıf farkı sıkıştırılmalı ki küçük takım şans bulsun.
- Dakika-dakika olay motoru: Def/Mid/Att bölgeleri arasında topa sahip olma, şutun geliş yolu, kutu içi sonuç.
- Düşük skorlar için Dixon-Coles düzeltmesi (rho).

Kaynaklar:
- https://worldleaguemanager.com/help/how-matches-work
- https://solodevstack.com/blog/world-11-expected-goals-match-model
- https://docs.rs/fforge-core/latest/fforge_core/match_engine/index.html
- https://socceraction.readthedocs.io/en/latest/documentation/valuing_actions/xT.html

## 2. Antrenman ve oyuncu gelişimi

- **CA/PA:** Mevcut yetenek (CA) potansiyele (PA) doğru yükselir; PA sert tavandır (bazı sürümlerde kırılma/aksilik tavanı oynatır). Yaşlanınca CA düşer.
- **Yaş eğrisi:** Fiziksel nitelikler ~24'e kadar gelişir ve ilk onlar düşer; mental nitelikler geç yükselir, 24'ten sonra bile artar ve yavaş düşer; teknik nitelikler uzun korunur; çeviklik/dripling teknikten hızlı düşer.
- **18 yaş altı:** antrenman kalitesi en önemlisi. **18+:** uygun seviyede maç tecrübesi antrenmandan önemlidir (kiralık gönderme mantığı).
- **Yük yönetimi:** genel yoğunluk, bireysel antrenman, dinlenme günleri, maç hazırlığı antrenmanı birbirini dengeler. Aşırı yük yorgunluk, "bıkkınlık" (jadedness) ve sakatlık doğurur; sık sakatlık sakatlık yatkınlığını kötüleştirir. Profesyonellik kişiliği yükü kaldırmayı etkiler.
- **Gençlik:** gençlik alımı kalitesi tesis + genç antrenörlük + gençlik scoutluğuna bağlı; antrenman tesisleri gençler takıma girdikten sonraki gelişimi etkiler.
- Tasarım dersi: topluluk, antrenmanın **angarya** (her blok ayrı kurulum, kopyala-yapıştır yok) ve bazı antrenman türlerinin söylediğini yapmamasından şikâyetçi. Bizde: haftalık şablon + "asistana devret" seçeneği.

Kaynaklar:
- https://www.passion4fm.com/football-manager-youth-development-guide/
- https://www.guidetofm.com/squad/development/2/
- https://community.sports-interactive.com/forums/topic/172277-guide-to-attributes-player-development-and-the-effect-of-training/
- https://fm-worlds.com/guide/squad-development
- https://fm-base.co.uk/threads/the-complete-ca-pa-thread.78964/
- https://www.footballmanager.com/the-dugout/developing-and-maximising-your-youth-intakes-fm26

## 3. Scout, transfer, sözleşme

- **Bilgi seviyesi / maskeleme:** düşük bilgide nitelikler aralık (ör. pas 8–16) görünür ya da hiç görünmez; tekrar izlemeyle daralır; gizli nitelikler, sakatlık yatkınlığı sonra açılır. CM 01/02'nin sevilme nedenlerinden biri bu bilgi asimetrisidir.
- **Scout raporu:** A–E tavsiye notu; yıldız puanı **kulübünün kadrosuna göre göreli**dir, mutlak değil.
- **İşe alım odağı:** pozisyon, yaş aralığı, 1-2 kilit nitelik, maaş tavanı verilir; scout aday listesi getirir.
- **Pazarlık:** önce menajerle görüşme (ilgi, maaş beklentisi, koşullar); maaş, imza parası, menajer payı, performans primleri, taksit, satış payı, serbest kalma bedeli.
- **Şikâyetler:** yapay zekâ transferleri zayıf (bankaya pahalı oyuncu doldurma, genç oynatmama); scout sistemi bazılarına göre iyi değil; sözleşme yenileme angaryası.
- Çekici bulunan: wonderkid bul-geliştir-sat döngüsü; transfer pazarlığı.

Kaynaklar:
- https://www.passion4fm.com/how-to-scout-for-players-in-football-manager/
- https://community.sports-interactive.com/sigames-manual/football-manager-2024/transfers-recruitment-and-scouting-r4962/
- https://fmdossier.dev/guides/reading-a-scout-report
- https://footballmanagers27.wiki/guides/fm27-scouting
- https://community.sports-interactive.com/forums/topic/583592-best-fm/

## 4. Finans

- **Transfer bütçesi:** tek seferlik ücret havuzu. **Maaş bütçesi:** haftalık, her sözleşme haftasında tekrar eden yük; kulübün sağlığını belirleyen budur. "Ucuz ücret + yüksek maaş" çoğu zaman pahalıdır.
- Bütçe, kasadaki para değil, yönetimin izin verdiği harcama sınırıdır; projeksiyon gelire, bakiyeye ve yönetim güvenine dayanır. Kulüp para durumu **bakiye**dir.
- **Gelirler:** maç günü (bilet, kombine), yayın (lig sabit + başarıya bağlı pay), ödül (lig sırası, kupa), sponsor, ürün satışı, oyuncu satışı. Bazı gelirler aylık, bazıları sezon sonu toplu gelir; aylık zarar normaldir, önemli olan sezon projeksiyonu.
- **Giderler:** maaşlar (oyuncu + personel), transfer ücretleri, tesis, scout, stadyum bakımı.
- Yönetimden ek bütçe istemek: kötü seri veya reddedilen istek sonrası güveni düşürür; iyi seri / kupa / satış sonrası kabul olasılığı artar.
- **Şikâyet:** yayın parası ile başarı arasındaki bağ küçük liglerin itibar kazanmasını zorlaştırır (zenginin daha zengin olması). Bizde ekonomi denge testiyle (rekabet dengesi) denetlenecek.

Kaynaklar:
- https://footballgpt.co/fm/fm27/finances
- https://footballgpt.co/fm/fm-finances
- https://community.sports-interactive.com/forums/topic/433072-finances-high-level-explanation/
- https://community.sports-interactive.com/forums/topic/593742-how-are-budgets-calculated/
- https://www.fmscout.com/finances.htm
- https://www.reddit.com/r/footballmanagergames/comments/56126v/what_are_the_most_boring_elements_of_fm/

## 5. Moral, kimya, basın, yönetim

- Moral: oynama süresi beklentisi, performans, övgü/eleştiri, söz verme (tutulursa güven, bozulursa öfke), takım toplantıları.
- **Takım uyumu:** aynı oyuncular birlikte oynadıkça artar; transferle ve rotasyonla düşer.
- **Hiyerarşi:** takım liderleri ve etkili oyuncular mutsuzsa soyunma odasına yayılır.
- Basın toplantısı: moral ve medya ilişkisini etkiler. Birçok oyuncu ayrı "basın ekranını" angarya buluyor → bizde **hızlı yanıt** (gelen kutusunda tek tık).
- **Yönetim kurulu:** hedefler (zorunlu / tercih edilen); zorunlu hedef kaçırılırsa ültimatom veya kovulma; tesis ve bütçe talepleri.
- **Tesisler:** gençlik tesisi, antrenman tesisi, genç antrenörlük, gençlik scoutluğu; yükseltme talebi yönetimden.

Kaynaklar:
- https://www.neoseeker.com/football-manager-2022/guides/Squad_Dynamics
- https://www.redbull.com/ca-en/football-manager-2020-dynamic-tips-guide
- https://fullerfm.com/2023/01/05/player-interactions-in-football-manager/
- https://gamerant.com/football-manager-22-team-dynamics-guide/
- https://sortitoutsi.net/content/76097/fm26-club-philosophy-guide
- https://www.fmscout.com/confidence.htm

## 6. Neyi seviyorlar, neyi sıkıcı buluyorlar

**Çekici:**
- Sade ama derin çekirdek döngü: oyuncu al → taktik kur → oyna → tekrarla (CM 01/02 klasiği). Tasarım dersi: her özelliği ekleme, **sade ve düşük sürtünmeli döngüyü** koru; bilgi eksikliğinden doğan keşfi sakla.
- Transfer pazarlığı, oyuncu gelişimi, scout keşfi, taktik kontrolü; wonderkid hikâyeleri.
- Uzun dönem: kendi akademisinden çıkan oyuncu, kupa serisi, kulübü yükseltmek.

**Sıkıcı / sinir bozucu:**
- Tekrar eden maç sonuçları (aynı gol kalıpları, direğe çarpan şutlar, kalecilerin hep 7+ alması) ve "maça etkim yok" hissi.
- Maçlar arası boşluk, araya giren personel sözleşmesi yenileme ve antrenman kurulumu.
- Zayıf yapay zekâ yöneticileri; transfer pazarında anlamsız davranış.
- Arayüz karmaşası ve eksik bilgi; FM26'da topluluk puanı ciddi düştü (Metacritic kullanıcı 3.0; yine de taktik sistemi övülüyor).
- Küçük liglerin para yüzünden asla yükselememesi.

**Bizim için çıkarım:**
1. Taktiğin sonuca **ölçülebilir ve açıklanabilir** etkisi olmalı (maç sonrası "neden böyle oldu" raporu).
2. Maç motoru çeşitli gol/şut kalıpları üretmeli; kalibrasyon testleri şart.
3. Angaryaları (antrenman, sözleşme, basın) şablon, toplu işlem ve asistana devirle azalt.
4. Bilgi maskelemesi ve scout ilerlemesi keşif hissi verir.
5. Ekonomi dengesi (iflas, enflasyon, rekabet) bot simülasyonlarıyla sürekli ölçülür.

Kaynaklar:
- https://steamcommunity.com/app/3551340/reviews/?browsefilter=toprated
- https://www.metacritic.com/game/football-manager-26/user-reviews/?platform=pc
- https://www.reddit.com/r/footballmanagergames/comments/1qp5ogr/ignoring_the_ui_what_are_your_opinions_on_the/
- https://www.reddit.com/r/footballmanagergames/comments/56126v/what_are_the_most_boring_elements_of_fm/
- https://community.sports-interactive.com/forums/topic/583592-best-fm/
- https://www.nytimes.com/athletic/2876413/2021/10/12/championship-manager-01-02-revisiting-an-old-friend-two-decades-on/
- https://retrododo.com/how-championship-manager-created-a-legacy/
- https://www.digitalspy.com/videogames/retro-gaming/a582310/championship-manager-season-0102-retrospective-an-undying-classic/

## 7. Sınırlar

- Bu belge web arama özetlerine ve okunan alıntılara dayanır; formüller oyunların gizli kodudur ve bilinmez. Sayısal modelimiz **kendi tasarımımızdır** (`TASARIM.md`) ve denge testleriyle kalibre edilir.
- FM27/FM26 sayfaları gelecekteki/yeni sürüm tartışmalarıdır; doğruluk ve sürüm değişkenliği için sadece genel mekanik fikirleri kullanıldı.
