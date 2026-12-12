import './tactics-panel.css';
import type { Player, Position } from '../../data/generators/player';
import type { SquadSelection } from '../../sim/world/squad';
import type { TacticPackage, TeamInstructionKey } from '../../sim/world/squad/tactics/types';
import { ROLE_CATALOG, rolesForPosition } from '../../sim/world/squad/tactics';
import { formations } from '../../sim/world/squad/formations';
import { effectText, instructionEffects, type InstructionRaws } from '../../sim/world/squad/tactics/effects';
import { positionFit } from '../../sim/world/squad/eligibility';
import { visibleOverall } from '../../sim/world/squad/visibleRating';
import { LINE_WEIGHTS } from '../../engine/match/shape';
import { positionShort } from './tactics-board';

/** Tek dokunuş hazır taktikler (ham 0–100; pas uzunluğu 50 = dengeli). */
export const TACTIC_PRESETS: Record<string, { attackPlan?: TacticPackage['attackPlan'];
  defencePlan?: TacticPackage['defencePlan']; raws: Partial<Record<TeamInstructionKey, number>> }> = {
  Dengeli: { attackPlan: 'fast_transition', defencePlan: 'wide_block', raws: {
    possession_patience: 50, pass_length_bias: 50, tempo_intent: 50, attack_width: 50, press_intensity: 50,
    defensive_line_height: 50, attacking_commitment: 50, counterattack_intent: 50, challenge_intensity: 50 } },
  Hücum: { raws: { attacking_commitment: 80, tempo_intent: 70, defensive_line_height: 65 } },
  Kontra: { attackPlan: 'fast_transition', raws: { counterattack_intent: 100, pass_length_bias: 70,
    defensive_line_height: 35, attacking_commitment: 40 } },
  Savunma: { defencePlan: 'deep_block', raws: {
    attacking_commitment: 20, defensive_line_height: 30, tempo_intent: 40 } },
  'Yüksek pres': { defencePlan: 'high_press', raws: { press_intensity: 85, defensive_line_height: 75 } },
  'Topa sahip': { attackPlan: 'short_buildup', raws: {
    possession_patience: 85, pass_length_bias: 20, tempo_intent: 35 } },
};

export function applyPreset(tactic: TacticPackage, name: string): TacticPackage {
  const preset = TACTIC_PRESETS[name];
  if (!preset) return tactic;
  const base = name === 'Dengeli' ? tactic : applyPreset(tactic, 'Dengeli');
  const instructions = { ...base.instructions };
  for (const [key, raw] of Object.entries(preset.raws) as [TeamInstructionKey, number][]) {
    instructions[key] = { raw, value: key === 'pass_length_bias' ? (raw - 50) / 50 : raw / 100 };
  }
  return { ...base, instructions, ...(preset.attackPlan ? { attackPlan: preset.attackPlan } : {}),
    ...(preset.defencePlan ? { defencePlan: preset.defencePlan } : {}) };
}

/** Şu anki talimatlar bir hazır taktikle birebir eşleşiyorsa adı. */
export function activePreset(tactic: TacticPackage): string | null {
  for (const name of Object.keys(TACTIC_PRESETS)) {
    const expected = applyPreset(tactic, name);
    const same = (Object.keys(expected.instructions) as TeamInstructionKey[])
      .every((key) => expected.instructions[key].raw === tactic.instructions[key].raw)
      && expected.attackPlan === tactic.attackPlan && expected.defencePlan === tactic.defencePlan;
    if (same) return name;
  }
  return null;
}

export function presetBar(tactic: TacticPackage): string {
  const active = activePreset(tactic);
  return '<div class="preset-bar" role="group" aria-label="Hazır taktikler">'
    + Object.keys(TACTIC_PRESETS).map((name) => `<button type="button" class="chip" data-preset="${name}" `
      + `aria-pressed="${active === name}">${name}</button>`).join('') + '</div>';
}

export function formationBar(tactic: TacticPackage): string {
  const ids = Object.keys(formations);
  return '<div class="formation-bar"><label class="compact-select">Diziliş<select id="tactic-formation">'
    + ids.map((id) => `<option ${tactic.formation === id ? 'selected' : ''}>${id}</option>`).join('')
    + '</select></label><div class="chip-row">' + ids.map((id) => `<button type="button" class="chip" `
      + `data-formation-pick="${id}" aria-pressed="${tactic.formation === id}">${id}</button>`).join('')
    + '</div></div>';
}

