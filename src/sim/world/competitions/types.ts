export interface Fixture { id: string; round: number; homeClubId: string; awayClubId: string; }
export interface CupRound { round: number; byeClubIds: string[]; matches: Array<{ homeClubId: string; awayClubId: string }>; }
