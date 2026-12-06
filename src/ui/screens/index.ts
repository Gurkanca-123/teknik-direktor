import { generateWorld } from '../../data/generators/world';
import { randomSeed } from '../../shared/random';
import { generateWorldPlayers } from '../../data/generators/player';
import { generateLeagueFixtures } from '../../sim/world/competitions';
import { loadSlot, saveSlot, worldHash, type PersistedWorld } from '../../store/persistence';
import { downloadSave, exportSave, importSave } from '../../store/export';
import './style.css';

export function renderApp(root: HTMLElement): void {
  let data: PersistedWorld | null = null; let selectedClub = ''; let page = 'new';
  const render = () => {
    if (page === 'new') root.innerHTML = `<section class="welcome"><p class="eyebrow">VEYRUNA • FUTBOL DÜNYASI</p><h1>Teknik Direktör</h1><p>Kendi kariyerini başlat.</p><label for="seed">Kariyer tohumu</label><div class="seed-row"><input id="seed" value="2026" aria-label="Kariyer tohumu"><button id="random-seed" type="button">Rastgele seed</button></div><button class="primary" id="start">Yeni kariyer başlat</button></section>${storageControls()}`;
    else if (data) {
      const world = data.world;
      if (page === 'table') root.innerHTML = `<header><h1>Veyruna</h1><nav><button data-page="table">Lig tablosu</button><button data-page="clubs">Kulüpler</button><button data-page="fixtures">Fikstür</button></nav></header><div class="tabs">${world.leagues.map((l) => `<button data-league="${l.id}">${l.name}</button>`).join('')}</div><h2>${world.leagues.find((l) => l.id === currentLeague)?.name ?? 'Birlik Ligi'}</h2><div class="table-wrap"><table><thead><tr><th scope="col">Sıra</th><th scope="col">Kulüp</th><th scope="col">O</th><th scope="col">P</th></tr></thead><tbody>${world.clubs.filter((c) => c.leagueId === currentLeague).map((c, i) => `<tr><td>${i + 1}</td><td><button class="text-button" data-club="${c.id}">${c.name}</button></td><td>0</td><td>0</td></tr>`).join('')}</tbody></table></div>${storageControls()}`;
      else if (page === 'clubs') root.innerHTML = `<header><h1>Kulüpler</h1>${nav()}</header>${world.clubs.map((c) => `<button class="club-row" data-club="${c.id}">${c.name}<small>${world.leagues.find((l) => l.id === c.leagueId)?.name}</small></button>`).join('')}${storageControls()}`;
      else if (page === 'detail') { const club = world.clubs.find((c) => c.id === selectedClub); const squad = data.players.filter((p) => p.clubId === selectedClub); root.innerHTML = `<header><h1>${club?.name ?? 'Kulüp'}</h1>${nav()}</header><h2>Kadro <small>${squad.length} oyuncu</small></h2><div class="table-wrap"><table><thead><tr><th>Oyuncu</th><th>Yaş</th><th>Poz</th><th>Genel / CA</th><th>Temel nitelikler</th></tr></thead><tbody>${squad.map((p) => `<tr><td>${p.givenName} ${p.familyName}</td><td>${Math.floor(35 - p.birthDay / 52)}</td><td>${Object.keys(p.positions).join(', ')}</td><td>${Math.round(p.attributes.reduce((a,b)=>a+b,0)/p.attributes.length)} / ${p.ca}</td><td>${Array.from(p.attributes.slice(0, 3)).join(' · ')}</td></tr>`).join('')}</tbody></table></div>${storageControls()}`; }
      else { root.innerHTML = `<header><h1>Fikstür</h1>${nav()}</header><label>Hafta <select id="week">${Array.from({length:22},(_,i)=>`<option>${i+1}</option>`).join('')}</select></label><div id="matches"></div>${storageControls()}`; }
    }
    root.querySelector('#random-seed')?.addEventListener('click', () => { const input = root.querySelector<HTMLInputElement>('#seed'); if (input) input.value = randomSeed().toString(); });
    root.querySelector('#start')?.addEventListener('click', () => { const seed = root.querySelector<HTMLInputElement>('#seed')?.value ?? '2026'; const world = generateWorld(seed); const players = generateWorldPlayers(seed, world.country.id, world.clubs); const fixtures = Object.fromEntries(world.leagues.map((l) => [l.id, generateLeagueFixtures(l.clubIds, `${seed}:${l.id}`)])); data = { world, players: [...players.clubPlayers, ...players.freeAgents], fixtures }; currentLeague = world.leagues[0].id; page = 'table'; render(); });
    root.querySelectorAll<HTMLElement>('[data-page]').forEach((e) => e.onclick = () => { page = e.dataset.page ?? 'table'; render(); });
    root.querySelectorAll<HTMLElement>('[data-club]').forEach((e) => e.onclick = () => { selectedClub = e.dataset.club ?? ''; page = 'detail'; render(); });
    root.querySelectorAll<HTMLElement>('[data-league]').forEach((e) => e.onclick = () => { currentLeague = e.dataset.league ?? ''; render(); });
    root.querySelector('#week')?.addEventListener('change', (event) => { const round = Number((event.target as HTMLSelectElement).value); const output = root.querySelector('#matches'); if (output && data) output.innerHTML = Object.entries(data.fixtures).map(([id, weeks]) => `<h2>${id}</h2>${((weeks as Array<Array<{homeClubId:string;awayClubId:string}>>)[round-1] ?? []).map((f) => `<p>${data?.world.clubs.find(c=>c.id===f.homeClubId)?.name} – ${data?.world.clubs.find(c=>c.id===f.awayClubId)?.name}</p>`).join('')}`).join(''); });
    root.querySelectorAll<HTMLButtonElement>('[data-save]').forEach((b) => b.onclick = async () => { if(data) { await saveSlot(Number(b.dataset.save), data); alert('Kariyer kaydedildi.'); } });
    root.querySelectorAll<HTMLButtonElement>('[data-load]').forEach((b) => b.onclick = async () => { data = await loadSlot(Number(b.dataset.load)); if(data) { page='table'; currentLeague=data.world.leagues[0].id; render(); } else alert('Bu yuva boş.'); });
    root.querySelector('#export')?.addEventListener('click', () => { if(data) downloadSave(data); });
    root.querySelector('#import-file')?.addEventListener('change', async (e) => { const file=(e.target as HTMLInputElement).files?.[0]; if(file) { data=importSave(await file.text()); page='table'; currentLeague=data.world.leagues[0].id; render(); } });    const weekSelect = root.querySelector<HTMLSelectElement>('#week');
    if (weekSelect) weekSelect.dispatchEvent(new Event('change'));
  };
  let currentLeague = ''; const nav = () => '<nav><button data-page="table">Lig tablosu</button><button data-page="clubs">Kulüpler</button><button data-page="fixtures">Fikstür</button></nav>';
  const storageControls = () => `<aside><strong>Kariyer kaydı</strong><div class="slots">${[1,2,3].map(i=>`<span>Yuva ${i} <button data-save="${i}" ${data ? "" : "disabled"}>Kaydet</button><button data-load="${i}">Yükle</button></span>`).join('')}</div><button id="export">Dışa aktar</button><label class="file-label">İçe aktar<input id="import-file" type="file" accept="application/json"></label><small>Hash: ${data ? worldHash(data) : ''}</small></aside>`;
  render();
}