const STEPS = [0, 25, 50, 75, 100] as const;
const STEP_LABELS: Record<TeamInstructionKey, readonly string[]> = {
  attacking_commitment: ['Çok temkinli', 'Temkinli', 'Dengeli', 'Hücumcu', 'Çok hücumcu'],
  possession_patience: ['Direkt', 'Az sabır', 'Normal', 'Sabırlı', 'Çok sabırlı'],
  pass_length_bias: ['Çok kısa', 'Kısa', 'Karışık', 'Uzun', 'Çok uzun'],
  tempo_intent: ['Çok yavaş', 'Yavaş', 'Normal', 'Hızlı', 'Çok hızlı'],
  attack_width: ['Çok dar', 'Dar', 'Normal', 'Geniş', 'Çok geniş'],
  counterattack_intent: ['Yerleş', 'Dengeli', 'Hemen kontra'],
  press_intensity: ['Geri çekil', 'Az', 'Normal', 'Yoğun', 'Çok yoğun'],
  defensive_line_height: ['Çok derin', 'Derin', 'Normal', 'Önde', 'Çok önde'],
  challenge_intensity: ['Yumuşak', 'Dikkatli', 'Normal', 'Sert', 'Çok sert'],
};
const SHORT_NAMES: Record<TeamInstructionKey, string> = {
  attacking_commitment: 'Mentalite', possession_patience: 'Sabır', pass_length_bias: 'Pas uzunluğu',
  tempo_intent: 'Tempo', attack_width: 'Genişlik', counterattack_intent: 'Top kazanınca',
  press_intensity: 'Top kaybedince pres', defensive_line_height: 'Savunma çizgisi',
  challenge_intensity: 'Müdahale',
};
export const INSTRUCTION_GROUPS: ReadonlyArray<readonly [string, readonly TeamInstructionKey[]]> = [
  ['Hücumda', ['attacking_commitment', 'possession_patience', 'pass_length_bias', 'tempo_intent', 'attack_width']],
  ['Topu kaybedince / kazanınca', ['press_intensity', 'counterattack_intent']],
  ['Savunmada', ['defensive_line_height', 'challenge_intensity']],
];

function nearest(raw: number, steps: readonly number[]): number {
  return steps.reduce((best, step) => Math.abs(step - raw) < Math.abs(best - raw) ? step : best, steps[0]!);
}

export function segmented(key: TeamInstructionKey, raw: number, raws: InstructionRaws): string {
  const labels = STEP_LABELS[key];
  const steps = labels.length === 3 ? [0, 50, 100] : [...STEPS];
  const current = nearest(raw, steps);
  return `<div class="instruction seg-instruction"><span class="seg-title">${SHORT_NAMES[key]}</span>`
    + `<input type="hidden" data-instruction="${key}" value="${raw}">`
    + `<div class="segmented" role="radiogroup" aria-label="${SHORT_NAMES[key]}">`
    + steps.map((step, index) => `<button type="button" role="radio" aria-checked="${step === current}" `
      + `data-seg-key="${key}" data-seg-value="${step}">${labels[index]}</button>`).join('')
    + `</div><small class="effect-preview" data-effect-preview="${key}">`
    + `${effectText(instructionEffects(key, raws))}</small></div>`;
}

export function groupedInstructions(tactic: TacticPackage, plans: string): string {
  const raws = Object.fromEntries(Object.entries(tactic.instructions)
    .map(([key, setting]) => [key, setting.raw])) as InstructionRaws;
  return INSTRUCTION_GROUPS.map(([title, keys], index) => `<fieldset class="instruction-group">`
    + `<legend>${title}</legend>${index === 0 ? plans : ''}`
    + keys.map((key) => segmented(key, tactic.instructions[key].raw, raws)).join('') + '</fieldset>').join('');
}

const DUTY_LABELS = { defend: 'Savunma', support: 'Destek', attack: 'Hücum' } as const;
type SlotDutyKey = keyof typeof DUTY_LABELS;

export function slotDutyOf(tactic: TacticPackage, slotId: string): SlotDutyKey | null {
  const explicit = tactic.duties?.[slotId];
  if (explicit) return explicit;
  const duty = ROLE_CATALOG[tactic.roles[slotId]!]?.duty;
  return duty === 'defend' || duty === 'support' || duty === 'attack' ? duty : null;
}

/** Karta dokununca açılan küçük sayfa: rol + görev (motor hat kütlesine yansır). */
export function roleSheet(tactic: TacticPackage, slotId: string | undefined, player: Player | undefined): string {
  const slot = formations[tactic.formation].slots.find((item) => item.id === slotId);
  if (!slot || !player) return '';
  const role = tactic.roles[slot.id];
  const options = rolesForPosition(slot.position).map((id) => `<option value="${id}" `
    + `${role === id ? 'selected' : ''}>${ROLE_CATALOG[id].label}</option>`).join('');
  const duty = slotDutyOf(tactic, slot.id);
  const duties = slot.position === 'GK' ? '' : '<div class="segmented" role="radiogroup" aria-label="Görev">'
    + (Object.keys(DUTY_LABELS) as SlotDutyKey[]).map((key) => `<button type="button" role="radio" `
      + `aria-checked="${duty === key}" data-sheet-duty="${slot.id}" data-duty="${key}">${DUTY_LABELS[key]}</button>`)
      .join('') + '</div>';
  return `<div class="role-sheet" data-role-sheet="${slot.id}"><strong>${player.givenName} ${player.familyName}`
    + ` · ${positionShort[slot.position]}</strong>`
    + `<label>Rol<select data-sheet-role="${slot.id}">${options}</select></label>`
    + `${duties}`
    + `<small>Hücum görevi oyuncuyu öne taşır (daha çok gol, daha çok boşluk);`
    + ` savunma görevi geride tutar.</small>`
    + '</div>';
}

