import { validateTacticPackage } from '../../sim/world/squad/tactics';
import type { TacticPackage } from '../../sim/world/squad/tactics';
import type { PersistedWorld } from '../persistence';

export function saveTactic(data: PersistedWorld, tactic: TacticPackage): PersistedWorld {
  const errors = validateTacticPackage(tactic, tactic.clubId);
  if (errors.length) throw new Error('Taktik ayarları geçersiz.');
  return { ...data, tacticalPackages: { ...data.tacticalPackages, [tactic.clubId]: tactic } };
}

export function loadTactic(data: PersistedWorld, clubId: string): TacticPackage | undefined {
  return data.tacticalPackages?.[clubId];
}
