import { describe, expect, it } from 'vitest';
import type { TacticsInput } from '../../src/engine/match/types';
import { fmt } from './helpers';
import { sFromXg, tacticMetrics, type TacticMetrics } from './tacticSweep';

/**
 * TEST_PLANI T1 / K10: kaydırıcı ±%25 duyarlılığı. Her kaydırıcı 0.375 / 0.50 / 0.625 noktalarında (pas uzunluğu
 * [−1,1] ölçeğinde −0.25 / 0 / +0.25), diğer her şey varsayılan; rakip nötr (kontra için önde hat + yüksek
 * hücum katılımı olan rakip, uzun top için yüksek preste rakip — o etkiler yalnız bu bağlamda vardır).
 *
 * Her kaydırıcı için:
 *  - DOĞRUDAN metrik(ler) üç noktada kesin monoton (beklenen yönde),
 *  - bedel metriği (varsa) de beklenen yönde (bedelsiz kaydırıcı yok, K5/K6),
 *  - aşırı değil: 0.375 → 0.625 beklenen skor değişimi |ΔS| ≤ 0.04 (calibration.ts TACTIC_EFFECTS notu).
 *    S, gerçek nitelikli beklenen gol oranından K3 modeliyle hesaplanır (düşük gürültü); gerçekleşen puan ortalaması
 *    yanında raporlanır.
 * Ortak tohumlar (aynı kaydırıcının üç noktası aynı tohum öneki) → farklar düşük gürültülü. Nokta başına 1500 maç.
 */
const N = 1500;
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
      for (const [kind, list] of [['doğrudan', spec.direct], ['bedel', spec.cost ?? []]] as const) {
        for (const metric of list) {
          const v = ms.map(metric.get);
          rows.push({ tür: kind, metrik: metric.name, yön: metric.dir > 0 ? '↑' : '↓', [`@${spec.points[0]}`]: fmt(v[0]!, 4), [`@${spec.points[1]}`]: fmt(v[1]!, 4), [`@${spec.points[2]}`]: fmt(v[2]!, 4) });
          expect(metric.dir * (v[1]! - v[0]!), `${spec.key} ${metric.name} ${spec.points[0]}→${spec.points[1]}`).toBeGreaterThan(0);
          expect(metric.dir * (v[2]! - v[1]!), `${spec.key} ${metric.name} ${spec.points[1]}→${spec.points[2]}`).toBeGreaterThan(0);
        }
      }
      const dS = sFromXg(ms[2]!) - sFromXg(ms[0]!);
      const dSraw = ms[2]!.s - ms[0]!.s;
      console.log(`T1 ${spec.key}`);
      console.table(rows);
      console.log(`  ΔS (${spec.points[0]}→${spec.points[2]}): beklenen-gol tabanlı ${dS >= 0 ? '+' : ''}${dS.toFixed(4)}, gerçekleşen puan ${dSraw >= 0 ? '+' : ''}${dSraw.toFixed(4)} (sınır |ΔS| ≤ 0.04)`);
      summary.push({ kaydirici: spec.key, dS: Number(dS.toFixed(4)), dSgercek: Number(dSraw.toFixed(4)) });
      expect(Math.abs(dS), `${spec.key} |ΔS|`).toBeLessThanOrEqual(0.04);
    });
  }
  it('özet', () => { console.table(summary); expect(summary.length).toBe(SLIDERS.length); });
});
