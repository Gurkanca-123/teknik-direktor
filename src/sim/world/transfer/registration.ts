import type { TransferKind, TransferOffer, TransferWorld } from './types';
import { isWindowOpen } from './window';
import { chooseValidLineup } from '../squad/selection';
import { formations } from '../squad/formations';
import { isUnavailable, positionFit } from '../squad/eligibility';
import { postOneOff } from '../economy/ledger';
import type { MatchDayWorld } from '../match-day/types';

export type RegistrationResult = { ok: true; data: TransferWorld } | { ok: false; reason: string };

function removeFromSelection(data: TransferWorld, clubId: string, playerId: string) {
  const selection = data.squadSelections?.[clubId];
  if (!selection) return data.squadSelections;
  // Kullanıcı tercihi maç haftası yenilemesinde eski oyuncu yuvasından onarılır.
  if (clubId === data.career?.userClubId) return data.squadSelections;
  const lineup = Object.fromEntries(Object.entries(selection.lineup).filter(([, id]) => id !== playerId));
  const substitutes = selection.substitutes.filter((id) => id !== playerId);
  return { ...data.squadSelections, [clubId]: { ...selection, lineup, substitutes } };
}

function repairUserSelection(prior: NonNullable<TransferWorld['squadSelections']>[string],
  roster: TransferWorld['players']): typeof prior {
  const lineup = { ...prior.lineup };
  const used = new Set(Object.values(lineup).filter((id): id is string => Boolean(id)
    && roster.some((player) => player.id === id && !isUnavailable(player))));
  for (const slot of formations[prior.formation].slots) {
    const currentId = lineup[slot.id];
    const current = roster.find((player) => player.id === currentId);
    if (current && !isUnavailable(current) && positionFit(current, slot.position).rating > 0) continue;
    const availableFits = roster.filter((player) => !isUnavailable(player) && !used.has(player.id)
      && positionFit(player, slot.position).rating > 0);
    const replacement = (availableFits.length ? availableFits : roster.filter((player) =>
      !isUnavailable(player) && !used.has(player.id)))
      .sort((a, b) => positionFit(b, slot.position).rating - positionFit(a, slot.position).rating
        || b.condition - a.condition || a.id.localeCompare(b.id))[0];
    if (replacement) { lineup[slot.id] = replacement.id; used.add(replacement.id); }
  }
  const substitutes = prior.substitutes.filter((id) => !used.has(id)
    && roster.some((player) => player.id === id && !isUnavailable(player)));
  for (const player of roster.filter((item) => !isUnavailable(item) && !used.has(item.id))
    .sort((a, b) => b.condition - a.condition || a.id.localeCompare(b.id))) {
    if (substitutes.length >= 7) break;
    substitutes.push(player.id);
    used.add(player.id);
  }
  return { ...prior, lineup, substitutes };
}

function rebuildSelections(data: TransferWorld, players: TransferWorld['players'], clubIds: string[]) {
  if (!data.squadSelections) return data.squadSelections;
  const selections = { ...data.squadSelections };
  for (const clubId of clubIds) {
    const prior = selections[clubId];
    if (!prior) continue;
    const roster = players.filter((player) => player.clubId === clubId);
    selections[clubId] = clubId === data.career?.userClubId
      ? repairUserSelection(prior, roster) : chooseValidLineup(roster, prior.formation);
  }
  return selections;
}

