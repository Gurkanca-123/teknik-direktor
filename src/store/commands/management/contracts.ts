import type { PersistedWorld } from '../../persistence';
import { CONTRACT_COUNTER_ROUNDS, CONTRACT_MAX_YEARS, counterWage,
  projectedPayroll, requestedWeeklyWage } from '../../../sim/world/management';
import type { ContractOffer } from '../../../sim/world/management';
import { createManagementState } from '../../../sim/world/management/objectives';

export type ManagementCommandResult = { ok: true; data: PersistedWorld }
  | { ok: false; code: string; message: string };

function fail(code: string, message: string): ManagementCommandResult { return { ok: false, code, message }; }
function commandSeen(data: PersistedWorld, id: string): boolean {
  return data.career?.managementCommandIds?.includes(id) ?? false;
}
function finish(data: PersistedWorld, commandId: string): PersistedWorld {
  return { ...data, career: { ...data.career!, managementCommandIds: [
    ...(data.career?.managementCommandIds ?? []), commandId,
  ] } };
}
function commandValid(data: PersistedWorld, commandId: string): ManagementCommandResult | null {
  if (!commandId.trim()) return fail('KOMUT_KIMLIGI_GECERSIZ', 'Komut kimliği gerekli.');
  if (!data.career?.userClubId) return fail('KULUP_YOK', 'Önce yöneteceğin kulübü seç.');
  if (data.career.management && data.career.management.status !== 'in-charge') {
    return fail('GOREVDE_DEGIL', 'Sözleşme görüşmesi için görevde olmalısın.');
  }
  return null;
}
function withManagement(data: PersistedWorld): PersistedWorld {
  if (data.career?.management || !data.career?.userClubId) return data;
  const club = data.world.clubs.find((item) => item.id === data.career!.userClubId);
  const league = club && data.world.leagues.find((item) => item.id === club.leagueId);
  if (!club || !league) return data;
  return { ...data, career: { ...data.career,
    management: createManagementState(club, league, data.career.season, data.world.clubs, data.players) } };
}
function hasOpen(data: PersistedWorld, playerId: string): boolean {
  return (data.career?.contractOffers ?? []).some((offer) => offer.playerId === playerId
    && (offer.status === 'pending' || offer.status === 'countered'));
}
function payroll(data: PersistedWorld, clubId: string, playerId: string, wage: number): number {
  return projectedPayroll(data.players, clubId, playerId, wage);
}
function offerById(data: PersistedWorld, offerId: string): ContractOffer | undefined {
  return data.career?.contractOffers?.find((offer) => offer.id === offerId);
}
function applyContract(data: PersistedWorld, offer: ContractOffer): PersistedWorld {
  const player = data.players.find((item) => item.id === offer.playerId)!;
  const season = data.career!.season;
  const players = data.players.map((item) => item.id !== offer.playerId ? item : { ...item,
    contractId: item.contractId ?? `contract_${item.id}`,
    contract: { wageWeekly: offer.wageWeekly,
      until: { season: season + offer.years, week: 46 } },
  });
  void player;
  const current = data.career!.contractOffers ?? [];
  const offers = current.some((item) => item.id === offer.id)
    ? current.map((item) => item.id === offer.id ? { ...offer, status: 'accepted' as const } : item)
    : [...current, { ...offer, status: 'accepted' as const }];
  return { ...data, players, career: { ...data.career!, contractOffers: offers } };
}

export interface ContractOfferTerms {
  commandId: string;
  playerId: string;
  wageWeekly?: number;
  years: number;
}

