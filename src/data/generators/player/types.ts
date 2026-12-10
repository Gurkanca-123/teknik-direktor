export const attributeKeys = [
  'passing','first_touch','dribbling','dribbling_technique','shooting','finishing','long_shots','crossing','long_passing','technique','marking','tackling','duelling','aerial_ability','set_piece_taking','penalties','versatility',
  'decision_making','vision','composure','anticipation','off_the_ball','positioning','concentration','work_rate','bravery','teamwork','leadership','determination','creativity','aggression',
  'acceleration','pace','agility','balance','strength','stamina','jumping','natural_fitness','injury_resistance',
  'reflexes','goalkeeper_positioning','one_on_ones','handling','goalkeeper_aerial_ability','distribution','command_of_area','goalkeeper_decision_making','goalkeeper_agility',
] as const;
export const hiddenTraitKeys = ['pressure_resilience','big_match_temperament','consistency','injury_proneness','professionalism','ambition','loyalty','discipline','temperament','exclusion_sensitivity','confidence_stability','openness_to_learning','greed','adaptability','competitiveness','promise_sensitivity'] as const;
export type AttributeKey = typeof attributeKeys[number];
export type HiddenTraitKey = typeof hiddenTraitKeys[number];
export type Position = 'GK'|'DC'|'DL'|'DR'|'DM'|'MC'|'ML'|'MR'|'AMC'|'ST';
export interface Player {
  id: string; givenName: string; familyName: string; countryId: string; cultureId: string; nationality: string; secondNationality?: string; birthDay: number;
  preferredFoot: 'left'|'right'|'both'; positions: Partial<Record<Position, number>>;
  attributes: Uint8Array; hiddenTraits: Uint8Array; ca: number; pa: number; potentialRange: Uint8Array;
  heightCm: number; weightKg: number|null; reputation: number; potentialKnowledge: number;
  fitness: number; condition: number; sharpness: number; morale: number; formHistory: Int8Array;
  injuryStatus: 'none'|'rehab'|'injured'; injuryDaysRemaining: number; suspendedMatches?: number; clubId: string|null; contractId: string|null;
  marketValue: number;
  contract: { until: { season: number; week: number }; wageWeekly: number }|null;
  loan: { fromClubId: string; untilWeek: number }|null;
  developmentHistory?: Array<{ season: number; week: number; attribute: AttributeKey; change: number }>;
}
