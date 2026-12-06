import { describe, it } from 'vitest';
import { checkEloRows, runEloRow } from './eloBands';

/** ΔE = 100 ve 400 (0 ve 200: elo.test.ts). Bantlar: eloBands.ts. */
describe('Elo W/D/L — ΔE 100 ve 400 (K3/K11, satır başına 20 000 maç)', { timeout: 120_000 }, () => {
  it('ΔE=100: kabul bantları (S 0.60–0.64)', () => checkEloRows([runEloRow(100)]));
  it('ΔE=400: kabul bantları (zayıf %4–10, S 0.845–0.885)', () => checkEloRows([runEloRow(400)]));
});
