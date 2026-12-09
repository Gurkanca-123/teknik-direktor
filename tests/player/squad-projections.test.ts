import { describe, expect, it } from 'vitest';
import { generatePlayer } from '../../src/data/generators/player';
import { projectPlayerCard } from '../../src/store/projections/playerCard';
import { projectPlayerInput } from '../../src/store/engine-bridge/playerInput';
import { advanceRestWeek, combinedMultiplier, fatigueFactor, formMultiplier } from '../../src/sim/world/squad/condition';
import { knowledgeRange } from '../../src/sim/ai/scouting';
import { hiddenTraitKeys } from '../../src/data/generators/player';
import { autoSelect, selectFormation, setLineupPlayer } from '../../src/store/commands';
import { formations as formationDefinitions } from '../../src/sim/world/squad';

const player=generatePlayer(321,'world');
describe('oyuncu projeksiyonları ve durum modeli',()=>{
  it('MatchInput oyuncu alanlarını deterministik doldurur',()=>{const a=projectPlayerInput(player),b=projectPlayerInput(player);expect(a).toEqual(b);expect(Object.keys(a.attributes)).toHaveLength(49);expect(a.form).toBeGreaterThanOrEqual(1);expect(a.form).toBeLessThanOrEqual(20);expect(a.hiddenTraits).toHaveProperty('discipline');});
  it('UI projeksiyonunda gizli ve potansiyel alanlar yoktur',()=>{const card=projectPlayerCard(player,24,['istikrarlı performans']);const keys=Object.keys(card);for(const secret of ['hiddenTraits','potentialRange','potentialKnowledge','ca','pa',...hiddenTraitKeys])expect(keys).not.toContain(secret);expect(card.hints).toEqual(['istikrarlı performans']);});
  it('K4 form çarpanı ±%4 aralığındadır',()=>{expect(formMultiplier(1)).toBeCloseTo(.96);expect(formMultiplier(20)).toBeCloseTo(1.04);});
  it('K5 kondisyon çarpanı uçlarını korur',()=>{expect(fatigueFactor(0)).toBeCloseTo(.7);expect(fatigueFactor(100)).toBeCloseTo(1);});
  it('maçsız dinlenme haftası deterministik toparlanma uygular',()=>{const tired={...player,condition:40,fitness:50,sharpness:70,morale:50};expect(advanceRestWeek(tired)).toEqual(advanceRestWeek(tired));const next=advanceRestWeek(tired);expect(next.condition).toBe(52);expect(next.fitness).toBe(62);expect(next.sharpness).toBe(68);expect(next.morale).toBe(51);});
  it('birleşik çarpan sonlu girdilerde 0.90–1.10 sınırındadır',()=>{expect(combinedMultiplier([Infinity])).toBeCloseTo(1.1);expect(combinedMultiplier([0])).toBeCloseTo(.9);});
  it('scout aralığı güven yükselince daralır ve 100’de sıfırlanır',()=>{let previous=99;for(let confidence=0;confidence<=100;confidence+=.01){const range=knowledgeRange(12,confidence);const width=range.max-range.min;expect(width).toBeLessThanOrEqual(previous+1e-10);previous=width;}expect(knowledgeRange(12,100)).toEqual({min:12,max:12,confidence:100});});
  it('kadro komutları kademeli seçim ve otomatik seçim sağlar',()=>{const state={clubId:'club',formation:'4-4-2' as const,lineup:{},substitutes:[]};const slot=formationDefinitions['4-4-2'].slots[0]!;const first=setLineupPlayer(state,slot.id,player.id,[player]);expect(first.error).toBeNull();expect(selectFormation(first.state,'4-3-3').state.lineup).toEqual({});expect(autoSelect(state,[player]).state.formation).toBe('4-4-2');});
});
