import { describe, it } from 'vitest';
import { checkPlanSweep, runPlanSweep } from './planSweep';

const PROFILE = 'temkinli (katılım/tempo/pres/hat 0.25, sabır 0.75)';

/** T2 taraması — profil "temkinli" (yöntem: planSweep.ts). */
describe('T2 hücum × savunma planı taraması — temkinli', { timeout: 120_000 }, () => {
  it('dominans yok, maximin ≈ 0', () => checkPlanSweep(PROFILE, runPlanSweep(PROFILE)));
});
