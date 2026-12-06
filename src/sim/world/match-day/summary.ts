import type { MatchOutput } from '../../../engine/match';

export interface MatchSummary {
  homeGoals: number;
  awayGoals: number;
  home: { shots: number; shotsOnTarget: number; xg: number; possession: number; corners: number; fouls: number; yellows: number; reds: number };
  away: { shots: number; shotsOnTarget: number; xg: number; possession: number; corners: number; fouls: number; yellows: number; reds: number };
  events: Array<{
    minute: number;
    type: string;
    team: 'Ev sahibi' | 'Deplasman';
    text: string;
    playerId?: string;
    secondaryPlayerId?: string;
  }>;
}

const eventText: Record<string, string> = {
  goal: 'Gol', yellow: 'Sarı kart', red: 'Kırmızı kart', corner: 'Korner', foul: 'Faul',
  injury: 'Sakatlık', substitution: 'Oyuncu değişikliği', penalty_awarded: 'Penaltı',
  offside: 'Ofsayt', half_time: 'İlk yarı sona erdi', full_time: 'Maç sona erdi',
};

export function summarizeMatch(output: MatchOutput): MatchSummary {
  const [home, away] = output.teamStats;
  return {
    ...output.score,
    home: { shots: home.shots, shotsOnTarget: home.shotsOnTarget, xg: home.xg, possession: home.possession,
      corners: home.corners, fouls: home.fouls, yellows: home.yellows, reds: home.reds },
    away: { shots: away.shots, shotsOnTarget: away.shotsOnTarget, xg: away.xg, possession: away.possession,
      corners: away.corners, fouls: away.fouls, yellows: away.yellows, reds: away.reds },
    events: output.events.filter((event) => event.type !== 'shot').map((event) => {
      const participantId = (index: number | undefined) => index === undefined || index < 0
        ? undefined
        : output.playerStats.find((player) => player.team === event.team && player.index === index)?.playerId;
      const playerId = participantId(event.player);
      const secondaryPlayerId = participantId(event.secondaryPlayer);
      return {
        minute: event.minute,
        type: event.type,
        team: event.team === 0 ? 'Ev sahibi' as const : 'Deplasman' as const,
        text: eventText[event.type] ?? 'Maç olayı',
        ...(playerId ? { playerId } : {}),
        ...(secondaryPlayerId ? { secondaryPlayerId } : {}),
      };
    }),
  };
}
