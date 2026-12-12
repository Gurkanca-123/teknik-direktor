import { mergeFeed, quickTacticSheet } from './live-tactics';
import { createFastSession } from '../../engine/match/session';
import type { MatchEvent, MatchOutput } from '../../engine/match/types';
import { buildMatchTrace, frameAt, interpolate, TRACE_STEPS } from '../../sim/match-view';
import type { LiveMatchState } from '../../sim/world/match-day/live';
import type { MatchTrace } from '../../sim/match-view';
import { createDefaultTacticPackage } from '../../sim/world/squad/tactics';
import type { PersistedWorld } from '../../store/persistence';
import { liveEventText } from './live-playback';
import { drawHighlight, type Highlight } from './live-highlight';

const palette = [['#16a085', '#e7b84b'], ['#b64d3b', '#f1d7a0'], ['#4669a8', '#f0e5ca'],
  ['#774f9f', '#d9c4e9'], ['#39805c', '#e3d98a'], ['#aa4779', '#f2cad9']];
const traceCache = new WeakMap<LiveMatchState, MatchTrace>();

export function liveMatchScreen(data: PersistedWorld, state: LiveMatchState): string {
  const fixture = Object.values(data.fixtures).flatMap((rounds) => rounds as Array<Array<Fixture>>)
    .flat().find((item) => item.id === state.fixtureId);
  const home = data.world.clubs.find((club) => club.id === fixture?.homeClubId);
  const away = data.world.clubs.find((club) => club.id === fixture?.awayClubId);
  const clubs = [home, away];
  const session = createFastSession(state.input, { manualSubsFor: state.userSide });
  for (const command of state.commands) {
    session.advanceToWindow(command.windowId);
    session.applyCommand(command.parameters as Parameters<typeof session.applyCommand>[0]);
  }
  session.advanceTo(state.playedMinute);
  const partial = session.outputSoFar();
  const trace = buildMatchTrace(state.input, {
    events: partial.events, score: { homeGoals: partial.score.home, awayGoals: partial.score.away },
  } as MatchOutput);
  const frame = frameAt(trace, Math.round(state.playedMinute * 600));
  const events = mergeFeed(partial.events.slice(-12).map((event) => ({ minute: event.minute,
    html: eventLine(event, state, data) })), state.commands);
  const accessiblePlayers = frame.players.map((player) => {
    const person = data.players.find((item) => item.id === player.id);
    const name = person ? `${person.givenName} ${person.familyName}` : 'Oyuncu';
    const side = player.side === 0 ? home?.name ?? 'Ev sahibi' : away?.name ?? 'Deplasman';
    return `<li>${side} · ${player.number} numara · ${name}</li>`;
  }).join('');
  const userTeam = state.userSide === 0 ? state.input.homeTeam : state.input.awayTeam;
  const rosterIds = [...userTeam.lineup.map((slot) => slot.player.playerId),
    ...(userTeam.substitutes ?? []).map((player) => player.playerId)];
  const names = new Map(data.players.map((player) => [player.id, `${player.givenName} ${player.familyName}`]));
  const active = state.input[state.userSide === 0 ? 'homeTeam' : 'awayTeam'].lineup;
  const activeOptions = active.map((slot) => `<option value="${slot.player.playerId}">
    ${names.get(slot.player.playerId) ?? 'Oyuncu'}</option>`).join('');
  const subOptions = rosterIds.slice(11).map((id) => `<option value="${id}">${names.get(id) ?? 'Oyuncu'}</option>`)
    .join('');
  const userClubId = state.userSide === 0 ? home?.id ?? '' : away?.id ?? '';
  const tactic = data.tacticalPackages?.[userClubId] ?? createDefaultTacticPackage(
    userClubId, data.squadSelections?.[userClubId]?.formation ?? '4-4-2');
  const instructions = tactic ? Object.entries(tactic.instructions).map(([key, setting]) =>
    `<label class="live-instruction">${instructionName(key)} <input type="range" min="0" max="100"
      value="${setting.raw}" data-live-instruction="${key}"></label>`).join('') : '';
  const atHalftime = state.playedMinute >= 45 && state.playedMinute < 46;
  const substitution = `<details class="card" data-testid="live-substitution"><summary>Değişiklik</summary>
      <p>Hak: <span data-sub-count>5</span> · Pencere: <span data-window-count>3</span></p>
      <label>Çıkacak oyuncu<select data-sub-out>${activeOptions}</select></label>
      <label>Girecek yedek<select data-sub-in>${subOptions}</select></label>
      <button data-live-substitute class="primary">Değişikliği uygula</button>
      <p role="status" aria-live="polite" data-live-error></p>
    </details>`;
  return `<main class="live-match" data-testid="live-match">
    <header class="live-score"><span class="live-team home">${home?.shortName ?? home?.name ?? 'Ev'}</span>
      <h1 data-testid="live-score">${partial.score.home} – ${partial.score.away}</h1>
      <span class="live-team away">${away?.shortName ?? away?.name ?? 'Dep'}</span>
      <strong data-testid="live-minute">${Math.floor(state.playedMinute)}'</strong></header>
    <div class="live-controls"><button data-live-pause aria-pressed="${atHalftime}">
      ${atHalftime ? 'Devam et' : 'Duraklat'}</button>
      ${([1, 2, 4, 8] as const).map((speed) => `<button data-live-speed="${speed}" aria-pressed="${speed === 1}">
        ${speed}×</button>`).join('')}
      <button class="live-sheet-toggle" data-live-sheet-toggle aria-expanded="false">⚡ Taktik</button>
      <button class="primary" data-live-skip>Sonuca atla</button></div>
    ${quickTacticSheet(tactic, substitution)}
    <section class="card halftime-panel" data-halftime ${atHalftime ? '' : 'hidden'}><h2>Devre arası</h2>
      <p data-halftime-score>${atHalftime
        ? `Devre skoru ${partial.score.home}–${partial.score.away} · 45'` : ''}</p>
      <p>İkinci yarı için taktik ve değişikliklerini seç.</p>
      <button data-halftime-resume class="primary">İkinci yarıya başla</button></section>
    <canvas class="live-pitch" data-testid="live-pitch" width="440" height="680"
      aria-label="Canlı maç sahası" data-home="${clubColor(clubs[0], 0)}"
      data-away="${clubColor(clubs[1], 1)}"></canvas>
    <p class="live-possession">${home?.name ?? 'Ev sahibi'} <span></span>${away?.name ?? 'Deplasman'}</p>
    <ul class="screen-reader-only" aria-label="Sahadaki oyuncular ve forma numaraları">
      ${accessiblePlayers}</ul>
    <section class="card live-events"><h2>Maç akışı</h2><ol aria-live="polite" data-testid="live-events">
      ${events || '<li>Maç başlamak üzere.</li>'}</ol></section>
    <details class="card" data-testid="live-tactics"><summary>Taktik</summary>
      <p>Maç içi komut uygulanınca oyun duraklar.</p><label>Hücum planı
        <select data-live-attack><option value="short_buildup">Kısa pasla çıkış</option>
        <option value="long_ball">Uzun top</option><option value="wing_play">Kanat oyunu</option>
        <option value="central_attack">Merkezden hücum</option>
        <option value="through_balls">Savunma arkası pas</option>
        <option value="slow_buildup">Sabırlı hücum</option>
        <option value="fast_transition">Hızlı geçiş</option></select></label>
      <label>Savunma planı<select data-live-defence><option value="high_press">Önde baskı</option>
        <option value="deep_block">Derin blok</option><option value="back_three">Üçlü savunma</option>
        <option value="wide_block">Geniş blok</option><option value="counter">Kontra atak</option></select></label>
      <div class="live-instructions">${instructions}</div>
      <button data-live-apply-tactic class="primary">Taktiği uygula</button>
      <small>${tactic ? 'Mevcut takım talimatları kullanılır.' : 'Varsayılan taktik paketi kullanılır.'}</small>
    </details>
  </main>`;
}

export function drawLivePitch(
  canvas: HTMLCanvasElement,
  data: PersistedWorld,
  state: LiveMatchState,
  visualStep = Math.round(state.playedMinute * 600),
  highlights: readonly Highlight[] = [],
  now = 0,
): void {
  const context = canvas.getContext('2d');
  if (!context) return;
  const bounded = Math.max(0, Math.min(TRACE_STEPS, visualStep));
  const tick = Math.floor(bounded / 10) * 10;
  const ratio = (bounded - tick) / 10;
  const trace = matchTrace(data, state);
  const frame = interpolate(frameAt(trace, tick), frameAt(trace, Math.min(TRACE_STEPS, tick + 10)), ratio);
  const width = canvas.width;
  const height = canvas.height;
  context.clearRect(0, 0, width, height);
  context.fillStyle = '#16533e';
  context.fillRect(0, 0, width, height);
  context.strokeStyle = 'rgba(239, 250, 244, .8)';
  context.lineWidth = 3;
  context.strokeRect(12, 12, width - 24, height - 24);
  context.beginPath();
  context.moveTo(12, height / 2); context.lineTo(width - 12, height / 2);
  context.arc(width / 2, height / 2, 54, 0, Math.PI * 2);
  context.stroke();
  context.strokeRect(width * .25, 12, width * .5, height * .14);
  context.strokeRect(width * .25, height - 12 - height * .14, width * .5, height * .14);
  context.strokeRect(width * .36, 12, width * .28, height * .06);
  context.strokeRect(width * .36, height - 12 - height * .06, width * .28, height * .06);
  for (const player of frame.players) {
    const x = 12 + player.y / 68 * (width - 24);
    const y = height - 12 - player.x / 105 * (height - 24);
    context.beginPath(); context.arc(x, y, 14, 0, Math.PI * 2);
    context.fillStyle = canvas.dataset[player.side === 0 ? 'home' : 'away'] ?? '#ddd'; context.fill();
    context.strokeStyle = '#f8fafc'; context.lineWidth = 2; context.stroke();
    context.fillStyle = '#07140b'; context.font = 'bold 11px system-ui'; context.textAlign = 'center';
    context.textBaseline = 'middle'; context.fillText(String(player.number), x, y);
  }
  const ballX = 12 + frame.ball.y / 68 * (width - 24);
  const ballY = height - 12 - frame.ball.x / 105 * (height - 24);
  context.beginPath(); context.arc(ballX, ballY, 6, 0, Math.PI * 2);
  context.fillStyle = '#fff'; context.fill(); context.strokeStyle = '#17202c'; context.stroke();
  for (const highlight of highlights) {
    drawHighlight(context, width, height, highlight, now,
      canvas.dataset[highlight.team === 0 ? 'home' : 'away'] ?? '#facc15');
  }
}

function matchTrace(data: PersistedWorld, state: LiveMatchState) {
  const cached = traceCache.get(state);
  if (cached) return cached;
  const session = createFastSession(state.input, { manualSubsFor: state.userSide });
  for (const command of state.commands) {
    session.advanceToWindow(command.windowId);
    session.applyCommand(command.parameters as Parameters<typeof session.applyCommand>[0]);
  }
  session.advanceTo(state.playedMinute);
  const output = session.outputSoFar();
  const trace = buildMatchTrace(state.input, {
    events: output.events, score: { homeGoals: output.score.home, awayGoals: output.score.away },
  } as MatchOutput);
  traceCache.set(state, trace);
  return trace;
}

function eventLine(event: MatchEvent, state: LiveMatchState, data: PersistedWorld): string {
  const team = event.team === 0 ? state.input.homeTeam : state.input.awayTeam;
  const player = event.player >= 0
    ? team.lineup[event.player]?.player.playerId ?? team.substitutes?.[event.player - 11]?.playerId
    : undefined;
  const person = data.players.find((item) => item.id === player);
  const name = person ? ` · ${person.givenName} ${person.familyName}` : '';
  return `<li class="ev-${event.type}">${event.minute}' · ${liveEventText(event.type)}${name}</li>`;
}

function clubColor(club: PersistedWorld['world']['clubs'][number] | undefined, side: number): string {
  const seed = Math.abs(club?.crestSeed ?? side);
  const colors = palette[seed % palette.length] ?? palette[0]!;
  return colors[side === 0 ? 0 : 1] ?? '#e7b84b';
}

function instructionName(key: string): string {
  const names: Record<string, string> = {
    possession_patience: 'Topa sahip olma sabrı', pass_length_bias: 'Pas uzunluğu',
    tempo_intent: 'Tempo', attack_width: 'Hücum genişliği', press_intensity: 'Pres yoğunluğu',
    defensive_line_height: 'Savunma çizgisi', attacking_commitment: 'Hücuma katılım',
    counterattack_intent: 'Kontra atak eğilimi', challenge_intensity: 'Mücadele sertliği',
  };
  return names[key] ?? key;
}

interface Fixture { id: string; homeClubId: string; awayClubId: string }
