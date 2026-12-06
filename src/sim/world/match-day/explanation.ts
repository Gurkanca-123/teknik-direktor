import type { MatchOutput } from '../../../engine/match';

export interface MatchExplanation {
  tacticalFit: { home: number; away: number; difference: number; text: string };
  strength: { home: number; away: number; eloDifference: number; expectedHomeScore: number; text: string };
  keyPlayers: Array<{ playerId: string; team: 'Ev sahibi' | 'Deplasman'; contribution: number; reason: string }>;
}

export function explainMatch(output: MatchOutput, tacticalFit: [number, number] = [50, 50]): MatchExplanation {
  const [home, away] = output.diagnostics.strength;
  const fitHome = tacticalFit[0];
  const fitAway = tacticalFit[1];
  const eloDifference = output.diagnostics.deltaElo;
  const expectedHomeScore = 1 / (1 + 10 ** (-eloDifference / 400));
  const players = [...output.playerStats].sort((a, b) => {
    const impactA = a.goals * 3 + a.assists * 2 + a.saves * 0.25 + a.xg + a.rating / 10;
    const impactB = b.goals * 3 + b.assists * 2 + b.saves * 0.25 + b.xg + b.rating / 10;
    return impactB - impactA || a.playerId.localeCompare(b.playerId);
  }).slice(0, 3).map((player) => ({
    playerId: player.playerId,
    team: player.team === 0 ? 'Ev sahibi' as const : 'Deplasman' as const,
    contribution: Math.round((player.goals * 3 + player.assists * 2 + player.saves * 0.25 + player.xg + player.rating / 10) * 100) / 100,
    reason: player.goals ? `${player.goals} gol katkısı`
      : player.assists ? `${player.assists} asist katkısı`
        : player.saves ? `${player.saves} kurtarış`
          : `${player.xg.toFixed(2)} xG ve ${player.rating.toFixed(1)} maç notu`,
  }));
  const difference = Math.round((fitHome - fitAway) * 1000) / 1000;
  return {
    tacticalFit: {
      home: fitHome, away: fitAway, difference,
      text: difference === 0 ? 'Taktik uyumu iki takım için eşitti.'
        : difference > 0 ? 'Ev sahibi taktik uyumunda öndeydi.' : 'Deplasman taktik uyumunda öndeydi.',
    },
    strength: {
      home, away, eloDifference: Math.round(eloDifference * 10) / 10,
      expectedHomeScore: Math.round(expectedHomeScore * 1000) / 1000,
      text: eloDifference === 0 ? 'Görünür takım güçleri birbirine yakındı.'
        : eloDifference > 0 ? 'Görünür takım gücü ev sahibi lehineydi.' : 'Görünür takım gücü deplasman lehineydi.',
    },
    keyPlayers: players,
  };
}
