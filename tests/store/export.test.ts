import { describe, expect, it } from 'vitest';
import { generateWorld } from '../../src/data/generators/world';
import { generateWorldPlayers } from '../../src/data/generators/player';
import { exportSave, importSave } from '../../src/store/export';
import { worldHash } from '../../src/store/persistence';
const world=generateWorld(100);const generated=generateWorldPlayers(100,world.country.id,world.clubs);const data={world,players:[...generated.clubPlayers,...generated.freeAgents],fixtures:{}};
describe('portable save files',()=>{
 it('exports and imports equal world hashes for 100 seeds',()=>{for(let seed=1;seed<=100;seed++){const w=generateWorld(seed);const p=generateWorldPlayers(seed,w.country.id,w.clubs);const value={world:w,players:[...p.clubPlayers,...p.freeAgents],fixtures:{}};expect(worldHash(importSave(exportSave(value)))).toBe(worldHash(value));}}, 30000);
 it('rejects ten independent corruptions',()=>{const base=JSON.parse(exportSave(data)) as Record<string,unknown>;const cases: unknown[]=[];for(const [key,val] of [['header','bad'],['schemaVersion',99],['simVersion','old'],['checksum','00000000'],['worldHash','00000000'],['payload',null],['payload',{}],['checksum',null],['header',null],['schemaVersion',null]] as [string,unknown][]) cases.push({...base,[key]:val});for(const broken of cases)expect(()=>importSave(JSON.stringify(broken))).toThrow();expect(()=>importSave('{')).toThrow();});
});
