import { describe, expect, it } from 'vitest';
import { simulateMatch } from '../../src/engine/match';
import type { EnginePosition, SlotDuty, TacticsInput, TeamInput } from '../../src/engine/match/types';
import { makeTeam, neutral } from './helpers';

/**
 * K23 toplu simülasyon raporu: eşit güçlü takımlar, ayar başına N maç, rakip dengeli 4-4-2.
 * Normal koşuda küçük N ile yönsellik doğrulanır; TACTIC_BATCH=1 ile 600 maçlık tablo yazdırılır.
 */
const ENV = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
const N = ENV.TACTIC_BATCH ? 600 : 160;
export const PRESETS: Record<string, TacticsInput> = {
  Dengeli: {},
  Hücum: { attacking_commitment: 0.8, tempo_intent: 0.7, defensive_line_height: 0.65 },
  Savunma: { attacking_commitment: 0.2, defensive_line_height: 0.3, tempo_intent: 0.4, defence_plan: 'deep_block' },
  Kontra: { counterattack_intent: 1, pass_length_bias: 0.4, defensive_line_height: 0.35, attacking_commitment: 0.4 },
  'Yüksek pres': { press_intensity: 0.85, defensive_line_height: 0.75, defence_plan: 'high_press' },
  Kanat: { attack_width: 0.85, attack_plan: 'wing_play' },
  'Topa sahip': { possession_patience: 0.85, pass_length_bias: -0.6, tempo_intent: 0.35, attack_plan: 'short_buildup' },
};

const F433: EnginePosition[] = ['GK', 'DL', 'DC', 'DC', 'DR', 'DM', 'MC', 'AMC', 'ML', 'ST', 'MR'];
const F532: EnginePosition[] = ['GK', 'DL', 'DC', 'DC', 'DC', 'DR', 'DM', 'MC', 'MC', 'ST', 'ST'];

function withDuties(team: TeamInput, duty: SlotDuty): TeamInput {
  return { ...team, lineup: team.lineup.map((slot) => slot.position === 'GK' ? slot : { ...slot, duty }) };
}

export interface Row {
  name: string; win: number; draw: number; possession: number; shots: number; xgPerShot: number;
  xg: number; xgAgainst: number; goals: number; against: number; highRec: number; corners: number; condition: number;
}

export function run(name: string, home: TeamInput, away: TeamInput, n = N): Row {
  const r: Row = { name, win: 0, draw: 0, possession: 0, shots: 0, xgPerShot: 0, xg: 0, xgAgainst: 0, goals: 0,
    against: 0, highRec: 0, corners: 0, condition: 0 };
  let condN = 0; let xgShots = 0;
  for (let i = 0; i < n; i += 1) {
    const out = simulateMatch({ matchId: `b-${i}`, seed: `batch:${i}`, homeTeam: home, awayTeam: away,
      environment: neutral });
    const [t, o] = out.teamStats;
    r.win += t.goals > o.goals ? 1 : 0; r.draw += t.goals === o.goals ? 1 : 0;
    r.possession += t.possession; r.shots += t.shots; xgShots += t.xg; r.xg += out.diagnostics.expectedGoals[0];
    r.xgAgainst += out.diagnostics.expectedGoals[1]; r.goals += t.goals; r.against += o.goals;
    r.highRec += t.highRecoveries; r.corners += t.corners;
    for (const f of out.fatigue) if (f.team === 0 && f.index > 0 && f.index < 11) {
      r.condition += f.conditionEnd; condN += 1;
    }
  }
  r.xgPerShot = xgShots / r.shots;
  const keys = ['win', 'draw', 'possession', 'shots', 'xg', 'xgAgainst', 'goals', 'against',
    'highRec', 'corners'] as const;
  for (const k of keys) {
    r[k] /= n;
  }
  r.condition /= condN;
  return r;
}

