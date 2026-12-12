/**
 * Taktik paketi normalizasyonu (TAKTIK §5.2 varsayılanları) ve hızlı modelde ln λ ofsetleri (K6, §9.1).
 */
import { ATTACK_PLANS, DEFENCE_PLANS, MATRIX_LN_SCALE, TACTIC_EFFECTS as E, TACTIC_MATRIX } from './calibration';
import { centred, clamp } from './math';
import type { AttackPlan, DefencePlan, TacticsInput } from './types';

export interface NormalizedTactics {
  attackPlan: AttackPlan;
  defencePlan: DefencePlan;
  commitment: number;
  tempo: number;
  press: number;
  line: number;
  width: number;
  patience: number;
  passLength: number; // [−1,1]
  counter: number;
  challenge: number;
  penaltyTaker: number; // −1: otomatik
}

const unit = (value: number | undefined, fallback: number): number => clamp(Number.isFinite(value) ? (value as number) : fallback, 0, 1);

export function normalizeTactics(input: TacticsInput | undefined): NormalizedTactics {
  const t = input ?? {};
  const attackPlan = t.attack_plan && (ATTACK_PLANS as readonly string[]).includes(t.attack_plan) ? t.attack_plan : 'fast_transition';
  const defencePlan = t.defence_plan && (DEFENCE_PLANS as readonly string[]).includes(t.defence_plan) ? t.defence_plan : 'wide_block';
  return {
    attackPlan,
    defencePlan,
    commitment: unit(t.attacking_commitment, 0.5),
    tempo: unit(t.tempo_intent, 0.5),
    press: unit(t.press_intensity, 0.5),
    line: unit(t.defensive_line_height, 0.5),
    width: unit(t.attack_width, 0.5),
    patience: unit(t.possession_patience, 0.5),
    passLength: clamp(Number.isFinite(t.pass_length_bias) ? (t.pass_length_bias as number) : 0, -1, 1),
    counter: unit(t.counterattack_intent, 0.5),
    challenge: unit(t.challenge_intensity, 0.5),
    penaltyTaker: Number.isInteger(t.penalty_taker) ? (t.penalty_taker as number) : -1,
  };
}

/** §9.1 matris bonusu (hücum planı × rakip savunma planı). */
export function matrixBonus(attack: AttackPlan, opponentDefence: DefencePlan): number {
  return TACTIC_MATRIX[ATTACK_PLANS.indexOf(attack)]![DEFENCE_PLANS.indexOf(opponentDefence)]!;
}

export interface StaticOffsets {
  /** Takımın kendi golüne ln λ ofseti (pres hariç; pres yorgunlukla sönümlendiği için dinamik). */
  own: number;
  /** Takımın rakibe verdiği (rakip λ'sına eklenen) ln ofset. */
  conceded: number;
  /** Takımın kendi şut kalitesi kaydırması Δz (hacim otomatik telafi edilir). */
  ownDz: number;
  /** Rakibin şut kalitesine uyguladığı Δz (derin blok). */
  oppDz: number;
}

/**
 * Statik taktik ofsetleri. `defenderPaceN`: takımın savunma hattının ortalama N(hız) değeri
 * (önde çizginin arkaya atılan toplara karşı bedeli hızla azalır).
 */
export function staticOffsets(own: NormalizedTactics, opp: NormalizedTactics, defenderPaceN: number): StaticOffsets {
  const dc = centred(own.commitment);
  const dt = centred(own.tempo);
  const dl = centred(own.line);
  const dp = centred(own.press);
  const dpp = centred(own.patience);
  const dw = centred(own.width);
  const dci = centred(own.challenge);
  const dca = centred(own.counter);
  const deep = own.defencePlan === 'deep_block' ? 1 : 0;
  const paceFactor = clamp(1 - 1.0 * (defenderPaceN - 0.5), 0.5, 1.5);
  const ownOffset = E.commitmentOwn * dc + E.tempoOwn * dt + E.lineOwn * dl
    + E.counterOwn * dca * ((opp.line - 0.5) + (opp.commitment - 0.5))
    + E.counterVsPatience * dca * centred(opp.patience)
    + E.longBallVsPress * own.passLength * centred(opp.press)
    + MATRIX_LN_SCALE * matrixBonus(own.attackPlan, opp.defencePlan)
    + E.deepBlockOwn * deep;
  const conceded = E.commitmentConceded * dc + E.tempoConceded * dt + E.lineConceded * dl * paceFactor
    + E.pressConcededHighLine * Math.max(0, dp) * Math.max(0, dl)
    + E.patienceConceded * dpp + E.challengeConceded * dci + E.deepBlockConceded * deep;
  return { own: ownOffset, conceded, ownDz: E.patienceQualityDz * dpp + E.widthQualityDz * dw
    + E.counterQualityDz * dca, oppDz: E.deepBlockOppDz * deep };
}
