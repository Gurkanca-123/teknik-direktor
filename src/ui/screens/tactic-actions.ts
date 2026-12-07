import { autoSelect, selectFormation } from '../../store/commands/squad';
import { saveTactic } from '../../store/commands/tactics';
import { createDefaultTacticPackage } from '../../sim/world/squad/tactics';
import type { SquadSelection } from '../../sim/world/squad';
import type { PersistedWorld } from '../../store/persistence';

type TacticDraft = ReturnType<typeof createDefaultTacticPackage>;

interface TacticActionContext {
  root: HTMLElement;
  getData: () => PersistedWorld | null;
  setData: (data: PersistedWorld) => void;
  getSelectedClub: () => string;
  selections: Record<string, SquadSelection>;
  tacticDrafts: Record<string, TacticDraft>;
  render: () => void;
}

function readInstructionValues(root: HTMLElement, tactic: TacticDraft): void {
  root.querySelectorAll<HTMLInputElement>('[data-instruction]').forEach((input) => {
    const key = input.dataset.instruction as keyof typeof tactic.instructions;
    const raw = Number(input.value);
    const value = key === 'pass_length_bias' ? (raw - 50) / 50 : raw / 100;
    tactic.instructions[key] = { raw, value };
  });
}

function readRoleValues(root: HTMLElement, tactic: TacticDraft): void {
  root.querySelectorAll<HTMLSelectElement>('[data-role]').forEach((select) => {
    tactic.roles[select.dataset.role ?? ''] = select.value as typeof tactic.roles[string];
  });
}

function saveCurrentTactic(context: TacticActionContext): void {
  const { root, getData, setData, getSelectedClub, selections, tacticDrafts, render } = context;
  const data = getData();
  if (!data) return;
  const clubId = getSelectedClub();
  const saved = data.tacticalPackages?.[clubId] ?? createDefaultTacticPackage(
    clubId,
    data.squadSelections?.[clubId]?.formation ?? '4-4-2',
  );
  const previous = tacticDrafts[clubId] ?? saved;
  const formationValue = root.querySelector<HTMLSelectElement>('#tactic-formation')?.value;
  const formation = (formationValue ?? previous.formation) as typeof previous.formation;
  const base = formation === previous.formation
    ? previous : createDefaultTacticPackage(clubId, formation);
  if (formation !== saved.formation) updateSelectionForFormation(context, data, clubId, formation);

  const tactic = { ...base, instructions: { ...base.instructions }, roles: { ...base.roles } };
  const attackPlan = root.querySelector<HTMLSelectElement>('#attack-plan')?.value;
  const defencePlan = root.querySelector<HTMLSelectElement>('#defence-plan')?.value;
  if (attackPlan) tactic.attackPlan = attackPlan as typeof tactic.attackPlan;
  if (defencePlan) tactic.defencePlan = defencePlan as typeof tactic.defencePlan;
  readInstructionValues(root, tactic);
  if (formation === previous.formation) readRoleValues(root, tactic);
  tactic.version = Math.max(tactic.version, saved.version) + 1;
  setData(saveTactic(data, tactic));
  delete tacticDrafts[clubId];
  alert('Taktik kaydedildi.');
  render();
}

function updateSelectionForFormation(
  context: TacticActionContext,
  data: PersistedWorld,
  clubId: string,
  formation: TacticDraft['formation'],
): void {
  const selection = data.squadSelections?.[clubId] ?? context.selections[clubId];
  if (!selection) return;
  const changed = selectFormation(selection, formation);
  const roster = data.players.filter((player) => player.clubId === clubId);
  const result = autoSelect(changed.state, roster);
  context.selections[clubId] = result.state;
  data.squadSelections = { ...data.squadSelections, [clubId]: result.state };
}

function updateDraft(context: TacticActionContext): void {
  const { root, getData, getSelectedClub, tacticDrafts, render } = context;
  const data = getData();
  if (!data) return;
  const clubId = getSelectedClub();
  const previous = tacticDrafts[clubId] ?? data.tacticalPackages?.[clubId]
    ?? createDefaultTacticPackage(clubId);
  const next = { ...previous, instructions: { ...previous.instructions }, roles: { ...previous.roles } };
  const attackPlan = root.querySelector<HTMLSelectElement>('#attack-plan')?.value;
  const defencePlan = root.querySelector<HTMLSelectElement>('#defence-plan')?.value;
  if (attackPlan) next.attackPlan = attackPlan as typeof next.attackPlan;
  if (defencePlan) next.defencePlan = defencePlan as typeof next.defencePlan;
  readInstructionValues(root, next);
  readRoleValues(root, next);
  tacticDrafts[clubId] = next;
  render();
}

function changeFormationDraft(context: TacticActionContext): void {
  const { root, getData, getSelectedClub, tacticDrafts, render } = context;
  const data = getData();
  if (!data) return;
  const clubId = getSelectedClub();
  const saved = data.tacticalPackages?.[clubId] ?? createDefaultTacticPackage(
    clubId,
    data.squadSelections?.[clubId]?.formation ?? '4-4-2',
  );
  const current = tacticDrafts[clubId] ?? saved;
  const formationValue = root.querySelector<HTMLSelectElement>('#tactic-formation')?.value;
  const formation = formationValue as TacticDraft['formation'] | undefined;
  if (!formation) return;
  const next = formation === saved.formation
    ? { ...saved, instructions: { ...current.instructions }, attackPlan: current.attackPlan,
      defencePlan: current.defencePlan }
    : { ...createDefaultTacticPackage(clubId, formation),
      instructions: { ...current.instructions }, attackPlan: current.attackPlan,
      defencePlan: current.defencePlan };
  tacticDrafts[clubId] = next;
  render();
}

export function bindTacticActions(context: TacticActionContext): void {
  const { root, getSelectedClub, tacticDrafts, render } = context;
  root.querySelector('#save-tactic')?.addEventListener('click', () => saveCurrentTactic(context));
  root.querySelector('#load-tactic')?.addEventListener('click', () => {
    delete tacticDrafts[getSelectedClub()];
    render();
  });
  root.querySelector('#tactic-formation')?.addEventListener('change', () => changeFormationDraft(context));
  root.querySelectorAll('[data-role], [data-instruction], #attack-plan, #defence-plan')
    .forEach((control) => control.addEventListener('change', () => updateDraft(context)));
}
