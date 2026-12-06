import { modelOutcome, simulateMatch } from '../../src/engine/match';
import type { TacticsInput } from '../../src/engine/match/types';
import { makeTeam, neutral } from './helpers';

/** Takım 0 (incelenen) ve rakibinin bir taktik ayarı altında maç başı ortalama doğrudan metrikleri. */
export interface TacticMetrics {
  n: number;
  /** Gerçek nitelikli beklenen gol (diagnostics.expectedGoals): atılan / yenen. */
  xgFor: number; xgAgainst: number;
  goalsFor: number; goalsAgainst: number;
  /** Gerçekleşen puan ortalaması (G 1, B 0.5). */
  s: number;
  shots: number; xgPerShot: number; chains: number; corners: number; fouls: number; highRecoveries: number;
  possession: number; oppOffsides: number;
  /** 90 dk oynayan saha oyuncularının maç sonu kondisyonu ortalaması. */
  condition: number;
  /** Maç başı λ tanısı (gamma öncesi, statik taktik ofsetleri dahil). */
  lambdaFor: number; lambdaAgainst: number;
}

/** Ham toplamlar (bölünmemiş); jackknife için parti başına tutulur. */
interface TacticSums { m: TacticMetrics; xgStat: number; condSum: number; condN: number }

/** Sonuç: toplam metrikler + parti toplamları (eşli SE için; aynı `seedPrefix` ve `n` → aynı partiler, aynı tohumlar). */
export interface TacticRun extends TacticMetrics { batches: TacticSums[] }

/** Jackknife parti sayısı (n bunun katı olmalı değil; maç i → parti i mod B). */
export const JK_BATCHES = 20;

const SUM_KEYS = ['n', 'xgFor', 'xgAgainst', 'goalsFor', 'goalsAgainst', 's', 'shots', 'chains', 'corners', 'fouls', 'highRecoveries', 'possession', 'oppOffsides', 'lambdaFor', 'lambdaAgainst'] as const;

const zeroMetrics = (): TacticMetrics => ({ n: 0, xgFor: 0, xgAgainst: 0, goalsFor: 0, goalsAgainst: 0, s: 0, shots: 0, xgPerShot: 0, chains: 0, corners: 0, fouls: 0, highRecoveries: 0, possession: 0, oppOffsides: 0, condition: 0, lambdaFor: 0, lambdaAgainst: 0 });
const zeroSums = (): TacticSums => ({ m: zeroMetrics(), xgStat: 0, condSum: 0, condN: 0 });

function accumulate(acc: TacticSums, x: TacticSums, sign: 1 | -1): void {
  for (const k of SUM_KEYS) acc.m[k] += sign * x.m[k];
  acc.xgStat += sign * x.xgStat; acc.condSum += sign * x.condSum; acc.condN += sign * x.condN;
}

function finalize(t: TacticSums): TacticMetrics {
  const m = { ...t.m };
  for (const k of SUM_KEYS) if (k !== 'n') m[k] /= t.m.n;
  m.xgPerShot = t.xgStat / t.m.shots;
  m.condition = t.condSum / Math.max(1, t.condN);
  return m;
}

/**
 * `n` maç, nötr saha, incelenen takım ev tarafında (h = 0 olduğundan taraf yanlılığı yok). Tohumlar `seedPrefix:i`:
 * aynı önek farklı ayarlarda kullanılınca ortak rastgele sayılar (gamma çarpanları, ε) paylaşılır.
 */
export function tacticMetrics(own: TacticsInput, opp: TacticsInput, n: number, seedPrefix: string): TacticRun {
  const home = makeTeam('T', 10.5, { tactics: own });
  const away = makeTeam('O', 10.5, { tactics: opp });
  const batches = Array.from({ length: JK_BATCHES }, zeroSums);
  for (let i = 0; i < n; i += 1) {
    const out = simulateMatch({ matchId: `${seedPrefix}-${i}`, seed: `${seedPrefix}:${i}`, homeTeam: home, awayTeam: away, environment: neutral });
    const [t, o] = out.teamStats;
    const b = batches[i % JK_BATCHES]!; const m = b.m;
    m.n += 1;
    m.xgFor += out.diagnostics.expectedGoals[0]; m.xgAgainst += out.diagnostics.expectedGoals[1];
    m.goalsFor += t.goals; m.goalsAgainst += o.goals;
    m.s += t.goals > o.goals ? 1 : t.goals === o.goals ? 0.5 : 0;
    m.shots += t.shots; b.xgStat += t.xg; m.chains += t.chains + o.chains; m.corners += t.corners; m.fouls += t.fouls;
    m.highRecoveries += t.highRecoveries; m.possession += t.possession; m.oppOffsides += o.offsides;
    m.lambdaFor += out.diagnostics.lambda[0]; m.lambdaAgainst += out.diagnostics.lambda[1];
    for (const f of out.fatigue) {
      if (f.team !== 0 || f.index === 0) continue;
      const ps = out.playerStats.find((p) => p.team === 0 && p.index === f.index);
      if (!ps || ps.minutes < 90) continue;
      b.condSum += f.conditionEnd; b.condN += 1;
    }
  }
  const total = zeroSums();
  for (const b of batches) accumulate(total, b, 1);
  return { ...finalize(total), batches };
}

/**
 * Eşli (aynı tohumlu) koşulardan hesaplanan bir istatistiğin jackknife standart hatası ("bir parti çıkar").
 * `stat(a, b)` iki ayarın metriklerinden tek sayı üretir (ör. ΔS = b.s − a.s); eşli örneklem korelasyonu SE'ye dahildir.
 */
export function pairedSE(a: TacticRun, b: TacticRun, stat: (a: TacticMetrics, b: TacticMetrics) => number): number {
  return jackknifeSE([a, b], (ms) => stat(ms[0]!, ms[1]!));
}

/** Aynı tohum kümesini paylaşan çok sayıda koşu üzerinde tanımlı istatistiğin jackknife SE'si (ör. T2 satır ortalaması, maximin). */
export function jackknifeSE(runs: readonly TacticRun[], stat: (ms: TacticMetrics[]) => number): number {
  const B = runs[0]!.batches.length;
  if (runs.some((r) => r.batches.length !== B)) throw new Error('jackknifeSE: parti sayıları farklı');
  const totals = runs.map((r) => { const t = zeroSums(); for (const x of r.batches) accumulate(t, x, 1); return t; });
  const vals: number[] = [];
  for (let k = 0; k < B; k += 1) {
    vals.push(stat(runs.map((r, j) => { const l = zeroSums(); accumulate(l, totals[j]!, 1); accumulate(l, r.batches[k]!, -1); return finalize(l); })));
  }
  const mean = vals.reduce((s, v) => s + v, 0) / B;
  return Math.sqrt(((B - 1) / B) * vals.reduce((s, v) => s + (v - mean) ** 2, 0));
}

/** Beklenen gol oranından K3 modeliyle beklenen skor (düşük gürültülü S tahmini; tanı, tek geçiş ölçütü DEĞİL). */
export const sFromXg = (m: TacticMetrics): number => modelOutcome(Math.log(m.xgFor / m.xgAgainst) / 0.0045, 0).expectedScore;
