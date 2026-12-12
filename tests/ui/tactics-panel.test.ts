import { describe, expect, it } from 'vitest';
import { createDefaultTacticPackage } from '../../src/sim/world/squad/tactics';
import { activePreset, applyPreset, groupedInstructions, presetBar, roleSheet, squadTable,
  summaryBar } from '../../src/ui/screens/tactics-panel';
import { buildTeamInput } from '../../src/engine/match/adapter';
import { chooseBestLineup } from '../../src/sim/world/squad/selection';
import { formations } from '../../src/sim/world/squad/formations';
import { makeCareer } from '../world/match-world';

function squad() {
  const data = makeCareer();
  const clubId = data.world.clubs[0]!.id;
  const players = data.players.filter((player) => player.clubId === clubId);
  return { clubId, players, selection: chooseBestLineup(players, '4-4-2') };
}

describe('FM tarzı taktik paneli', () => {
  it('hazır taktik tek dokunuşla talimatları ayarlar ve etkin görünür', () => {
    const base = createDefaultTacticPackage('c', '4-4-2');
    const press = applyPreset(base, 'Yüksek pres');
    expect(press.instructions.press_intensity.raw).toBe(85);
    expect(press.defencePlan).toBe('high_press');
    expect(activePreset(press)).toBe('Yüksek pres');
    expect(presetBar(press)).toContain('data-preset="Yüksek pres" aria-pressed="true"');
  });

  it('talimatlar üç grupta, kaydırıcı yerine seçmeli düğmeler ve etki önizlemesi', () => {
    const html = groupedInstructions(createDefaultTacticPackage('c', '4-4-2'), '');
    for (const title of ['Hücumda', 'Topu kaybedince / kazanınca', 'Savunmada']) expect(html).toContain(title);
    expect(html).not.toContain('type="range"');
    expect(html.match(/data-instruction="/g)).toHaveLength(9);
    expect(html).toContain('data-effect-preview="press_intensity"');
  });

  it('kart sayfası rol + görev sunar; görev motor girdisine yansır', () => {
    const { players, selection } = squad();
    const tactic = createDefaultTacticPackage('c', '4-4-2');
    const slot = formations['4-4-2'].slots.find((item) => item.position === 'ST')!;
    const player = players.find((item) => item.id === selection.lineup[slot.id])!;
    const sheet = roleSheet(tactic, slot.id, player);
    expect(sheet).toContain(`data-sheet-role="${slot.id}"`);
    expect(sheet).toContain(`data-sheet-duty="${slot.id}" data-duty="defend"`);
    const lineup = formations['4-4-2'].slots.map((item) => ({ player: players.find((p) =>
      p.id === selection.lineup[item.id])!, position: item.position }));
    const withDuty = { ...tactic, duties: { [slot.id]: 'defend' as const } };
    const index = formations['4-4-2'].slots.indexOf(slot);
    expect(buildTeamInput({ teamId: 'c', lineup, tacticPackage: withDuty }).lineup[index]!.duty).toBe('defend');
  });

  it('özet çubuğu hat güçlerini, kadro listesi sıralanabilir ve sürüklenebilir satırları gösterir', () => {
    const { players, selection } = squad();
    const summary = summaryBar(selection, players, 70);
    for (const label of ['DEF', 'ORT', 'HÜC', 'Mevki uyumu', 'Taktik uyumu']) expect(summary).toContain(label);
    const table = squadTable(selection, players, 'cond', undefined, true);
    expect(table.match(/class="board-card squad-row/g)).toHaveLength(players.length);
    expect(table).toContain('data-table-sort="cond" aria-pressed="true"');
    expect(table).toContain('draggable="true"');
  });
});
