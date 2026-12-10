import { describe, expect, it } from 'vitest';
import { generateWorld } from '../../src/data/generators/world';
import { generateWorldPlayers } from '../../src/data/generators/player';
import { chooseBestLineup } from '../../src/sim/world/squad/selection';
import { returnSeasonLoans, sellerThreshold, tickTransferMarket, type TransferWorld } from '../../src/sim/world/transfer';
import { cancel, listPlayer, loanIn, loanOut, makeOffer, respondToOffer, setAskingPrice,
  counterOffer } from '../../src/store/commands/transfer';
import { incomingTransferOffers, openTransferNegotiations, transferMarket,
  userTransferBudget } from '../../src/store/projections/transfer-market';
import type { PersistedWorld } from '../../src/store/persistence';

function makeWorld(): PersistedWorld {
  const world = generateWorld(810);
  const generated = generateWorldPlayers(810, world.country.id, world.clubs);
  const players = [...generated.clubPlayers, ...generated.freeAgents];
  const userClubId = world.clubs.find((club) => {
    const size = players.filter((player) => player.clubId === club.id).length;
    return size > 20 && size < 24;
  })!.id;
  const squadSelections = Object.fromEntries(world.clubs.map((club) => [club.id,
    chooseBestLineup(players.filter((player) => player.clubId === club.id), '4-4-2')]));
  return { world, players, fixtures: {}, squadSelections, career: { season: 1,
    currentWeek: 1, calendarWeek: 1, userClubId, results: {}, archive: [],
    transferOffers: [], transferHistory: [], negotiations: [], transferListings: [],
    transferCommandIds: [], lastTransferTickWeek: -1 } };
}

function counts(data: PersistedWorld) {
  return (clubId: string) => data.players.filter((player) => player.clubId === clubId).length;
}

function externalPlayer(data: PersistedWorld) {
  return data.players.find((player) => player.clubId !== data.career?.userClubId
    && player.clubId !== null && !player.loan && counts(data)(player.clubId) > 20)!;
}

function availableBuyer(data: PersistedWorld, sourceId: string) {
  return data.world.clubs.find((club) => club.id !== sourceId && counts(data)(club.id) < 24)!;
}

