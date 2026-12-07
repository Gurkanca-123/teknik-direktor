import type { PersistedWorld } from '../../store/persistence';
import { matchReport } from '../../store/projections/match-day';
import { LEAGUE_WEEK_COUNT } from '../../store/commands/match-day';
import { formations, isReadyForMatch } from '../../sim/world/squad';
import { createDefaultTacticPackage } from '../../sim/world/squad/tactics';
import { tacticSummary } from './tactics';

export function matchDayScreen(data: PersistedWorld, clubId: string, nav: string): string {
  const currentWeek = data.career?.currentWeek ?? 0;
  const week = currentWeek + 1;
  const fixtures = Object.entries(data.fixtures).flatMap(([leagueId, rounds]) =>
    ((rounds as Array<Array<Fixture>>)[week - 1] ?? []).map((item) => ({ ...item, id: `${leagueId}:${item.id}` })));
  const upcoming = fixtures.find((item) => item.homeClubId === clubId || item.awayClubId === clubId);
  const completed = currentWeek > 0
    ? Object.values(data.career?.results ?? {}).find((result) => typeof result === 'object'
      && result !== null && ((result as Result).homeClubId === clubId
        || (result as Result).awayClubId === clubId)
      && (result as Result).fixtureId && data.career?.archive.some((entry) =>
        (entry as { fixtureId?: string; week?: number }).fixtureId === (result as Result).fixtureId
        && (entry as { week?: number }).week === currentWeek)) as Result | undefined
    : undefined;
  const fixture = completed
    ? fixturesForFixture(data, completed.fixtureId)
    : upcoming;
  const opponent = fixture && data.world.clubs.find((club) => club.id === (fixture.homeClubId === clubId
    ? fixture.awayClubId : fixture.homeClubId));
  const homeClub = fixture && data.world.clubs.find((club) => club.id === fixture.homeClubId);
  const awayClub = fixture && data.world.clubs.find((club) => club.id === fixture.awayClubId);
  const report = fixture ? matchReport(data, fixture.id) : null;
  const selection = data.squadSelections?.[clubId];
  const players = data.players.filter((player) => player.clubId === clubId);
  const validation = selection
    ? isReadyForMatch(selection, players)
    : { valid: false, errors: ['ILK_ON_BIR_TAM_OLMALI'] };
  const tactic = data.tacticalPackages?.[clubId]
    ?? createDefaultTacticPackage(clubId, selection?.formation ?? '4-4-2');
  const warnings = validation.errors.map(errorText);
  if (selection && selection.formation !== tactic.formation) {
    warnings.push(errorText('DIZILIS_UYUSMAZ'));
  }
  const slotIds = formations[selection?.formation ?? '4-4-2'].slots;
  const lineupNames = slotIds.map((slot) => {
    const player = players.find((item) => item.id === selection?.lineup[slot.id]);
    return player ? `${slot.position}: ${player.givenName} ${player.familyName}` : `${slot.position}: Seçilmedi`;
  });
  const played = Boolean(report);
  return `<header><h1>Maç günü</h1>${nav}</header><main class="match-day">
    ${data.career?.seasonMessage ? `<p class="season-message">${data.career.seasonMessage}</p>` : ''}
    <p>Hafta ${played ? currentWeek : Math.min(week, LEAGUE_WEEK_COUNT)}/${LEAGUE_WEEK_COUNT}
      · ${fixture?.homeClubId === clubId ? 'Ev sahibi' : 'Deplasman'}</p>
    <h2>${data.world.clubs.find((club) => club.id === clubId)?.name ?? ''} –
      ${opponent?.name ?? 'Maç bulunamadı'}</h2>
    <h3>İlk 11</h3><ul>${lineupNames.map((name) => `<li>${name}</li>`).join('')}</ul>
    <p class="tactic-summary">${tactic.formation} · ${tacticSummary(tactic)}</p>
    ${warnings.length ? `<p class="lineup-warning" role="alert">${warnings.join(' ')}</p>` : ''}
    ${report
      ? resultMarkup(
        report.summary as Summary,
        report.explanation as Explanation,
        data,
        homeClub?.name ?? 'Ev sahibi',
        awayClub?.name ?? 'Deplasman',
      )
      : '<p>Maç henüz oynanmadı.</p>'}
    <button id="play-match" class="primary" ${!upcoming || currentWeek >= LEAGUE_WEEK_COUNT ? 'disabled' : ''}
      aria-label="Haftanın tüm maçlarını oynat" aria-busy="false">
      ${played ? 'Sonraki haftanın maçlarını oyna' : 'Haftayı oyna'}</button>
    <p id="match-status" role="status" aria-live="polite"></p>
  </main>`;
}

