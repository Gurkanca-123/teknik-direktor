/**
 * Takım talimatlarının etki önizlemesi. Tüm sayılar maç motorunun gerçek katsayılarından
 * (FATIGUE, TACTIC_EFFECTS, POSSESSION) türetilir; varsayılan 50 değerine göre değişim verilir.
 * Diğer talimatlar mevcut değerlerinde, rakip varsayılan (50) kabul edilir.
 */
import { FATIGUE, POSSESSION, TACTIC_EFFECTS as E } from '../../../../engine/match/calibration';
import { centred } from '../../../../engine/match/math';
import type { TeamInstructionKey } from './types';

export type InstructionRaws = Partial<Record<TeamInstructionKey, number>>;
export interface InstructionEffect { label: string; value: number; unit: '%' | 'puan' }

const outfieldRunLoad = (() => {
  const loads = Object.entries(FATIGUE.runLoad).filter(([position]) => position !== 'GK').map(([, load]) => load);
  return loads.reduce((sum, load) => sum + load, 0) / loads.length;
})();

const unitValue = (key: TeamInstructionKey, raws: InstructionRaws): number => {
  const raw = raws[key] ?? 50;
  return key === 'pass_length_bias' ? (raw - 50) / 50 : raw / 100;
};

/** Saha oyuncusunun 10 dakikalık kondisyon kaybındaki % değişim (tempo + pres terimleri). */
export function fatigueChange(raws: InstructionRaws): number {
  const tempo = unitValue('tempo_intent', raws);
  const press = unitValue('press_intensity', raws);
  const base = FATIGUE.drainBase + FATIGUE.drainRunLoad * outfieldRunLoad;
  const gross = base + FATIGUE.drainTempo * tempo + FATIGUE.drainPress * press;
  const neutral = base + FATIGUE.drainTempo * 0.5 + FATIGUE.drainPress * 0.5;
  return (gross / neutral - 1) * 100;
}

const lnPercent = (offset: number): number => (Math.exp(offset) - 1) * 100;

/** Seçilen talimatın motordaki etkileri (yalnız sıfırdan farklı olanlar). */
export function instructionEffects(key: TeamInstructionKey, raws: InstructionRaws): InstructionEffect[] {
  const value = unitValue(key, raws);
  const c = key === 'pass_length_bias' ? value : centred(value);
  const line = centred(unitValue('defensive_line_height', raws));
  const press = centred(unitValue('press_intensity', raws));
  const effects: InstructionEffect[] = [];
  const add = (label: string, amount: number, unit: '%' | 'puan' = '%') => {
    if (Math.abs(amount) >= 0.05) effects.push({ label, value: Math.round(amount * 10) / 10, unit });
  };
  switch (key) {
    case 'tempo_intent':
      add('Yorgunluk', fatigueChange({ ...raws, press_intensity: 50 }));
      add('Atak sayısı', E.tempoChains * c / 2 * 100);
      add('Gol beklentimiz', lnPercent(E.tempoOwn * c));
      add('Yediğimiz gol', lnPercent(E.tempoConceded * c));
      break;
    case 'press_intensity':
      add('Yorgunluk', fatigueChange({ ...raws, tempo_intent: 50 }));
      add('Gol beklentimiz (dinçken)', lnPercent(E.pressOwn * c));
      add('Topa sahip olma', POSSESSION.pressShift * c / 2 * 100, 'puan');
      add('Yediğimiz gol (önde çizgiyle)', lnPercent(E.pressConcededHighLine * Math.max(0, c) * Math.max(0, line)));
      break;
    case 'attack_width':
      add('Akan oyundan korner', E.widthCornerBoost * c * 100);
      add('Şut kalitesi', (Math.exp(E.widthQualityDz * c) - 1) * 100);
      break;
    case 'defensive_line_height':
      add('Gol beklentimiz', lnPercent(E.lineOwn * c));
      add('Yediğimiz gol', lnPercent(E.lineConceded * c
        + E.pressConcededHighLine * Math.max(0, press) * Math.max(0, c)));
      break;
    case 'attacking_commitment':
      add('Gol beklentimiz', lnPercent(E.commitmentOwn * c));
      add('Yediğimiz gol', lnPercent(E.commitmentConceded * c));
      break;
    case 'possession_patience':
      add('Topa sahip olma', E.patiencePossession * c / 2 * 100, 'puan');
      add('Şut kalitesi', (Math.exp(E.patienceQualityDz * c) - 1) * 100);
      add('Yediğimiz gol', lnPercent(E.patienceConceded * c));
      break;
    case 'pass_length_bias':
      add('Topa sahip olma', E.longBallPossession * c / 2 * 100, 'puan');
      add('Pres yapan rakibe gol beklentimiz', lnPercent(E.longBallVsPress * c));
      break;
    case 'counterattack_intent':
      add('Önde oynayan rakibe gol beklentimiz', lnPercent(E.counterOwn * c));
      break;
    case 'challenge_intensity':
      add('Yediğimiz gol', lnPercent(E.challengeConceded * c));
      break;
  }
  return effects;
}

export function effectText(effects: readonly InstructionEffect[]): string {
  if (!effects.length) return 'Dengeli: motor etkisi yok';
  return effects.map((effect) => {
    const sign = effect.value > 0 ? '+' : '−';
    const amount = Math.abs(effect.value).toLocaleString('tr-TR', { maximumFractionDigits: 1 });
    return effect.unit === '%' ? `${effect.label} ${sign}%${amount}` : `${effect.label} ${sign}${amount} puan`;
  }).join(' · ');
}
