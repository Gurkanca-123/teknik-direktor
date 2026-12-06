import { describe, expect, it } from 'vitest';
import { POSITION_WEIGHT, ROLE_WEIGHTS } from '../../src/engine/match/calibration';
import { checkRoles } from './roleElo';

/**
 * K3 / T4-b: tek oyuncunun TÜM rol nitelikleri 8→16 (G + şut ağacı, maç simülasyonu). Yöntem ve nitelik kümesi: roleElo.ts.
 * Mevkiler üç dosyaya bölündü (paralel koşu): role-elo (GK, DC, DL), role-elo-b (DR, DM, MC), role-elo-c (ML, MR, AMC, ST).
 */
describe('Tüm rol nitelikleri 8→16 — GK, DC, DL (K3: GK ≤ +50, saha ≤ +45)', { timeout: 120_000 }, () => {
  it('DR = DL ve MR = ML rol/pozisyon ağırlıkları (ayrıca ikisi de ayrı ölçülür)', () => {
    expect(ROLE_WEIGHTS.DR).toEqual(ROLE_WEIGHTS.DL);
    expect(ROLE_WEIGHTS.MR).toEqual(ROLE_WEIGHTS.ML);
    expect(POSITION_WEIGHT.DR).toBe(POSITION_WEIGHT.DL);
    expect(POSITION_WEIGHT.MR).toBe(POSITION_WEIGHT.ML);
  });
  it('GK, DC, DL: beklenen-gol sınırı + gerçekleşen S (K3⁻¹) tutarlılığı', () => { checkRoles(['GK', 'DC', 'DL']); });
});