function fixturesForFixture(data: PersistedWorld, fixtureId: string): Fixture | undefined {
  return Object.entries(data.fixtures).flatMap(([leagueId, rounds]) =>
    (rounds as Array<Array<Fixture>>).flat().map((fixture) => ({
      ...fixture, id: `${leagueId}:${fixture.id}`,
    }))).find((fixture) => fixture.id === fixtureId);
}
function errorText(code: string): string {
  const errors: Record<string, string> = {
    ILK_ON_BIR_TAM_OLMALI: 'İlk 11’de 11 oyuncu seçilmeli.',
    OYUNCU_UYGUN_DEGIL: 'Sakat veya cezalı oyuncu seçimini değiştirin.',
    POZISYON_UYGUN_DEGIL: 'Mevkisine uygun oyuncu seçin.',
    YABANCI_SINIRI_ASILDI: 'Yabancı oyuncu sınırı aşıldı.',
    DIZILIS_UYUSMAZ: 'İlk 11 dizilişi ile taktik dizilişi eşleşmiyor.',
  };
  return errors[code] ?? 'İlk 11 seçimi geçerli değil.';
}
interface Fixture { id: string; homeClubId: string; awayClubId: string }
interface Side {
  shots: number;
  shotsOnTarget: number;
  xg: number;
  possession: number;
  corners: number;
  fouls: number;
  yellows: number;
  reds: number;
}
interface Summary {
  homeGoals: number;
  awayGoals: number;
  home: Side;
  away: Side;
  events: Array<{ minute: number; type: string; text: string; playerId?: string }>;
}
interface Explanation { tacticalFit: { home: number; away: number; difference: number; text: string };
  strength: { eloDifference: number; expectedHomeScore: number; text: string };
  keyPlayers: Array<{ playerName: string; contribution: number; reason: string }> }
interface Result { fixtureId: string; homeClubId: string; awayClubId: string; homeGoals: number; awayGoals: number }
function resultMarkup(
  summary: Summary,
  explanation: Explanation | undefined,
  data: PersistedWorld,
  homeName: string,
  awayName: string,
): string {
  const name = (id: string) => {
    const player = data.players.find((item) => item.id === id);
    return player ? `${player.givenName} ${player.familyName}` : 'Oyuncu';
  };
  const stats = (side: Side, label: string) => `<tr><th data-label="Takım">${label}</th>
    <td data-label="Şut (isabet)">${side.shots} (${side.shotsOnTarget})</td>
    <td data-label="xG">${side.xg.toFixed(2)}</td>
    <td data-label="Topa sahip olma">${Math.round(side.possession * 100)}%</td>
    <td data-label="Korner">${side.corners}</td><td data-label="Faul">${side.fouls}</td>
    <td data-label="Kart">${side.yellows}/${side.reds}</td></tr>`;
  return `<section class="match-result"><h2>Sonuç ${summary.homeGoals}–${summary.awayGoals}</h2>
    <div class="table-wrap"><table class="match-stats"><thead><tr><th>Takım</th><th>Şut (isabet)</th>
      <th>xG</th><th>Top</th><th>Korner</th><th>Faul</th><th>Kart</th></tr></thead>
    <tbody>${stats(summary.home, homeName)}${stats(summary.away, awayName)}</tbody></table></div>
    <h3>Önemli olaylar</h3><ul>${summary.events.filter((event) =>
      ['goal', 'red', 'yellow', 'injury', 'substitution'].includes(event.type)).map((event) => {
      const playerName = event.playerId ? ` · ${name(event.playerId)}` : '';
      return `<li>${event.minute}' · ${event.text}${playerName}</li>`;
    }).join('') || '<li>Önemli olay yok.</li>'}</ul>
    <details><summary>Tüm olaylar (${summary.events.length})</summary><ol>${summary.events.map((event) =>
      `<li>${event.minute}' · ${event.text}</li>`).join('')}</ol></details>
    <h3>Neden?</h3>${explanation ? `<p>${explanation.tacticalFit.text}</p>
      <p>${explanation.strength.text}</p>
      <ul>${explanation.keyPlayers.map((player) => `<li>${player.playerName}: ${player.reason}
        (katkı ${player.contribution}).</li>`).join('')}</ul>`
      : '<p>Maç açıklaması hazırlanıyor.</p>'}</section>`;
}
