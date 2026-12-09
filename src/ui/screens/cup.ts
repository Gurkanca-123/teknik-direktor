import type { PersistedWorld } from '../../store/persistence';
import type { CupFixture, CupTieResult } from '../../sim/world/competitions/cup';

export function cupScreen(data: PersistedWorld, userClubId: string, nav: string): string {
  const results = data.career?.cupResults ?? [];
  const fixtures = data.career?.cupFixtures ?? [];
  const rounds = new Set([...results.map((item) => item.round), ...fixtures.map((item) => item.round), 1]);
  const clubName = (id: string) => data.world.clubs.find((club) => club.id === id)?.name ?? 'Kulüp';
  const markup = [...rounds].sort((a, b) => a - b).map((round) => {
    const ties: Array<CupFixture | CupTieResult> = [
      ...results.filter((item) => item.round === round), ...fixtures.filter((item) => item.round === round),
    ];
    const byeRows = round === 1 ? (data.career?.cupByes ?? [])
      .map((clubId) => `<li class="cup-bye">${clubName(clubId)} · Bay geçti</li>`).join('') : '';
    return `<section><h2>${round}. tur</h2><ul>${byeRows}${ties.map((tie) => {
      const played = 'winnerClubId' in tie;
      const result = played ? tie as CupTieResult : undefined;
      const marker = tie.homeClubId === userClubId || tie.awayClubId === userClubId
        ? ' class="user-cup-tie"' : '';
      const score = result ? ` ${result.homeGoals}–${result.awayGoals}` : '';
      const decider = result?.decider === 'penalties'
        ? ` · Penaltılar ${result.homePenalties}–${result.awayPenalties}` : '';
      return `<li${marker}>${clubName(tie.homeClubId)}${score} – ${clubName(tie.awayClubId)}${decider}`
        + `${result ? ` · Kazanan: ${clubName(result.winnerClubId)}` : ' · Bekliyor'}</li>`;
    }).join('')}</ul></section>`;
  }).join('');
  const champion = data.career?.cupChampion;
  return `<header><h1>Ulusal kupa</h1>${nav}</header><main><p>Sezon ${data.career?.season ?? 1}</p>
    ${champion ? `<p>Kupa şampiyonu: ${clubName(champion.clubId)}</p>` : ''}
    ${markup || '<p>Kupa eşleşmeleri henüz oluşturulmadı.</p>'}</main>`;
}
