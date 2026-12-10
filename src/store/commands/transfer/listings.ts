import type { PersistedWorld } from '../../persistence';
import { registerTransfer, type TransferOffer } from '../../../sim/world/transfer';
import { canTrade, fail, finish, hasOpenPlayerNegotiation, isRepeated, newOffer,
  registrationFail, worldView, type TransferCommandResult } from './common';
import { makeOffer, type OfferTerms } from './offers';

export function listPlayer(data: PersistedWorld, commandId: string, playerId: string,
  kind: 'permanent' | 'loan'): TransferCommandResult {
  const issue = canTrade(data, commandId);
  if (issue) return issue;
  if (isRepeated(data, commandId)) return { ok: true, data };
  const player = data.players.find((item) => item.id === playerId);
  if (!player || player.clubId !== data.career?.userClubId || player.loan) {
    return fail('OYUNCU_KULUBUNDE_DEGIL', 'Yalnızca kulübündeki oyuncuyu listeleyebilirsin.');
  }
  if (data.players.filter((item) => item.clubId === player.clubId).length <= 20) {
    return fail('KADRO_ALT_SINIRI', 'Satış ve kiralamada kadro en az 20 oyuncu olmalı.');
  }
  if (hasOpenPlayerNegotiation(data, playerId)) {
    return fail('PAZARLIK_ACIK', 'Bu oyuncu için açık bir pazarlık var.');
  }
  const listings = (data.career?.transferListings ?? []).filter((item) =>
    item.playerId !== playerId || item.status !== 'listed');
  const askingPrice = kind === 'loan' ? Math.round(player.marketValue * 0.08) : player.marketValue;
  const listing = { id: `listing_${commandId}`, playerId, kind, status: 'listed' as const, askingPrice };
  const listed = { ...data, career: { ...data.career!, transferListings: [...listings, listing] } };
  return { ok: true, data: finish(listed, commandId) };
}

export function loanIn(data: PersistedWorld, terms: Omit<OfferTerms, 'kind'>): TransferCommandResult {
  return makeOffer(data, { ...terms, kind: 'loan' });
}

export function loanOut(data: PersistedWorld, commandId: string, playerId: string,
  toClubId: string, fee = 0): TransferCommandResult {
  const issue = canTrade(data, commandId);
  if (issue) return issue;
  if (isRepeated(data, commandId)) return { ok: true, data };
  const fromClubId = data.career!.userClubId!;
  const player = data.players.find((item) => item.id === playerId);
  if (!player || player.clubId !== fromClubId || player.loan) {
    return fail('OYUNCU_KULUBUNDE_DEGIL', 'Oyuncu kiralık vermek için uygun değil.');
  }
  if (data.players.filter((item) => item.clubId === fromClubId).length <= 20) {
    return fail('KADRO_ALT_SINIRI', 'Kiralama sonrası kadro en az 20 oyuncu olmalı.');
  }
  if (hasOpenPlayerNegotiation(data, playerId)) {
    return fail('PAZARLIK_ACIK', 'Bu oyuncu için açık bir pazarlık var.');
  }
  if (!Number.isSafeInteger(fee) || fee < 0) return fail('TEKLIF_TUTARI_GECERSIZ', 'Kiralama bedeli geçersiz.');
  const id = `loan_${commandId}`;
  const offer: TransferOffer = newOffer(data, { id, playerId, fromClubId, toClubId,
    kind: 'loan', fee, wageWeekly: player.contract?.wageWeekly ?? 0 });
  const registered = registerTransfer(worldView(data), offer);
  if (!registered.ok) return registrationFail(registered.reason);
  const completed = { ...offer, status: 'completed' as const };
  const history = registered.data.career?.transferHistory ?? [];
  const next = { ...registered.data, career: { ...registered.data.career!,
    transferOffers: [...(data.career?.transferOffers ?? []), completed],
    transferHistory: history,
    negotiations: [...(data.career?.negotiations ?? []), {
      id: `neg_${id}`, offerId: id, playerId, fromClubId, toClubId, kind: 'loan' as const,
      lastFee: fee, lastWageWeekly: completed.wageWeekly, counterFee: null,
      counterWageWeekly: null, rounds: 0, status: 'completed' as const,
    }] } } as PersistedWorld;
  return { ok: true, data: finish(next, commandId) };
}

export function cancel(data: PersistedWorld, commandId: string, targetId: string): TransferCommandResult {
  if (!commandId.trim()) return fail('KOMUT_KIMLIGI_GECERSIZ', 'Komut kimliği gerekli.');
  if (isRepeated(data, commandId)) return { ok: true, data };
  const offer = data.career?.transferOffers?.find((item) => item.id === targetId);
  if (offer) {
    if (!['pending', 'countered'].includes(offer.status)) {
      return fail('PAZARLIK_KAPALI', 'Tamamlanan veya kapanan pazarlık iptal edilemez.');
    }
    const offers = data.career!.transferOffers!.map((item) => item.id === offer.id
      ? { ...item, status: 'rejected' as const } : item);
    const negotiations = (data.career?.negotiations ?? []).map((item) => item.offerId === offer.id
      ? { ...item, status: 'rejected' as const } : item);
    return { ok: true, data: finish({ ...data, career: { ...data.career!, transferOffers: offers,
      negotiations } }, commandId) };
  }
  const listing = data.career?.transferListings?.find((item) => item.id === targetId);
  const player = listing && data.players.find((item) => item.id === listing.playerId);
  if (!listing || listing.status !== 'listed' || player?.clubId !== data.career?.userClubId) {
    return fail('ILAN_BULUNAMADI', 'Açık ilan bulunamadı.');
  }
  const transferListings = data.career!.transferListings!.map((item) => item.id === listing.id
    ? { ...item, status: 'cancelled' as const } : item);
  return { ok: true, data: finish({ ...data, career: { ...data.career!, transferListings } }, commandId) };
}


/** İlandaki oyuncunun istenen bedelini liste ekranından günceller (0 – 3 × piyasa değeri). */
export function setAskingPrice(data: PersistedWorld, commandId: string, listingId: string,
  price: number): TransferCommandResult {
  const issue = canTrade(data, commandId);
  if (issue) return issue;
  if (isRepeated(data, commandId)) return { ok: true, data };
  const listing = data.career?.transferListings?.find((item) => item.id === listingId);
  const player = listing && data.players.find((item) => item.id === listing.playerId);
  if (!listing || !player || listing.status !== 'listed' || player.clubId !== data.career?.userClubId) {
    return fail('ILAN_BULUNAMADI', 'Açık ilan bulunamadı.');
  }
  if (!Number.isSafeInteger(price) || price < 0 || price > Math.max(1, player.marketValue) * 3) {
    return fail('FIYAT_GECERSIZ', 'İstenen bedel 0 ile piyasa değerinin 3 katı arasında olmalı.');
  }
  const transferListings = data.career!.transferListings!.map((item) => item.id === listing.id
    ? { ...item, askingPrice: price } : item);
  return { ok: true, data: finish({ ...data, career: { ...data.career!, transferListings } }, commandId) };
}
