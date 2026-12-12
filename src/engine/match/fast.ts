/**
 * Hızlı olay modeli (MAC_MOTORU §11.1). Saf, deterministik; DOM/saat/küresel RNG yok.
 *
 * GOL ÜRETİMİ VE ŞUT HACMİ NASIL BAĞLANDI (özet):
 *  1. Her takımın gücü G (K3: Σ pozisyon ağırlığı × rol etkin yeteneği × K4 çarpanı × kondisyon) hesaplanır.
 *  2. ΔE = 12·ΔG → ln(λ_ev/λ_dep) = 0.0045·ΔE + h·s; λ_ev + λ_dep = lig toplam gol parametresi.
 *     Taktik (K6 matrisi + talimatlar) ve skor durumu ln λ'ya küçük ofsetler ekler; maç-takım gamma
 *     çarpanı (σ_m = 0.52; KARARLAR K3, Gurkan onayı 6 Ara 2026; gerekçe calibration.ts ELO_BRIDGE) λ'yı çarpar → gol sayısı negatif binom (gamma-karışımlı Poisson).
 *  3. λ hedefi gol ÜRETMEZ; şut HACMİNE çevrilir: zincir başına şut olasılığı q, beklenen
 *     (açık oyun şutu × p̄ + korner şutu × p̄_korner) = λ_açık olacak şekilde seçilir. p̄, K1 şut dağılımında
 *     ortalama bitirici/kaleci (N = 0.5) için K2 ağacının beklenen gol/şut değeridir (penaltı hariç ≈ 0.099;
 *     penaltılar dahil maç xG/şut = 0.105, bkz. calibration.ts SHOT_TREE.goal).
 *  4. Her şut K1 dağılımından örneklenir ve K2 ağacından gerçek şutçu + gerçek kaleci nitelikleriyle geçer.
 *     Böylece ortalama takımlarda gol ≈ λ; bitiricilik/şut/kaleci farkı ağaç üzerinden sonuca yansır
 *     (bu nitelikler G'ye girmez → çift sayım yok; kaleci şutlarda yalnız ağacın 3. düğümünde — tek istisna
 *     penaltıdır: ağaç dışı ayrı lojit, kalecinin refleks + 1v1'i orada kullanılır, bkz. takePenalty).
 *  5. Penaltılar faullerden doğar; beklenen penaltı golü λ'nın ≈ %7'si kadar ayrılır (λ_açık = λ − penaltı payı).
 */
import { Random } from '../../shared/random/random';
import {
  CALIBRATION_PROFILE_ID, ELO_BRIDGE, ENGINE_VERSION, EVENT_PROFILE as EP, FATIGUE, FOULER_WEIGHT, MATCH_MINUTES,
  MULTIPLIERS, POSITION_WEIGHT, POSSESSION, RATING, SCORE_STATE, SHOOTER_HEADER_WEIGHT, SHOOTER_WEIGHT, SHOT_TREE, TACTIC_EFFECTS, XG_LOGIT,
} from './calibration';
import { centred, clamp, norm, pickWeighted, sampleBeta, sampleGamma, sigmoid } from './math';
import { attrIndex, fatigueFactor, familiarityFactor, preparePlayer, roleSkill, techniqueFactor, type MultiplierContext, type PreparedPlayer } from './players';
import { expectedGoalPerShot, pBlock, pGoalGivenOnTarget, pOnTarget, reportedXg, sampleShotContext, zXg } from './shots';
import { lineMass, shapeOffsets, shapePossession, type LineMass } from './shape';
import { normalizeTactics, staticOffsets, type NormalizedTactics, type StaticOffsets } from './tactics';
import type {
  EnginePosition, MatchEvent, MatchEventType, MatchInput, MatchOutput, PlayerFatigue, PlayerStats, ShotOutcome, TeamInput, TeamSide, TeamStats,
  SlotDuty,
} from './types';
import { validateFastCommand, type FastCommand, type CommandResult, type FastCommandError } from './commands';

const A = {
  shooting: attrIndex('shooting'), finishing: attrIndex('finishing'), longShots: attrIndex('long_shots'), penalties: attrIndex('penalties'),
  composure: attrIndex('composure'), reflexes: attrIndex('reflexes'), oneOnOnes: attrIndex('one_on_ones'), aggression: attrIndex('aggression'),
  offTheBall: attrIndex('off_the_ball'), aerial: attrIndex('aerial_ability'), passing: attrIndex('passing'), vision: attrIndex('vision'),
  crossing: attrIndex('crossing'), setPiece: attrIndex('set_piece_taking'), pace: attrIndex('pace'), acceleration: attrIndex('acceleration'),
  injuryResistance: attrIndex('injury_resistance'), versatility: attrIndex('versatility'),
};

interface Slot {
  /** Kadro indeksi (−1: boş — kırmızı kart veya değişiklik yapılamayan sakatlık). */
  player: number;
  position: EnginePosition;
  weight: number;
  /** roleSkill × aşinalık (oyuncu bu yuvaya girdiğinde hesaplanır). */
  baseSkill: number;
  duty?: SlotDuty | undefined;
}

interface PlayerRuntime {
  started: boolean;
  entry: number; // dakika
  exit: number; // dakika (oynamaya devam ediyorsa −1)
  shots: number; shotsOnTarget: number; shotsOff: number; goals: number; assists: number; xg: number;
  fouls: number; yellows: number; red: boolean; saves: number; goalsConceded: number; injured: boolean;
}

interface TeamRuntime {
  side: TeamSide;
  input: TeamInput;
  tactics: NormalizedTactics;
  squad: PreparedPlayer[];
  runtime: PlayerRuntime[];
  slots: Slot[];
  weightTotal: number;
  gkSlot: number;
  subsLeft: number;
  benchUsed: boolean[];
  subMinutes: number[];
  gamma: number;
  offsets: StaticOffsets;
  strength: number;
  dirty: boolean;
  stats: TeamStats;
  goals: number;
  /** Bu takımın şutları için ortalama faul olasılığı (penaltı oranı ölçeklemesi). */
  meanFoulProb: number;
  /** Gerçek nitelikli beklenen gol toplamı (tanı; bkz. MatchDiagnostics.expectedGoals). */
  expectedGoals: number;
  cornerShotProb: number;
}

const emptyStats = (): TeamStats => ({
  goals: 0, shots: 0, shotsOnTarget: 0, blocked: 0, offTarget: 0, posts: 0, xg: 0, corners: 0, fouls: 0, yellows: 0, reds: 0,
  offsides: 0, penalties: 0, penaltyGoals: 0, possession: 0.5, chains: 0, highRecoveries: 0,
});

