import { checksum } from '../persistence/serialization';
import type { LegacyPayload } from './index';

export function migrateTransferFields(payload: LegacyPayload): LegacyPayload {
  const season = Number(payload.career?.season ?? 1);
  const seed = String((payload.world as { seed?: unknown } | undefined)?.seed ?? 'legacy');
  const leagues = payload.world?.leagues ?? [];
  const clubs = ((payload.world as { clubs?: Array<Record<string, unknown>> } | undefined)?.clubs ?? []);
  const clubById = new Map(clubs.map((club) => [String(club.id), club]));
  const tierByClub = new Map<string, number>();
  for (const league of leagues) for (const clubId of league.clubIds) {
    tierByClub.set(clubId, Number(league.tier ?? 2));
  }
  const players = (payload.players ?? []).map((player) => {
    const attrs = Array.isArray(player.attributes) ? player.attributes
      : player.attributes instanceof Uint8Array ? Array.from(player.attributes) : [];
    const positionRatings = player.positions && typeof player.positions === 'object'
      ? player.positions as Record<string, unknown> : {};
    const bestPosition = Object.entries(positionRatings).sort(([left, leftRating], [right, rightRating]) =>
      Number(rightRating) - Number(leftRating) || left.localeCompare(right))[0]?.[0] ?? 'MC';
    const attributeGroups: Record<string, number[]> = {
      GK: [40, 41, 42, 43, 44, 45, 46, 47, 48],
      DC: [10, 11, 12, 13, 22, 23, 34, 37, 25, 21],
      DL: [10, 11, 22, 31, 32, 36, 7, 24, 33, 21],
      DR: [10, 11, 22, 31, 32, 36, 7, 24, 33, 21],
      DM: [10, 11, 22, 0, 8, 24, 36, 17, 26, 21],
      MC: [0, 1, 18, 17, 24, 36, 9, 26, 19, 29],
      ML: [2, 7, 31, 32, 1, 20, 9, 36, 0, 33],
      MR: [2, 7, 31, 32, 1, 20, 9, 36, 0, 33],
      AMC: [1, 0, 18, 2, 9, 29, 20, 5, 19, 17],
      ST: [5, 4, 20, 1, 19, 31, 32, 13, 21, 34],
    };
    const keys = attributeGroups[bestPosition] ?? attributeGroups.MC!;
    const visible = keys.reduce((sum, index) => sum + (Number(attrs[index]) || 1), 0) / keys.length;
    const club = player.clubId ? clubById.get(String(player.clubId)) : undefined;
    const reputation = Number(club?.reputation ?? 25);
    const tier = tierByClub.get(String(player.clubId)) ?? 2;
    const age = Math.floor(40 - Number(player.birthDay ?? 0) / 52);
    const ageFactor = age < 21 ? 1.12 : age <= 27 ? 1.08 : age <= 30 ? 0.94 : age <= 33 ? 0.76 : 0.56;
    const history = Array.isArray(player.formHistory) ? player.formHistory
      : player.formHistory instanceof Int8Array ? Array.from(player.formHistory) : [];
    const averageForm = history.length
      ? history.reduce((sum, value) => sum + Number(value), 0) / history.length : 0;
    const formFactor = Math.max(0.9, Math.min(1.1, 1 + averageForm / 1_000));
    const potential = Number(player.potentialKnowledge ?? 0);
    const potentialFactor = potential >= 75 ? 1.15 : potential >= 50 ? 1.08 : potential >= 25 ? 1 : 0.94;
    const oldContract = player.contract as Record<string, unknown> | null | undefined;
    const expiresSeason = Number(oldContract?.expiresSeason ?? season + 1);
    const remaining = Math.max(0, (expiresSeason - season) * 46 + 46);
    const contractFactor = oldContract ? Math.max(0.65, Math.min(1.12, 0.65 + remaining / (46 * 5))) : 0.82;
    const variance = 0.98 + (Number.parseInt(checksum(`${seed}:${String(player.id)}`), 16) % 401) / 10_000;
    const value = Math.max(1_000, Math.round(visible * visible * (220 + reputation * 4)
      * (tier === 1 ? 1.15 : 0.9) * ageFactor * potentialFactor * formFactor * contractFactor * variance));
    const contract = oldContract ? { wageWeekly: Number(oldContract.wageWeekly) || 0,
      until: { season: Number(oldContract.expiresSeason) || season + 1, week: 46 } } : null;
    return { ...player,
      attributes: ArrayBuffer.isView(player.attributes)
        ? Array.from(player.attributes as unknown as ArrayLike<number>) : player.attributes,
      hiddenTraits: ArrayBuffer.isView(player.hiddenTraits)
        ? Array.from(player.hiddenTraits as unknown as ArrayLike<number>) : player.hiddenTraits,
      potentialRange: ArrayBuffer.isView(player.potentialRange)
        ? Array.from(player.potentialRange as unknown as ArrayLike<number>) : player.potentialRange,
      formHistory: ArrayBuffer.isView(player.formHistory)
        ? Array.from(player.formHistory as unknown as ArrayLike<number>) : player.formHistory,
      marketValue: value, contract, loan: null };
  });
  const career = payload.career ? { ...payload.career,
    transferOffers: [], transferHistory: [], negotiations: [], lastTransferTickWeek: -1,
  } : payload.career;
  return { ...payload, players, ...(career ? { career } : {}) };
}
