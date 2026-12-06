import { describe, it } from 'vitest';
import { checkRoles } from './roleElo';

/** K3 / T4-b: tek oyuncunun TÜM rol nitelikleri 8→16. Yöntem ve nitelik kümesi: roleElo.ts. */
describe('Tüm rol nitelikleri 8→16 — ML, MR, AMC, ST (K3: saha ≤ +45)', { timeout: 120_000 }, () => {
  it('ML, MR, AMC, ST: beklenen-gol sınırı + gerçekleşen S (K3⁻¹) tutarlılığı', () => { checkRoles(['ML', 'MR', 'AMC', 'ST']); });
});
