import type { MatchOutput } from '../../../engine/match';

export interface MatchExplanation {
  tacticalFit: { home: number; away: number; difference: number; text: string };
  strength: { home: number; away: number; eloDifference: number; expectedHomeScore: number; text: string };
  keyPlayers: Array<{ playerName: string; team: 'Ev sahibi' | 'Deplasman'; contribution: number; reason: string }>;
}

function playerImpact(player: MatchOutput['playerStats'][number]): number {
  return player.goals * 3 + player.assists * 2 + player.saves * 0.25 + player.xg + player.rating / 10;
}

function playerReason(player: MatchOutput['playerStats'][number]): string {
  if (player.goals) return `${player.goals} gol katkısı`;
  if (player.assists) return `${player.assists} asist katkısı`;
  if (player.saves) return `${player.saves} kurtarış`;
  return `${player.xg.toFixed(2)} xG ve ${player.rating.toFixed(1)} maç notu`;
}

function fitText(home: number, away: number, difference: number): string {
  if (difference === 0) return `Taktik uyumu eşitti (ev sahibi ${home}, deplasman ${away}).`;
  if (difference > 0) {
    return `Ev sahibi taktik uyumunda ${difference} puan öndeydi (ev sahibi ${home}, deplasman ${away}).`;
  }
  return `Deplasman taktik uyumunda ${Math.abs(difference)} puan öndeydi (ev sahibi ${home}, deplasman ${away}).`;
}

function strengthText(home: number, away: number, eloDifference: number, expectedHomeScore: number): string {
  const expectation = Math.round(expectedHomeScore * 100);
  if (eloDifference === 0) {
    return `Görünür güçler eşitti (${home.toFixed(1)}–${away.toFixed(1)}); `
      + `ev sahibi için beklenen sonuç %${expectation}.`;
  }
  const difference = Math.abs(eloDifference).toFixed(1);
  if (eloDifference > 0) {
    return `Görünür güç farkı ≈ ${difference} Elo, ev sahibi lehine; beklenen sonuç %${expectation} idi.`;
  }
  return `Görünür güç farkı ≈ ${difference} Elo, deplasman lehine; `
    + `ev sahibi için beklenen sonuç %${expectation} idi.`;
}

export function explainMatch(
  output: MatchOutput,
  tacticalFit: [number, number] = [50, 50],
  playerNames: ReadonlyMap<string, string> = new Map(),
): MatchExplanation {
  const [home, away] = output.diagnostics.strength;
  const fitHome = tacticalFit[0];
  const fitAway = tacticalFit[1];
  const eloDifference = output.diagnostics.deltaElo;
  const expectedHomeScore = 1 / (1 + 10 ** (-eloDifference / 400));
  const players = [...output.playerStats].sort((a, b) => {
    return playerImpact(b) - playerImpact(a) || a.playerId.localeCompare(b.playerId);
  }).slice(0, 3).map((player) => ({
    playerName: playerNames.get(player.playerId) ?? 'Oyuncu',
    team: player.team === 0 ? 'Ev sahibi' as const : 'Deplasman' as const,
    contribution: Math.round(playerImpact(player) * 100) / 100,
    reason: playerReason(player),
  }));
  const difference = Math.round((fitHome - fitAway) * 1000) / 1000;
  return {
    tacticalFit: {
      home: fitHome, away: fitAway, difference,
      text: fitText(fitHome, fitAway, difference),
    },
    strength: {
      home, away, eloDifference: Math.round(eloDifference * 10) / 10,
      expectedHomeScore: Math.round(expectedHomeScore * 1000) / 1000,
      text: strengthText(home, away, eloDifference, expectedHomeScore),
    },
    keyPlayers: players,
  };
}
