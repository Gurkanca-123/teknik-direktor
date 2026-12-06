import { describe, it } from 'vitest';
import { checkPlanSweep, runPlanSweep } from './planSweep';

const PROFILE = 'yüksek (katılım/tempo/pres/hat 0.75)';

/** T2 taraması — profil "yüksek" (yöntem: planSweep.ts). */
describe('T2 hücum × savunma planı taraması — yüksek', { timeout: 120_000 }, () => {
  it('dominans yok, maximin ≈ 0', () => checkPlanSweep(PROFILE, runPlanSweep(PROFILE)));
});
