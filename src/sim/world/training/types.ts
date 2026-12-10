import type { Position } from '../../../data/generators/player';

export type TrainingFocus = 'attack' | 'defense' | 'physical' | 'tactical' | 'set-piece' | 'balanced';
export type TrainingIntensity = 'low' | 'normal' | 'high';
export type IndividualFocus = 'technical' | 'mental' | 'physical' | 'goalkeeping' | Position;

export interface TrainingSettings {
  focus: TrainingFocus;
  intensity: TrainingIntensity;
  individual: Record<string, IndividualFocus>;
}

export interface TrainingTick { season: number; week: number }

export interface CareerNews {
  id: string;
  text: string;
  season: number;
  week: number;
  read: boolean;
  dismissed: boolean;
}

export const DEFAULT_TRAINING: TrainingSettings = {
  focus: 'balanced', intensity: 'normal', individual: {},
};