describe('komutlar: transfer pazarı', () => {
  it('AI kabulünde oyuncu ve bütçeyi atomik tescil eder', () => {
    const data = makeWorld();
    const player = externalPlayer(data);
    const budget = data.world.clubs.find((club) => club.id === data.career!.userClubId)!.transferBudget;
    const fee = sellerThreshold(player, data, 1);
    const result = makeOffer(data, { commandId: 'buy-1', playerId: player.id, fee });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.players.find((item) => item.id === player.id)?.clubId)
      .toBe(data.career!.userClubId);
    expect(userTransferBudget(result.data)).toBe(budget - fee);
    const buyer = result.data.world.clubs.find((club) => club.id === data.career!.userClubId)!;
    const seller = result.data.world.clubs.find((club) => club.id === player.clubId)!;
    expect(buyer.balance).toBeLessThan(data.world.clubs.find((club) =>
      club.id === buyer.id)!.balance);
    expect(seller.balance).toBeGreaterThan(data.world.clubs.find((club) =>
      club.id === seller.id)!.balance);
    expect(result.data.career?.finances?.ledger.filter((entry) => entry.category === 'transfer'))
      .toHaveLength(2);
  });

  it('kullanıcı oyuncusuna gelen AI teklifini kabul eder ve kadroyu yeniler', () => {
    const data = makeWorld();
    const userId = data.career!.userClubId!;
    const player = data.players.find((item) => item.clubId === userId)!;
    const buyer = availableBuyer(data, userId);
    const offer = { id: 'ai-sale', playerId: player.id, fromClubId: userId,
      toClubId: buyer.id, kind: 'permanent' as const, fee: 0, wageWeekly: 0,
      windowWeek: 1, createdWeek: 1, round: 0, status: 'pending' as const };
    const withOffer = { ...data, career: { ...data.career!, transferOffers: [offer] } };
    expect(incomingTransferOffers(withOffer)).toHaveLength(1);
    const result = respondToOffer(withOffer, 'accept-sale', offer.id, 'accept');
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.players.find((item) => item.id === player.id)?.clubId).toBe(buyer.id);
    expect(Object.keys(result.data.squadSelections![userId]!.lineup)).toHaveLength(11);
    expect(result.data.career?.news).toHaveLength(1);
    expect(result.data.career?.news?.[0]?.text).toContain(`${player.givenName} ${player.familyName}`);
    expect(JSON.stringify(result.data.career?.news)).not.toMatch(/hiddenTraits|\bca\b|\bpa\b/);
  });

  it('kiralık verir, sezon sonunda döndürür ve kiralık alır', () => {
    const data = makeWorld();
    const userId = data.career!.userClubId!;
    const player = data.players.find((item) => item.clubId === userId)!;
    const buyer = availableBuyer(data, userId);
    const sent = loanOut(data, 'loan-out', player.id, buyer.id);
    expect(sent.ok).toBe(true);
    if (!sent.ok) return;
    const loaned = sent.data.players.find((item) => item.id === player.id)!;
    expect(loaned.loan?.fromClubId).toBe(userId);
    const returned = returnSeasonLoans(sent.data, 1);
    expect(returned.players.find((item) => item.id === player.id)?.clubId).toBe(userId);
    const incoming = externalPlayer(data);
    const received = loanIn(data, { commandId: 'loan-in', playerId: incoming.id,
      fee: sellerThreshold(incoming, data, 1) });
    expect(received.ok).toBe(true);
    if (received.ok) expect(received.data.players.find((item) => item.id === incoming.id)?.loan?.fromClubId)
      .toBe(incoming.clubId);
  });

  it('karşı teklifleri iki turla sınırlar ve pencere dışını reddeder', () => {
    const data = makeWorld();
    const player = externalPlayer(data);
    const threshold = sellerThreshold(player, data, 1);
    const first = makeOffer(data, { commandId: 'counter-1', playerId: player.id,
      fee: Math.ceil(threshold * 0.7) });
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    const second = counterOffer(first.data, { commandId: 'counter-2', playerId: player.id,
      fee: Math.ceil(threshold * 0.7) });
    expect(second.ok).toBe(true);
    if (!second.ok) return;
    const third = counterOffer(second.data, { commandId: 'counter-3', playerId: player.id, fee: threshold });
    expect(third).toMatchObject({ ok: false, code: 'KARSI_TEKLIF_SINIRI' });
    const outside = { ...data, career: { ...data.career!, calendarWeek: 10 } };
    expect(makeOffer(outside, { commandId: 'closed', playerId: player.id, fee: threshold }))
      .toMatchObject({ ok: false, code: 'TRANSFER_PENCERE_KAPALI' });
  });

  it('bütçe ve kadro sınırlarında girdiyi değiştirmeden hata verir', () => {
    const data = makeWorld();
    const player = externalPlayer(data);
    const before = structuredClone(data);
    const poor = { ...data, world: { ...data.world, clubs: data.world.clubs.map((club) =>
      club.id === data.career!.userClubId ? { ...club, transferBudget: 0 } : club) } };
    expect(makeOffer(poor, { commandId: 'poor', playerId: player.id, fee: 10 }))
      .toMatchObject({ ok: false, code: 'BUTCE_YETERSIZ' });
    expect(data).toEqual(before);
    const userId = data.career!.userClubId!;
    let freeToAdd = 24 - counts(data)(userId);
    const fullPlayers = data.players.map((item) => {
      if (item.clubId !== null || freeToAdd <= 0) return item;
      freeToAdd -= 1;
      return { ...item, clubId: userId };
    });
    const full = { ...data, players: fullPlayers };
    expect(makeOffer(full, { commandId: 'full', playerId: player.id, fee: 10 }))
      .toMatchObject({ ok: false, code: 'KADRO_DOLU' });
    let retained = 20;
    const onlyTwenty = { ...data, players: data.players.map((item) => {
      if (item.clubId !== userId) return item;
      if (retained > 0) { retained -= 1; return item; }
      return { ...item, clubId: null };
    }) };
    const salePlayer = data.players.find((item) => item.clubId === userId)!;
    expect(loanOut(onlyTwenty, 'loan-limit', salePlayer.id, availableBuyer(data, userId).id))
      .toMatchObject({ ok: false, code: 'KADRO_ALT_SINIRI' });
  });

  it('maaş tavanı ve kasa denetimi transfer teklifini tescilden önce durdurur', () => {
    const data = makeWorld();
    const player = externalPlayer(data);
    const userId = data.career!.userClubId!;
    const noWages = { ...data, world: { ...data.world, clubs: data.world.clubs.map((club) =>
      club.id === userId ? { ...club, wageBudgetWeekly: 0 } : club) } };
    expect(makeOffer(noWages, { commandId: 'wage-cap', playerId: player.id, fee: 0 }))
      .toMatchObject({ ok: false, code: 'MAAS_BUTCESI_ASILDI' });
    const noCash = { ...data, world: { ...data.world, clubs: data.world.clubs.map((club) =>
      club.id === userId ? { ...club, balance: 0, transferBudget: 1 } : club) } };
    expect(makeOffer(noCash, { commandId: 'cash-cap', playerId: player.id, fee: 1 }))
      .toMatchObject({ ok: false, code: 'KASA_YETERSIZ' });
  });

  it('komut kimliği tekrarında yan etki üretmez ve canlı maçta engellenir', () => {
    const data = makeWorld();
    const player = externalPlayer(data);
    const terms = { commandId: 'same-id', playerId: player.id, fee: 1 };
    const first = makeOffer(data, terms);
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    expect(makeOffer(first.data, terms)).toEqual(first);
    const live = { ...data, career: { ...data.career!, liveMatch: {} as never } };
    expect(makeOffer(live, { ...terms, commandId: 'live' }))
      .toMatchObject({ ok: false, code: 'TRANSFER_CANLI_MAC' });
  });

  it('ilanları, teklifleri ve pazarlıkları gizli alanlar olmadan yansıtır', () => {
    const data = makeWorld();
    const userId = data.career!.userClubId!;
    const player = data.players.find((item) => item.clubId === userId)!;
    const listed = listPlayer(data, 'list-1', player.id, 'permanent');
    expect(listed.ok).toBe(true);
    if (!listed.ok) return;
    const listingId = listed.data.career!.transferListings![0]!.id;
    expect(cancel(listed.data, 'cancel-list', listingId).ok).toBe(true);
    const projections = {
      market: transferMarket(data, { position: 'GK', pageSize: 5 }),
      offers: incomingTransferOffers(data),
      negotiations: openTransferNegotiations(data),
    };
    const json = JSON.stringify(projections);
    expect(json).not.toMatch(/hiddenTraits|\bca\b|\bpa\b/);
    expect(projections.market.items.length).toBeLessThanOrEqual(5);
  });
});

