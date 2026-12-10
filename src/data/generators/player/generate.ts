import { Random, type Seed } from '../../../shared/random';
import { IdFactory } from '../../../shared/ids';
import { NameGenerator } from '../../names';
import type { Club } from '../club';
import { attributeKeys, hiddenTraitKeys, type Player, type Position } from './types';
import { countries } from '../../cultures';
import { WORLD_CONFIG } from '../../../shared/constants';
import { loadProhibitedEntries, ProhibitedNameChecker } from '../../prohibited';
import { birthDayFromAge } from './age';
import type { WorldConfig } from '../../../shared/constants';
import { isLocalPlayer } from '../../../shared/nationality';

const positions: readonly Position[] = ['GK','DC','DL','DR','DM','MC','ML','MR','AMC','ST'];
const hiddenIndex = new Map(hiddenTraitKeys.map((key, index) => [key, index]));
const nameChecker = new ProhibitedNameChecker(loadProhibitedEntries());
const valuationAttributeIndices: Record<Position, number[]> = {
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

function visibleMarketValue(player: Player): number {
  const main = (Object.entries(player.positions) as [Position, number][])
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0] ?? 'MC';
  const indices = valuationAttributeIndices[main];
  const rating = indices.reduce((sum, index) => sum + player.attributes[index]!, 0) / indices.length;
  const age = Math.floor(40 - player.birthDay / 52);
  const ageFactor = age < 21 ? 1.12 : age <= 27 ? 1.08 : age <= 30 ? 0.94 : age <= 33 ? 0.76 : 0.56;
  return Math.max(1_000, Math.round(rating ** 2 * 240 * ageFactor * 0.94 * (player.contract ? 1.12 : 0.82)));
}

