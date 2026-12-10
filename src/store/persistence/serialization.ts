import type { World } from '../../data/generators/world';
import type { Player } from '../../data/generators/player';
import { MATCH_ARCHIVE_LIMIT, WORLD_CONFIG, type WorldConfig } from '../../shared/constants';
import { isRecord, validatePayload } from './world-validation';
import type { SquadSelection } from '../../sim/world/squad';
import type { TacticPackage } from '../../sim/world/squad/tactics';
import { createDefaultTacticPackage } from '../../sim/world/squad/tactics';
import type { CupFixture, CupTieResult } from '../../sim/world/competitions/cup';
import type { LiveMatchState } from '../../sim/world/match-day/live';
import type { Negotiation, TransferHistoryEntry, TransferListing, TransferOffer } from '../../sim/world/transfer';
import { initialCupByes, initialCupRound } from '../../sim/world/competitions/cup';
import type { CareerNews, TrainingSettings, TrainingTick } from '../../sim/world/training/types';
import type { CareerFinances } from '../../sim/world/economy/types';
import type { ContractOffer, ManagementState } from '../../sim/world/management/types';
import { createManagementState } from '../../sim/world/management/objectives';
import type { PlayerHistory } from '../../sim/world/player-history';
export interface PersistedWorld {
  world: World;
  players: Player[];
  fixtures: Record<string, unknown>;
  squadSelections?: Record<string, SquadSelection>;
  tacticalPackages?: Record<string, TacticPackage>;
  career?: { season: number; currentWeek: number; calendarWeek?: number; dayOfWeek?: number;
    results: Record<string, unknown>; archive: unknown[];
    userClubId?: string; seasonMessage?: string; cupFixtures?: CupFixture[]; cupByes?: string[];
    cupResults?: CupTieResult[]; cupChampion?: { season: number; clubId: string };
    cupChampions?: Array<{ season: number; clubId: string }>;
    rolloverAppliedForSeason?: number; liveMatch?: LiveMatchState | null;
    transferOffers?: TransferOffer[]; transferHistory?: TransferHistoryEntry[];
    negotiations?: Negotiation[]; lastTransferTickWeek?: number;
    transferListings?: TransferListing[]; transferCommandIds?: string[];
    training?: TrainingSettings; lastTrainingTick?: TrainingTick | null; news?: CareerNews[];
    finances?: CareerFinances; management?: ManagementState; contractOffers?: ContractOffer[];
    managementCommandIds?: string[]; playerHistory?: PlayerHistory };
  fixtureStatus?: Record<string, 'scheduled' | 'played'>;
}
function normalize(value: unknown): unknown {
  if (value instanceof Uint8Array || value instanceof Int8Array) return Array.from(value);
  if (Array.isArray(value)) return value.map(normalize);
  if (value && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
      .sort(([a], [b]) => a.localeCompare(b));
    return Object.fromEntries(entries.map(([key, item]) => [key, normalize(item)]));
  }
  return value;
}
export function stableJson(value: unknown): string { return JSON.stringify(normalize(value)); }
export function checksum(value: string): string {
  let a = 0x811c9dc5;
  for (let i = 0; i < value.length; i += 1) a = Math.imul(a ^ value.charCodeAt(i), 0x01000193);
  return (a >>> 0).toString(16).padStart(8, '0');
}
function withCurrentDefaults(data: PersistedWorld): PersistedWorld {
  const tacticalPackages = data.tacticalPackages ?? Object.fromEntries(
    data.world.clubs.map((club) => [club.id, createDefaultTacticPackage(club.id)]),
  );
  const baseCareer = data.career ?? { season: 1, currentWeek: 0, results: {}, archive: [] };
  const clubIds = data.world.clubs.map((club) => club.id);
  const managerClub = data.world.clubs.find((club) => club.id === baseCareer.userClubId);
  const managerLeague = managerClub && data.world.leagues.find((league) => league.id === managerClub.leagueId);
  const defaultManagement = baseCareer.management ?? (baseCareer.userClubId && managerClub && managerLeague
    ? createManagementState(managerClub, managerLeague, baseCareer.season, data.world.clubs, data.players)
    : undefined);
  const career = { ...baseCareer, dayOfWeek: baseCareer.dayOfWeek ?? 0,
    calendarWeek: baseCareer.calendarWeek ?? baseCareer.currentWeek,
    cupFixtures: baseCareer.cupFixtures ?? initialCupRound(clubIds, data.world.seed, baseCareer.season),
    cupByes: baseCareer.cupByes ?? initialCupByes(clubIds, data.world.seed, baseCareer.season),
    cupResults: baseCareer.cupResults ?? [],
    cupChampions: baseCareer.cupChampions ?? (baseCareer.cupChampion ? [baseCareer.cupChampion] : []),
    liveMatch: baseCareer.liveMatch ?? null,
    transferOffers: baseCareer.transferOffers ?? [],
    transferHistory: baseCareer.transferHistory ?? [],
    negotiations: baseCareer.negotiations ?? [],
    lastTransferTickWeek: baseCareer.lastTransferTickWeek ?? -1,
    transferListings: baseCareer.transferListings ?? [],
    transferCommandIds: baseCareer.transferCommandIds ?? [],
    training: baseCareer.training ?? { focus: 'balanced', intensity: 'normal', individual: {} },
    lastTrainingTick: baseCareer.lastTrainingTick ?? null,
    news: baseCareer.news ?? [],
    finances: baseCareer.finances ?? { lastTick: null, ledger: [], seasons: data.world.clubs.map((club) => ({
      clubId: club.id, season: baseCareer.season, openingBalance: club.balance,
      income: 0, expenses: 0, totals: {},
    })) },
    ...(defaultManagement ? { management: defaultManagement } : {}),
    contractOffers: baseCareer.contractOffers ?? [],
    managementCommandIds: baseCareer.managementCommandIds ?? [],
    playerHistory: baseCareer.playerHistory ?? {},
    archive: baseCareer.archive.slice(-MATCH_ARCHIVE_LIMIT),
  };
  const fixtureStatus = data.fixtureStatus ?? Object.fromEntries(
    Object.values(data.fixtures).flatMap((weeks) => (weeks as unknown[][]).flatMap((week) =>
      week.filter(isRecord).map((match) => [String(match.id), 'scheduled' as const]))),
  );
  return { ...data, tacticalPackages, career, fixtureStatus };
}
export function worldHash(data: PersistedWorld): string { return checksum(stableJson(withCurrentDefaults(data))); }
export function encodeWorld(data: PersistedWorld): string { return stableJson(withCurrentDefaults(data)); }
export function decodeWorld(json: string, config: WorldConfig = WORLD_CONFIG): PersistedWorld {
  const raw: unknown = JSON.parse(json);
  validatePayload(raw, config);
  const value = raw;
  Object.assign(value, withCurrentDefaults(value));
  value.players = value.players.map((player) => ({
    ...player,
    attributes: Uint8Array.from(player.attributes),
    hiddenTraits: Uint8Array.from(player.hiddenTraits),
    potentialRange: Uint8Array.from(player.potentialRange),
    formHistory: Int8Array.from(player.formHistory),
  }));
  return value;
}
