import { describe, it } from 'vitest';
import { checkRoles } from './roleElo';

/** K3: tek oyuncunun TÜM rol nitelikleri 8→16 (G + şut ağacı, maç simülasyonu). Yöntem: roleElo.ts. */
describe('Tüm rol nitelikleri 8→16 — MC, ML/MR, AMC, ST (K3: saha ≤ +45)', { timeout: 120_000 }, () => {
  it('MC, ML, AMC, ST', () => checkRoles(['MC', 'ML', 'AMC', 'ST']));
});