export function generatePlayer(seed: Seed, countryId: string, club: Club|null = null, index = 0): Player {
  const random = new Random(seed).derive(`player:${index}`);
  const nationality = club && index % 10 < 7 ? 'VEY' : club
    ? random.pick(countries.slice(1).map((country) => country.code))
    : random.pick(countries.map((country) => country.code));
  const secondNationality = random.next() < 0.10
    ? random.pick(countries.filter((country) => country.code !== nationality).map((country) => country.code))
    : undefined;
  const nation = countries.find((country) => country.code === nationality)!;
  const names = new NameGenerator(new Random(seed).derive('player-names').int(0, 0xffffffff), nameChecker);
  const generatedName = names.personFromCulture(nation.cultureId).name.split(' ');
  const idFactory = new IdFactory(new Random(seed).derive(`player-ids:${index}`).int(0, 0xffffffff));
  const id = `${idFactory.next('player')}_${index.toString(36)}`;
  const ageRanges = [[15,17],[18,21],[22,26],[27,30],[31,35],[36,40]] as const;
  const ageBand = random.weighted([
    { value: 0, weight: 10 }, { value: 1, weight: 21 }, { value: 2, weight: 29 },
    { value: 3, weight: 23 }, { value: 4, weight: 14 }, { value: 5, weight: 2 },
  ]);
  const generatedAge = random.int(ageRanges[ageBand]![0], ageRanges[ageBand]![1]);
  let age = generatedAge;
  if (club) {
    if (index === 0) age = generatedAge % 2 === 0 ? 15 : 18;
    else if (index === 1) age = generatedAge % 2 === 0 ? 18 : 17;
    else if (index < 6) age = 20 + ((index + generatedAge) % 2);
    else if (index === 6) age = 35;
    else if (index === 7) age = 34;
    else if (index < 14) age = 25 + ((index + generatedAge) % 2);
    else if (index < 16) age = 26;
    else if (index < 20) age = 29;
    else age = 33 + ((index + generatedAge) % 2);
  }
  const base = Math.round(6 + (club?.reputation ?? 42) / 10 + random.normal(0, 1.8));
  const preferred = positions[random.int(0, positions.length - 1)]!;
  const attributeValues = attributeKeys.map((key) => {
    const goalkeeper = key.startsWith('goalkeeper_')
      || ['reflexes','one_on_ones','handling','distribution','command_of_area'].includes(key);
    let value = base + random.int(-4, 4);
    if (preferred === 'GK') value += goalkeeper ? 7 : -4;
    else if (goalkeeper) value -= 5;
    if (['shooting','finishing','off_the_ball'].includes(key) && preferred === 'ST') value += 3;
    if (['marking','tackling','positioning','strength'].includes(key)
      && ['DC','DL','DR','DM'].includes(preferred)) value += 2;
    return Math.max(1, Math.min(20, value));
  });
  const hidden = hiddenTraitKeys.map(() => random.int(1, 20));
  const positionalAverage = attributeValues.reduce((sum, value, index) => {
    const key = attributeKeys[index]!;
    const keeperAttribute = key.startsWith('goalkeeper_')
      || ['reflexes','one_on_ones','handling','distribution','command_of_area'].includes(key);
    const relevant = preferred === 'GK' ? keeperAttribute : !keeperAttribute;
    return sum + (relevant ? value : 0);
  }, 0) / (preferred === 'GK' ? 9 : 40);
  const adultCA = Math.max(1, Math.min(100, Math.round(positionalAverage * 4.4 + (club?.reputation ?? 42) * 0.12)));
  const ageFactor = age <= 15 ? 0.35 : age <= 17 ? 0.68 : age <= 19 ? 0.78
    : age <= 21 ? 0.88 : age <= 24 ? 0.96 : age <= 30 ? 1 : age <= 34 ? 0.97 : 0.91;
  const currentCA = Math.max(1, Math.min(100, Math.round(adultCA * ageFactor)));
  const potential = Math.max(currentCA, Math.min(100, currentCA + random.int(0, age < 23 ? 20 : 8)));
  const positionsMap: Partial<Record<Position, number>> = { [preferred]: 90 };
  const neighbors: Record<Position, Position[]> = {
    GK: [], DC: ['DL','DR','DM'], DL: ['DC','ML'], DR: ['DC','MR'], DM: ['DC','MC'],
    MC: ['DM','ML','MR','AMC'], ML: ['DL','MC','AMC'], MR: ['DR','MC','AMC'],
    AMC: ['MC','ST'], ST: ['AMC'],
  };
  const adjacent = neighbors[preferred];
  if (adjacent.length) positionsMap[random.pick(adjacent)] = 55;
  const titleCase = (value: string) => value.toLocaleLowerCase('tr').replace(
    /(^|[\s-])([\p{L}])/gu,
    (_, boundary: string, letter: string) => `${boundary}${letter.toLocaleUpperCase('tr')}`,
  );
  const givenName = titleCase(generatedName[0] ?? 'Aruven');
  const familyName = titleCase(generatedName.slice(1).join(' ') || `Varen${index}`);
  const player = {
    id, givenName, familyName, countryId, cultureId: nation.cultureId, nationality,
    ...(secondNationality ? { secondNationality } : {}), birthDay: birthDayFromAge(age),
    preferredFoot: random.pick(['left','right','both'] as const), positions: positionsMap,
    attributes: Uint8Array.from(attributeValues), hiddenTraits: Uint8Array.from(hidden), ca: currentCA, pa: potential,
    potentialRange: Uint8Array.from([Math.max(1, potential - 15), potential]),
    heightCm: random.int(160, 202), weightKg: random.int(55, 98),
    reputation: club?.reputation ?? random.int(5, 35), potentialKnowledge: 0,
    fitness: 100, condition: 100, sharpness: 50, morale: 65,
    formHistory: new Int8Array(10), injuryStatus: 'none' as const, injuryDaysRemaining: 0,
    clubId: club?.id ?? null, contractId: club ? `contract_${id}` : null,
    contract: club ? { wageWeekly: Math.max(100, Math.round(currentCA * 65)),
      until: { season: 2, week: 46 } } : null,
    marketValue: 1_000, loan: null,
    developmentHistory: [],
  } satisfies Player;
  player.marketValue = visibleMarketValue(player);
  return player;
}