export function offerContractRenewal(data: PersistedWorld,
  terms: ContractOfferTerms): ManagementCommandResult {
  if (commandSeen(data, terms.commandId)) return { ok: true, data };
  const issue = commandValid(data, terms.commandId);
  if (issue) return issue;
  data = withManagement(data);
  const clubId = data.career!.userClubId!;
  const player = data.players.find((item) => item.id === terms.playerId);
  if (!player || player.clubId !== clubId || player.loan) {
    return fail('OYUNCU_KULUBUNDE_DEGIL', 'Sözleşme yalnız kulübündeki oyuncuyla yenilenebilir.');
  }
  if (hasOpen(data, player.id)) return fail('SOZLESME_GORUSMESI_ACIK', 'Bu oyuncuyla açık görüşme var.');
  if (!Number.isInteger(terms.years) || terms.years < 1 || terms.years > CONTRACT_MAX_YEARS
    || terms.wageWeekly !== undefined && (!Number.isSafeInteger(terms.wageWeekly)
      || terms.wageWeekly < 0)) {
    return fail('SOZLESME_TERIMI_GECERSIZ', 'Süre veya haftalık maaş geçersiz.');
  }
  const wage = terms.wageWeekly ?? requestedWeeklyWage(player);
  if (payroll(data, clubId, player.id, wage) > data.world.clubs.find((club) => club.id === clubId)!.wageBudgetWeekly) {
    return fail('MAAS_BUTCESI_ASILDI', 'Bu teklif haftalık maaş bütçesini aşıyor.');
  }
  const season = data.career!.season;
  const week = data.career!.calendarWeek ?? data.career!.currentWeek;
  const offer: ContractOffer = { id: `contract_offer_${terms.commandId}`, playerId: player.id,
    clubId, wageWeekly: wage, years: terms.years, round: 0, status: 'pending',
    createdSeason: season, createdWeek: week };
  const demand = requestedWeeklyWage(player);
  if (wage >= demand) {
    const accepted = applyContract(data, { ...offer, status: 'accepted' });
    return { ok: true, data: finish(accepted, terms.commandId) };
  }
  const counter = { ...offer, wageWeekly: counterWage(player, wage), round: 1, status: 'countered' as const };
  return { ok: true, data: finish({ ...data, career: { ...data.career!,
    contractOffers: [...(data.career?.contractOffers ?? []), counter] } }, terms.commandId) };
}

export function respondToContractOffer(data: PersistedWorld, commandId: string, offerId: string,
  response: 'accept' | 'reject'): ManagementCommandResult {
  if (commandSeen(data, commandId)) return { ok: true, data };
  const issue = commandValid(data, commandId);
  if (issue) return issue;
  data = withManagement(data);
  const offer = offerById(data, offerId);
  if (!offer || offer.clubId !== data.career!.userClubId
    || !['pending', 'countered'].includes(offer.status)) {
    return fail('SOZLESME_TEKLIFI_YOK', 'Yanıtlanacak açık sözleşme teklifi yok.');
  }
  if (response === 'reject') {
    const offers = data.career!.contractOffers!.map((item) => item.id === offer.id
      ? { ...item, status: 'rejected' as const } : item);
    return { ok: true, data: finish({ ...data, career: { ...data.career!, contractOffers: offers } }, commandId) };
  }
  const club = data.world.clubs.find((item) => item.id === offer.clubId)!;
  if (payroll(data, offer.clubId, offer.playerId, offer.wageWeekly) > club.wageBudgetWeekly) {
    return fail('MAAS_BUTCESI_ASILDI', 'Kabul haftalık maaş bütçesini aşıyor.');
  }
  return { ok: true, data: finish(applyContract(data, offer), commandId) };
}

export function counterContractOffer(data: PersistedWorld, terms: ContractOfferTerms): ManagementCommandResult {
  if (commandSeen(data, terms.commandId)) return { ok: true, data };
  const issue = commandValid(data, terms.commandId);
  if (issue) return issue;
  data = withManagement(data);
  const offer = data.career?.contractOffers?.find((item) => item.playerId === terms.playerId
    && (item.status === 'pending' || item.status === 'countered'));
  if (!offer || offer.round >= CONTRACT_COUNTER_ROUNDS) {
    return fail('KARSI_TEKLIF_SINIRI', 'Sözleşmede karşı teklif sınırına ulaşıldı.');
  }
  const player = data.players.find((item) => item.id === offer.playerId)!;
  const wage = terms.wageWeekly ?? requestedWeeklyWage(player);
  if (!Number.isSafeInteger(wage) || wage < 0 || !Number.isInteger(terms.years)
    || terms.years < 1 || terms.years > CONTRACT_MAX_YEARS) {
    return fail('SOZLESME_TERIMI_GECERSIZ', 'Süre veya haftalık maaş geçersiz.');
  }
  const club = data.world.clubs.find((item) => item.id === offer.clubId)!;
  if (payroll(data, offer.clubId, offer.playerId, wage) > club.wageBudgetWeekly) {
    return fail('MAAS_BUTCESI_ASILDI', 'Bu karşı teklif haftalık maaş bütçesini aşıyor.');
  }
  const accepted = wage >= requestedWeeklyWage(player);
  const revised = { ...offer, wageWeekly: wage, years: terms.years,
    round: offer.round + 1, status: accepted ? 'accepted' as const : 'countered' as const };
  let next: PersistedWorld = { ...data, career: { ...data.career!, contractOffers: (data.career!.contractOffers ?? [])
    .map((item) => item.id === offer.id ? revised : item) } };
  if (accepted) next = applyContract(next, revised);
  return { ok: true, data: finish(next, terms.commandId) };
}
