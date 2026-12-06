import type { HiddenTraitKey, Player } from '../../../data/generators/player';
import { hiddenTraitKeys } from '../../../data/generators/player';

export interface KnowledgeRange { min:number; max:number; confidence:number }
export function knowledgeRange(value:number, confidence:number):KnowledgeRange {
  const bounded=Math.max(1,Math.min(20,value)); const certainty=Math.max(0,Math.min(100,confidence));
  const radius=10*(1-certainty/100);
  return { min:Math.max(1,bounded-radius), max:Math.min(20,bounded+radius), confidence:certainty };
}
const hints:Record<HiddenTraitKey,{low:string;high:string}>={
  pressure_resilience:{low:'baskıda aceleci',high:'baskıda soğukkanlı'},big_match_temperament:{low:'büyük maçta çekingen',high:'büyük maçta cesur'},consistency:{low:'performansı dalgalı',high:'istikrarlı performans'},injury_proneness:{low:'fiziksel riski yüksek',high:'bedensel dayanıklılığı iyi'},professionalism:{low:'çalışma disiplini zayıf',high:'çalışma disiplini güçlü'},ambition:{low:'hedefleri mütevazı',high:'hedefleri yüksek'},loyalty:{low:'bağlılığı sınırlı',high:'kulübe bağlı'},discipline:{low:'disiplin sorunu yaşayabilir',high:'saha disiplini güçlü'},temperament:{low:'tepkileri sert',high:'tepkileri dengeli'},exclusion_sensitivity:{low:'yedekliğe hassas',high:'rolüne uyumlu'},confidence_stability:{low:'güveni çabuk sarsılır',high:'öz güveni sağlam'},openness_to_learning:{low:'öğrenmeye kapalı',high:'öğrenmeye istekli'},greed:{low:'maddi beklentisi yüksek',high:'maddi beklentisi ölçülü'},adaptability:{low:'değişime zor uyum sağlar',high:'değişime çabuk uyum sağlar'},competitiveness:{low:'rekabet isteği düşük',high:'rekabetçi karakterli'},promise_sensitivity:{low:'verilen sözleri önemser',high:'sözlere temkinli yaklaşır'},
};
export function scoutTraitRange(player:Player,key:HiddenTraitKey,confidence=player.potentialKnowledge):KnowledgeRange {
  return knowledgeRange(player.hiddenTraits[hiddenTraitKeys.indexOf(key)]!,confidence);
}
export function scoutHint(player:Player,key:HiddenTraitKey,confidence=player.potentialKnowledge):string {
  const range=scoutTraitRange(player,key,confidence); const midpoint=(range.min+range.max)/2;
  return midpoint>=10.5?hints[key].high:hints[key].low;
}
export function scoutReport(player:Player,keys:readonly HiddenTraitKey[]=hiddenTraitKeys.slice(0,3) as unknown as HiddenTraitKey[]):string[] {
  return keys.slice(0,3).map((key)=>scoutHint(player,key));
}
