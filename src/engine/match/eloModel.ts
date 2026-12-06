/**
 * K3 hedef modeli (analitik): ln(λ_g/λ_z) = 0.0045·ΔE + h, λ_g + λ_z = toplam, gol ~ negatif binom (σ_m).
 * Motor golü buradan ÇEKMEZ; bu fonksiyonlar kalibrasyon testlerinde hedef eğri ve
 * S → ΔE geri dönüşümü (TEST_PLANI T4: klasik Elo formülü DEĞİL, model eğrisinin tersi) içindir.
 */
import { ELO_BRIDGE } from './calibration';

function negBinPmf(lambda: number, k: number, maxGoals: number): Float64Array {
  const out = new Float64Array(maxGoals + 1);
  const p = k / (k + lambda);
  let value = Math.pow(p, k);
  out[0] = value;
  for (let n = 1; n <= maxGoals; n += 1) {
    value *= ((n - 1 + k) / n) * (1 - p);
    out[n] = value;
  }
  return out;
}

export interface OutcomeProbabilities { win: number; draw: number; loss: number; expectedScore: number }

export function modelOutcome(deltaElo: number, h = 0, totalGoals: number = ELO_BRIDGE.leagueTotalGoals, sigma: number = ELO_BRIDGE.gammaSigma): OutcomeProbabilities {
  const r = ELO_BRIDGE.lnRatioPerElo * deltaElo + h;
  const share = 1 / (1 + Math.exp(-r));
  const k = 1 / (sigma * sigma);
  const a = negBinPmf(totalGoals * share, k, 25);
  const b = negBinPmf(totalGoals * (1 - share), k, 25);
  let win = 0; let draw = 0; let loss = 0;
  for (let i = 0; i <= 25; i += 1) for (let j = 0; j <= 25; j += 1) {
    const pr = a[i]! * b[j]!;
    if (i > j) win += pr; else if (i === j) draw += pr; else loss += pr;
  }
  const total = win + draw + loss;
  win /= total; draw /= total; loss /= total;
  return { win, draw, loss, expectedScore: win + draw / 2 };
}

/** Beklenen skor S → ΔE (model eğrisinin tersi, ikiye bölme). */
export function eloFromExpectedScore(score: number, totalGoals: number = ELO_BRIDGE.leagueTotalGoals): number {
  let lo = -1200; let hi = 1200;
  for (let i = 0; i < 60; i += 1) {
    const mid = (lo + hi) / 2;
    if (modelOutcome(mid, 0, totalGoals).expectedScore < score) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}
