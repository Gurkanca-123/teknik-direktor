import { describe, expect, it } from 'vitest';
import { chooseBestLineup, formations, validateSelection, validateSquad, type SquadSelection } from '../../src/sim/world/squad';
import { generatePlayer } from '../../src/data/generators/player';
import { generateWorld } from '../../src/data/generators/world';

const players=generateWorld(19).clubs.slice(0,1).flatMap((club)=>Array.from({length:24},(_,i)=>generatePlayer(i+100,'world',club,i)));
const complete=(formation:SquadSelection['formation']='4-4-2'):SquadSelection=>chooseBestLineup(players,formation);
describe('kadro sınırları',()=>{
  it('20–24 oyuncu sınırını uygular',()=>{expect(validateSquad(players.slice(0,20)).valid).toBe(true);expect(validateSquad(players.slice(0,19)).errors).toContain('KADRO_BOYUTU_GECERSIZ');expect(validateSquad([...players, ...players.slice(0,1)]).valid).toBe(false);});
  it('altı dizilişin hepsi 11 yuva taşır',()=>{for(const formation of Object.values(formations)) expect(formation.slots).toHaveLength(11);});
  it('ilk 11 ve en fazla 7 yedeği doğrular',()=>{const pick=complete();expect(Object.keys(pick.lineup)).toHaveLength(11);expect(pick.substitutes.length).toBeLessThanOrEqual(7);expect(validateSelection(pick,players).valid).toBe(true);});
  it('eksik ilk 11’i reddeder',()=>{const pick=complete();const slot=Object.keys(pick.lineup)[0]!;delete pick.lineup[slot];expect(validateSelection(pick,players).errors).toContain('ILK_ON_BIR_TAM_OLMALI');});
  it('sekizinci yedeği reddeder',()=>{const pick=complete();pick.substitutes.push('extra');expect(validateSelection(pick,players).errors).toContain('YEDEK_SINIRI_ASILDI');});
  it('tekrar seçilen oyuncuyu reddeder',()=>{const pick=complete();pick.substitutes[0]=Object.values(pick.lineup)[0]!;expect(validateSelection(pick,players).errors).toContain('OYUNCU_IKI_KEZ_SECILDI');});
  it('sakat oyuncuyu ilk 11 ve yedeğe almaz',()=>{const pick=complete();const id=Object.values(pick.lineup)[0]!;const injured=players.map(p=>p.id===id?{...p,injuryStatus:'injured' as const,injuryDaysRemaining:3}:p);expect(validateSelection(pick,injured).errors).toContain('OYUNCU_UYGUN_DEGIL');});
  it('sakat oyuncuyu yedeğe almaz',()=>{const pick=complete();const id=pick.substitutes[0]!;const injured=players.map(p=>p.id===id?{...p,injuryStatus:'injured' as const,injuryDaysRemaining:3}:p);expect(validateSelection(pick,injured).errors).toContain('OYUNCU_UYGUN_DEGIL');});
  it('cezalı oyuncuyu reddeder',()=>{const pick=complete();const id=Object.values(pick.lineup)[0]!;const banned=players.map(p=>p.id===id?{...p,suspendedMatches:1}:p);expect(validateSelection(pick,banned).errors).toContain('OYUNCU_UYGUN_DEGIL');});
  it('cezalı oyuncuyu yedeğe almaz',()=>{const pick=complete();const id=pick.substitutes[0]!;const banned=players.map(p=>p.id===id?{...p,suspendedMatches:1}:p);expect(validateSelection(pick,banned).errors).toContain('OYUNCU_UYGUN_DEGIL');});
  it('mevki uyumu 0 olan oyuncu da yuvaya konabilir (mevki esnekliği)',()=>{const pick=complete();const slot=Object.keys(pick.lineup)[0]!;const id=pick.lineup[slot]!;const altered=players.map(p=>p.id===id?{...p,positions:{}}:p);expect(validateSelection(pick,altered).errors).not.toContain('POZISYON_UYGUN_DEGIL');});
  it('maç kadrosunda yedinci yabancıyı reddeder',()=>{const pick=complete();const ids=[...Object.values(pick.lineup),...pick.substitutes].slice(0,7);const altered=players.map(p=>{if(!ids.includes(p.id))return p;const {secondNationality:_second,...rest}=p;return {...rest,nationality:'OSK'};});expect(validateSelection(pick,altered).errors).toContain('YABANCI_SINIRI_ASILDI');});
  it('otomatik seçimi deterministik tutar',()=>{expect(complete()).toEqual(complete());});
});
