import { countries } from '../../data/cultures';
import { attributeKeys } from '../../data/generators/player';

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function number(value: unknown, min = 0, max = Number.MAX_SAFE_INTEGER): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
}

function integer(value: unknown, min = 0, max = Number.MAX_SAFE_INTEGER): value is number {
  return number(value, min, max) && Number.isInteger(value);
}

function validateIdentity(player: Record<string, unknown>, seen: Set<string>): void {
  if (typeof player.id !== 'string' || seen.has(player.id)) throw new Error('Oyuncu kimliği geçersiz.');
  if (typeof player.givenName !== 'string' || player.givenName.length < 1 || player.givenName.length > 40
    || typeof player.familyName !== 'string' || player.familyName.length < 1 || player.familyName.length > 60) {
    throw new Error('Oyuncu adı geçersiz.');
  }
  const validNation = countries.some((nation) => nation.code === player.nationality
    && nation.cultureId === player.cultureId);
  if (typeof player.countryId !== 'string' || typeof player.cultureId !== 'string' || !validNation) {
    throw new Error('Oyuncu uyruğu geçersiz.');
  }
  if (player.secondNationality !== undefined
    && (!countries.some((nation) => nation.code === player.secondNationality)
      || player.secondNationality === player.nationality)) throw new Error('İkinci uyruk geçersiz.');
}

function validatePositions(player: Record<string, unknown>): void {
  const positions = player.positions;
  const validPositions = ['GK', 'DC', 'DL', 'DR', 'DM', 'MC', 'ML', 'MR', 'AMC', 'ST'];
  if (!isRecord(positions) || Object.entries(positions).some(([key, value]) =>
    !validPositions.includes(key) || !number(value, 0, 100))) throw new Error('Oyuncu mevkileri geçersiz.');
  if (!['left', 'right', 'both'].includes(String(player.preferredFoot))) {
    throw new Error('Oyuncunun ayağı geçersiz.');
  }
}

function validateAttributes(player: Record<string, unknown>): void {
  if (!Array.isArray(player.attributes) || player.attributes.length !== 49
    || !player.attributes.every((value) => integer(value, 1, 20))) throw new Error('Oyuncu nitelikleri geçersiz.');
  if (!Array.isArray(player.hiddenTraits) || player.hiddenTraits.length !== 16
    || !player.hiddenTraits.every((value) => integer(value, 1, 20))) {
    throw new Error('Oyuncu karakter verisi geçersiz.');
  }
  if (!Array.isArray(player.potentialRange) || player.potentialRange.length !== 2
    || !player.potentialRange.every((value) => integer(value, 1, 100))) {
    throw new Error('Oyuncu potansiyeli geçersiz.');
  }
  if (!Array.isArray(player.formHistory) || player.formHistory.length !== 10
    || !player.formHistory.every((value) => integer(value, -100, 100))) {
    throw new Error('Oyuncu form geçmişi geçersiz.');
  }
  const development = player.developmentHistory;
  if (development !== undefined && (!Array.isArray(development) || development.length > 196
    || development.some((entry) => !isRecord(entry) || !integer(entry.season, 1)
      || !integer(entry.week, 1, 38) || !attributeKeys.includes(String(entry.attribute) as never)
      || !integer(entry.change, -1, 1) || entry.change === 0))) {
    throw new Error('Oyuncu gelişim geçmişi geçersiz.');
  }
}

function validateStatus(player: Record<string, unknown>, clubIds: Set<string>): void {
  if (!integer(player.birthDay) || !integer(player.ca, 1, 100)
    || !integer(player.pa, Number(player.ca), 100)) throw new Error('Oyuncu yaşı veya yeteneği geçersiz.');
  if (!number(player.heightCm, 150, 210)
    || player.weightKg !== null && !number(player.weightKg, 50, 110)) throw new Error('Oyuncu fiziği geçersiz.');
  const fields = ['reputation', 'potentialKnowledge', 'fitness', 'condition', 'sharpness', 'morale'];
  if (fields.some((field) => !integer(player[field], 0, 100))) throw new Error('Oyuncu durumu geçersiz.');
  if (!['none', 'rehab', 'injured'].includes(String(player.injuryStatus))
    || !integer(player.injuryDaysRemaining, 0, 5000)) throw new Error('Oyuncu sakatlık durumu geçersiz.');
  if (player.clubId !== null && (typeof player.clubId !== 'string' || !clubIds.has(player.clubId))) {
    throw new Error('Oyuncu kulübü geçersiz.');
  }
  if (player.contractId !== null && typeof player.contractId !== 'string') {
    throw new Error('Oyuncu sözleşmesi geçersiz.');
  }
  if (!integer(player.marketValue, 0, 9_000_000_000_000_000)) throw new Error('Oyuncu piyasa değeri geçersiz.');
  if (player.contract !== null && (!isRecord(player.contract)
    || !number(player.contract.wageWeekly) || !isRecord(player.contract.until)
    || !integer(player.contract.until.season, 1) || !integer(player.contract.until.week, 1, 46))) {
    throw new Error('Oyuncu sözleşme alanları geçersiz.');
  }
  if (player.loan !== null && (!isRecord(player.loan) || typeof player.loan.fromClubId !== 'string'
    || !clubIds.has(player.loan.fromClubId) || player.loan.fromClubId === player.clubId
    || player.clubId === null || !integer(player.loan.untilWeek, 1, 46))) {
    throw new Error('Oyuncu kiralık bilgisi geçersiz.');
  }
}

export function validatePlayer(
  player: unknown,
  seen: Set<string>,
  clubIds: Set<string>,
): asserts player is Record<string, unknown> {
  if (!isRecord(player)) throw new Error('Oyuncu kaydı geçersiz.');
  try {
    validateIdentity(player, seen);
    validatePositions(player);
    validateAttributes(player);
    validateStatus(player, clubIds);
  } catch {
    throw new Error('Oyuncu şeması geçersiz.');
  }
  seen.add(player.id as string);
}
