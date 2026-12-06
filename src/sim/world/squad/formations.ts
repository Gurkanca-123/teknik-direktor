import type { FormationDefinition, FormationId } from './types';
import type { Position } from '../../../data/generators/player';

const slots = (shape: readonly [Position, number][]) => {
  const result = shape.flatMap(([position, count]) => Array.from({ length: count }, (_, index) => ({ id: `${position}-${index + 1}`, position })));
  return result;
}
export const formations: Record<FormationId, FormationDefinition> = {
  '4-4-2': { id:'4-4-2', slots:slots([['GK',1],['DL',1],['DC',2],['DR',1],['ML',1],['MC',2],['MR',1],['ST',2]]) },
  '4-3-3': { id:'4-3-3', slots:slots([['GK',1],['DL',1],['DC',2],['DR',1],['MC',1],['DM',1],['AMC',1],['ML',1],['ST',1],['MR',1]]) },
  '4-2-3-1': { id:'4-2-3-1', slots:slots([['GK',1],['DL',1],['DC',2],['DR',1],['DM',2],['ML',1],['AMC',1],['MR',1],['ST',1]]) },
  '3-5-2': { id:'3-5-2', slots:slots([['GK',1],['DC',3],['ML',1],['DM',1],['MC',1],['AMC',1],['MR',1],['ST',2]]) },
  '5-3-2': { id:'5-3-2', slots:slots([['GK',1],['DL',1],['DC',3],['DR',1],['DM',1],['MC',2],['ST',2]]) },
  '4-1-4-1': { id:'4-1-4-1', slots:slots([['GK',1],['DL',1],['DC',2],['DR',1],['DM',1],['ML',1],['MC',2],['MR',1],['ST',1]]) },
};
