import type { TacticPackage } from '../../sim/world/squad/tactics';
import type { TeamInstructionKey } from '../../sim/world/squad/tactics/types';
import { effectText, instructionEffects, type InstructionRaws } from '../../sim/world/squad/tactics/effects';
import { ROLE_CATALOG, rolesForPosition } from '../../sim/world/squad/tactics';
import { formations } from '../../sim/world/squad/formations';
import type { PersistedWorld } from '../../store/persistence';
import { calculateTacticalFit } from '../../sim/world/squad/tactics';
import { autoSelect, selectFormation } from '../../store/commands/squad';
import type { SquadSelection } from '../../sim/world/squad';
import { benchMarkup, defaultBoardUi, pitchMarkup, positionShort, teamScore,
  benchStrip, pickDetailMarkup, type BoardTab, type TacticBoardUi } from './tactics-board';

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

const tabNames: Record<BoardTab, string> = {
  squad: 'Kadro', formation: 'Diziliş', instructions: 'Talimatlar', roles: 'Roller',
};

function optionList(ids: readonly string[], current: string): string {
  return ids.map((id) => `<option value="${id}" ${current === id ? 'selected' : ''}>${labels[id]}</option>`).join('');
}

function rolesMarkup(tactic: TacticPackage, squad: PersistedWorld['players'], selection?: SquadSelection): string {
  return formations[tactic.formation].slots.map((slot) => {
    const player = squad.find((item) => item.id === selection?.lineup[slot.id]);
    const playerName = player ? `${player.givenName} ${player.familyName}` : 'Oyuncu seçilmedi';
    const options = rolesForPosition(slot.position).map((role) => `<option value="${role}" `
      + `${tactic.roles[slot.id] === role ? 'selected' : ''}>${ROLE_CATALOG[role].label}</option>`).join('');
    return `<label class="tactic-role">${positionShort[slot.position]} · ${playerName}`
      + `<select data-role="${slot.id}">${options}</select></label>`;
  }).join('');
}

function formationMarkup(tactic: TacticPackage): string {
  const tiles = Object.keys(formations).map((id) => `<button type="button" class="formation-tile`
    + `${tactic.formation === id ? ' active' : ''}" data-formation-pick="${id}" `
    + `aria-pressed="${tactic.formation === id}">${id}</button>`).join('');
  return `<label>Diziliş<select id="tactic-formation">${Object.keys(formations).map((id) =>
    `<option ${tactic.formation === id ? 'selected' : ''}>${id}</option>`).join('')}</select></label>`
    + `<div class="formation-tiles">${tiles}</div>`
    + '<p class="board-hint">Diziliş değişikliği kaydedilince ilk 11 yeni dizilişe göre otomatik kurulur.</p>';
}

export function tacticsScreen(data: PersistedWorld, clubId: string, tactic: TacticPackage, nav: string,
  ui: TacticBoardUi = defaultBoardUi(), title = 'Taktik'): string {
  const formation = formations[tactic.formation];
  const squad = data.players.filter((player) => player.clubId === clubId);
  const selection = previewSelection(data, clubId, tactic.formation, squad);
  const interactive = Boolean(selection) && data.squadSelections?.[clubId]?.formation === tactic.formation;
  const fit = selection ? calculateTacticalFit(formation.slots.flatMap((slot) => {
    const player = squad.find((item) => item.id === selection.lineup[slot.id]);
    return player ? [{ player, position: slot.position }] : [];
  }), tactic) : 0;
  const raws = Object.fromEntries(Object.entries(tactic.instructions)
    .map(([key, setting]) => [key, setting.raw])) as InstructionRaws;
  const instructions = Object.entries(tactic.instructions).map(([key, setting]) => `<label class="instruction">
    <span>${instructionLabel(key)}
      <b class="instruction-value" data-instruction-value="${key}">${setting.raw}</b></span>
    <small>${instructionDescription(key)}</small>
    <input type="range" min="0" max="100" value="${setting.raw}" data-instruction="${key}">
    <small class="effect-preview" data-effect-preview="${key}">${effectText(instructionEffects(
      key as TeamInstructionKey, raws))}</small>
  </label>`).join('');
  const tabs = (Object.keys(tabNames) as BoardTab[]).map((tab) => `<button type="button" role="tab" `
    + `data-board-tab="${tab}" aria-selected="${ui.tab === tab}">${tabNames[tab]}</button>`).join('');
  const panel = (tab: BoardTab, body: string) => `<div class="board-panel" role="tabpanel" `
    + `data-board-panel="${tab}"${ui.tab === tab ? '' : ' hidden'}>${body}</div>`;
  const score = selection ? teamScore(selection, squad) : 0;
  return `<header><h1>${title}</h1>${nav}</header><main class="tactics-page tactics-board">
    <section class="board-left"><p class="board-recalc" data-recalc aria-live="polite" hidden></p>
      ${selection ? pitchMarkup(selection, squad, ui, interactive)
        + benchStrip(selection, squad, ui, interactive) : '<p>İlk 11 henüz kurulmadı.</p>'}
      <div class="board-footer"><span>Takım puanı <b class="team-score" data-team-score>${score}</b></span>
        <span>Taktik uyumu <b data-fit-value id="fit-value">${Math.round(fit)}</b>/100</span>
        <span>Diziliş <b class="formation-indicator">${tactic.formation}</b></span></div>
      ${interactive ? '' : '<p class="board-hint">Önizleme: diziliş kaydedilince oyuncular yerleştirilebilir.</p>'}
      <p class="board-message" role="status">${ui.message}${pickDetailMarkup(selection, squad, ui)}</p></section>
    <section class="board-right"><nav class="board-tabs" role="tablist" aria-label="Taktik bölümleri">${tabs}</nav>
      ${panel('squad', selection ? benchMarkup(selection, squad, ui, interactive) : '')}
      ${panel('formation', formationMarkup(tactic))}
      ${panel('instructions', `<p class="tactic-overview">${tacticSummary(tactic)}</p><div class="tactic-plans">
        <label>Hücum planı<select id="attack-plan">${optionList(attacks, tactic.attackPlan)}</select></label>
        <label>Savunma planı<select id="defence-plan">${optionList(defences, tactic.defencePlan)}</select></label>
        </div><p class="board-hint">Etki önizlemesi maç motorunun katsayılarından hesaplanır (50 = dengeli; rakip
        varsayılan).</p><div class="instruction-grid">${instructions}</div>`)}
      ${panel('roles', `<div class="role-grid">${rolesMarkup(tactic, squad, selection)}</div>`)}
      <p class="fit-summary">${fitText(Math.round(fit))}</p>
      <div class="board-actions"><button id="save-tactic" class="primary">Taktiği kaydet</button>
      <button id="load-tactic">Kaydedilmiş taktiği aç</button></div></section>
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