export function registerTransfer(
  data: TransferWorld,
  offer: TransferOffer,
  season = data.career?.season ?? 1,
): RegistrationResult {
  const entryId = `transfer_${offer.id}`;
  if (data.career?.transferHistory?.some((entry) => entry.id === entryId)) {
    return { ok: true, data };
  }
  if (data.career?.liveMatch) return { ok: false, reason: 'Canlı maç sırasında transfer yapılamaz.' };
  const week = data.career?.calendarWeek ?? data.career?.currentWeek ?? offer.windowWeek;
  if (!isWindowOpen(week)) return { ok: false, reason: 'Transfer penceresi kapalı.' };
  const player = data.players.find((item) => item.id === offer.playerId);
  const from = data.world.clubs.find((club) => club.id === offer.fromClubId);
  const to = data.world.clubs.find((club) => club.id === offer.toClubId);
  if (!player || !from || !to || player.clubId !== from.id || from.id === to.id) {
    return { ok: false, reason: 'Transfer tarafları geçersiz.' };
  }
  const fromRoster = data.players.filter((item) => item.clubId === from.id).length;
  const toRoster = data.players.filter((item) => item.clubId === to.id).length;
  const reservedReturns = data.players.filter((item) => item.loan?.fromClubId === to.id).length;
  if (fromRoster <= 20 || toRoster + reservedReturns >= 24) {
    return { ok: false, reason: 'Kadro sınırı transferi engelliyor.' };
  }
  if (!Number.isSafeInteger(offer.fee) || offer.fee < 0 || to.transferBudget < offer.fee) {
    return { ok: false, reason: 'Transfer bütçesi yetersiz.' };
  }
  if (to.balance < offer.fee) return { ok: false, reason: 'Kasadaki para transfer bedeline yetmiyor.' };
  if (!Number.isSafeInteger(offer.wageWeekly) || offer.wageWeekly < 0) {
    return { ok: false, reason: 'Haftalık maaş şartı geçersiz.' };
  }
  const fromWages = data.players.filter((item) => item.clubId === from.id && item.contract)
    .reduce((sum, item) => sum + (item.contract?.wageWeekly ?? 0), 0);
  const toWages = data.players.filter((item) => item.clubId === to.id && item.contract)
    .reduce((sum, item) => sum + (item.contract?.wageWeekly ?? 0), 0);
  const newWage = offer.kind === 'permanent' ? offer.wageWeekly
    : (player.contract?.wageWeekly ?? 0);
  if (toWages + newWage > to.wageBudgetWeekly
    || offer.kind === 'permanent' && fromWages - (player.contract?.wageWeekly ?? 0)
      > from.wageBudgetWeekly) {
    return { ok: false, reason: 'Haftalık maaş bütçesi aşılıyor.' };
  }
  const players = data.players.map((item) => item.id !== player.id ? item : {
    ...item,
    clubId: to.id,
    contract: offer.kind === 'permanent'
      ? { wageWeekly: offer.wageWeekly, until: { season: season + 2, week: 46 } }
      : item.contract,
    loan: offer.kind === 'loan' ? { fromClubId: from.id, untilWeek: 46 } : null,
  });
  const world = { ...data.world, clubs: data.world.clubs.map((club) => club.id === to.id
    ? { ...club, transferBudget: club.transferBudget - offer.fee }
    : club.id === from.id ? { ...club, transferBudget: Math.min(club.balance + offer.fee,
      club.transferBudget + offer.fee) } : club) };
  const history = data.career?.transferHistory ?? [];
  const transferHistory = history.some((entry) => entry.id === entryId) ? history : [...history, {
    id: entryId, playerId: player.id, fromClubId: from.id, toClubId: to.id,
    kind: offer.kind as TransferKind, fee: offer.fee, season, week,
  }];
  const movedFromUser = from.id === data.career?.userClubId;
  const selections = removeFromSelection(data, from.id, player.id);
  const squadSelections = selections
    ? rebuildSelections({ ...data, squadSelections: selections }, players, [from.id, to.id])
    : undefined;
  const news = data.career?.news ?? [];
  const newsId = `news_${entryId}`;
  const careerNews = movedFromUser && !news.some((item) => item.id === newsId)
    ? [...news, { id: newsId, text: `${player.givenName} ${player.familyName} kulüpten ayrıldı.`,
      season, week, read: false, dismissed: false }]
    : news;
  const transferListings = (data.career?.transferListings ?? []).map((listing) =>
    listing.playerId === player.id && listing.status === 'listed'
      ? { ...listing, status: 'completed' as const } : listing);
  let registered: TransferWorld = { ...data, players, world,
    ...(squadSelections ? { squadSelections } : {}),
    career: { ...data.career!, transferHistory,
      news: careerNews,
      transferListings } };
  const seasonNumber = season;
  registered = postOneOff(registered as unknown as MatchDayWorld,
    `transfer:${entryId}:${to.id}`, to.id, seasonNumber, week,
    offer.kind === 'loan' ? 'loan' : 'transfer', -offer.fee,
    offer.kind === 'loan' ? 'Kiralama bedeli' : 'Oyuncu bonservisi') as unknown as TransferWorld;
  registered = postOneOff(registered as unknown as MatchDayWorld,
    `transfer:${entryId}:${from.id}`, from.id, seasonNumber, week,
    offer.kind === 'loan' ? 'loan' : 'transfer', offer.fee,
    offer.kind === 'loan' ? 'Kiralama geliri' : 'Oyuncu satışı') as unknown as TransferWorld;
  return { ok: true, data: registered };
}

export function returnSeasonLoans(data: TransferWorld, season = data.career?.season ?? 1): TransferWorld {
  const returning = data.players.filter((player) => player.loan !== null);
  if (!returning.length) return data;
  const players = data.players.map((player) => player.loan
    ? { ...player, clubId: player.loan.fromClubId, loan: null } : player);
  const clubIds = new Set(returning
    .map((player) => player.clubId).filter((id): id is string => id !== null));
  let squadSelections = data.squadSelections;
  const affectedClubs = new Set<string>();
  for (const clubId of clubIds) {
    affectedClubs.add(clubId);
    for (const player of returning.filter((item) => item.clubId === clubId)) {
      if (player.loan) affectedClubs.add(player.loan.fromClubId);
      const updated = removeFromSelection({ ...data,
        ...(squadSelections ? { squadSelections } : {}) }, clubId, player.id);
      squadSelections = updated;
    }
  }
  if (squadSelections) squadSelections = rebuildSelections({ ...data, squadSelections }, players,
    [...affectedClubs]);
  const transferHistory = data.career?.transferHistory ?? [];
  const alreadyReturned = new Set(transferHistory.filter((entry) => entry.kind === 'loan'
    && entry.week === 46 && entry.season === season).map((entry) => entry.playerId));
  const entries = returning.filter((player) => player.clubId && !alreadyReturned.has(player.id))
    .map((player) => ({ id: `return_${player.id}_${season}`,
    playerId: player.id, fromClubId: player.clubId!, toClubId: player.loan!.fromClubId,
    kind: 'loan' as const, fee: 0, season, week: 46 }));
  return { ...data, players, ...(squadSelections ? { squadSelections } : {}),
    career: { ...data.career!, transferHistory: [...transferHistory, ...entries] } };
}
