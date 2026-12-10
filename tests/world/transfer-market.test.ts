import { describe, expect, it } from 'vitest';
import { generateWorld } from '../../src/data/generators/world';
import { generateWorldPlayers } from '../../src/data/generators/player';
import { estimateMarketValue, potentialHintCategory } from '../../src/sim/world/transfer/value';
import { isWindowOpen } from '../../src/sim/world/transfer/window';
import { chooseAiTargets, sellerThreshold } from '../../src/sim/world/transfer/ai';
import { resolveOffer } from '../../src/sim/world/transfer/negotiation';
import { registerTransfer, returnSeasonLoans } from '../../src/sim/world/transfer/registration';
import { tickTransferMarket } from '../../src/sim/world/transfer/market-tick';
import { isLocalPlayer } from '../../src/shared/nationality';
import type { TransferOffer, TransferWorld } from '../../src/sim/world/transfer';
import { calibrateInitialClubFinance } from '../../src/sim/world/economy';

function makeWorld(): TransferWorld {
  const world = generateWorld(810);
  const generated = generateWorldPlayers(810, world.country.id, world.clubs);
  const players = [...generated.clubPlayers, ...generated.freeAgents];
  return { world, players, career: { season: 1, currentWeek: 0, calendarWeek: 1,
    userClubId: world.clubs[0]!.id, transferOffers: [], transferHistory: [], negotiations: [],
    lastTransferTickWeek: -1 } };
}

function offerFor(data: TransferWorld, fee: number, round = 0): TransferOffer {
  const rosterSize = (clubId: string) => data.players.filter((item) => item.clubId === clubId).length;
  const source = data.world.clubs.find((club) => rosterSize(club.id) > 20)!;
  const target = data.world.clubs.find((club) => club.id !== source.id && rosterSize(club.id) < 24)!;
  const player = data.players.find((item) => item.clubId === source.id)!;
  return { id: 'offer_test', playerId: player.id, fromClubId: player.clubId!,
    toClubId: target.id, kind: 'permanent', fee, wageWeekly: 500,
    windowWeek: 1, createdWeek: 1, round, status: 'pending' };
}

