import { assessOffer, sellerThreshold } from './ai';
import type { Negotiation, OfferStatus, TransferOffer, TransferWorld } from './types';

export interface NegotiationResult { offer: TransferOffer; negotiation: Negotiation; }

/** Resolves one deterministic seller response and never permits more than two counters. */
export function resolveOffer(offer: TransferOffer, world: TransferWorld): NegotiationResult {
  const decision = assessOffer(offer, world);
  const player = world.players.find((item) => item.id === offer.playerId);
  const counter = decision === 'counter';
  const status: OfferStatus = decision === 'accept' ? 'accepted' : decision === 'reject' ? 'rejected' : 'countered';
  const threshold = player ? sellerThreshold(player, world, offer.windowWeek) : 0;
  const rounds = counter ? Math.min(2, offer.round + 1) : offer.round;
  const nextOffer = { ...offer, status, round: rounds,
    ...(counter ? { fee: threshold, wageWeekly: offer.wageWeekly } : {}) };
  return { offer: nextOffer, negotiation: {
    id: `neg_${offer.id}`, offerId: offer.id, playerId: offer.playerId,
    fromClubId: offer.fromClubId, toClubId: offer.toClubId, kind: offer.kind,
    lastFee: offer.fee, lastWageWeekly: offer.wageWeekly,
    counterFee: counter ? threshold : null,
    counterWageWeekly: counter ? offer.wageWeekly : null,
    rounds, status,
  } };
}
