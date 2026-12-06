import type { Player, AttributeKey, HiddenTraitKey } from '../../data/generators/player';
import { attributeKeys, hiddenTraitKeys } from '../../data/generators/player';
import { normalizeAttribute } from '../../shared/math';

const matchHidden = ['pressure_resilience','big_match_temperament','consistency','injury_proneness','professionalism','ambition','discipline'] as const;
export interface PlayerInput {
  playerId:string; attributes:Record<AttributeKey, number>; hiddenTraits:Record<typeof matchHidden[number],number>;
  derived:{speed:number; card_tendency:number; experience:number}; form:number; condition:number; sharpness:number; morale:number;
  positions: { position:string; rating:number }[]; preferredFoot:Player['preferredFoot']; heightCm:number; weightKg:number|null;
  injuryState:{status:Player['injuryStatus']; daysRemaining:number; restriction:number|null}; minutesRecent:number;
  relationshipVector:Record<string,number>; disciplineState:{suspendedMatches:number}; roleAssignments:{role:string; duty:string; role_fit:number; position_familiarity:number}[];
}
export function projectPlayerInput(player: Player): PlayerInput {
  const attributes = Object.fromEntries(attributeKeys.map((key,index)=>[key,player.attributes[index]!])) as Record<AttributeKey,number>;
  const hiddenTraits = Object.fromEntries(matchHidden.map((key)=>[key,player.hiddenTraits[hiddenTraitKeys.indexOf(key as HiddenTraitKey)]!])) as PlayerInput['hiddenTraits'];
  const formMean = player.formHistory.length ? player.formHistory.reduce((sum,value)=>sum+value,0)/player.formHistory.length : 0;
  const form = Math.max(1,Math.min(20,Math.round(1+19*(formMean+100)/200)));
  // MIMARI §3.2.1 / VERI_MODELI §9.5: speed derives from visible acceleration and pace.
  const speed=Math.round((attributes.acceleration+attributes.pace)/2);
  // experience is a neutral placeholder until career appearance statistics exist (VERI_MODELI §9.5).
  const card_tendency=Math.round(1+19*Math.max(0,Math.min(1,0.60*(1-normalizeAttribute(hiddenTraits.discipline))+0.40*normalizeAttribute(player.hiddenTraits[hiddenTraitKeys.indexOf('temperament')]!))));
  return { playerId:player.id, attributes, hiddenTraits, derived:{speed,card_tendency,experience:10}, form, condition:player.condition, sharpness:player.sharpness, morale:player.morale,
    positions:Object.entries(player.positions).map(([position,rating])=>({position,rating:rating!})).sort((a,b)=>a.position.localeCompare(b.position)), preferredFoot:player.preferredFoot, heightCm:player.heightCm, weightKg:player.weightKg,
    injuryState:{status:player.injuryStatus,daysRemaining:player.injuryDaysRemaining,restriction:player.injuryStatus==='rehab'?60:null},
    // Aşama 6'da doldurulacak: maç dakikası geçmişi bu kayıtta henüz tutulmuyor.
    minutesRecent:0,
    // Aşama 5'te doldurulacak: takım arkadaşı ilişki modeli henüz kapsamda değil.
    relationshipVector:{}, disciplineState:{suspendedMatches:player.suspendedMatches??0},
    // Aşama 4'te doldurulacak: taktik rol atamaları henüz kadro seçiminin parçası değil.
    roleAssignments:[] };
}