describe('transfer pazarı simülasyonu', () => {
  it('piyasa değerlemesi kararlıdır, sınırlıdır ve gizli potansiyeli okumaz', () => {
    const data = makeWorld();
    const player = data.players[0]!;
    const first = estimateMarketValue(player, data, 1, 1);
    expect(estimateMarketValue(player, data, 1, 1)).toBe(first);
    expect(first).toBeGreaterThanOrEqual(1_000);
    expect(first).toBeLessThan(9_000_000_000_000_000);
    expect(estimateMarketValue({ ...player, ca: 1, pa: 100,
      hiddenTraits: new Uint8Array(16).fill(20) }, data, 1, 1)).toBe(first);
    expect(potentialHintCategory(player)).toMatch(/sınırlı|dengeli|yüksek/);
  });

  it('takvim pencerelerini haftalara sabitler', () => {
    expect([1, 9, 17, 20].every(isWindowOpen)).toBe(true);
    expect([0, 10, 16, 21, 47].some(isWindowOpen)).toBe(false);
  });

  it('satıcı kabul, karşı teklif ve ret durumlarını iki tura sınırlar', () => {
    const data = makeWorld();
    const base = offerFor(data, 0);
    const threshold = sellerThreshold(data.players.find((item) => item.id === base.playerId)!, data, 1);
    expect(resolveOffer({ ...base, fee: threshold }, data).offer.status).toBe('accepted');
    expect(resolveOffer({ ...base, fee: Math.ceil(threshold * 0.7) }, data).offer.status).toBe('countered');
    expect(resolveOffer({ ...base, fee: 0 }, data).offer.status).toBe('rejected');
    expect(resolveOffer({ ...base, fee: Math.ceil(threshold * 0.7), round: 2 }, data).offer.status).toBe('rejected');
  });

  it('tescil bütçeyi, kulüp üyeliğini ve kadro seçimini atomik günceller', () => {
    const data = makeWorld();
    const offer = offerFor(data, 1_000);
    const player = data.players.find((item) => item.id === offer.playerId)!;
    const originalBudget = data.world.clubs.find((club) => club.id === offer.toClubId)!.transferBudget;
    const result = registerTransfer({ ...data, career: { ...data.career!, calendarWeek: 1 },
      squadSelections: { [offer.fromClubId]: { clubId: offer.fromClubId, formation: '4-4-2',
        lineup: { GK: player.id }, substitutes: [player.id] } } }, offer);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.players.find((item) => item.id === player.id)?.clubId).toBe(offer.toClubId);
    expect(result.data.world.clubs.find((club) => club.id === offer.toClubId)?.transferBudget)
      .toBe(originalBudget - 1_000);
    const updatedSelection = result.data.squadSelections?.[offer.fromClubId];
    expect(Object.keys(updatedSelection?.lineup ?? {})).toHaveLength(11);
    expect(Object.values(updatedSelection?.lineup ?? {})).not.toContain(player.id);
    expect(updatedSelection?.substitutes).toHaveLength(7);
    expect(result.data.career?.transferHistory).toHaveLength(1);
  });

  it('kiralık oyuncuyu sezon sonunda asıl kulübüne döndürür', () => {
    const data = makeWorld();
    const offer = { ...offerFor(data, 0), kind: 'loan' as const };
    const registered = registerTransfer(data, offer);
    expect(registered.ok).toBe(true);
    if (!registered.ok) return;
    const returned = returnSeasonLoans(registered.data, 1);
    const player = returned.players.find((item) => item.id === offer.playerId)!;
    expect(player.clubId).toBe(offer.fromClubId);
    expect(player.loan).toBeNull();
  });

  it('bütçe ve 20–24 kadro sınırlarını tescilde zorunlu tutar', () => {
    const data = makeWorld();
    const base = offerFor(data, Number.MAX_SAFE_INTEGER);
    expect(registerTransfer(data, base).ok).toBe(false);
    const targetId = base.toClubId;
    const rosterCount = data.players.filter((player) => player.clubId === targetId).length;
    const freePlayers = data.players.filter((player) => player.clubId === null).slice(0, 24 - rosterCount);
    const full = { ...data, players: data.players.map((player) => freePlayers.some((free) => free.id === player.id)
      ? { ...player, clubId: targetId } : player) };
    expect(registerTransfer(full, { ...base, fee: 1_000 }).ok).toBe(false);
    const sourceId = base.fromClubId;
    const sourceRoster = full.players.filter((player) => player.clubId === sourceId);
    const belowMinimum = { ...full, players: full.players.filter((player) =>
      player.clubId !== sourceId || sourceRoster.indexOf(player) < 20) };
    expect(registerTransfer(belowMinimum, { ...base, fee: 1_000 }).ok).toBe(false);
  });

  it('AI hedefleri kadro ve bütçe sınırlarını gözetir; haftalık tick yinelenmez', () => {
    const data = makeWorld();
    data.world.clubs = calibrateInitialClubFinance(data.world.clubs, data.players);
    const targets = chooseAiTargets(data, 1, 24);
    expect(targets.length).toBeGreaterThan(0);
    expect(targets.length).toBeLessThanOrEqual(24);
    for (const target of targets) {
      expect(data.players.filter((player) => player.clubId === target.buyerClubId).length).toBeLessThan(24);
      expect(data.world.clubs.find((club) => club.id === target.buyerClubId)!.transferBudget)
        .toBeGreaterThanOrEqual(estimateMarketValue(target.player, data, 1, 1));
    }
    const first = tickTransferMarket(data, 1);
    const second = tickTransferMarket(first, 1);
    expect(second).toBe(first);
    expect(first.career?.transferOffers?.length).toBeLessThanOrEqual(8);
    expect(first.career?.transferOffers?.filter((item) => item.fromClubId === data.career?.userClubId).length)
      .toBeLessThanOrEqual(2);
  });

  it('mevcut maç kadrosunda altı yabancı varsa yabancı AI hedefi seçilmez', () => {
    const data = makeWorld();
    const buyerId = data.world.clubs[1]!.id;
    const foreigners = data.players.filter((player) => !isLocalPlayer(player)).slice(0, 6);
    const selection = { clubId: buyerId, formation: '4-4-2' as const,
      lineup: Object.fromEntries(foreigners.map((player, index) => [`slot-${index}`, player.id])),
      substitutes: [] };
    const withFullForeignSquad = { ...data, squadSelections: { [buyerId]: selection } };
    const targets = chooseAiTargets(withFullForeignSquad, 1, 24);
    expect(targets.some((target) => target.buyerClubId === buyerId && !isLocalPlayer(target.player))).toBe(false);
  });

  it('haftalık pazar adımı 50 ms altında kalır', () => {
    const data = makeWorld();
    const start = performance.now();
    tickTransferMarket(data, 1);
    expect(performance.now() - start).toBeLessThan(50);
  });
});
