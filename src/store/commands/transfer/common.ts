import type { PersistedWorld } from '../../persistence';
import { isWindowOpen, type TransferOffer, type TransferWorld } from '../../../sim/world/transfer';

export type TransferCommandResult =
  | { ok: true; data: PersistedWorld }
  | { ok: false; code: string; message: string };

export function fail(code: string, message: string): TransferCommandResult {
  return { ok: false, code, message };
}

export function registrationFail(reason: string): TransferCommandResult {
  if (reason.includes('maaş')) return fail('MAAS_BUTCESI_ASILDI', reason);
  if (reason.includes('Kasadaki')) return fail('KASA_YETERSIZ', reason);
  if (reason.includes('bütçe')) return fail('BUTCE_YETERSIZ', reason);
  return fail('TESCIL_REDDEDILDI', reason);
}

export function isRepeated(data: PersistedWorld, commandId: string): boolean {
  return data.career?.transferCommandIds?.includes(commandId) ?? false;
}

export function finish(data: PersistedWorld, commandId: string): PersistedWorld {
  return { ...data, career: { ...data.career!,
    transferCommandIds: [...(data.career?.transferCommandIds ?? []), commandId] } };
}

export function isActiveMatch(data: PersistedWorld): boolean {
  return Boolean(data.career?.liveMatch);
}

export function canTrade(data: PersistedWorld, commandId: string): TransferCommandResult | null {
  if (!commandId.trim()) return fail('KOMUT_KIMLIGI_GECERSIZ', 'Komut kimliği gerekli.');
  if (isRepeated(data, commandId)) return { ok: true, data };
  if (!data.career?.userClubId) return fail('KULUP_YOK', 'Önce yöneteceğin kulübü seç.');
  if (isActiveMatch(data)) return fail('TRANSFER_CANLI_MAC', 'Canlı maç sırasında transfer yapılamaz.');
  const week = data.career.calendarWeek ?? data.career.currentWeek;
  if (!Number.isInteger(week) || week < 1 || week > 46) {
    return fail('TRANSFER_PENCERE_KAPALI', 'Transfer penceresi kapalı.');
  }
  if (!isWindowOpen(week)) {
    return fail('TRANSFER_PENCERE_KAPALI', 'Transfer penceresi kapalı.');
  }
  return null;
}

export function worldView(data: PersistedWorld): TransferWorld {
  return data as TransferWorld;
}

export function newOffer(
  data: PersistedWorld,
  fields: Omit<TransferOffer, 'createdWeek' | 'windowWeek' | 'round' | 'status'>,
): TransferOffer {
  const week = data.career!.calendarWeek ?? data.career!.currentWeek;
  return { ...fields, createdWeek: week, windowWeek: week, round: 0, status: 'pending' };
}

export function hasOpenPlayerNegotiation(data: PersistedWorld, playerId: string): boolean {
  return (data.career?.negotiations ?? []).some((item) => item.playerId === playerId
    && (item.status === 'pending' || item.status === 'countered'));
}

export function appendOffer(data: PersistedWorld, offer: TransferOffer): PersistedWorld {
  return { ...data, career: { ...data.career!,
    transferOffers: [...(data.career?.transferOffers ?? []), offer] } };
}
