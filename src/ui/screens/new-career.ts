export function newCareerScreen(storage: string): string {
  return `<section class="welcome"><p class="eyebrow">VEYRUNA • FUTBOL DÜNYASI</p><h1>Teknik Direktör</h1><p>Kendi kariyerini başlat.</p><label for="seed">Kariyer tohumu</label><div class="seed-row"><input id="seed" value="2026" aria-label="Kariyer tohumu"><button id="random-seed" type="button">Rastgele seed</button></div><button class="primary" id="start">Yeni kariyer başlat</button></section>${storage}`;
}
