import { describe, expect, it } from 'vitest';
import type { TacticsInput } from '../../src/engine/match/types';
import { fmt } from './helpers';
import { pairedSE, sFromXg, tacticMetrics, type TacticMetrics } from './tacticSweep';

/**
 * TEST_PLANI T1 / K10: kaydırıcı ±%25 duyarlılığı. Her kaydırıcı 0.375 / 0.50 / 0.625 noktalarında (pas uzunluğu
 * [−1,1] ölçeğinde −0.25 / 0 / +0.25), diğer her şey varsayılan; rakip nötr (kontra için önde hat + yüksek
 * hücum katılımı olan rakip, uzun top için yüksek preste rakip — o etkiler yalnız bu bağlamda vardır).
 *
 * Her kaydırıcı için (TEST_PLANI §6.7 T1):
 *  (i) DOĞRUDAN metrik(ler) üç noktada kesin monoton (beklenen yönde) VE uç noktalar arası değişim 2 standart
 *      hatadan büyük: yön·(m(üst) − m(alt)) > 2·SE (T1-iii; SE eşli jackknife, tacticSweep.pairedSE);
 *      bedel metriği (varsa) de beklenen yönde (bedelsiz kaydırıcı yok, K5/K6).
 *  (ii) aşırı değil — GERÇEKLEŞEN puan etkisi ΔS = S(üst) − S(alt) (maç sonuçlarının puan ortalaması) üzerinden,
 *      iki standart hata koşuluyla: |ΔS_gerçek| + 2·SE(ΔS_gerçek) ≤ 0.04 (sınır gürültü payı dahil sağlanmalı);
 *      |ΔS_gerçek| > 0.06 "aşırı" alarmı ayrıca raporlanır. Beklenen-gol tabanlı ΔS (K3 modeli, düşük gürültü) EK
 *      koşuldur (|ΔS_xG| ≤ 0.04) ve tanı olarak raporlanır; tek başına geçiş ölçütü değildir.
 * Ortak tohumlar (aynı kaydırıcının üç noktası aynı tohum öneki) → farklar eşli, düşük gürültülü.
 * Nokta başına N maç (TEST_PLANI 10 000 ister; süre bütçesi için küçültüldü — 2SE koşulu örneklem gücünü hesaba katar).
 */
const N = 1500;
const S_LIMIT = 0.04;
const S_ALARM = 0.06;
type Metric = { name: string; get: (m: TacticMetrics) => number; dir: 1 | -1 };
interface SliderSpec { key: keyof TacticsInput; points: [number, number, number]; opp?: TacticsInput; direct: Metric[]; cost?: Metric[] }

const xgFor: Metric['get'] = (m) => m.xgFor;
const xgAgainst: Metric['get'] = (m) => m.xgAgainst;
const P: [number, number, number] = [0.375, 0.5, 0.625];

const SLIDERS: SliderSpec[] = [
  { key: 'attacking_commitment', points: P, direct: [{ name: 'λ atılan', get: (m) => m.lambdaFor, dir: 1 }, { name: 'xG atılan', get: xgFor, dir: 1 }], cost: [{ name: 'xG yenen', get: xgAgainst, dir: 1 }] },
  { key: 'tempo_intent', points: P, direct: [{ name: 'zincir/maç', get: (m) => m.chains, dir: 1 }, { name: 'λ atılan', get: (m) => m.lambdaFor, dir: 1 }], cost: [{ name: 'kondisyon 90', get: (m) => m.condition, dir: -1 }, { name: 'λ yenen', get: (m) => m.lambdaAgainst, dir: 1 }] },
  { key: 'press_intensity', points: P, direct: [{ name: 'yüksek kazanım', get: (m) => m.highRecoveries, dir: 1 }, { name: 'xG atılan', get: xgFor, dir: 1 }], cost: [{ name: 'kondisyon 90', get: (m) => m.condition, dir: -1 }, { name: 'faul', get: (m) => m.fouls, dir: 1 }] },
  { key: 'defensive_line_height', points: P, direct: [{ name: 'rakip ofsayt', get: (m) => m.oppOffsides, dir: 1 }, { name: 'λ atılan', get: (m) => m.lambdaFor, dir: 1 }], cost: [{ name: 'λ yenen', get: (m) => m.lambdaAgainst, dir: 1 }] },
  { key: 'attack_width', points: P, direct: [{ name: 'korner', get: (m) => m.corners, dir: 1 }], cost: [{ name: 'xG/şut', get: (m) => m.xgPerShot, dir: -1 }] },
  { key: 'possession_patience', points: P, direct: [{ name: 'topa sahip olma', get: (m) => m.possession, dir: 1 }, { name: 'xG/şut', get: (m) => m.xgPerShot, dir: 1 }, { name: 'λ yenen', get: (m) => m.lambdaAgainst, dir: -1 }], cost: [{ name: 'şut/maç', get: (m) => m.shots, dir: -1 }] },
  { key: 'pass_length_bias', points: [-0.25, 0, 0.25], opp: { press_intensity: 0.75 }, direct: [{ name: 'λ atılan (preste rakibe)', get: (m) => m.lambdaFor, dir: 1 }], cost: [{ name: 'topa sahip olma', get: (m) => m.possession, dir: -1 }] },
  { key: 'counterattack_intent', points: P, opp: { defensive_line_height: 0.75, attacking_commitment: 0.75 }, direct: [{ name: 'λ atılan (önde hatlı rakibe)', get: (m) => m.lambdaFor, dir: 1 }, { name: 'xG atılan', get: xgFor, dir: 1 }] },
  { key: 'challenge_intensity', points: P, direct: [{ name: 'faul', get: (m) => m.fouls, dir: 1 }, { name: 'λ yenen', get: (m) => m.lambdaAgainst, dir: -1 }] },
];

