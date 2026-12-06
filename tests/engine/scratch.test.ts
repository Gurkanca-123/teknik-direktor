import { it } from 'vitest';
import { makeTeam, runMany } from './helpers';
it('scratch', () => {
  const home = makeTeam('H'); const away = makeTeam('A');
  for (const [ha, cr] of [[1, 0.5], [1, 0], [0.5, 0.5]] as const) {
    const a = runMany(20000, (i) => ({ matchId: 'm' + i, seed: 'x' + i, homeTeam: home, awayTeam: away, environment: { homeAdvantage: ha, crowdIntensity: cr } }));
    console.log(ha, cr, Math.log(a.homeGoals / a.awayGoals), a.homeGoals / a.n, a.awayGoals / a.n, a.penaltyGoals / a.n, a.homeWin / a.n, a.draw / a.n);
  }
});
