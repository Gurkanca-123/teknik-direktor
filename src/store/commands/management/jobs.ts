import type { PersistedWorld } from '../../persistence';
import { objectiveForClub } from '../../../sim/world/management/objectives';
import type { ManagementCommandResult } from './contracts';

export function acceptJobOffer(data: PersistedWorld, commandId: string,
  offerId: string): ManagementCommandResult {
  if (!commandId.trim()) return { ok: false, code: 'KOMUT_KIMLIGI_GECERSIZ',
    message: 'Komut kimliği gerekli.' };
  if (data.career?.managementCommandIds?.includes(commandId)) return { ok: true, data };
  const management = data.career?.management;
  const offer = management?.jobOffers.find((item) => item.id === offerId);
  const club = offer && data.world.clubs.find((item) => item.id === offer.clubId);
  const league = club && data.world.leagues.find((item) => item.id === club.leagueId);
  if (!management || management.status !== 'dismissed' || !offer || !club || !league) {
    return { ok: false, code: 'IS_TEKLIFI_YOK', message: 'Kabul edilebilir yeni iş teklifi yok.' };
  }
  return { ok: true, data: { ...data, career: { ...data.career!, userClubId: club.id,
    management: { ...management, status: 'in-charge', trust: 65, lowTrustWeeks: 0,
      objective: objectiveForClub(club, league, data.career!.season, data.world.clubs,
        data.players), jobOffers: [] },
    managementCommandIds: [...(data.career?.managementCommandIds ?? []), commandId] } } };
}
