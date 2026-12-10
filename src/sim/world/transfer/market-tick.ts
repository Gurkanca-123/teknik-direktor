import { estimateMarketValue } from './value';
import { chooseAiTargets, chooseListedTargets } from './ai';
import { resolveOffer } from './negotiation';
import { registerTransfer } from './registration';
import { isWindowOpen } from './window';
import type { TransferOffer, TransferWorld } from './types';

const MAX_CANDIDATES = 24;
const MAX_NEW_OFFERS = 8;
const MAX_AI_TRANSFERS = 4;
const MAX_USER_OFFERS = 2;

/** One bounded, deterministic market pass for the current calendar week. */
export function tickTransferMarket(data: TransferWorld, week = data.career?.calendarWeek ?? 0): TransferWorld {
  if (!isWindowOpen(week) || !data.career) return data;
  if ((data.career.lastTransferTickWeek ?? -1) >= week) return data;
  const listed = chooseListedTargets(data, week);
  const candidates = [...listed, ...chooseAiTargets(data, week, MAX_CANDIDATES)
    .filter((item) => !listed.some((entry) => entry.player.id === item.player.id))];
  const offers = [...(data.career.transferOffers ?? [])];
  const negotiations = [...(data.career.negotiations ?? [])];
  let current = data;
  let created = 0;
  let aiTransfers = 0;
  let userOffers = 0;
  for (const [index, target] of candidates.entries()) {
    if (created >= MAX_NEW_OFFERS || aiTransfers >= MAX_AI_TRANSFERS && userOffers >= MAX_USER_OFFERS) break;
    const sellerId = target.player.clubId;
    if (target.fee !== undefined && offers.some((offer) => offer.playerId === target.player.id
      && (offer.status === 'pending' || offer.status === 'countered'))) continue;
    if (!sellerId) continue;
    const isUserTarget = sellerId === data.career.userClubId;
    if (target.buyerClubId === data.career.userClubId) continue;
    if (isUserTarget && userOffers >= MAX_USER_OFFERS) continue;
    if (!isUserTarget && aiTransfers >= MAX_AI_TRANSFERS) continue;
    const fee = target.fee ?? estimateMarketValue(target.player, current, current.career?.season, week);
    const buyer = current.world.clubs.find((club) => club.id === target.buyerClubId);
    if (!buyer || buyer.transferBudget < fee) continue;
    const id = `ai_${current.career?.season ?? 1}_${week}_${target.player.id}_${target.buyerClubId}`;
    if (offers.some((offer) => offer.id === id)) continue;
    const offer: TransferOffer = { id, playerId: target.player.id, fromClubId: sellerId,
      toClubId: target.buyerClubId, kind: target.kind, fee, wageWeekly: target.player.contract?.wageWeekly ?? 0,
      windowWeek: week, round: 0, status: 'pending', createdWeek: week };
    created += 1;
    if (isUserTarget) {
      userOffers += 1;
      offers.push(offer);
      negotiations.push({ id: `neg_${id}`, offerId: id, playerId: offer.playerId,
        fromClubId: offer.fromClubId, toClubId: offer.toClubId, kind: offer.kind,
        lastFee: fee, lastWageWeekly: offer.wageWeekly, counterFee: null,
        counterWageWeekly: null, rounds: 0, status: 'pending' });
      continue;
    }
    const result = resolveOffer(offer, current);
    offers.push(result.offer);
    negotiations.push(result.negotiation);
    if (result.offer.status !== 'accepted') continue;
    const registered = registerTransfer(current, result.offer);
    if (!registered.ok) continue;
    current = registered.data;
    aiTransfers += 1;
    offers[offers.length - 1] = { ...result.offer, status: 'completed' };
    negotiations[negotiations.length - 1] = { ...result.negotiation, status: 'completed' };
    if (index >= MAX_CANDIDATES) break;
  }
  return { ...current, career: { ...current.career!, transferOffers: offers,
    negotiations, lastTransferTickWeek: week } };
}
