import type { Player } from '../../../data/generators/player';
import { isLocalPlayer } from '../../../shared/nationality';
import type { TransferKind, TransferOffer, TransferWorld } from './types';
import { estimateMarketValue } from './value';

export interface AiTarget { player: Player; buyerClubId: string; score: number; kind: TransferKind; fee?: number }

function squad(world: TransferWorld, clubId: string): Player[] {
  return world.players.filter((player) => player.clubId === clubId);
}

function hasForeignRoom(world: TransferWorld, clubId: string, player: Player): boolean {
  if (isLocalPlayer(player)) return true;
  const selection = world.squadSelections?.[clubId];
  if (!selection) return true;
  const ids = [...Object.values(selection.lineup), ...selection.substitutes];
  const foreigners = ids.filter((id) => {
    const selected = world.players.find((item) => item.id === id);
    return selected && !isLocalPlayer(selected);
  }).length;
  return foreigners < 6;
}

export function sellerThreshold(player: Player, world: TransferWorld, week: number): number {
  const value = estimateMarketValue(player, world, world.career?.season, week);
  const roster = player.clubId ? squad(world, player.clubId) : [];
  const expiring = player.contract
    ? Math.max(0, (player.contract.until.season - (world.career?.season ?? 1)) * 46
      + player.contract.until.week - week) < 46 : true;
  const surplus = roster.length > 22 ? 0.82 : roster.length < 21 ? 1.3 : 1;
  const contractFactor = expiring ? 0.78 : 1;
  return Math.round(value * surplus * contractFactor);
}

export function assessOffer(offer: TransferOffer, world: TransferWorld): 'accept' | 'counter' | 'reject' {
  const player = world.players.find((item) => item.id === offer.playerId);
  if (!player || player.clubId !== offer.fromClubId || offer.fee < 0) return 'reject';
  const minimum = sellerThreshold(player, world, offer.windowWeek);
  if (offer.fee >= minimum) return 'accept';
  return offer.round < 2 && offer.fee >= minimum * 0.65 ? 'counter' : 'reject';
}

function roleGroup(player: Player): Set<string> {
  const positions = Object.entries(player.positions).filter(([, rating]) => Number(rating) >= 35);
  return new Set(positions.map(([position]) => position === 'GK' ? 'GK'
    : ['DC', 'DL', 'DR'].includes(position) ? 'DEF'
      : ['DM', 'MC', 'ML', 'MR', 'AMC'].includes(position) ? 'MID' : 'ATT'));
}

function buyerNeedScore(player: Player, roster: Player[]): number {
  const groups = roleGroup(player);
  const currentGroups = roster.flatMap((player) => [...roleGroup(player)]);
  const need = [...groups].reduce((sum, group) => sum + Math.max(0, 4
    - currentGroups.filter((current) => current === group).length), 0);
  return need * 100 + Math.round(visibleValue(player));
}

function visibleValue(player: Player): number {
  return Object.values(player.positions).reduce((best, rating) => Math.max(best, Number(rating)), 0);
}

export function chooseAiTargets(world: TransferWorld, week: number, limit = 24): AiTarget[] {
  const clubs = [...world.world.clubs].sort((a, b) => a.id.localeCompare(b.id));
  const players = [...world.players].filter((player) => player.clubId !== null && player.loan === null)
    .sort((a, b) => a.id.localeCompare(b.id)).slice(0, Math.max(0, limit));
  const candidates: AiTarget[] = [];
  for (const player of players) {
    const seller = world.world.clubs.find((club) => club.id === player.clubId);
    if (!seller || squad(world, seller.id).length <= 20) continue;
    const sellerRoster = squad(world, seller.id);
    const remaining = sellerRoster.filter((item) => item.id !== player.id);
    const minimums: Record<string, number> = { GK: 1, DEF: 3, MID: 3, ATT: 2 };
    const covered = ['GK', 'DEF', 'MID', 'ATT'].every((group) => {
      const minimum = minimums[group]!;
      return remaining.filter((item) => roleGroup(item).has(group)).length >= minimum;
    });
    if (!covered) continue;
    let best: AiTarget | undefined;
    for (const buyer of clubs) {
      const reservedReturns = world.players.filter((item) => item.loan?.fromClubId === buyer.id).length;
      if (buyer.id === seller.id || squad(world, buyer.id).length + reservedReturns >= 24
        || buyer.transferBudget < estimateMarketValue(player, world, world.career?.season, week)
        || !hasForeignRoom(world, buyer.id, player)) continue;
      const score = buyerNeedScore(player, squad(world, buyer.id)) - (buyer.id === world.career?.userClubId ? 40 : 0);
      if (!best || score > best.score || score === best.score && buyer.id.localeCompare(best.buyerClubId) < 0) {
        best = { player, buyerClubId: buyer.id, score, kind: 'permanent' };
      }
    }
    if (best) candidates.push(best);
  }
  return candidates.sort((a, b) => b.score - a.score || a.player.id.localeCompare(b.player.id)
    || a.buyerClubId.localeCompare(b.buyerClubId));
}

/** AI alıcıların en çok ödeyeceği oran (değer çarpanı); istenen bedel bunu aşarsa teklif tavana iner. */
export const LISTED_PRICE_CAP = 1.35;

/** Kullanıcının ilana koyduğu oyuncular için alıcılar: teklif bedeli = min(istenen bedel, tavan). */
export function chooseListedTargets(world: TransferWorld, week: number): AiTarget[] {
  const userId = world.career?.userClubId;
  if (!userId) return [];
  const clubs = [...world.world.clubs].sort((a, b) => a.id.localeCompare(b.id));
  const targets: AiTarget[] = [];
  for (const listing of world.career?.transferListings ?? []) {
    const player = world.players.find((item) => item.id === listing.playerId);
    if (listing.status !== 'listed' || !player || player.clubId !== userId || player.loan !== null) continue;
    if (squad(world, userId).length <= 20) continue;
    const value = estimateMarketValue(player, world, world.career?.season, week);
    const asking = listing.askingPrice ?? (listing.kind === 'loan' ? Math.round(value * 0.08) : value);
    const cap = Math.round(value * (listing.kind === 'loan' ? 0.15 : LISTED_PRICE_CAP));
    const fee = Math.min(asking, cap);
    let best: AiTarget | undefined;
    for (const buyer of clubs) {
      const reservedReturns = world.players.filter((item) => item.loan?.fromClubId === buyer.id).length;
      if (buyer.id === userId || squad(world, buyer.id).length + reservedReturns >= 24
        || buyer.transferBudget < fee || !hasForeignRoom(world, buyer.id, player)) continue;
      const score = buyerNeedScore(player, squad(world, buyer.id));
      if (!best || score > best.score || score === best.score && buyer.id.localeCompare(best.buyerClubId) < 0) {
        best = { player, buyerClubId: buyer.id, score: score + 10_000, kind: listing.kind, fee };
      }
    }
    if (best) targets.push(best);
  }
  return targets.sort((a, b) => b.score - a.score || a.player.id.localeCompare(b.player.id));
}
