import type { Player, AttributeKey } from '../../data/generators/player';
import { attributeKeys } from '../../data/generators/player';
import { getCountry } from '../../data/cultures';

export interface PlayerCardProjection {
  id:string; name:string; age:number; nationality:{code:string; name:string; colors:[string,string]}[];
  positions:Partial<Record<Player['positions'] extends Partial<Record<infer K,number>>?K:never,number>>;
  attributes:Record<AttributeKey,number>; heightCm:number; weightKg:number|null; preferredFoot:Player['preferredFoot'];
  contract:Player['contract']; form:number; condition:number; sharpness:number; morale:number;
  injuryStatus:Player['injuryStatus']; injuryDaysRemaining:number; formHistory:number[]; hints:string[];
}
export function projectPlayerCard(player:Player, age:number, hints:string[]=[]):PlayerCardProjection {
  const makeNation=(code:string)=>{const nation=getCountry(code);return {code, name:nation.name, colors:[...nation.colors] as [string,string]};};
  return { id:player.id, name:`${player.givenName} ${player.familyName}`, age,
    nationality:[makeNation(player.nationality),...(player.secondNationality?[makeNation(player.secondNationality)]:[])], positions:{...player.positions},
    attributes:Object.fromEntries(attributeKeys.map((key,index)=>[key,player.attributes[index]!])) as Record<AttributeKey,number>,
    heightCm:player.heightCm,weightKg:player.weightKg,preferredFoot:player.preferredFoot,contract:player.contract?{...player.contract}:null,
    form:Math.max(1,Math.min(20,Math.round(1+19*((player.formHistory.reduce((sum,value)=>sum+value,0)/(player.formHistory.length||1)+100)/200)))),
    condition:player.condition,sharpness:player.sharpness,morale:player.morale,injuryStatus:player.injuryStatus,
    injuryDaysRemaining:player.injuryDaysRemaining,formHistory:Array.from(player.formHistory),hints:[...hints] };
}
