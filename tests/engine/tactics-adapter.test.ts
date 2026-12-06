import { describe, expect, it } from 'vitest';
import { createDefaultTacticPackage, instructionsToTacticsInput } from '../../src/sim/world/squad/tactics';

describe('takım talimatı motor eşlemesi', () => {
  it('talimatları TacticsInput alanlarına dönüştürür ve normalize değerleri sınırlar içinde tutar', () => {
    const pkg = createDefaultTacticPackage('club');
    pkg.instructions.possession_patience = { raw: 0, value: 0 };
    pkg.instructions.pass_length_bias = { raw: 100, value: 1 };
    pkg.instructions.tempo_intent = { raw: 100, value: 1 };
    pkg.instructions.attack_width = { raw: 0, value: 0 };
    pkg.instructions.press_intensity = { raw: 100, value: 1 };
    pkg.instructions.defensive_line_height = { raw: 0, value: 0 };
    pkg.instructions.attacking_commitment = { raw: 100, value: 1 };
    pkg.instructions.counterattack_intent = { raw: 0, value: 0 };
    pkg.instructions.challenge_intensity = { raw: 100, value: 1 };
    const tactics = instructionsToTacticsInput(pkg);
    expect(tactics).toMatchObject({ possession_patience: 0, pass_length_bias: 1, tempo_intent: 1,
      attack_width: 0, press_intensity: 1, defensive_line_height: 0, attacking_commitment: 1,
      counterattack_intent: 0, challenge_intensity: 1 });
    expect(Object.values(tactics).filter((value) => typeof value === 'number').every((value) => value >= -1 && value <= 1)).toBe(true);
  });

  it('aynı paketten 1.000 kez aynı motor girdisini üretir', () => {
    const pkg = createDefaultTacticPackage('club');
    const expected = JSON.stringify(instructionsToTacticsInput(pkg));
    for (let i = 0; i < 1_000; i += 1) expect(JSON.stringify(instructionsToTacticsInput(pkg))).toBe(expected);
  });
});
