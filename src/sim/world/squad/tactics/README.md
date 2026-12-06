# Taktik kataloğu ve motor köprüsü

`roles.ts` V0.1'in 14 rolünü `TAKTIK.md` §4.2 ile ve K3 `ROLE_WEIGHTS` mevki anahtarlarıyla eşler.
Her diziliş yuvası bir role sahiptir; kaleci rolü kaleci yuvasında, saha rolleri katalogdaki
mevkilerinde doğrulanır. Paket doğrulayıcısı bilinmeyen rolü ve bilinmeyen talimat anahtarını reddeder.

## Motoru olan takım ayarları

| Paket alanı | Motor alanı | Dönüşüm |
|---|---|---|
| `possession_patience` | `possession_patience` | `raw / 100` |
| `pass_length_bias` | `pass_length_bias` | `(raw - 50) / 50` |
| `tempo_intent` | `tempo_intent` | `raw / 100` |
| `attack_width` | `attack_width` | `raw / 100` |
| `press_intensity` | `press_intensity` | `raw / 100` |
| `defensive_line_height` | `defensive_line_height` | `raw / 100` |
| `attacking_commitment` | `attacking_commitment` | `raw / 100` |
| `counterattack_intent` | `counterattack_intent` | `raw / 100` |
| `challenge_intensity` | `challenge_intensity` | `raw / 100` |

## Katalogda olup bu hızlı motorda karşılığı bulunmayanlar

| `TAKTIK.md` alanı | Durum | Bu paketteki davranış |
|---|---|---|
| `transition_speed`, `transition_control` | `TacticsInput` karşılığı yok | V0.1 paket alanı olarak kabul edilmez |
| `wing_route_bias`, `central_attack_bias`, `offside_trap_intent` | `TacticsInput` karşılığı yok | V0.1 paket alanı olarak kabul edilmez |
| `time_waste_intent`, `marking_scheme`, `opponent_marking` | Hızlı motor karşılığı yok | V0.1 paket alanı olarak kabul edilmez |
| `transition_risk`, `block_height`, `block_width`, `press_triggers` | Hızlı motor karşılığı yok | V0.1 paket alanı olarak kabul edilmez |
| `challenge_risk`, `goal_kick_route`, `throw_in_intent` | Hızlı motor karşılığı yok | V0.1 paket alanı olarak kabul edilmez |

Paket planındaki 10 ayar şartı ile `TAKTIK.md`'de açık V0.1 alt kümesinin bulunmaması
çözümlenmemiştir. Şu an motorda tekil karşılığı olan dokuz talimat saklanır ve uygulanır.
Onuncu talimatı tahmin ederek mevcut motor alanına bağlamak aynı ayarı iki kez uygulayacağı için
bilinçli olarak yapılmadı. Bu eşleme A4-03'ün kabul kapısının açık kaldığı anlamına gelir.
