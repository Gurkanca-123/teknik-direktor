/**
 * Diziliş şekli ve görevler (K23): her yuva savunma / orta saha / hücum hatlarına ağırlık verir; görev
 * (savunma/destek/hücum) ağırlığın bir kısmını geriye ya da ileriye kaydırır. Hat kütleleri 4-4-2 (destek)
 * referansına göre fark olarak motora girer; referans dizilişte etki sıfırdır (eski kalibrasyon korunur).
 *  - orta saha kütlesi farkı → topa sahip olma,
 *  - hücum kütlesi → kendi gol beklentisi (λ) ve şut hacmi,
 *  - savunma kütlesi → rakibe verilen λ (azaltır).
 * Kütle, oyuncunun yuvadaki becerisinin takım ortalamasına oranıyla ölçeklenir
 * (güçlü hücum hattı daha ağır).
 */
import type { EnginePosition, SlotDuty } from './types';

export interface LineMass { def: number; mid: number; att: number }

export const LINE_WEIGHTS: Record<EnginePosition, readonly [number, number, number]> = {
  GK: [0, 0, 0],
  DC: [1, 0, 0], DL: [0.8, 0.2, 0], DR: [0.8, 0.2, 0],
  DM: [0.5, 0.5, 0], MC: [0.1, 0.8, 0.1], ML: [0, 0.5, 0.5], MR: [0, 0.5, 0.5],
  AMC: [0, 0.5, 0.5], ST: [0, 0, 1],
};

/** Görev kayması: hücum görevi ağırlığın %25'ini öne, savunma görevi %25'ini geriye taşır. */
export const DUTY_SHIFT = 0.25;

export const SHAPE_EFFECTS = {
  /** Orta saha kütlesi farkı başına topa sahip olma kayması (iki takım farkı). */
  midPossession: 0.035,
  /** Hücum kütlesi (referansa göre) başına kendi ln λ ofseti. */
  attOwn: 0.06,
  /** Savunma kütlesi (referansa göre) başına rakibe verilen ln λ ofseti (negatif = az yenir). */
  defConceded: -0.05,
  /** Hücum kütlesi rakibe alan da bırakır: hücum kütlesi başına verilen ln λ. */
  attConceded: 0.03,
} as const;

export interface ShapeSlot { position: EnginePosition; duty?: SlotDuty | undefined; skill: number }

function slotLines(position: EnginePosition, duty: SlotDuty | undefined): [number, number, number] {
  const [d, m, a] = LINE_WEIGHTS[position];
  if (position === 'GK' || !duty || duty === 'support') return [d, m, a];
  if (duty === 'attack') {
    const moveD = d * DUTY_SHIFT; const moveM = m * DUTY_SHIFT;
    return [d - moveD, m - moveM + moveD, a + moveM];
  }
  const moveA = a * DUTY_SHIFT; const moveM = m * DUTY_SHIFT;
  return [d + moveM, m - moveM + moveA, a - moveA];
}

export function lineMass(slots: readonly ShapeSlot[]): LineMass {
  const outfield = slots.filter((slot) => slot.position !== 'GK');
  const mean = outfield.reduce((sum, slot) => sum + slot.skill, 0) / Math.max(1, outfield.length) || 1;
  const mass: LineMass = { def: 0, mid: 0, att: 0 };
  for (const slot of outfield) {
    const [d, m, a] = slotLines(slot.position, slot.duty);
    const rel = slot.skill / mean;
    mass.def += d * rel; mass.mid += m * rel; mass.att += a * rel;
  }
  return mass;
}

const REFERENCE_442: readonly EnginePosition[] = ['GK', 'DL', 'DC', 'DC', 'DR', 'ML', 'MC', 'MC', 'MR', 'ST', 'ST'];
export const REFERENCE_MASS: LineMass = lineMass(REFERENCE_442.map((position) => ({ position, skill: 1 })));

export interface ShapeOffsets { own: number; conceded: number }

export function shapeOffsets(own: LineMass): ShapeOffsets {
  const att = own.att - REFERENCE_MASS.att;
  const def = own.def - REFERENCE_MASS.def;
  return {
    own: SHAPE_EFFECTS.attOwn * att,
    conceded: SHAPE_EFFECTS.defConceded * def + SHAPE_EFFECTS.attConceded * att,
  };
}

/** Ev takımı topa sahip olma kayması (orta saha kütlesi farkı). */
export function shapePossession(home: LineMass, away: LineMass): number {
  return SHAPE_EFFECTS.midPossession * (home.mid - away.mid);
}
