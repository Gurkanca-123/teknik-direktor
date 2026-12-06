import { describe, expect, it } from 'vitest';
import { generateWorld } from '../../src/data/generators/world';
import { generateWorldPlayers } from '../../src/data/generators/player';
import { exportSave, importSave } from '../../src/store/export';
import { worldHash, checksum, stableJson } from '../../src/store/persistence';
import { generateLeagueFixtures } from '../../src/sim/world/competitions';
const world=generateWorld(100);const generated=generateWorldPlayers(100,world.country.id,world.clubs);const data={world,players:[...generated.clubPlayers,...generated.freeAgents],fixtures:Object.fromEntries(world.leagues.map((l)=>[l.id,generateLeagueFixtures(l.clubIds,100)]))};
describe('portable save files',()=>{
 it('exports and imports equal world hashes for 100 seeds',()=>{for(let seed=1;seed<=100;seed++){const w=generateWorld(seed);const p=generateWorldPlayers(seed,w.country.id,w.clubs);const value={world:w,players:[...p.clubPlayers,...p.freeAgents],fixtures:Object.fromEntries(w.leagues.map((l)=>[l.id,generateLeagueFixtures(l.clubIds,seed)]))};expect(worldHash(importSave(exportSave(value)))).toBe(worldHash(value));}}, 30000);
 it('rejects malformed nested payloads and envelope corruptions',()=>{const base=JSON.parse(exportSave(data)) as Record<string,unknown>;const payload=base.payload as Record<string,unknown>;const players=payload.players as Record<string,unknown>[];const cases: Record<string,unknown>[]=[];for(const [key,val] of [['header','bad'],['schemaVersion',99],['simVersion','old'],['checksum','00000000'],['worldHash','00000000'],['payload',null],['payload',{}],['checksum',null],['header',null],['schemaVersion',null]] as [string,unknown][]) cases.push({...base,[key]:val});
 const changed=(update:(copy:Record<string,unknown>)=>void)=>{const copy=structuredClone(payload) as Record<string,unknown>;update(copy);cases.push({...base,payload:copy,checksum:checksum(stableJson(copy))});};
 changed((p)=>{(p.players as unknown[])[0]= {...players[0],attributes:[1]};});
 changed((p)=>{const a=[...(players[0]!.attributes as number[])];a[0]=0;(p.players as Record<string,unknown>[])[0]!.attributes=a;});
 changed((p)=>{const a=[...(players[0]!.attributes as number[])];a[0]=25;(p.players as Record<string,unknown>[])[0]!.attributes=a;});
 changed((p)=>{(p.players as Record<string,unknown>[])[0]!.clubId='unknown';});
 changed((p)=>{p.fixtures={};});
 changed((p)=>{(p.players as Record<string,unknown>[])[1]!.id=(p.players as Record<string,unknown>[])[0]!.id;});
 for(const broken of cases)expect(()=>importSave(JSON.stringify(broken))).toThrow();expect(()=>importSave('{')).toThrow();});
});
