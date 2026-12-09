import { generateWorld } from '../src/data/generators/world';
import { generateLeagueFixtures } from '../src/sim/world/competitions';
import { NameGenerator } from '../src/data/names';
import { checksum, stableJson } from '../src/store/persistence';
export function calculate() {
 const values: Record<string, Record<string,string>> = {world:{},fixtures:{},names:{}};
 for(const seed of [1,2,3,42,2026]) { const w=generateWorld(seed); values.world[String(seed)]=checksum(stableJson(w)); values.fixtures[String(seed)]=checksum(stableJson(w.leagues.map(l=>generateLeagueFixtures(l.clubIds,`${seed}:${l.id}`,l.id,1)))); const names=new NameGenerator(seed); values.names[String(seed)]=checksum(stableJson(Array.from({length:40},()=>names.person('arel')))); }
 return values;
}
