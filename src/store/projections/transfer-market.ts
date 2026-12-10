import type { PersistedWorld } from '../persistence';
import { potentialHintCategory } from '../../sim/world/transfer/value';
import type { Player, Position } from '../../data/generators/player';

export interface TransferMarketFilter {
  position?: Position;
  minAge?: number;
  maxAge?: number;
  minValue?: number;
  maxValue?: number;
  clubId?: string;
  page?: number;
  pageSize?: number;
}

export interface TransferMarketPlayer {
  playerId: string;
  name: string;
  clubId: string | null;
  clubName: string;
  positions: Array<{ position: Position; rating: number }>;
  age: number;
  marketValue: number;
  contractUntil: { season: number; week: number } | null;
  wageWeekly: number;
  potentialHint: string;
}

function ageOf(player: Player): number {
  return Math.floor(40 - player.birthDay / 52);
}

function playerName(data: PersistedWorld, playerId: string): string {
  const player = data.players.find((item) => item.id === playerId);
  return player ? `${player.givenName} ${player.familyName}` : 'Oyuncu';
}

function visiblePlayer(data: PersistedWorld, player: Player): TransferMarketPlayer {
  return {
    playerId: player.id,
    name: `${player.givenName} ${player.familyName}`,
    clubId: player.clubId,
    clubName: data.world.clubs.find((club) => club.id === player.clubId)?.name ?? 'Serbest oyuncu',
    positions: Object.entries(player.positions).map(([position, rating]) => ({
      position: position as Position, rating: Number(rating),
    })).sort((a, b) => b.rating - a.rating || a.position.localeCompare(b.position)),
    age: ageOf(player),
    marketValue: player.marketValue,
    contractUntil: player.contract ? { ...player.contract.until } : null,
    wageWeekly: player.contract?.wageWeekly ?? 0,
    potentialHint: potentialHintCategory(player),
  };
}

export function transferMarket(data: PersistedWorld, filter: TransferMarketFilter = {}) {
  const pageSize = Math.max(1, Math.min(100, Math.floor(filter.pageSize ?? 20)));
  const page = Math.max(0, Math.floor(filter.page ?? 0));
  const players = data.players.filter((player) => player.loan === null
    && (filter.position === undefined || Number(player.positions[filter.position] ?? 0) > 0)
    && (filter.minAge === undefined || ageOf(player) >= filter.minAge)
    && (filter.maxAge === undefined || ageOf(player) <= filter.maxAge)
    && (filter.minValue === undefined || player.marketValue >= filter.minValue)
    && (filter.maxValue === undefined || player.marketValue <= filter.maxValue)
    && (filter.clubId === undefined || player.clubId === filter.clubId))
    .sort((a, b) => a.id.localeCompare(b.id));
  return { total: players.length, page, pageSize,
    items: players.slice(page * pageSize, (page + 1) * pageSize)
      .map((player) => visiblePlayer(data, player)) };
}

export function incomingTransferOffers(data: PersistedWorld) {
  const clubId = data.career?.userClubId;
  return (data.career?.transferOffers ?? []).filter((offer) => offer.fromClubId === clubId
    && ['pending', 'countered'].includes(offer.status))
    .sort((a, b) => a.createdWeek - b.createdWeek || a.id.localeCompare(b.id))
    .map((offer) => ({ ...offer,
      playerName: playerName(data, offer.playerId),
      clubName: data.world.clubs.find((club) => club.id === offer.toClubId)?.name ?? 'Kulüp',
    }));
}

export function listedTransferPlayers(data: PersistedWorld) {
  const clubId = data.career?.userClubId;
  return (data.career?.transferListings ?? []).filter((listing) => listing.status === 'listed')
    .map((listing) => {
      const player = data.players.find((item) => item.id === listing.playerId);
      return player && player.clubId === clubId
        ? { ...visiblePlayer(data, player), listingId: listing.id, kind: listing.kind }
        : null;
    }).filter((item) => item !== null);
}

export function openTransferNegotiations(data: PersistedWorld) {
  return (data.career?.negotiations ?? []).filter((item) =>
    item.fromClubId === data.career?.userClubId || item.toClubId === data.career?.userClubId)
    .filter((item) => item.status === 'pending' || item.status === 'countered')
    .map((item) => ({ ...item, playerName: playerName(data, item.playerId) }));
}

export function userTransferBudget(data: PersistedWorld): number {
  const club = data.world.clubs.find((item) => item.id === data.career?.userClubId);
  return club?.transferBudget ?? 0;
}
