import { describe, expect, it } from 'vitest';
import { POSITION_WEIGHT, ROLE_WEIGHTS } from '../../src/engine/match/calibration';
import { checkRoles } from './roleElo';

/** K3: tek oyuncunun TÜM rol nitelikleri 8→16 (G + şut ağacı, maç simülasyonu). Yöntem: roleElo.ts. */
describe('Tüm rol nitelikleri 8→16 — GK, DC, DL/DR, DM (K3: GK ≤ +50, saha ≤ +45)', { timeout: 120_000 }, () => {
  it('DR = DL ve MR = ML (aynı rol/pozisyon ağırlıkları → aynı sonuç)', () => {
    expect(ROLE_WEIGHTS.DR).toEqual(ROLE_WEIGHTS.DL);
    expect(ROLE_WEIGHTS.MR).toEqual(ROLE_WEIGHTS.ML);
    expect(POSITION_WEIGHT.DR).toBe(POSITION_WEIGHT.DL);
    expect(POSITION_WEIGHT.MR).toBe(POSITION_WEIGHT.ML);
  });
  it('GK, DC, DL, DM', () => checkRoles(['GK', 'DC', 'DL', 'DM']));
});
