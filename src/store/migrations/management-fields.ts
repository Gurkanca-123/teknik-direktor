import type { LegacyPayload } from './index';

function objectiveFor(clubId: string, clubs: Array<Record<string, unknown>>,
  leagues: Array<{ id: string; tier?: number; clubIds: string[] }>,
  players: Array<Record<string, unknown>>, season: number) {
  const league = leagues.find((item) => item.clubIds.includes(clubId));
  const score = (id: string) => {
    const club = clubs.find((item) => item.id === id);
    const reputation = Number(club?.reputation ?? 50);
    const squad = players.filter((player) => player.clubId === id);
    const attributes = squad.flatMap((player) => Array.isArray(player.attributes)
      ? player.attributes.filter((value): value is number => typeof value === 'number') : []);
    const mean = attributes.length ? attributes.reduce((sum, value) => sum + value, 0)
      / attributes.length : reputation / 5;
    return reputation * 0.65 + mean * 5 * 0.35;
  };
  const rank = league ? [...league.clubIds].sort((a, b) => score(b) - score(a)
    || a.localeCompare(b)).indexOf(clubId) + 1 : 6;
  const target = rank <= 2 ? 'title' : rank <= 6 ? 'top-half'
    : rank >= 11 ? 'avoid-relegation' : 'mid-table';
  return { season, league: target, cup: 'reach-quarter-final', finance: 'stable' };
}

export function migrateManagementFields(payload: LegacyPayload): LegacyPayload {
  const clubs = payload.world?.clubs ?? [];
  const seasonValue = payload.career?.season;
  const season = typeof seasonValue === 'number' && Number.isInteger(seasonValue) && seasonValue > 0
    ? seasonValue : 1;
  const players = (payload.players ?? []).map((player) => {
    if (typeof player.clubId !== 'string' || player.contract) return { ...player };
    const club = clubs.find((item) => item.id === player.clubId);
    if (!club) return { ...player };
    const value = typeof player.marketValue === 'number' ? player.marketValue : 0;
    return { ...player, contractId: player.contractId ?? `contract_${String(player.id)}`,
      contract: { wageWeekly: Math.max(100, Math.round(value / 2_500)),
        until: { season: season + 1, week: 46 } } };
  });
  const financeSeasons = clubs.map((club) => ({ clubId: club.id, season,
    openingBalance: club.balance, income: 0, expenses: 0, totals: {} }));
  const career = payload.career;
  const currentWeekValue = career?.currentWeek;
  const currentWeek = typeof currentWeekValue === 'number' ? currentWeekValue : 0;
  const existing = career?.finances as Record<string, unknown> | undefined;
  const finances = existing ?? { lastTick: null, ledger: [], seasons: financeSeasons };
  const manager = career?.management as Record<string, unknown> | undefined;
  const management = manager ?? (career?.userClubId ? {
    status: 'in-charge', trust: 70, lowTrustWeeks: 0,
    objective: objectiveFor(String(career.userClubId), clubs, payload.world?.leagues ?? [], players, season),
    jobOffers: [], commandIds: [],
  } : undefined);
  const nextCareer = { ...career, finances, ...(management ? { management } : {}),
    contractOffers: career?.contractOffers ?? [], managementCommandIds: career?.managementCommandIds ?? [],
    ...(currentWeek > 0 && !existing ? { finances: { ...finances,
      lastTick: { season, week: currentWeek } } } : {}) };
  return { ...payload, players, ...(career ? { career: nextCareer } : {}) };
}
