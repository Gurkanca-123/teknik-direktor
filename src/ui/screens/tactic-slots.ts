import type { TacticPackage } from '../../sim/world/squad/tactics/types';

/** En çok 3 adlandırılmış taktik yuvası (tarayıcıda, kulüp başına). Kayıt şemasına girmez. */
export const TACTIC_SLOT_COUNT = 3;
export interface TacticSlot { name: string; tactic: TacticPackage }

const key = (clubId: string): string => `td-tactic-slots:${clubId}`;

function storage(): Storage | null {
  try { return typeof localStorage === 'undefined' ? null : localStorage; } catch { return null; }
}

export function readTacticSlots(clubId: string): (TacticSlot | null)[] {
  const raw = storage()?.getItem(key(clubId));
  let parsed: unknown = null;
  try { parsed = raw ? JSON.parse(raw) : null; } catch { parsed = null; }
  const list = Array.isArray(parsed) ? parsed : [];
  return Array.from({ length: TACTIC_SLOT_COUNT }, (_, index) => {
    const item = list[index] as TacticSlot | null | undefined;
    return item && typeof item.name === 'string' && item.tactic?.formation ? item : null;
  });
}

export function writeTacticSlot(clubId: string, index: number, slot: TacticSlot): void {
  const slots = readTacticSlots(clubId);
  slots[index] = slot;
  storage()?.setItem(key(clubId), JSON.stringify(slots));
}

export function tacticSlotsBar(clubId = ''): string {
  const slots = clubId ? readTacticSlots(clubId) : Array.from({ length: TACTIC_SLOT_COUNT }, () => null);
  return '<div class="tactic-slots" role="group" aria-label="Taktik yuvaları">'
    + slots.map((slot, index) => `<span class="tactic-slot"><button type="button" class="chip" `
      + `data-tactic-slot-load="${index}" ${slot ? '' : 'disabled'} title="Yükle">${slot ? slot.name
        : `Yuva ${index + 1}`}${slot ? ` <small>${slot.tactic.formation}</small>` : ''}</button>`
      + `<button type="button" class="chip ghost" data-tactic-slot-save="${index}" `
      + `aria-label="Yuva ${index + 1}'e kaydet">Kaydet</button></span>`).join('') + '</div>';
}
