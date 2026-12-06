import { modelOutcome, simulateMatch } from '../../src/engine/match';
import type { TacticsInput } from '../../src/engine/match/types';
import { makeTeam, neutral } from './helpers';

/** Takım 0 (incelenen) ve rakibinin bir taktik ayarı altında maç başı ortalama doğrudan metrikleri. */
export interface TacticMetrics {
  n: number;
  /** Gerçek nitelikli beklenen gol (diagnostics.expectedGoals): atılan / yenen. */
  xgFor: number; xgAgainst: number;
  goalsFor: number; goalsAgainst: number;
  /** Puan ortalaması (G 1, B 0.5). */
  s: number;
  shots: number; xgPerShot: number; chains: number; corners: number; fouls: number; highRecoveries: number;
  possession: number; oppOffsides: number;
  /** 90 dk oynayan saha oyuncularının maç sonu kondisyonu ortalaması. */
  condition: number;
  /** Maç başı λ tanısı (gamma öncesi, statik taktik ofsetleri dahil). */
  lambdaFor: number; lambdaAgainst: number;
}

/**
 * `n` maç, nötr saha, incelenen takım ev tarafında (h = 0 olduğundan taraf yanlılığı yok). Tohumlar `seedPrefix:i`:
 * aynı önek farklı ayarlarda kullanılınca ortak rastgele sayılar (gamma çarpanları, ε) paylaşılır.
 */
export function tacticMetrics(own: TacticsInput, opp: TacticsInput, n: number, seedPrefix: string): TacticMetrics {
  const home = makeTeam('T', 10.5, { tactics: own });
  const away = makeTeam('O', 10.5, { tactics: opp });
  const m: TacticMetrics = { n, xgFor: 0, xgAgainst: 0, goalsFor: 0, goalsAgainst: 0, s: 0, shots: 0, xgPerShot: 0, chains: 0, corners: 0, fouls: 0, highRecoveries: 0, possession: 0, oppOffsides: 0, condition: 0, lambdaFor: 0, lambdaAgainst: 0 };
  let xgStat = 0; let condSum = 0; let condN = 0;
  for (let i = 0; i < n; i += 1) {
    const out = simulateMatch({ matchId: `${seedPrefix}-${i}`, seed: `${seedPrefix}:${i}`, homeTeam: home, awayTeam: away, environment: neutral });
    const [t, o] = out.teamStats;
    m.xgFor += out.diagnostics.expectedGoals[0]; m.xgAgainst += out.diagnostics.expectedGoals[1];
    m.goalsFor += t.goals; m.goalsAgainst += o.goals;
    m.s += t.goals > o.goals ? 1 : t.goals === o.goals ? 0.5 : 0;
    m.shots += t.shots; xgStat += t.xg; m.chains += t.chains + o.chains; m.corners += t.corners; m.fouls += t.fouls;
    m.highRecoveries += t.highRecoveries; m.possession += t.possession; m.oppOffsides += o.offsides;
    m.lambdaFor += out.diagnostics.lambda[0]; m.lambdaAgainst += out.diagnostics.lambda[1];
    for (const f of out.fatigue) {
      if (f.team !== 0 || f.index === 0) continue;
      const ps = out.playerStats.find((p) => p.team === 0 && p.index === f.index);
      if (!ps || ps.minutes < 90) continue;
      condSum += f.conditionEnd; condN += 1;
    }
  }
  m.xgPerShot = xgStat / m.shots;
  for (const key of Object.keys(m) as (keyof TacticMetrics)[]) if (key !== 'n' && key !== 'xgPerShot') m[key] /= n;
  m.condition = condSum / Math.max(1, condN);
  return m;
}

/** Beklenen gol oranından K3 modeliyle beklenen skor (düşük gürültülü S tahmini). */
export const sFromXg = (m: TacticMetrics): number => modelOutcome(Math.log(m.xgFor / m.xgAgainst) / 0.0045, 0).expectedScore;