describe('T1 kaydırıcı ±%25 duyarlılığı (monoton, doğrudan, aşırı değil)', { timeout: 120_000 }, () => {
  const summary: Record<string, string | number>[] = [];
  for (const spec of SLIDERS) {
    it(`${spec.key}`, () => {
      const ms = spec.points.map((v) => tacticMetrics({ [spec.key]: v }, spec.opp ?? {}, N, `t1:${spec.key}`));
      const rows: Record<string, string>[] = [];
      const lo = ms[0]!; const hi = ms[2]!;
      const directChecks: { name: string; delta: number; se: number }[] = [];
      for (const [kind, list] of [['doğrudan', spec.direct], ['bedel', spec.cost ?? []]] as const) {
        for (const metric of list) {
          const v = ms.map(metric.get);
          const delta = metric.dir * (v[2]! - v[0]!);
          const se = pairedSE(lo, hi, (a, b) => metric.get(b) - metric.get(a));
          rows.push({
            tür: kind, metrik: metric.name, yön: metric.dir > 0 ? '↑' : '↓', [`@${spec.points[0]}`]: fmt(v[0]!, 4), [`@${spec.points[1]}`]: fmt(v[1]!, 4), [`@${spec.points[2]}`]: fmt(v[2]!, 4),
            'Δ/SE': se > 1e-9 * Math.max(1, Math.abs(v[0]!)) ? fmt(delta / se, 1) : '∞ (deterministik)',
          });
          expect(metric.dir * (v[1]! - v[0]!), `${spec.key} ${metric.name} ${spec.points[0]}→${spec.points[1]}`).toBeGreaterThan(0);
          expect(metric.dir * (v[2]! - v[1]!), `${spec.key} ${metric.name} ${spec.points[1]}→${spec.points[2]}`).toBeGreaterThan(0);
          if (kind === 'doğrudan') directChecks.push({ name: metric.name, delta, se });
        }
      }
      const dSxg = sFromXg(hi) - sFromXg(lo);
      const dS = hi.s - lo.s;
      const seS = pairedSE(lo, hi, (a, b) => b.s - a.s);
      const sign = (x: number): string => (x >= 0 ? '+' : '') + x.toFixed(4);
      console.log(`T1 ${spec.key}`);
      console.table(rows);
      console.log(`  ΔS gerçekleşen (${spec.points[0]}→${spec.points[2]}): ${sign(dS)} ± ${seS.toFixed(4)} → |ΔS|+2SE = ${(Math.abs(dS) + 2 * seS).toFixed(4)} (sınır ${S_LIMIT}); beklenen-gol tabanlı ${sign(dSxg)}`);
      if (Math.abs(dS) > S_ALARM) console.error(`ALARM: ${spec.key} |ΔS_gerçek| ${Math.abs(dS).toFixed(4)} > ${S_ALARM} (aşırı)`);
      summary.push({ kaydirici: spec.key, 'ΔS gerçek': Number(dS.toFixed(4)), SE: Number(seS.toFixed(4)), '|ΔS|+2SE': Number((Math.abs(dS) + 2 * seS).toFixed(4)), 'ΔS xG': Number(dSxg.toFixed(4)) });
      // (i) T1-iii: doğrudan ölçüdeki değişim 2 standart hatadan büyük.
      for (const c of directChecks) expect(c.delta, `${spec.key} ${c.name}: Δ > 2·SE (SE ${c.se.toFixed(5)})`).toBeGreaterThan(2 * c.se);
      // (ii) gerçekleşen puan etkisi, iki standart hata payıyla sınır içinde.
      expect(Math.abs(dS) + 2 * seS, `${spec.key} |ΔS_gerçek| + 2·SE`).toBeLessThanOrEqual(S_LIMIT);
      expect(Math.abs(dSxg), `${spec.key} |ΔS_xG| (ek koşul)`).toBeLessThanOrEqual(S_LIMIT);
    });
  }
  it('özet', () => { console.table(summary); expect(summary.length).toBe(SLIDERS.length); });
});