export function batchRows(n = N): Row[] {
  const opp = makeTeam('O', 10.5);
  const rows = Object.entries(PRESETS).map(([name, tactics]) => run(name, makeTeam('T', 10.5, { tactics }), opp, n));
  rows.push(run('4-3-3 (hücum görevli)', withDuties(makeTeam('T', 10.5, { formation: F433 }), 'attack'), opp, n));
  rows.push(run('5-3-2 (savunma görevli)', withDuties(makeTeam('T', 10.5, { formation: F532 }), 'defend'), opp, n));
  rows.push(run('Kontra vs topa sahip', makeTeam('T', 10.5, { tactics: PRESETS.Kontra! }),
    makeTeam('O', 10.5,
    { tactics: PRESETS['Topa sahip']! }), n));
  rows.push(run('Dengeli vs topa sahip', makeTeam('T', 10.5),
    makeTeam('O', 10.5, { tactics: PRESETS['Topa sahip']! }), n));
  return rows;
}

const pct = (v: number) => `${(v * 100).toFixed(1)}%`;
export function table(rows: Row[]): string {
  const head = '| Ayar | G | B | Topa sahip | Şut | xG/şut | xG | xG yenen | Gol | Yenen '
    + '| Yüksek kazanım | Korner | Kondisyon 90\' |';
  const sep = '|' + '---|'.repeat(13);
  return [head, sep, ...rows.map((r) => `| ${r.name} | ${pct(r.win)} | ${pct(r.draw)} | ${pct(r.possession)} | `
    + `${r.shots.toFixed(1)} | ${r.xgPerShot.toFixed(3)} | ${r.xg.toFixed(2)} | ${r.xgAgainst.toFixed(2)} | `
    + `${r.goals.toFixed(2)} | ${r.against.toFixed(2)} | ${r.highRec.toFixed(1)} | ${r.corners.toFixed(1)} | `
    + `${r.condition.toFixed(1)} |`)].join('\n');
}

describe('K23 taktik yönselliği (eşit takımlar)', () => {
  const rows = batchRows();
  const by = (name: string) => rows.find((r) => r.name === name)!;
  if (ENV.TACTIC_BATCH) console.log(`\n${table(rows)}\n`);

  it('hücum daha çok şut ve xG üretir, daha çok yer; savunma tersini yapar', () => {
    expect(by('Hücum').shots).toBeGreaterThan(by('Dengeli').shots);
    expect(by('Hücum').xgAgainst).toBeGreaterThan(by('Dengeli').xgAgainst);
    expect(by('Savunma').xgAgainst).toBeLessThan(by('Dengeli').xgAgainst);
    expect(by('Savunma').xg).toBeLessThan(by('Dengeli').xg);
  });

  it('yüksek pres önde top kazanır ama daha çok yorar', () => {
    expect(by('Yüksek pres').highRec).toBeGreaterThan(by('Dengeli').highRec);
    expect(by('Yüksek pres').condition).toBeLessThan(by('Dengeli').condition);
  });

  it('kanat oyunu daha çok korner (orta), topa sahip oyun daha çok topa sahip olma getirir', () => {
    expect(by('Kanat').corners).toBeGreaterThan(by('Dengeli').corners);
    expect(by('Topa sahip').possession).toBeGreaterThan(by('Dengeli').possession + 0.02);
  });

  it('kontra az şutla daha kaliteli şut; sabırlı rakibe karşı daha etkili', () => {
    expect(by('Kontra').xgPerShot).toBeGreaterThan(by('Dengeli').xgPerShot);
    const edge = by('Kontra vs topa sahip').xg - by('Kontra vs topa sahip').xgAgainst;
    const base = by('Dengeli vs topa sahip').xg - by('Dengeli vs topa sahip').xgAgainst;
    expect(edge).toBeGreaterThan(base);
  });

  it('diziliş ve görevler hat kütlesiyle etki eder', () => {
    expect(by('4-3-3 (hücum görevli)').xg).toBeGreaterThan(by('Dengeli').xg);
    expect(by('5-3-2 (savunma görevli)').xgAgainst).toBeLessThan(by('Dengeli').xgAgainst);
  });

  it('tek başına hiçbir ayar eşit takımlar arasında galibiyeti ~%10\'dan fazla oynatmaz', () => {
    const base = by('Dengeli').win;
    for (const row of rows) expect(Math.abs(row.win - base)).toBeLessThan(0.12);
  });
});
