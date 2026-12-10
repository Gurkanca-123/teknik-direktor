import type { PersistedWorld } from '../../persistence';
import { estimateMarketValue, isWindowOpen, registerTransfer, resolveOffer,
  type TransferOffer } from '../../../sim/world/transfer';
import { appendOffer, canTrade, fail, finish, hasOpenPlayerNegotiation, isRepeated,
  newOffer, registrationFail, worldView, type TransferCommandResult } from './common';

export interface OfferTerms {
  commandId: string;
  playerId: string;
  fee: number;
  wageWeekly?: number;
  kind?: 'permanent' | 'loan';
}

function validFee(fee: number): boolean {
  return Number.isSafeInteger(fee) && fee >= 0;
}

function storeResponse(data: PersistedWorld, offer: TransferOffer,
  negotiation: ReturnType<typeof resolveOffer>['negotiation']): PersistedWorld {
  const offers = (data.career?.transferOffers ?? []).filter((item) => item.id !== offer.id);
  const negotiations = (data.career?.negotiations ?? []).filter((item) => item.offerId !== offer.id);
  return { ...data, career: { ...data.career!, transferOffers: [...offers, offer],
    negotiations: [...negotiations, negotiation] } };
}

export function makeOffer(data: PersistedWorld, terms: OfferTerms): TransferCommandResult {
  const issue = canTrade(data, terms.commandId);
  if (issue) return issue;
  if (isRepeated(data, terms.commandId)) return { ok: true, data };
  if (!validFee(terms.fee) || terms.wageWeekly !== undefined
    && (!Number.isSafeInteger(terms.wageWeekly) || terms.wageWeekly < 0)) {
    return fail('TEKLIF_TUTARI_GECERSIZ', 'Teklif bedeli veya maaş şartı geçersiz.');
  }
  const userId = data.career!.userClubId!;
  const player = data.players.find((item) => item.id === terms.playerId);
  if (!player?.clubId || player.clubId === userId || player.loan) {
    return fail('OYUNCU_TRANSFERDE_DEGIL', 'Oyuncu bu transfer için uygun değil.');
  }
  if (data.players.filter((item) => item.clubId === player.clubId).length <= 20) {
    return fail('KADRO_ALT_SINIRI', 'Satıcı kulübün kadrosunda en az 20 oyuncu kalmalı.');
  }
  const roster = data.players.filter((item) => item.clubId === userId).length;
  const reserved = data.players.filter((item) => item.loan?.fromClubId === userId).length;
  const club = data.world.clubs.find((item) => item.id === userId);
  if (roster + reserved >= 24) return fail('KADRO_DOLU', 'Kadronuzda 24 oyuncu bulunuyor.');
  if (!club || club.transferBudget < terms.fee) {
    return fail('BUTCE_YETERSIZ', 'Transfer bütçesi bu teklife yetmiyor.');
  }
  if (club.balance < terms.fee) return fail('KASA_YETERSIZ', 'Kasadaki para bu bonservise yetmiyor.');
  if (hasOpenPlayerNegotiation(data, player.id)) {
    return fail('PAZARLIK_ACIK', 'Bu oyuncu için açık bir pazarlık var.');
  }
  const offer = newOffer(data, { id: `offer_${terms.commandId}`, playerId: player.id,
    fromClubId: player.clubId, toClubId: userId, kind: terms.kind ?? 'permanent',
    fee: terms.fee, wageWeekly: terms.wageWeekly ?? player.contract?.wageWeekly ?? 0 });
  const committedWages = data.players.filter((item) => item.clubId === userId && item.contract)
    .reduce((sum, item) => sum + (item.contract?.wageWeekly ?? 0), offer.kind === 'permanent'
      ? offer.wageWeekly : player.contract?.wageWeekly ?? 0);
  if (committedWages > club.wageBudgetWeekly) {
    return fail('MAAS_BUTCESI_ASILDI', 'Teklif haftalık maaş bütçesini aşıyor.');
  }
  if (!isWindowOpen(offer.windowWeek)) return fail('TRANSFER_PENCERE_KAPALI', 'Transfer penceresi kapalı.');
  const response = resolveOffer(offer, worldView(data));
  if (response.offer.status === 'accepted') {
    const registered = registerTransfer(worldView(data), response.offer);
    if (!registered.ok) return registrationFail(registered.reason);
    const completed = { ...response.offer, status: 'completed' as const };
    const next = storeResponse(registered.data as PersistedWorld, completed,
      { ...response.negotiation, status: 'completed' });
    return { ok: true, data: finish(next, terms.commandId) };
  }
  const next = storeResponse(appendOffer(data, response.offer), response.offer, response.negotiation);
  return { ok: true, data: finish(next, terms.commandId) };
}

