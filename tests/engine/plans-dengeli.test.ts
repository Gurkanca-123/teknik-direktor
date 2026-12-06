import { describe, it } from 'vitest';
import { checkPlanSweep, runPlanSweep } from './planSweep';

/** T2 taraması — profil "dengeli" (yöntem: planSweep.ts; diğer profiller ayrı dosyalarda paralel koşar). */
describe('T2 hücum × savunma planı taraması — dengeli', { timeout: 120_000 }, () => {
  it('dominans yok, maximin ≈ 0', () => checkPlanSweep('dengeli', runPlanSweep('dengeli')));
});
