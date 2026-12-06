import { describe, expect, it } from 'vitest';
import { formations } from '../../src/sim/world/squad/formations';
import { createDefaultTacticPackage, validateTacticPackage } from '../../src/sim/world/squad/tactics';
import { ROLE_CATALOG, ROLE_IDS } from '../../src/sim/world/squad/tactics/roles';

describe('taktik paketi şeması', () => {
  it('altı dizilişin her birinde 11 yuva ve bir kaleci bulunur', () => {
    for (const [id, formation] of Object.entries(formations)) {
      expect(formation.slots, id).toHaveLength(11);
      expect(formation.slots.filter((slot) => slot.position === 'GK'), id).toHaveLength(1);
    }
  });

  it('14 V0.1 rolü katalogda tam karşılık bulur', () => {
    expect(Object.keys(ROLE_CATALOG).sort()).toEqual([...ROLE_IDS].sort());
    expect(ROLE_IDS).toHaveLength(14);
  });

  it('varsayılan paket geçerlidir', () => {
    expect(validateTacticPackage(createDefaultTacticPackage('kulup-1'))).toEqual([]);
  });

  it('10 bozuk diziliş, rol veya talimat paketini reddeder', () => {
    const base = createDefaultTacticPackage('kulup-1');
    const broken: unknown[] = [
      { ...base, formation: '9-1' },
      { ...base, attackPlan: 'bilinmeyen' },
      { ...base, defencePlan: 'bilinmeyen' },
      { ...base, roles: {} },
      { ...base, roles: { ...base.roles, 'GK-1': 'box_finisher' } },
      { ...base, roles: { ...base.roles, 'DC-1': 'bilinmeyen' } },
      { ...base, instructions: {} },
      { ...base, instructions: { ...base.instructions, tempo_intent: { raw: 101, value: 1.01 } } },
      { ...base, instructions: { ...base.instructions, pass_length_bias: { raw: 0, value: 0 } } },
      { ...base, version: 0 },
    ];
    expect(broken).toHaveLength(10);
    for (const value of broken) expect(validateTacticPackage(value).length).toBeGreaterThan(0);
  });
});