const newRuntime = (started: boolean): PlayerRuntime => ({
  started, entry: started ? 0 : -1, exit: -1, shots: 0, shotsOnTarget: 0, shotsOff: 0, goals: 0, assists: 0, xg: 0,
  fouls: 0, yellows: 0, red: false, saves: 0, goalsConceded: 0, injured: false,
});

function validateTeam(team: TeamInput, label: string): void {
  if (!team || !Array.isArray(team.lineup) || team.lineup.length !== 11) throw new RangeError(`${label}: lineup must contain exactly 11 players.`);
  const gks = team.lineup.filter((slot) => slot.position === 'GK').length;
  if (gks !== 1) throw new RangeError(`${label}: lineup must contain exactly one GK slot.`);
  const ids = new Set(team.lineup.map((slot) => slot.player.playerId));
  if (ids.size !== 11) throw new RangeError(`${label}: duplicate player in lineup.`);
}

function shapeOf(team: TeamRuntime): LineMass {
  return lineMass(team.slots.filter((slot) => slot.player >= 0)
    .map((slot) => ({ position: slot.position, duty: slot.duty, skill: slot.baseSkill })));
}

function withShape(offsets: StaticOffsets, team: TeamRuntime): StaticOffsets {
  const shape = shapeOffsets(shapeOf(team));
  return { ...offsets, own: offsets.own + shape.own, conceded: offsets.conceded + shape.conceded };
}

function slotSkill(player: PreparedPlayer, position: EnginePosition): number {
  return roleSkill(player.attrs, position) * familiarityFactor(player.source, position, player.attrs[A.versatility]!);
}

/** Takım gücü G (0–100). withCrowd=false: seyirci çarpanı hariç (h ile çift sayım düzeltmesi için). */
function teamStrength(team: TeamRuntime, withCrowd = true): number {
  let sum = 0;
  for (const slot of team.slots) {
    if (slot.player < 0) continue;
    const p = team.squad[slot.player]!;
    sum += slot.weight * slot.baseSkill * (withCrowd ? p.multiplier : p.multiplierNoCrowd) * (1 + p.epsilon) * techniqueFactor(p.condition);
  }
  return sum / team.weightTotal;
}

function outfieldFatigue(team: TeamRuntime): number {
  let sum = 0; let n = 0;
  for (let s = 0; s < team.slots.length; s += 1) {
    const slot = team.slots[s]!;
    if (slot.player < 0 || s === team.gkSlot) continue;
    sum += fatigueFactor(team.squad[slot.player]!.condition); n += 1;
  }
  return n ? sum / n : 1;
}

export interface FastPausePoint {
  minute: number;
  score: { home: number; away: number };
  halfTime: boolean;
  windowId: string | null;
  onPitch: [number[], number[]];
  substitutionsLeft: [number, number];
  cards: [number[], number[]];
  injured: [number[], number[]];
  events?: readonly MatchEvent[];
  eventCount?: number;
  commandResult?: CommandResult;
}

