import { generatePlayer, birthDayFromAge, type Player } from '../../../data/generators/player';
import type { Club } from '../../../data/generators/club';
import { Random } from '../../../shared/random';
import type { CareerNews } from './types';

export function addAcademyPlayers(players: Player[], clubs: readonly Club[], seed: string | number,
  season: number, userClubId?: string): { players: Player[]; news: CareerNews[] } {
  const additions: Player[] = [];
  const news: CareerNews[] = [];
  for (const club of clubs) {
    const rosterSize = players.filter((player) => player.clubId === club.id).length;
    if (rosterSize >= 24) continue;
    const random = new Random(seed).derive(`academy:${season}:${club.id}`);
    const count = Math.min(random.int(1, 2), 24 - rosterSize);
    const recruits: Player[] = [];
    for (let index = 0; index < count; index += 1) {
      const playerSeed = random.derive(`player:${index}`).int(0, 0xffffffff);
      const recruit = generatePlayer(playerSeed, club.countryId, club, index);
      recruit.birthDay = birthDayFromAge(random.derive(`age:${index}`).int(16, 17));
      if (recruit.contract) recruit.contract = { ...recruit.contract,
        until: { season: season + 3, week: 46 } };
      recruits.push(recruit);
    }
    additions.push(...recruits);
    if (club.id === userClubId && recruits.length) {
      const names = recruits.map((player) => `${player.givenName} ${player.familyName}`).join(' ve ');
      news.push({ id: `news_academy_${season}_${club.id}`,
        text: `Altyapıdan ${names} A takıma katıldı.`, season, week: 46,
        read: false, dismissed: false });
    }
  }
  return { players: [...players, ...additions], news };
}
