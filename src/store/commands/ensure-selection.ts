import type { PersistedWorld } from '../persistence';
import { formations } from '../../sim/world/squad/formations';
import { repairUserSelection } from '../../sim/world/transfer/registration';
import { isUnavailable } from '../../sim/world/squad/eligibility';
import { autoSelect } from './squad';

/**
 * Kullanıcı kulübünün ilk 11'ini garanti eder: kayıt yoksa (eski/içe aktarılan kayıt) otomatik kurar;
 * boş ya da kulüpten ayrılmış/uygun olmayan oyuncunun olduğu yuvaları ve eksik yedekleri doldurur.
 * Kullanıcının bilinçli yerleşimi korunur; yalnız boşluklar tamamlanır.
 */
export function ensureUserSelection(data: PersistedWorld): PersistedWorld {
  const clubId = data.career?.userClubId;
  if (!clubId) return data;
  const roster = data.players.filter((player) => player.clubId === clubId);
  const current = data.squadSelections?.[clubId];
  if (!current) {
    const created = autoSelect({ clubId, formation: '4-4-2', lineup: {}, substitutes: [] }, roster).state;
    return { ...data, squadSelections: { ...data.squadSelections, [clubId]: created } };
  }
  const slots = formations[current.formation].slots;
  const ids = roster.filter((player) => !isUnavailable(player)).map((player) => player.id);
  const filled = slots.filter((slot) => ids.includes(current.lineup[slot.id] ?? '')).length;
  if (filled === slots.length && current.substitutes.length >= Math.min(7, roster.length - slots.length)) {
    return data;
  }
  const repaired = repairUserSelection(current, roster);
  return { ...data, squadSelections: { ...data.squadSelections, [clubId]: repaired } };
}