describe('ilan fiyatı ve AI teklifleri', () => {
  it('ilan varsayılan bedelle açılır; fiyat liste ekranından güncellenir ve sınırları doğrulanır', () => {
    const data = makeWorld();
    const userId = data.career!.userClubId!;
    const player = data.players.find((item) => item.clubId === userId)!;
    const listed = listPlayer(data, 'l1', player.id, 'permanent');
    if (!listed.ok) throw new Error(listed.code);
    const listing = listed.data.career!.transferListings![0]!;
    expect(listing.askingPrice).toBe(player.marketValue);
    const loan = listPlayer(listed.data, 'l2', data.players.filter((p) => p.clubId === userId)[1]!.id, 'loan');
    if (!loan.ok) throw new Error(loan.code);
    expect(loan.data.career!.transferListings![1]!.askingPrice).toBeLessThan(player.marketValue);
    const updated = setAskingPrice(listed.data, 'p1', listing.id, 1234);
    if (!updated.ok) throw new Error(updated.code);
    expect(updated.data.career!.transferListings![0]!.askingPrice).toBe(1234);
    const tooHigh = setAskingPrice(listed.data, 'p2', listing.id, player.marketValue * 4);
    expect(tooHigh.ok).toBe(false);
    expect(setAskingPrice(listed.data, 'p3', 'yok', 10).ok).toBe(false);
  });

  it('haftalık pazar turu ilandaki oyuncuya istenen bedelle (tavanı aşmadan) teklif getirir', () => {
    const data = makeWorld();
    const userId = data.career!.userClubId!;
    const player = data.players.find((item) => item.clubId === userId)!;
    const listed = listPlayer(data, 'l1', player.id, 'permanent');
    if (!listed.ok) throw new Error(listed.code);
    const cheap = setAskingPrice(listed.data, 'p1', listed.data.career!.transferListings![0]!.id, 5000);
    if (!cheap.ok) throw new Error(cheap.code);
    const ticked = tickTransferMarket(cheap.data as TransferWorld, 1) as PersistedWorld;
    const offer = ticked.career!.transferOffers!.find((item) => item.playerId === player.id
      && item.fromClubId === userId);
    expect(offer?.fee).toBe(5000);
    expect(incomingTransferOffers(ticked).some((item) => item.id === offer?.id)).toBe(true);
    const greedy = setAskingPrice(listed.data, 'p4', listed.data.career!.transferListings![0]!.id,
      player.marketValue * 3);
    if (!greedy.ok) throw new Error(greedy.code);
    const capped = tickTransferMarket(greedy.data as TransferWorld, 1) as PersistedWorld;
    const high = capped.career!.transferOffers!.find((item) => item.playerId === player.id);
    expect(high?.fee ?? 0).toBeLessThan(player.marketValue * 2);
    const again = tickTransferMarket({ ...capped, career: { ...capped.career!, lastTransferTickWeek: -1 } } as TransferWorld,
      1) as PersistedWorld;
    expect(again.career!.transferOffers!.filter((item) => item.playerId === player.id
      && item.status === 'pending')).toHaveLength(1);
  });
});