export function* runFastMatch(input: MatchInput, options: { manualSubsFor?: TeamSide } = {}): Generator<FastPausePoint, MatchOutput, FastCommand | undefined> {
  validateTeam(input.homeTeam, 'homeTeam');
  validateTeam(input.awayTeam, 'awayTeam');
  const root = new Random(input.seed);
  const rngSetup = root.derive('setup');
  const rngChain = root.derive('chain');
  const rngShot = root.derive('shot');
  const rngFoul = root.derive('foul');
  const rngInjury = root.derive('injury');
  const rngRating = root.derive('rating');

  const env = input.environment ?? {};
  const homeAdv = clamp(env.homeAdvantage ?? 1, 0, 1);
  const crowd = clamp(env.crowdIntensity ?? 0.5, 0, 1);
  const importance = clamp(env.matchImportance ?? 0.5, 0, 1);
  const strictness = clamp(env.referee?.strictness ?? 0.5, 0, 1);
  const tolerance = clamp(env.referee?.contactTolerance ?? 0.5, 0, 1);
  const temperature = env.weather?.temperatureC ?? 15;
  const weatherLoad = clamp(1 + FATIGUE.heatPerDegree * Math.max(0, temperature - FATIGUE.heatFrom), 0.9, 1.3);
  // §8.11: s = homeAdvantage·(0.8 + 0.4·crowd) / lig ortalaması (homeAdvantage 1, crowd 0.5 → 1.0).
  const s = homeAdv * (0.8 + 0.4 * crowd);
  const leagueTotal = clamp(input.leagueTotalGoals ?? ELO_BRIDGE.leagueTotalGoals, 1, 6);
  const gammaShape = 1 / (ELO_BRIDGE.gammaSigma * ELO_BRIDGE.gammaSigma);

  // --- takımlar ---------------------------------------------------------
  const buildTeam = (team: TeamInput, side: TeamSide): TeamRuntime => {
    const ctx: MultiplierContext = {
      cohesion: team.teamState?.cohesion ?? 50,
      confidence: team.teamState?.confidence ?? 50,
      tacticalFit: team.teamState?.tacticalFit ?? 50,
      crowd: side === 0 ? 1 + MULTIPLIERS.crowdHome * s : 1 - MULTIPLIERS.crowdAway * s,
      importance,
    };
    const squadInputs = [...team.lineup.map((slot) => slot.player), ...(team.substitutes ?? [])];
    const squad = squadInputs.map((player, index) => preparePlayer(player, index, ctx, rngSetup));
    const slots: Slot[] = team.lineup.map((slot, index) => ({
      player: index, position: slot.position, weight: POSITION_WEIGHT[slot.position], baseSkill: slotSkill(squad[index]!, slot.position),
      duty: slot.duty,
    }));
    const tactics = normalizeTactics(team.tactics);
    const benchCount = squad.length - 11;
    let subsPlanned = 0;
    if (benchCount > 0) {
      const roll = rngSetup.next();
      let acc = 0;
      for (const [count, prob] of EP.substitutionCounts) { acc += prob; if (roll < acc) { subsPlanned = count; break; } }
      subsPlanned = Math.min(subsPlanned || 3, benchCount);
    }
    const subMinutes: number[] = [];
    for (let i = 0; i < subsPlanned; i += 1) subMinutes.push(rngSetup.int(EP.substitutionWindow[0], EP.substitutionWindow[1]));
    subMinutes.sort((a, b) => a - b);
    // Ortalama faul olasılığı (bu takımın savunmacıları; penaltı ölçeklemesi için).
    let foulSum = 0; let foulW = 0;
    for (const slot of slots) {
      const p = squad[slot.player]!;
      const w = FOULER_WEIGHT[slot.position];
      foulSum += w * foulProbability(p, tactics, tolerance, side === 0 ? s : 0); foulW += w;
    }
    // Korner sonrası şut olasılığı: Q = 0.50 N(duran top) + 0.25 N(orta) + 0.25 N(görüş) (en iyi servisçi).
    let bestQ = 0;
    for (const slot of slots) {
      const p = squad[slot.player]!;
      bestQ = Math.max(bestQ, 0.5 * norm(p.attrs[A.setPiece]!) + 0.25 * norm(p.attrs[A.crossing]!) + 0.25 * norm(p.attrs[A.vision]!));
    }
    return {
      side, input: team, tactics, squad,
      runtime: squad.map((_, index) => newRuntime(index < 11)),
      slots, weightTotal: slots.reduce((sum, slot) => sum + slot.weight, 0),
      gkSlot: slots.findIndex((slot) => slot.position === 'GK'),
      subsLeft: Math.min(5, benchCount), benchUsed: squad.map(() => false), subMinutes,
      gamma: sampleGamma(rngSetup, gammaShape, 1 / gammaShape),
      offsets: { own: 0, conceded: 0, ownDz: 0, oppDz: 0 },
      strength: 0, dirty: true, stats: emptyStats(), goals: 0,
      meanFoulProb: foulSum / foulW,
      expectedGoals: 0,
      cornerShotProb: EP.cornerShotBase + EP.cornerShotQuality * bestQ,
    };
  };
  const teams: [TeamRuntime, TeamRuntime] = [buildTeam(input.homeTeam, 0), buildTeam(input.awayTeam, 1)];
  const defenderPace = (team: TeamRuntime): number => {
    let sum = 0; let n = 0;
    for (const slot of team.slots) {
      if (slot.position === 'DC' || slot.position === 'DL' || slot.position === 'DR') {
        const p = team.squad[slot.player]!;
        sum += norm((p.attrs[A.pace]! + p.attrs[A.acceleration]!) / 2); n += 1;
      }
    }
    return n ? sum / n : 0.5;
  };
  teams[0].offsets = withShape(staticOffsets(teams[0].tactics, teams[1].tactics, defenderPace(teams[0])), teams[0]);
  teams[1].offsets = withShape(staticOffsets(teams[1].tactics, teams[0].tactics, defenderPace(teams[1])), teams[1]);

  // Seyirci çarpanı h'nin parçasıdır (K4/§8.11): G üzerinden gelen seyirci etkisi h'den düşülür → toplam ev etkisi = h·s.
  const g0 = [teamStrength(teams[0]), teamStrength(teams[1])] as const;
  const crowdDeltaG = (g0[0] - teamStrength(teams[0], false)) - (g0[1] - teamStrength(teams[1], false));
  const hMatch = ELO_BRIDGE.homeAdvantage * s;
  const hResidual = hMatch - ELO_BRIDGE.lnRatioPerElo * ELO_BRIDGE.eloPerG * crowdDeltaG;

  // --- zincir sayısı ve topa sahip olma -------------------------------
  const tempoMean = (centred(teams[0].tactics.tempo) + centred(teams[1].tactics.tempo)) / 2;
  const chainsJitter = rngSetup.int(-EP.chainsJitter, EP.chainsJitter);
  let totalChains = Math.max(60, Math.round(EP.chainsPerMatch * (1 + TACTIC_EFFECTS.tempoChains * tempoMean)) + chainsJitter);
  let chainsPerTeam = totalChains / 2;
  let possessionHome = 0.5;
  const cornerChainMinutes = 0.25;
  const openTime = MATCH_MINUTES - 9.6 * cornerChainMinutes;
  let chainDuration: [number, number] = [openTime * possessionHome / chainsPerTeam, openTime * (1 - possessionHome) / chainsPerTeam];

  const refreshTacticCaches = (): void => {
    const home = teams[0].tactics;
    const away = teams[1].tactics;
    const tempo = (centred(home.tempo) + centred(away.tempo)) / 2;
    totalChains = Math.max(60, Math.round(EP.chainsPerMatch * (1 + TACTIC_EFFECTS.tempoChains * tempo)) + chainsJitter);
    chainsPerTeam = totalChains / 2;
    possessionHome = clamp(0.5 + POSSESSION.perG * (g0[0] - g0[1])
      + 0.5 * TACTIC_EFFECTS.patiencePossession * (centred(home.patience) - centred(away.patience))
      + 0.5 * TACTIC_EFFECTS.longBallPossession * (home.passLength - away.passLength)
      + 0.5 * POSSESSION.pressShift * (centred(home.press) - centred(away.press))
      + shapePossession(shapeOf(teams[0]), shapeOf(teams[1]))
      + POSSESSION.homeShift * s, POSSESSION.min, POSSESSION.max);
    teams[0].stats.possession = possessionHome;
    teams[1].stats.possession = 1 - possessionHome;
    chainDuration = [openTime * possessionHome / chainsPerTeam, openTime * (1 - possessionHome) / chainsPerTeam];
    teams[0].offsets = withShape(staticOffsets(home, away, defenderPace(teams[0])), teams[0]);
    teams[1].offsets = withShape(staticOffsets(away, home, defenderPace(teams[1])), teams[1]);
    for (const team of teams) {
      let foulSum = 0;
      let foulWeight = 0;
      for (const slot of team.slots) {
        const player = slot.player >= 0 ? team.squad[slot.player] : undefined;
        if (!player) continue;
        const weight = FOULER_WEIGHT[slot.position];
        foulSum += weight * foulProbability(player, team.tactics, tolerance, team.side === 0 ? s : 0);
        foulWeight += weight;
      }
      team.meanFoulProb = foulWeight ? foulSum / foulWeight : 0;
    }
  };
  refreshTacticCaches();

  // --- olay günlüğü ----------------------------------------------------
  const events: MatchEvent[] = [];
  let lastMinute = -1; let seq = 0;
  const push = (minute: number, type: MatchEventType, team: TeamSide, player: number, extra?: Partial<MatchEvent>): void => {
    if (minute !== lastMinute) { lastMinute = minute; seq = 0; } else seq += 1;
    events.push({ minute, seq, type, team, player, ...extra });
  };
  let clock = 0;
  let chainsPlayed = 0;
  const usedSubWindows: [Set<string>, Set<string>] = [new Set(), new Set()];
  const minuteNow = (): number => Math.min(MATCH_MINUTES, Math.floor(clock) + 1);

  // --- λ ve zincir başı şut olasılığı ---------------------------------
  const penGoalShare = (EP.penaltiesPerMatch * 0.755) / leagueTotal;
  const kappaShot = 0.264 * EP.cornerFromBlock + 0.24 * EP.cornerFromSave + 0.396 * EP.cornerFromMiss;
  const lambdaNow = (side: TeamSide): number => {
    const me = teams[side]; const op = teams[1 - side]!;
    for (const t of teams) if (t.dirty) { t.strength = teamStrength(t); t.dirty = false; }
    const deltaG = side === 0 ? me.strength - op.strength : op.strength - me.strength;
    const r = ELO_BRIDGE.lnRatioPerElo * ELO_BRIDGE.eloPerG * deltaG + hResidual;
    const homeShare = 1 / (1 + Math.exp(-r));
    const base = leagueTotal * (side === 0 ? homeShare : 1 - homeShare);
    // Pres kazancı yorgunlukla sönümlenir (K5: yorgun pres etkisiz, bedel kondisyonda).
    const pressFresh = clamp((outfieldFatigue(me) - 0.82) / 0.18, 0, 1);
    let offset = me.offsets.own + op.offsets.conceded + TACTIC_EFFECTS.pressOwn * centred(me.tactics.press) * pressFresh;
    // §10.5 skor durumu.
    const diff = me.goals - op.goals;
    if (diff !== 0) {
      const u = clamp((clock / MATCH_MINUTES) * Math.abs(diff) / (1 + Math.abs(diff)), 0, 0.5);
      offset += diff < 0 ? SCORE_STATE.trailingOwn * u : (SCORE_STATE.trailingConcededToLeader - SCORE_STATE.leadingCaution) * u;
    }
    return base * Math.exp(offset) * me.gamma;
  };
  const shotProbability = (side: TeamSide, lambda: number): number => {
    const me = teams[side]; const op = teams[1 - side]!;
    const dz = me.offsets.ownDz + op.offsets.oppDz;
    const pOpen = expectedGoalPerShot(dz);
    const pCorner = expectedGoalPerShot(dz + EP.cornerHeaderShare * XG_LOGIT.header);
    const rho = me.cornerShotProb;
    const kappaN = EP.cornerFromNonShotChain * (1 + TACTIC_EFFECTS.widthCornerBoost * centred(me.tactics.width));
    const n = chainsPerTeam;
    const lambdaOpen = lambda * (1 - penGoalShare);
    const a = (kappaShot - kappaN) / (1 - kappaShot * rho);
    const b = (kappaN * n) / (1 - kappaShot * rho);
    const sOpen = Math.max(0, (lambdaOpen - rho * pCorner * b) / (pOpen + rho * pCorner * a));
    return clamp(sOpen / n, 0, 0.6);
  };
  const penaltyProbPerFoul = (side: TeamSide, lambda: number): number => {
    const expectedFoulsAgainst = chainsPerTeam * EP.foulOpportunitiesPerChain * teams[1 - side]!.meanFoulProb;
    return clamp((EP.penaltiesPerMatch / 2) * (lambda / (leagueTotal / 2)) / Math.max(1, expectedFoulsAgainst), 0, 0.2);
  };

  // --- oyuncu seçimleri ------------------------------------------------
  const weights = new Float64Array(16);
  const pickPlayer = (team: TeamRuntime, weightFn: (p: PreparedPlayer, position: EnginePosition) => number, rng: Random): number => {
    for (let i = 0; i < team.slots.length; i += 1) {
      const slot = team.slots[i]!;
      weights[i] = slot.player < 0 ? 0 : weightFn(team.squad[slot.player]!, slot.position);
    }
    const slotIndex = pickWeighted(rng, weights, team.slots.length);
    return slotIndex < 0 ? -1 : team.slots[slotIndex]!.player;
  };
  const shooterWeight = (p: PreparedPlayer, position: EnginePosition): number =>
    SHOOTER_WEIGHT[position] * (0.6 + 0.8 * norm(p.attrs[A.offTheBall]!));
  const headerWeight = (p: PreparedPlayer, position: EnginePosition): number =>
    SHOOTER_HEADER_WEIGHT[position] * (0.5 + norm(p.attrs[A.aerial]!));
  const assistWeight = (p: PreparedPlayer, position: EnginePosition): number =>
    (position === 'GK' ? 0.02 : 1) * (0.3 + norm(p.attrs[A.passing]!) + norm(p.attrs[A.vision]!) + 0.5 * norm(p.attrs[A.crossing]!));
  const foulerWeight = (p: PreparedPlayer, position: EnginePosition): number => FOULER_WEIGHT[position] * (0.5 + norm(p.attrs[A.aggression]!));
  const currentGoalkeeper = (team: TeamRuntime): PreparedPlayer | null => {
    const slot = team.slots[team.gkSlot]!;
    return slot.player >= 0 ? team.squad[slot.player]! : null;
  };

  // --- kart / değişiklik / sakatlık ----------------------------------
  const removePlayer = (team: TeamRuntime, squadIndex: number, minute: number): void => {
    const slotIndex = team.slots.findIndex((slot) => slot.player === squadIndex);
    if (slotIndex < 0) return;
    team.runtime[squadIndex]!.exit = minute;
    team.slots[slotIndex]!.player = -1;
    team.dirty = true;
    if (slotIndex === team.gkSlot) {
      // Kaleci çıktı: en yüksek kaleci bileşiğine sahip saha oyuncusu kaleye geçer, onun yuvası boşalır.
      let best = -1; let bestValue = -1;
      for (let i = 0; i < team.slots.length; i += 1) {
        const p = team.slots[i]!.player;
        if (p >= 0 && team.squad[p]!.gkComposite > bestValue) { bestValue = team.squad[p]!.gkComposite; best = i; }
      }
      if (best >= 0) {
        const moving = team.slots[best]!.player;
        team.slots[best]!.player = -1;
        team.slots[team.gkSlot]!.player = moving;
        team.slots[team.gkSlot]!.baseSkill = slotSkill(team.squad[moving]!, 'GK');
      }
    }
  };
  const bringOn = (team: TeamRuntime, slotIndex: number, minute: number, outgoing: number, incoming?: number): boolean => {
    if (team.subsLeft <= 0) return false;
    const position = team.slots[slotIndex]!.position;
    let best = incoming ?? -1;
    if (incoming === undefined) {
      let bestScore = -Infinity;
      for (let i = 11; i < team.squad.length; i += 1) {
        if (team.benchUsed[i]) continue;
        const p = team.squad[i]!;
        const isGk = (p.source.positions?.GK ?? 0) >= 50;
        if ((position === 'GK') !== isGk && p.source.positions) continue;
        const score = slotSkill(p, position) * fatigueFactor(p.condition);
        if (score > bestScore) { bestScore = score; best = i; }
      }
    }
    if (best < 11 || best >= team.squad.length || team.benchUsed[best] || team.runtime[best]!.entry >= 0
      || team.runtime[best]!.injured || team.runtime[best]!.red) return false;
    const incomingIsGk = (team.squad[best]!.source.positions?.GK ?? 0) >= 50;
    if ((position === 'GK') !== incomingIsGk && team.squad[best]!.source.positions) return false;
    team.benchUsed[best] = true;
    team.subsLeft -= 1;
    if (outgoing >= 0) team.runtime[outgoing]!.exit = minute;
    const slot = team.slots[slotIndex]!;
    slot.player = best;
    slot.baseSkill = slotSkill(team.squad[best]!, position);
    team.runtime[best]!.entry = minute;
    team.dirty = true;
    if (incoming === undefined) usedSubWindows[team.side].add(`zincir-${chainsPlayed}`);
    push(minute, 'substitution', team.side, outgoing, { secondaryPlayer: best });
    return true;
  };
  const sendOff = (team: TeamRuntime, squadIndex: number, minute: number): void => {
    team.runtime[squadIndex]!.red = true;
    team.stats.reds += 1;
    push(minute, 'red', team.side, squadIndex);
    const wasGk = team.slots[team.gkSlot]!.player === squadIndex;
    removePlayer(team, squadIndex, minute);
    if (wasGk && team.subsLeft > 0) {
      // Yedek kaleci varsa bir saha oyuncusu (en düşük yuva ağırlıklı) yerine girer.
      const benchGk = team.squad.findIndex((p, i) => i >= 11 && !team.benchUsed[i] && (p.source.positions?.GK ?? 0) >= 50);
      if (benchGk >= 0) {
        const outIndex = team.slots[team.gkSlot]!.player;
        if (outIndex >= 0) {
          team.runtime[outIndex]!.exit = minute;
          team.slots[team.gkSlot]!.player = -1;
          bringOn(team, team.gkSlot, minute, outIndex);
        }
      }
    }
  };
  const processFoul = (defender: TeamRuntime, attacker: TeamRuntime): 'none' | 'foul' | 'penalty' => {
    const fouler = pickPlayer(defender, foulerWeight, rngFoul);
    if (fouler < 0) return 'none';
    const p = defender.squad[fouler]!;
    const booked = defender.runtime[fouler]!.yellows > 0;
    const prob = foulProbability(p, defender.tactics, tolerance, defender.side === 0 ? s : 0) * (booked ? EP.bookedFoulScale : 1);
    if (rngFoul.next() >= EP.foulOpportunitiesPerChain * prob) return 'none';
    const minute = minuteNow();
    defender.stats.fouls += 1;
    defender.runtime[fouler]!.fouls += 1;
    const penalty = rngFoul.next() < penaltyProbPerFoul(attacker.side, lambdaNow(attacker.side));
    push(minute, 'foul', defender.side, fouler, penalty ? { penalty: true } : undefined);
    // K7 kart lojiti (merkezli).
    const danger = penalty ? 1 : sampleBeta(rngFoul, EP.dangerBeta[0], EP.dangerBeta[1]);
    const advantage = !penalty && rngFoul.next() < EP.advantageRate ? 1 : 0;
    const cardTendency = 1 + 19 * clamp(0.60 * (1 - norm(p.discipline)) + 0.40 * norm(p.temperament), 0, 1);
    const y = EP.yellow;
    const pYellow = clamp(sigmoid(y.c + y.danger * (danger - y.dangerMean) + y.cardTendency * (norm(cardTendency) - 0.5)
      + y.aggression * (norm(p.attrs[A.aggression]!) - 0.5) + y.strictness * (strictness - 0.5) + y.advantage * (advantage - y.advantageMean)), y.min, y.max);
    const severe = rngFoul.next() < EP.severeShare;
    const pRed = EP.directRedBase * (danger > EP.dogsoDanger ? EP.directRedDogso : 1) * (severe ? EP.directRedSevere : 1);
    if (rngFoul.next() < pRed) {
      sendOff(defender, fouler, minute);
    } else if (rngFoul.next() < pYellow * (booked ? EP.bookedYellowScale : 1)) {
      const rt = defender.runtime[fouler]!;
      rt.yellows += 1;
      defender.stats.yellows += 1;
      push(minute, 'yellow', defender.side, fouler);
      if (rt.yellows >= 2) sendOff(defender, fouler, minute);
    }
    return penalty ? 'penalty' : 'foul';
  };

  // --- şut çözümü ------------------------------------------------------
  const resolveGoal = (attacker: TeamRuntime, defender: TeamRuntime, shooter: number, minute: number, setPiece: boolean): void => {
    attacker.goals += 1;
    attacker.stats.goals += 1;
    attacker.runtime[shooter]!.goals += 1;
    const gk = defender.slots[defender.gkSlot]!.player;
    if (gk >= 0) defender.runtime[gk]!.goalsConceded += 1;
    let assist = -1;
    if (rngShot.next() < (setPiece ? 0.85 : EP.assistShare)) {
      for (let tries = 0; tries < 3 && (assist < 0 || assist === shooter); tries += 1) assist = pickPlayer(attacker, assistWeight, rngShot);
      if (assist === shooter) assist = -1;
      if (assist >= 0) attacker.runtime[assist]!.assists += 1;
    }
    push(minute, 'goal', attacker.side, shooter, { secondaryPlayer: assist, ...(setPiece ? { setPiece: true } : {}) });
  };
  const takeShot = (attacker: TeamRuntime, defender: TeamRuntime, header: boolean, setPiece: boolean): ShotOutcome | null => {
    const shooter = pickPlayer(attacker, header ? headerWeight : shooterWeight, rngShot);
    if (shooter < 0) return null;
    const p = attacker.squad[shooter]!;
    const ctx = sampleShotContext(rngShot);
    const dz = attacker.offsets.ownDz + defender.offsets.oppDz + (header ? XG_LOGIT.header : 0);
    const z = zXg(ctx.theta, ctx.d, ctx.pressure, ctx.blockers, dz);
    const xg = reportedXg(ctx.pressure, ctx.blockers, z);
    const tf = techniqueFactor(p.condition);
    const technique = norm(header ? p.attrs[A.aerial]! : ctx.d <= SHOT_TREE.longShotDistance ? p.attrs[A.shooting]! : p.attrs[A.longShots]!) * tf;
    const finishing = norm(p.attrs[A.finishing]!) * tf;
    const gk = currentGoalkeeper(defender);
    const gkN = gk ? gk.gkComposite * techniqueFactor(gk.condition) : 0;
    const minute = minuteNow();
    const rt = attacker.runtime[shooter]!;
    attacker.stats.shots += 1; attacker.stats.xg += xg; rt.shots += 1; rt.xg += xg;
    let outcome: ShotOutcome;
    const pb = pBlock(ctx.pressure, ctx.blockers);
    const po = pOnTarget(technique, ctx.pressure, z);
    const pg = pGoalGivenOnTarget(z, finishing, gkN);
    attacker.expectedGoals += (1 - pb) * po * pg;
    if (rngShot.next() < pb) {
      outcome = 'blocked'; attacker.stats.blocked += 1; rt.shotsOff += 1;
    } else if (rngShot.next() >= po) {
      outcome = rngShot.next() < SHOT_TREE.postShareOfMisses ? 'post' : 'off_target';
      if (outcome === 'post') attacker.stats.posts += 1; else attacker.stats.offTarget += 1;
      rt.shotsOff += 1;
    } else {
      attacker.stats.shotsOnTarget += 1; rt.shotsOnTarget += 1;
      if (rngShot.next() < pg) outcome = 'goal';
      else {
        outcome = 'saved';
        const gkIndex = defender.slots[defender.gkSlot]!.player;
        if (gkIndex >= 0) defender.runtime[gkIndex]!.saves += 1;
      }
    }
    push(minute, 'shot', attacker.side, shooter, {
      outcome, xg, x: Math.round(ctx.x * 10) / 10, y: Math.round(ctx.y * 10) / 10,
      ...(header ? { header: true } : {}), ...(setPiece ? { setPiece: true } : {}),
    });
    if (outcome === 'goal') resolveGoal(attacker, defender, shooter, minute, setPiece);
    return outcome;
  };
  /**
   * PENALTI — NORMAL ŞUT AĞACININ DIŞINDA AYRI YOL (§7.15). K2'nin "kaleci yalnız ağacın 3. düğümünde" kuralı
   * açık oyun/duran top ŞUTLARI içindir; penaltı K1 konum dağılımından örneklenmez, blok/isabet düğümlerinden
   * geçmez. Tek lojit: P_gol = σ(1.15 + 0.50·N(penaltı) + 0.25·N(soğukkanlılık) − 0.55·N(refleks) − 0.25·N(1v1))
   * → kaleci BURADA da kullanılır, ama yalnız refleks ve 1v1 ile (kaleci bileşiği DEĞİL; konumlanma/çeviklik yok).
   * Bu, penaltı başına tek kullanım olduğundan çift sayım değildir (aynı olay ağaçtan ayrıca geçmez).
   * Ortalama oyuncu/kaleci ile P_gol ≈ 0.76 = raporlanan penaltı xG'si; kaçanların %65'i kurtarış sayılır.
   * Penaltılar şut/isabet/gol sayımına ve xG'ye girer (§12.9).
   */
  const takePenalty = (attacker: TeamRuntime, defender: TeamRuntime): void => {
    const minute = minuteNow();
    attacker.stats.penalties += 1;
    push(minute, 'penalty_awarded', attacker.side, -1);
    let taker = -1;
    const preferred = attacker.tactics.penaltyTaker;
    if (preferred >= 0 && attacker.slots.some((slot) => slot.player === preferred)) taker = preferred;
    else {
      let best = -1;
      for (const slot of attacker.slots) {
        if (slot.player < 0 || slot.position === 'GK') continue;
        const value = attacker.squad[slot.player]!.attrs[A.penalties]!;
        if (value > best) { best = value; taker = slot.player; }
      }
    }
    if (taker < 0) return;
    const p = attacker.squad[taker]!;
    const gk = currentGoalkeeper(defender);
    const pe = EP.penalty;
    const prob = sigmoid(pe.c + pe.penalties * norm(p.attrs[A.penalties]!) + pe.composure * norm(p.attrs[A.composure]!)
      + pe.reflexes * (gk ? norm(gk.attrs[A.reflexes]!) : 0) + pe.oneOnOnes * (gk ? norm(gk.attrs[A.oneOnOnes]!) : 0));
    const rt = attacker.runtime[taker]!;
    attacker.stats.shots += 1; attacker.stats.xg += pe.xg; rt.shots += 1; rt.xg += pe.xg;
    attacker.expectedGoals += prob;
    let outcome: ShotOutcome;
    if (rngShot.next() < prob) { outcome = 'goal'; attacker.stats.shotsOnTarget += 1; rt.shotsOnTarget += 1; }
    else if (rngShot.next() < pe.savedShareOfMisses) {
      outcome = 'saved'; attacker.stats.shotsOnTarget += 1; rt.shotsOnTarget += 1;
      const gkIndex = defender.slots[defender.gkSlot]!.player;
      if (gkIndex >= 0) defender.runtime[gkIndex]!.saves += 1;
    } else { outcome = 'off_target'; attacker.stats.offTarget += 1; rt.shotsOff += 1; }
    push(minute, 'shot', attacker.side, taker, { outcome, xg: pe.xg, x: 11, y: 0, penalty: true });
    if (outcome === 'goal') { attacker.stats.penaltyGoals += 1; resolveGoal(attacker, defender, taker, minute, true); }
  };
  const cornerAfter = (outcome: ShotOutcome | null): number => outcome === 'blocked' ? EP.cornerFromBlock
    : outcome === 'saved' ? EP.cornerFromSave : outcome === 'off_target' || outcome === 'post' ? EP.cornerFromMiss : 0;

  // --- zaman dilimleri: kondisyon, sakatlık, değişiklik ---------------
  let slicesDone = 0;
  const applySlice = (): void => {
    slicesDone += 1;
    for (const team of teams) {
      const t = team.tactics;
      for (let si = 0; si < team.slots.length; si += 1) {
        const slot = team.slots[si]!;
        if (slot.player < 0) continue;
        const p = team.squad[slot.player]!;
        const gkScale = slot.position === 'GK' ? FATIGUE.goalkeeperDrainScale : 1;
        const gross = (FATIGUE.drainBase * gkScale + gkScale * (FATIGUE.drainTempo * t.tempo + FATIGUE.drainPress * t.press)
          + FATIGUE.drainRunLoad * FATIGUE.runLoad[slot.position]) * weatherLoad * p.drainK;
        p.condition = clamp(p.condition - gross + p.recovery, 0, 100);
        // §10.2 sakatlık (sade): taban × yatkınlık/dayanıklılık/yorgunluk.
        const risk = EP.injuryPerPlayerSlice * Math.exp(0.9 * (norm(p.injuryProneness) - 0.5) - 0.75 * (norm(p.attrs[A.injuryResistance]!) - 0.5)
          + 0.65 * ((1 - p.condition / 100) - 0.2));
        if (rngInjury.next() < risk) {
          const minute = Math.min(MATCH_MINUTES, slicesDone * FATIGUE.sliceMinutes);
          team.runtime[slot.player]!.injured = true;
          push(minute, 'injury', team.side, slot.player);
          const out = slot.player;
          if (!bringOn(team, si, minute, out)) removePlayer(team, out, minute);
          else if (team.subMinutes.length) team.subMinutes.pop();
        }
      }
      team.dirty = true;
    }
  };
  const processSubs = (minute: number): void => {
    for (const team of teams) {
      while (team.side !== options.manualSubsFor && team.subMinutes.length && team.subMinutes[0]! <= minute && team.subsLeft > 0) {
        team.subMinutes.shift();
        // En düşük kondisyonlu saha oyuncusu çıkar.
        let worst = -1; let worstCondition = Infinity;
        for (let si = 0; si < team.slots.length; si += 1) {
          const slot = team.slots[si]!;
          if (slot.player < 0 || si === team.gkSlot) continue;
          const c = team.squad[slot.player]!.condition;
          if (c < worstCondition) { worstCondition = c; worst = si; }
        }
        if (worst < 0) break;
        if (!bringOn(team, worst, minute, team.slots[worst]!.player)) { team.subMinutes.length = 0; break; }
      }
    }
  };
  // --- ana döngü -------------------------------------------------------
  let owner: TeamSide = rngChain.next() < 0.5 ? 0 : 1;
  let halfTimeDone = false;
  let halfTimePauseEmitted = false;
  let pendingCorner = -1; // korner chain sahibi
  while (chainsPlayed < totalChains || pendingCorner >= 0) {
    if (pendingCorner >= 0) {
      const attacker = teams[pendingCorner]!; const defender = teams[1 - pendingCorner]!;
      pendingCorner = -1;
      clock += cornerChainMinutes;
      if (rngChain.next() < attacker.cornerShotProb) {
        const header = rngChain.next() < EP.cornerHeaderShare;
        const outcome = takeShot(attacker, defender, header, true);
        if (rngChain.next() < cornerAfter(outcome)) { attacker.stats.corners += 1; push(minuteNow(), 'corner', attacker.side, -1); pendingCorner = attacker.side; }
        if (outcome === 'goal') owner = defender.side;
      }
      continue;
    }
    // Yield before any work for the next chain. Resuming without a command follows
    // the exact same RNG and state path as the uninterrupted simulation.
    const halftimeWindow = halfTimeDone && !halfTimePauseEmitted;
    if (halftimeWindow) halfTimePauseEmitted = true;
    const pausePoint: FastPausePoint = {
      minute: minuteNow(),
      score: { home: teams[0].goals, away: teams[1].goals },
      halfTime: halfTimeDone,
      windowId: halftimeWindow ? 'devre-arasi' : `zincir-${chainsPlayed}`,
      onPitch: [teams[0].slots.map((slot) => slot.player).filter((index) => index >= 0),
        teams[1].slots.map((slot) => slot.player).filter((index) => index >= 0)],
      substitutionsLeft: [teams[0].subsLeft, teams[1].subsLeft],
      cards: [teams[0].runtime.flatMap((runtime, index) => runtime.red || runtime.yellows ? [index] : []),
        teams[1].runtime.flatMap((runtime, index) => runtime.red || runtime.yellows ? [index] : [])],
      injured: [teams[0].runtime.flatMap((runtime, index) => runtime.injured ? [index] : []),
        teams[1].runtime.flatMap((runtime, index) => runtime.injured ? [index] : [])],
      events,
      eventCount: events.length,
    };
    let command = yield pausePoint;
    while (command !== undefined) {
      const teamState = (side: TeamSide) => {
        const team = teams[side]!;
        return {
          side,
          outPlayer: Number((command as { outPlayer?: unknown })?.outPlayer),
          inPlayer: Number((command as { inPlayer?: unknown })?.inPlayer),
          activePlayers: team.slots.flatMap((slot) => slot.player >= 0 ? [slot.player] : []),
          substitutePlayers: team.squad.flatMap((_, index) => index >= 11 ? [index] : []),
          redPlayers: team.runtime.flatMap((runtime, index) => runtime.red ? [index] : []),
          injuredPlayers: team.runtime.flatMap((runtime, index) => runtime.injured ? [index] : []),
          previouslyPlayedPlayers: team.runtime.flatMap((runtime, index) => runtime.entry >= 0 ? [index] : []),
          exitedPlayers: team.runtime.flatMap((runtime, index) => runtime.exit >= 0 ? [index] : []),
          substitutesLeft: team.subsLeft,
          windowId: pausePoint.windowId ?? `zincir-${chainsPlayed}`,
          halftime: pausePoint.windowId === 'devre-arasi',
          usedWindows: [...usedSubWindows[side]],
        };
      };
      const rawSide = command && typeof command === 'object' ? (command as { side?: unknown }).side : undefined;
      const validSide = rawSide === 0 || rawSide === 1 ? rawSide : 0;
      const parsed = validateFastCommand(command, teamState(validSide));
      let result: CommandResult;
      if (typeof parsed === 'string') result = { ok: false, code: parsed as FastCommandError };
      else if (parsed.type === 'taktik') {
        teams[parsed.side]!.tactics = normalizeTactics(parsed.tactics);
        teams[parsed.side]!.dirty = true;
        refreshTacticCaches();
        result = { ok: true };
      } else {
        const team = teams[parsed.side]!;
        const slotIndex = team.slots.findIndex((slot) => slot.player === parsed.outPlayer);
        const slot = team.slots[slotIndex];
        const incoming = team.squad[parsed.inPlayer];
        const incomingIsGk = (incoming?.source.positions?.GK ?? 0) >= 50;
        if (!slot || !incoming || ((slot.position === 'GK') !== incomingIsGk && incoming.source.positions)) {
          result = { ok: false, code: 'YEDEK_GECERSIZ' };
        } else if (!bringOn(team, slotIndex, minuteNow(), parsed.outPlayer, parsed.inPlayer)) {
          result = { ok: false, code: 'YEDEK_GECERSIZ' };
        } else {
          const windowId = pausePoint.windowId ?? `zincir-${chainsPlayed}`;
          if (windowId !== 'devre-arasi') usedSubWindows[parsed.side].add(windowId);
          result = { ok: true };
        }
      }
      command = yield { ...pausePoint, eventCount: events.length, commandResult: result };
    }
    const side = owner;
    const attacker = teams[side]; const defender = teams[1 - side]!;
    clock += chainDuration[side];
    chainsPlayed += 1;
    attacker.stats.chains += 1;
    while (clock >= (slicesDone + 1) * FATIGUE.sliceMinutes && slicesDone < 9) applySlice();
    if (!halfTimeDone && clock >= 45) { halfTimeDone = true; push(45, 'half_time', 0, -1); }
    processSubs(minuteNow());

    const lambda = lambdaNow(side);
    const q = shotProbability(side, lambda);
    let scored = false;
    const foul = processFoul(defender, attacker);
    if (foul === 'penalty') {
      const before = attacker.goals;
      takePenalty(attacker, defender);
      scored = attacker.goals > before;
    } else if (rngChain.next() < q) {
      const outcome = takeShot(attacker, defender, false, false);
      scored = outcome === 'goal';
      if (rngChain.next() < cornerAfter(outcome)) { attacker.stats.corners += 1; push(minuteNow(), 'corner', side, -1); pendingCorner = side; }
    } else {
      const kappaN = EP.cornerFromNonShotChain * (1 + TACTIC_EFFECTS.widthCornerBoost * centred(attacker.tactics.width));
      if (rngChain.next() < kappaN) { attacker.stats.corners += 1; push(minuteNow(), 'corner', side, -1); pendingCorner = side; }
      else if (rngChain.next() < EP.offsidePerChain * (1 + EP.offsideLineBoost * centred(defender.tactics.line))) {
        const runner = pickPlayer(attacker, shooterWeight, rngChain);
        attacker.stats.offsides += 1;
        push(minuteNow(), 'offside', side, runner);
      }
    }
    // Yüksek top kazanımı (savunan takımın presi; K5: yüksek pres +%35).
    const hr = EP.highRecoveryBase * (1 + EP.highRecoveryPress * centred(defender.tactics.press) * clamp((outfieldFatigue(defender) - 0.7) / 0.3, 0, 1));
    if (rngChain.next() < hr) defender.stats.highRecoveries += 1;
    // Sahiplik zincirleri sırayla değişir; golden sonra santra da yiyen takımdadır.
    void scored;
    owner = defender.side;
  }
  while (slicesDone < 9) applySlice();
  if (!halfTimeDone) push(45, 'half_time', 0, -1);
  push(MATCH_MINUTES, 'full_time', 0, -1);
  // Dilim olayları (sakatlık) dilim sınırı dakikasıyla yazıldığı için kronolojik sıralama + sequenceIndex yenileme (kararlı sıralama).
  events.sort((a, b) => a.minute - b.minute);
  for (let i = 0, prev = -1, n = 0; i < events.length; i += 1) {
    const e = events[i]!;
    n = e.minute === prev ? n + 1 : 0;
    prev = e.minute;
    e.seq = n;
  }

  // --- çıktı -----------------------------------------------------------
  const playerStats: PlayerStats[] = [];
  const fatigue: PlayerFatigue[] = [];
  for (const team of teams) {
    const op = teams[1 - team.side]!;
    const result = Math.sign(team.goals - op.goals);
    for (let i = 0; i < team.squad.length; i += 1) {
      const rt = team.runtime[i]!;
      if (rt.entry < 0) continue;
      const p = team.squad[i]!;
      const exit = rt.exit < 0 ? MATCH_MINUTES : rt.exit;
      const position: EnginePosition = i < 11 ? team.input.lineup[i]!.position : (team.slots.find((slot) => slot.player === i)?.position ?? 'MC');
      const defensive = position === 'GK' || position === 'DC' || position === 'DL' || position === 'DR';
      let rating = RATING.base + RATING.goal * rt.goals + RATING.assist * rt.assists + RATING.shotOnTarget * rt.shotsOnTarget + RATING.shotOff * rt.shotsOff
        + RATING.yellow * Math.min(1, rt.yellows) + (rt.red ? RATING.red : 0) + (result > 0 ? RATING.win : result < 0 ? RATING.loss : 0)
        + rngRating.normal(0, RATING.noise);
      if (position === 'GK') rating += RATING.save * rt.saves + RATING.conceded * rt.goalsConceded;
      if (defensive) rating += op.goals === 0 && exit - rt.entry >= 60 ? RATING.cleanSheetDefender : RATING.concededDefender * op.goals;
      playerStats.push({
        team: team.side, index: i, playerId: p.playerId, position, started: rt.started, minutes: Math.max(0, exit - rt.entry),
        shots: rt.shots, shotsOnTarget: rt.shotsOnTarget, goals: rt.goals, assists: rt.assists, xg: Math.round(rt.xg * 1000) / 1000,
        fouls: rt.fouls, yellows: rt.yellows, red: rt.red, saves: rt.saves, goalsConceded: rt.goalsConceded, injured: rt.injured,
        rating: Math.round(clamp(rating, RATING.min, RATING.max) * 10) / 10,
      });
      fatigue.push({ team: team.side, index: i, playerId: p.playerId, conditionStart: p.conditionStart, conditionEnd: Math.round(p.condition * 10) / 10 });
    }
    team.stats.xg = Math.round(team.stats.xg * 1000) / 1000;
  }
  const meanMultiplier = (team: TeamRuntime): number => team.squad.slice(0, 11).reduce((sum, p) => sum + p.multiplier, 0) / 11;
  // Maç başı λ (gamma hariç) — tanı amaçlı.
  const r0 = ELO_BRIDGE.lnRatioPerElo * ELO_BRIDGE.eloPerG * (g0[0] - g0[1]) + hResidual;
  const share0 = 1 / (1 + Math.exp(-r0));
  return {
    matchId: input.matchId,
    engineVersion: ENGINE_VERSION,
    calibrationProfileId: CALIBRATION_PROFILE_ID,
    modelUsed: 'fast',
    score: { homeGoals: teams[0].goals, awayGoals: teams[1].goals },
    teamStats: [teams[0].stats, teams[1].stats],
    events,
    playerStats,
    fatigue,
    diagnostics: {
      strength: [g0[0], g0[1]],
      deltaElo: ELO_BRIDGE.eloPerG * (g0[0] - g0[1]),
      lambda: [
        leagueTotal * share0 * Math.exp(teams[0].offsets.own + teams[1].offsets.conceded),
        leagueTotal * (1 - share0) * Math.exp(teams[1].offsets.own + teams[0].offsets.conceded),
      ],
      gamma: [teams[0].gamma, teams[1].gamma],
      expectedGoals: [teams[0].expectedGoals, teams[1].expectedGoals],
      multiplier: [meanMultiplier(teams[0]), meanMultiplier(teams[1])],
      homeAdvantage: hMatch,
    },
  };
}

export function simulateFast(input: MatchInput): MatchOutput {
  const match = runFastMatch(input);
  let step = match.next();
  while (!step.done) step = match.next();
  return step.value;
}

/** §7.11 faul olasılığı (tek fırsat). TackleIntensity = 0.6·challenge + 0.4·0.5 (challenge_risk varsayılanı). */
function foulProbability(p: PreparedPlayer, tactics: NormalizedTactics, tolerance: number, homeRefShift: number): number {
  const f = EP.foul;
  const tackle = clamp(0.6 * tactics.challenge + 0.4 * 0.5 + 0.15 * centred(tactics.press), 0, 1);
  return sigmoid(f.c + f.aggression * norm(p.attrs[A.aggression]!) + f.tackleIntensity * tackle + f.dribbleEdge * f.dribbleEdgeMean
    + f.discipline * norm(p.discipline) + f.refTolerance * tolerance + f.homeRefShift * homeRefShift);
}
