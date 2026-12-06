import type { Player, Position } from '../../../data/generators/player';

export type FormationId = '4-4-2'|'4-3-3'|'4-2-3-1'|'3-5-2'|'5-3-2'|'4-1-4-1';
export interface SquadSelection {
  clubId: string;
  formation: FormationId;
  lineup: Partial<Record<string, string>>;
  substitutes: string[];
}
export interface SquadRules {
  squadMin: number; squadMax: number; foreignMatchLimit: number;
  homeNationality?: string;
}
export interface Availability { suspendedPlayerIds?: readonly string[] }
export interface FormationSlot { id: string; position: Position }
export interface FormationDefinition { id: FormationId; slots: readonly FormationSlot[] }
export type FitClass = 'doğal'|'iyi'|'zayıf'|'uygunsuz';
export interface SquadValidation { valid: boolean; errors: string[] }
export type PlayerPool = readonly Player[];
