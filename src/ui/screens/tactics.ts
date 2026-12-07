import type { TacticPackage } from '../../sim/world/squad/tactics';
import { ROLE_CATALOG, rolesForPosition } from '../../sim/world/squad/tactics';
import { formations } from '../../sim/world/squad/formations';
import type { PersistedWorld } from '../../store/persistence';
import { calculateTacticalFit } from '../../sim/world/squad/tactics';
import { autoSelect, selectFormation } from '../../store/commands/squad';

const attacks = [
  'short_buildup', 'long_ball', 'wing_play', 'central_attack', 'through_balls', 'slow_buildup', 'fast_transition',
];
const defences = ['high_press', 'deep_block', 'back_three', 'wide_block', 'counter'];
const labels: Record<string, string> = {
  short_buildup: 'Kısa pasla çıkış', long_ball: 'Uzun top', wing_play: 'Kanat oyunu',
  central_attack: 'Merkezden hücum', through_balls: 'Savunma arkası pas', slow_buildup: 'Sabırlı hücum',
  fast_transition: 'Hızlı geçiş', high_press: 'Önde baskı', deep_block: 'Derin blok',
  back_three: 'Üçlü savunma', wide_block: 'Geniş blok', counter: 'Kontra atak',
};

export function tacticsScreen(data: PersistedWorld, clubId: string, tactic: TacticPackage, nav: string): string {
  const formation = formations[tactic.formation];
  const squad = data.players.filter((player) => player.clubId === clubId);
  const selection = previewSelection(data, clubId, tactic.formation, squad);
  const lineup = formation.slots.map((slot) => {
    const player = squad.find((item) => item.id === selection?.lineup[slot.id]);
    const roles = rolesForPosition(slot.position);
    const playerName = player ? `${player.givenName} ${player.familyName}` : 'Oyuncu seçilmedi';
    const options = roles.map((role) => {
      const selected = tactic.roles[slot.id] === role ? 'selected' : '';
      return `<option value="${role}" ${selected}>${ROLE_CATALOG[role].label}</option>`;
    }).join('');
    return `<label class="tactic-role">${slot.position} · ${playerName}
      <select data-role="${slot.id}">${options}</select></label>`;
  }).join('');
  const fit = selection ? calculateTacticalFit(formation.slots.flatMap((slot) => {
    const player = squad.find((item) => item.id === selection.lineup[slot.id]);
    return player ? [{ player, position: slot.position }] : [];
  }), tactic) : 0;
  const instructions = Object.entries(tactic.instructions).map(([key, setting]) => `<label class="instruction">
    <span>${instructionLabel(key)}</span><small>${instructionDescription(key)}</small>
    <input type="range" min="0" max="100" value="${setting.raw}" data-instruction="${key}">
  </label>`).join('');
  return `<header><h1>Taktik</h1>${nav}</header><main class="tactics-page">
    <p class="tactic-overview">${tacticSummary(tactic)}</p>
    <label>Diziliş<select id="tactic-formation">${Object.keys(formations).map((id) => {
      const selected = tactic.formation === id ? 'selected' : '';
      return `<option ${selected}>${id}</option>`;
    }).join('')}</select></label>
    <div class="tactic-plans">
      <label>Hücum planı<select id="attack-plan">${attacks.map((id) => {
        const selected = tactic.attackPlan === id ? 'selected' : '';
        return `<option value="${id}" ${selected}>${labels[id]}</option>`;
      }).join('')}</select></label>
      <label>Savunma planı<select id="defence-plan">${defences.map((id) => {
        const selected = tactic.defencePlan === id ? 'selected' : '';
        return `<option value="${id}" ${selected}>${labels[id]}</option>`;
      }).join('')}</select></label>
    </div>
    <h2>Takım talimatları</h2><div class="instruction-grid">${instructions}</div>
    <h2>Oyuncu rolleri</h2><div class="role-grid">${lineup}</div>
    <p class="fit-summary">Taktik uyumu: <strong id="fit-value">${fit}</strong>/100 · ${fitText(fit)}</p>
    <button id="save-tactic" class="primary">Taktiği kaydet</button>
    <button id="load-tactic">Kaydedilmiş taktiği aç</button>
  </main>`;
}

function previewSelection(
  data: PersistedWorld,
  clubId: string,
  formation: TacticPackage['formation'],
  roster: PersistedWorld['players'],
) {
  const current = data.squadSelections?.[clubId];
  if (!current || current.formation === formation) return current;
  return autoSelect(selectFormation(current, formation).state, roster).state;
}

export function tacticSummary(tactic: TacticPackage): string {
  const instructions = Object.entries(tactic.instructions)
    .map(([key, setting]) => `${instructionLabel(key)} ${setting.raw}`)
    .join(', ');
  return `Hücum planı: ${labels[tactic.attackPlan]}. Savunma planı: ${labels[tactic.defencePlan]}. `
    + `Takım talimatları (0–100): ${instructions}.`;
}
function instructionLabel(key: string): string {
  const names: Record<string,string> = { possession_patience:'Topa sahip olma sabrı',pass_length_bias:'Pas uzunluğu',
    tempo_intent:'Tempo',attack_width:'Hücum genişliği',press_intensity:'Pres yoğunluğu',
    defensive_line_height:'Savunma çizgisi',attacking_commitment:'Hücuma katılım',
    counterattack_intent:'Kontra atak eğilimi',challenge_intensity:'Mücadele sertliği' };
  return names[key] ?? key;
}
function instructionDescription(key: string): string {
  const descriptions: Record<string,string> = { possession_patience:'Yüksek değer, daha sabırlı paslaşma sağlar.',
    pass_length_bias: 'Değer arttıkça daha uzun paslar seçilir.',
    tempo_intent: 'Yüksek tempo daha hızlı karar ve oyun getirir.',
    attack_width: 'Takım hücumda daha geniş alan kullanır.',
    press_intensity: 'Top kaybı sonrası baskıyı belirler.',
    defensive_line_height: 'Yüksek değer savunmayı öne taşır.',
    attacking_commitment: 'Hücum desteğine çıkan oyuncu sayısını etkiler.',
    counterattack_intent: 'Top kazanımında hızlı çıkış isteğini belirler.',
    challenge_intensity: 'Müdahalelerin sertliğini belirler.',
  };
  return descriptions[key] ?? '';
}
export function fitText(fit: number): string {
  return fit >= 80 ? 'Taktik oyuncu grubuna çok uygun.' : fit >= 60 ? 'Taktik genel olarak uyumlu.'
    : fit >= 40 ? 'Bazı roller kadroyla uyuşmuyor.' : 'Diziliş ve roller kadroyla uyumsuz.';
}