export function respondToOffer(data: PersistedWorld, commandId: string, offerId: string,
  response: 'accept' | 'reject'): TransferCommandResult {
  const issue = canTrade(data, commandId);
  if (issue) return issue;
  if (isRepeated(data, commandId)) return { ok: true, data };
  const offer = data.career?.transferOffers?.find((item) => item.id === offerId);
  if (!offer || offer.fromClubId !== data.career?.userClubId
    && offer.toClubId !== data.career?.userClubId
    || !['pending', 'countered'].includes(offer.status)) {
    return fail('TEKLIF_BULUNAMADI', 'Yanıtlanacak açık teklif bulunamadı.');
  }
  if (response === 'reject') {
    const rejected = { ...offer, status: 'rejected' as const };
    const prior = data.career!.negotiations?.find((item) => item.offerId === offerId);
    const next = storeResponse(data, rejected, prior ? { ...prior, status: 'rejected' } : {
      id: `neg_${offer.id}`, offerId: offer.id, playerId: offer.playerId,
      fromClubId: offer.fromClubId, toClubId: offer.toClubId, kind: offer.kind,
      lastFee: offer.fee, lastWageWeekly: offer.wageWeekly,
      counterFee: null, counterWageWeekly: null, rounds: offer.round, status: 'rejected',
    });
    return { ok: true, data: finish(next, commandId) };
  }
  const registered = registerTransfer(worldView(data), offer);
  if (!registered.ok) return registrationFail(registered.reason);
  const completed = { ...offer, status: 'completed' as const };
  const prior = data.career!.negotiations?.find((item) => item.offerId === offerId);
  const next = storeResponse(registered.data as PersistedWorld, completed,
    prior ? { ...prior, status: 'completed' } : {
      id: `neg_${offer.id}`, offerId: offer.id, playerId: offer.playerId,
      fromClubId: offer.fromClubId, toClubId: offer.toClubId, kind: offer.kind,
      lastFee: offer.fee, lastWageWeekly: offer.wageWeekly,
      counterFee: null, counterWageWeekly: null, rounds: offer.round, status: 'completed',
    });
  return { ok: true, data: finish(next, commandId) };
}

export function counterOffer(data: PersistedWorld, terms: OfferTerms): TransferCommandResult {
  const issue = canTrade(data, terms.commandId);
  if (issue) return issue;
  if (isRepeated(data, terms.commandId)) return { ok: true, data };
  if (!validFee(terms.fee)) return fail('TEKLIF_TUTARI_GECERSIZ', 'Teklif bedeli geçersiz.');
  const negotiation = data.career?.negotiations?.find((item) => item.playerId === terms.playerId
    && (item.status === 'pending' || item.status === 'countered'));
  const prior = negotiation && data.career?.transferOffers?.find((item) => item.id === negotiation.offerId);
  if (!negotiation || !prior || negotiation.rounds >= 2 || prior.round >= 2) {
    return fail('KARSI_TEKLIF_SINIRI', 'Bu pazarlıkta iki karşı teklif turu tamamlandı.');
  }
  const userId = data.career?.userClubId;
  if (prior.toClubId !== userId && prior.fromClubId !== userId) {
    return fail('PAZARLIK_YONU_GECERSIZ', 'Bu pazarlık için karşı teklif veremezsiniz.');
  }
  const buyerId = prior.toClubId;
  const buyer = data.world.clubs.find((item) => item.id === buyerId);
  if (!buyer || buyer.transferBudget < terms.fee || buyer.balance < terms.fee) {
    return fail('BUTCE_YETERSIZ', 'Transfer bütçesi bu teklife yetmiyor.');
  }
  const counter = { ...prior, fee: terms.fee,
    wageWeekly: terms.wageWeekly ?? prior.wageWeekly, round: prior.round + 1, status: 'pending' as const };
  if (prior.fromClubId === userId) {
    const player = data.players.find((item) => item.id === prior.playerId);
    const value = player ? estimateMarketValue(player, worldView(data), data.career?.season,
      data.career?.calendarWeek) : 0;
    const accepts = terms.fee <= Math.round(value * 1.25);
    const countered = !accepts && counter.round < 2 && terms.fee <= Math.round(value * 1.8);
    const status: 'accepted' | 'countered' | 'rejected' = accepts ? 'accepted'
      : countered ? 'countered' : 'rejected';
    const nextOffer = { ...counter, status,
      ...(countered ? { fee: Math.round(value * 1.25) } : {}) };
    const nextNegotiation = { ...negotiation, lastFee: terms.fee,
      lastWageWeekly: counter.wageWeekly, counterFee: countered ? nextOffer.fee : null,
      counterWageWeekly: countered ? nextOffer.wageWeekly : null,
      rounds: counter.round, status };
    if (accepts) {
      const registered = registerTransfer(worldView(data), nextOffer);
      if (!registered.ok) return registrationFail(registered.reason);
      const completed = { ...nextOffer, status: 'completed' as const };
      const next = storeResponse(registered.data as PersistedWorld, completed,
        { ...nextNegotiation, status: 'completed' });
      return { ok: true, data: finish(next, terms.commandId) };
    }
    return { ok: true, data: finish(storeResponse(data, nextOffer, nextNegotiation), terms.commandId) };
  }
  const response = resolveOffer(counter, worldView(data));
  if (response.offer.status === 'accepted') {
    const registered = registerTransfer(worldView(data), response.offer);
    if (!registered.ok) return registrationFail(registered.reason);
    const completed = { ...response.offer, status: 'completed' as const };
    const next = storeResponse(registered.data as PersistedWorld, completed,
      { ...response.negotiation, status: 'completed' });
    return { ok: true, data: finish(next, terms.commandId) };
  }
  const next = storeResponse(data, response.offer, response.negotiation);
  return { ok: true, data: finish(next, terms.commandId) };
}