export function lineStrengths(selection: SquadSelection, players: readonly Player[]):
  { def: number; mid: number; att: number;
  fit: number } {
  const sums = [0, 0, 0]; const weights = [0, 0, 0]; let fit = 0; let count = 0;
  for (const slot of formations[selection.formation].slots) {
    const player = players.find((item) => item.id === selection.lineup[slot.id]);
    if (!player) continue;
    const rating = visibleOverall(player) * positionFit(player, slot.position as Position).rating / 100;
    LINE_WEIGHTS[slot.position].forEach((weight, index) => {
      sums[index]! += weight * rating; weights[index]! += weight;
    });
    fit += positionFit(player, slot.position as Position).rating; count += 1;
  }
  const avg = (index: number) => Math.round(weights[index]! ? sums[index]! / weights[index]! : 0);
  return { def: avg(0), mid: avg(1), att: avg(2), fit: Math.round(count ? fit / count : 0) };
}

export function summaryBar(
  selection: SquadSelection | undefined, players: readonly Player[], tacticFit: number,
): string {
  if (!selection) return '';
  const lines = lineStrengths(selection, players);
  const tone = (value: number) => (value >= 75 ? 'good' : value >= 55 ? 'partial' : 'bad');
  const cell = (label: string, value: number, suffix = '') => `<div class="sum-cell tone-${tone(value)}">`
    + `<small>${label}</small><b>${value}${suffix}</b></div>`;
  return `<section class="team-summary" data-team-summary aria-label="Takım özeti">`
    + cell('DEF', lines.def) + cell('ORT', lines.mid) + cell('HÜC', lines.att)
    + cell('Mevki uyumu', lines.fit, '%') + cell('Taktik uyumu', Math.round(tacticFit), '%') + '</section>';
}

export type SquadSortKey = 'name' | 'pos' | 'ovr' | 'cond' | 'form' | 'fit';
export function squadTable(selection: SquadSelection, players: readonly Player[], sort: SquadSortKey,
  pickSlot: string | undefined, interactive: boolean): string {
  const starters = new Map(Object.entries(selection.lineup).map(([slot, id]) => [id, slot]));
  const slotPos = formations[selection.formation].slots.find((item) => item.id === pickSlot)?.position;
  const natural = (player: Player): Position => (Object.entries(player.positions) as [Position, number][])
    .sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'MC';
  const form = (player: Player) => Math.round(player.formHistory.reduce((s, v) => s + v, 0)
    / (player.formHistory.length || 1) / 2 + 50);
  const fitOf = (player: Player) => {
    const slot = starters.get(player.id);
    const position = slotPos ?? (slot ? formations[selection.formation].slots.find((s) => s.id === slot)?.position
      : undefined) ?? natural(player);
    return positionFit(player, position as Position).rating;
  };
  const value: Record<SquadSortKey, (p: Player) => number | string> = {
    name: (p) => p.familyName, pos: (p) => natural(p), ovr: visibleOverall, cond: (p) => p.condition,
    form, fit: fitOf,
  };
  const rows = [...players].sort((a, b) => {
    const x = value[sort](a); const y = value[sort](b);
    return typeof x === 'string' ? x.localeCompare(String(y), 'tr') : Number(y) - Number(x);
  });
  const head = (key: SquadSortKey, label: string) => `<button type="button" data-table-sort="${key}" `
    + `aria-pressed="${sort === key}">${label}${sort === key ? ' ▾' : ''}</button>`;
  return `<div class="squad-list" data-drop-zone="reserve"><div class="squad-list-head">${head('name', 'Oyuncu')}`
    + `${head('pos', 'Mvk')}${head('ovr', 'Güç')}${head('cond', 'Knd')}`
    + `${head('form', 'Form')}${head('fit', 'Uyum')}</div>`
    + rows.map((player) => {
      const status = starters.has(player.id) ? 'XI' : selection.substitutes.includes(player.id) ? 'Y' : '';
      const fit = fitOf(player);
      return `<button type="button" class="board-card squad-row`
        + `${status ? ` is-${status === 'XI' ? 'xi' : 'sub'}` : ''}" `
        + `data-board-player="${player.id}" draggable="${interactive}" ${interactive ? '' : 'disabled'}>`
        + `<span class="sr-name">${status ? `<em>${status}</em>` : ''}`
        + `${player.givenName.charAt(0)}. ${player.familyName}</span>`
        + `<span>${positionShort[natural(player)]}</span><span>${visibleOverall(player)}</span>`
        + `<span>${player.condition}%</span><span>${form(player)}</span>`
        + `<span class="fit-${fit >= 75 ? 'good' : fit >= 45 ? 'partial' : 'bad'}">${fit}%</span></button>`;
    }).join('') + '</div>';
}
