import { describe, expect, it } from 'vitest';
import { effectText, fatigueChange, instructionEffects } from '../../src/sim/world/squad/tactics/effects';
import { FATIGUE, TACTIC_EFFECTS } from '../../src/engine/match/calibration';

describe('talimat etki önizlemesi motor katsayılarından gelir', () => {
  it('varsayılan 50 değerinde etki yoktur', () => {
    expect(instructionEffects('press_intensity', {})).toEqual([]);
    expect(effectText([])).toContain('Dengeli');
    expect(fatigueChange({})).toBe(0);
  });

  it('yüksek pres yorgunluğu FATIGUE.drainPress ile artırır', () => {
    const runLoads = Object.entries(FATIGUE.runLoad).filter(([key]) => key !== 'GK').map(([, value]) => value);
    const base = FATIGUE.drainBase + FATIGUE.drainRunLoad * runLoads.reduce((a, b) => a + b, 0) / runLoads.length;
    const neutral = base + 0.5 * FATIGUE.drainTempo + 0.5 * FATIGUE.drainPress;
    const expected = Math.round(0.5 * FATIGUE.drainPress / neutral * 1000) / 10;
    const effects = instructionEffects('press_intensity', { press_intensity: 100 });
    expect(effects.find((item) => item.label === 'Yorgunluk')?.value).toBe(expected);
    expect(effects.find((item) => item.label.startsWith('Gol beklentimiz'))?.value)
      .toBe(Math.round((Math.exp(TACTIC_EFFECTS.pressOwn) - 1) * 1000) / 10);
    expect(effectText(effects)).toMatch(/Yorgunluk \+%\d+/);
  });

  it('tempo atak sayısını, genişlik korneri motor katsayısıyla değiştirir; düşük değer ters yönde', () => {
    const tempo = instructionEffects('tempo_intent', { tempo_intent: 100 });
    expect(tempo.find((item) => item.label === 'Atak sayısı')?.value).toBe(TACTIC_EFFECTS.tempoChains / 2 * 100);
    const wide = instructionEffects('attack_width', { attack_width: 100 });
    const corner = (list: typeof wide) => list.find((item) => item.label === 'Akan oyundan korner')?.value;
    expect(corner(wide)).toBe(TACTIC_EFFECTS.widthCornerBoost * 100);
    const narrow = instructionEffects('attack_width', { attack_width: 0 });
    expect(corner(narrow)).toBe(-TACTIC_EFFECTS.widthCornerBoost * 100);
    expect(effectText(narrow)).toContain('Akan oyundan korner −%25');
  });

  it('önde savunma çizgisi pres ile birlikte yenen golü artırır', () => {
    const alone = instructionEffects('defensive_line_height', { defensive_line_height: 100 });
    const withPress = instructionEffects('defensive_line_height',
      { defensive_line_height: 100, press_intensity: 100 });
    const conceded = (list: typeof alone) => list.find((item) => item.label === 'Yediğimiz gol')!.value;
    expect(conceded(withPress)).toBeGreaterThan(conceded(alone));
  });
});
