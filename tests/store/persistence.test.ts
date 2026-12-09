import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { generateWorld } from '../../src/data/generators/world';
import { generateWorldPlayers } from '../../src/data/generators/player';
import { saveSlot, loadSlot, worldHash, type PersistedWorld } from '../../src/store/persistence';
import { generateLeagueFixtures } from '../../src/sim/world/competitions';
function fixture(seed: number): PersistedWorld { const world=generateWorld(seed); const players=generateWorldPlayers(seed,world.country.id,world.clubs); return {world,players:[...players.clubPlayers,...players.freeAgents],fixtures:Object.fromEntries(world.leagues.map((l)=>[l.id,generateLeagueFixtures(l.clubIds,seed,l.id,1)]))}; }
beforeEach(async () => { indexedDB.deleteDatabase('teknik-direktor'); });
describe('IndexedDB career slots', () => {
  it('round trips a saved squad selection', async () => {
    const data=fixture(12); const club=data.world.clubs[0]!; const keeper=data.players.find((player)=>player.clubId===club.id&&player.positions.GK!==undefined)!;
    data.squadSelections={[club.id]:{clubId:club.id,formation:'4-4-2',lineup:{'GK-1':keeper.id},substitutes:[]}};
    await saveSlot(1,data); const loaded=await loadSlot(1); expect(loaded?.squadSelections).toEqual(data.squadSelections);
  });
  it('round trips stable world hashes for 100 seeds', async () => { for(let seed=1;seed<=100;seed++){ const data=fixture(seed); await saveSlot(1,data); const loaded=await loadSlot(1); expect(loaded && worldHash(loaded)).toBe(worldHash(data)); } }, 30000);
  it('keeps three slots independent', async () => { const a=fixture(10),b=fixture(20),c=fixture(30); await saveSlot(1,a); await saveSlot(2,b); await saveSlot(3,c); expect(worldHash((await loadSlot(1))!)).toBe(worldHash(a)); expect(worldHash((await loadSlot(2))!)).toBe(worldHash(b)); expect(worldHash((await loadSlot(3))!)).toBe(worldHash(c)); });
  it('requires a schema version', async () => { const data=fixture(5); await saveSlot(1,data); const db=await new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open('teknik-direktor');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)}); await new Promise<void>((resolve,reject)=>{const tx=db.transaction('slots','readwrite'); const r=tx.objectStore('slots').get(1);r.onsuccess=()=>{const value=r.result as Record<string,unknown>;delete value.schemaVersion;tx.objectStore('slots').put(value)};tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error)}); db.close(); await expect(loadSlot(1)).rejects.toThrow(/şema sürümü eksik/i); });
  it('converts a quota failure and closes the opened database', async () => {
    const put = vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(() => { throw new DOMException('storage full', 'QuotaExceededError'); });
    try { await expect(saveSlot(1, fixture(7))).rejects.toThrow(/yeterli alan yok/i); }
    finally { put.mockRestore(); }
    expect(await loadSlot(1)).toBeNull();
  });
});
