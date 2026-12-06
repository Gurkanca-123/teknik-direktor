import { describe, it } from 'vitest';
import { checkEloRows, runEloRow } from './eloBands';

/** ΔE = 0 ve 200 (100 ve 400: elo-b.test.ts; dosyalar paralel koşsun diye bölündü). Bantlar: eloBands.ts. */
describe('Elo W/D/L — ΔE 0 ve 200 (K3/K11, satır başına 20 000 maç)', { timeout: 120_000 }, () => {
  it('ΔE=0: kabul bantları', () => checkEloRows([runEloRow(0)]));
  it('ΔE=200: güçlü %60–63 ve S 0.705–0.73 (gevşetilmedi)', () => checkEloRows([runEloRow(200)]));
});