export function generateSquad(seed: Seed, countryId: string, club: Club, config: WorldConfig = WORLD_CONFIG): Player[] {
  const random = new Random(seed).derive(`squad:${club.id}`);
  const count = random.int(config.squadMin, config.squadMax);
  const roleSlots: Position[] = [
    'GK','GK','DC','DC','DC','DL','DR','DM','DM','MC','MC','MC','ML','MR','AMC','AMC','ST','ST',
  ];
  const squad: Player[] = [];
  for (let i = 0; i < count; i += 1) {
    const playerSeed = new Random(seed).derive(`squad-player:${club.id}:${i}`).int(0, 0xffffffff);
    const player = generatePlayer(playerSeed, countryId, club, i);
    // Club-level age profile is sampled independently of position and stable per player seed.
    const ageRandom = new Random(seed).derive(`squad-age:${club.id}:${i}`);
    const ageBand = ageRandom.weighted([
      { value: 0, weight: 10 }, { value: 1, weight: 18 }, { value: 2, weight: 22 },
      { value: 3, weight: 20 }, { value: 4, weight: 24 }, { value: 5, weight: 13 },
    ]);
    const ageRange = [[16,18],[19,21],[22,24],[25,28],[29,32],[33,36]] as const;
    let age = ageRandom.int(ageRange[ageBand]![0], ageRange[ageBand]![1]);
    if (i >= 2 && age < 19 && squad.filter((item) => ((40 - item.birthDay / 52) < 19)).length >= 3) age = 20;
    if (age >= 35 && squad.filter((item) => (40 - item.birthDay / 52) >= 35).length >= 2) age = 32;
    player.birthDay = birthDayFromAge(age);
    const role = roleSlots[i] ?? (['DC', 'MC', 'ST'] as const)[i % 3]!;
    const adjacentRoles: Partial<Record<Position, Position[]>> = {
      DC: ['DL','DR','DM'], DL: ['DC','ML'], DR: ['DC','MR'], DM: ['DC','MC'],
      MC: ['DM','ML','MR','AMC'], ML: ['DL','MC','AMC'], MR: ['DR','MC','AMC'],
      AMC: ['MC','ST'], ST: ['AMC'],
    };
    const compatible = new Set<Position>([role, ...(role === 'GK' ? [] : adjacentRoles[role] ?? [])]);
    const secondary = Object.entries(player.positions).find(([position]) =>
      compatible.has(position as Position) && position !== role);
    player.positions = role === 'GK' ? { GK: 95 }
      : { [role]: 95, ...(secondary ? { [secondary[0] as Position]: secondary[1] } : {}) };
    player.marketValue = visibleMarketValue(player);
    squad.push(player);
  }
  // Keep the club profile inside its designed 25–27 mean without assigning age by position.
  const averageAge = (): number => squad.reduce((sum, item) => sum + 40 - item.birthDay / 52, 0) / squad.length;
  while (averageAge() < 25) {
    const candidate = squad.find((item) => 40 - item.birthDay / 52 < 33 && 40 - item.birthDay / 52 >= 19);
    if (!candidate) break;
    candidate.birthDay -= 52;
  }
  while (averageAge() > 27) {
    const candidate = squad.find((item) => 40 - item.birthDay / 52 > 25 && 40 - item.birthDay / 52 <= 34);
    if (!candidate) break;
    candidate.birthDay += 52;
  }
  for (const player of squad) player.marketValue = visibleMarketValue(player);
  if (squad.filter((item) => isLocalPlayer(item)).length / squad.length < 0.65) {
    throw new Error('Kulüp yerli oyuncu oranı yapılandırma sınırının altında.');
  }
  return squad;
}

export function generateWorldPlayers(
  seed: Seed,
  countryId: string,
  clubs: readonly Club[],
  config: WorldConfig = WORLD_CONFIG,
): { clubPlayers: Player[]; freeAgents: Player[] } {
  const clubPlayers = clubs.flatMap((club) => {
    const squadSeed = new Random(seed).derive(`squad-stream:${club.id}`).int(0, 0xffffffff);
    return generateSquad(squadSeed, countryId, club, config);
  });
  const freeAgents = Array.from({ length: config.freeAgentCount }, (_, index) => generatePlayer(
    new Random(seed).derive(`free-agent:${index}`).int(0, 0xffffffff), countryId, null, index,
  ));
  return { clubPlayers, freeAgents };
}

export function serializePlayer(player: Player): Player {
  return { ...player, attributes: new Uint8Array(player.attributes),
    hiddenTraits: new Uint8Array(player.hiddenTraits), potentialRange: new Uint8Array(player.potentialRange),
    formHistory: new Int8Array(player.formHistory) };
}

export function getAttribute(player: Player, key: string): number {
  const index = attributeKeys.indexOf(key as typeof attributeKeys[number]);
  if (index < 0) throw new RangeError(`Unknown attribute: ${key}`);
  return player.attributes[index]!;
}

export function getHiddenTrait(player: Player, key: string): number {
  const index = hiddenIndex.get(key as typeof hiddenTraitKeys[number]);
  if (index === undefined) throw new RangeError(`Unknown hidden trait: ${key}`);
  return player.hiddenTraits[index]!;
}
