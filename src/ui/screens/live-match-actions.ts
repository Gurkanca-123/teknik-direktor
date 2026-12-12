import { createFastSession } from '../../engine/match/session';
import type { LiveCommand } from '../../sim/world/match-day/live';
import { applyLiveCommand, advanceLive, finishLiveMatch } from '../../store/commands/match-day';
import type { PersistedWorld } from '../../store/persistence';
import { createDefaultTacticPackage } from '../../sim/world/squad/tactics';
import { mergeFeed } from './live-tactics';
import { bindQuickSheet } from './live-tactics-actions';
import { drawLivePitch } from './live-match';
import { playbackTarget, substitutionError, type PlaybackSpeed } from './live-playback';
import { celebrateGoal, HIGHLIGHT_MS, newHighlights, type Highlight } from './live-highlight';

interface LiveActionContext {
  root: HTMLElement;
  getData: () => PersistedWorld | null;
  setData: (data: PersistedWorld) => void;
  render: () => void;
  showResult: () => void;
}

let activeFrame = 0;

export function bindLiveMatchActions(context: LiveActionContext): void {
  const { root, getData, setData, render, showResult } = context;
  const canvas = root.querySelector<HTMLCanvasElement>('[data-testid="live-pitch"]');
  const initial = getData()?.career?.liveMatch;
  if (!canvas || !initial) return;
  if (activeFrame) cancelAnimationFrame(activeFrame);
  let paused = initial.playedMinute >= 45 && initial.playedMinute < 46;
  let halftime = paused;
  let speed: PlaybackSpeed = 1;
  let startTime = performance.now();
  let startMinute = initial.playedMinute;
  let lastMinute = initial.playedMinute;
  let lastDraw = 0;
  let highlights: Highlight[] = [];
  let seenEvents = sessionFor(initial).outputSoFar().events.length;
  const showHighlights = (events: readonly unknown[] | undefined, now: number): void => {
    if (!events) return;
    const fresh = newHighlights(events as Parameters<typeof newHighlights>[0], seenEvents, now);
    seenEvents = events.length;
    if (!fresh.length) return;
    highlights = [...highlights, ...fresh].slice(-3);
    canvas.dataset.highlight = fresh[fresh.length - 1]!.kind;
    if (fresh.some((item) => item.kind === 'goal')) celebrateGoal(root);
  };
  const setStatus = (message: string): void => {
    const status = root.querySelector<HTMLElement>('[data-live-error]');
    if (status) status.textContent = message;
  };
  const stop = (): void => {
    paused = true;
    const button = root.querySelector<HTMLButtonElement>('[data-live-pause]');
    if (button) { button.textContent = 'Devam et'; button.setAttribute('aria-pressed', 'true'); }
  };
  const apply = (command: LiveCommand): boolean => {
    const data = getData();
    if (!data) return false;
    stop();
    const result = applyLiveCommand(data, command);
    if (!result.ok) { setStatus(substitutionError(result.code)); return false; }
    setData(result.data);
    setStatus('Komut uygulandı. Devam etmek için oynat düğmesine bas.');
    const current = result.data.career?.liveMatch;
    if (current) {
      lastMinute = current.playedMinute;
      startMinute = current.playedMinute;
      startTime = performance.now();
      drawLivePitch(canvas, result.data, current);
    }
    updateMatchDisplay(root, result.data);
    return true;
  };
  root.querySelector('[data-live-pause]')?.addEventListener('click', (event) => {
    paused = !paused;
    const button = event.currentTarget as HTMLButtonElement;
    button.textContent = paused ? 'Devam et' : 'Duraklat';
    button.setAttribute('aria-pressed', String(paused));
    if (!paused) { startMinute = lastMinute; startTime = performance.now(); }
  });
  root.querySelectorAll<HTMLButtonElement>('[data-live-speed]').forEach((button) => {
    button.addEventListener('click', () => {
      speed = Number(button.dataset.liveSpeed) as PlaybackSpeed;
      root.querySelectorAll('[data-live-speed]').forEach((item) => item.setAttribute('aria-pressed',
        String(item === button)));
      startMinute = lastMinute; startTime = performance.now();
    });
  });
  root.querySelector('[data-live-skip]')?.addEventListener('click', () => {
    const data = getData();
    if (!data) return;
    stop();
    const advanced = advanceLive(data, 'end');
    if (!advanced.ok) { setStatus(advanced.message); return; }
    setData(advanced.data);
    const result = finishLiveMatch(advanced.data);
    if (!result.ok) { setStatus(result.message); return; }
    setData(result.data);
    showResult();
    render();
  });
  root.querySelector('[data-live-apply-tactic]')?.addEventListener('click', () => {
    const data = getData();
    const state = data?.career?.liveMatch;
    if (!data || !state) return;
    const clubId = state.userSide === 0 ? state.input.homeTeam.teamId : state.input.awayTeam.teamId;
    const current = data.tacticalPackages?.[clubId]
      ?? createDefaultTacticPackage(clubId, data.squadSelections?.[clubId]?.formation ?? '4-4-2');
    const instructions = { ...current.instructions };
    root.querySelectorAll<HTMLInputElement>('[data-live-instruction]').forEach((input) => {
      const key = input.dataset.liveInstruction as keyof typeof instructions;
      const setting = instructions[key];
      if (!setting) return;
      const raw = Number(input.value);
      instructions[key] = { raw, value: key === 'pass_length_bias' ? (raw - 50) / 50 : raw / 100 };
    });
    const command: LiveCommand = { type: 'taktik', package: { ...current,
      attackPlan: (root.querySelector<HTMLSelectElement>('[data-live-attack]')?.value
        ?? current.attackPlan) as typeof current.attackPlan,
      defencePlan: (root.querySelector<HTMLSelectElement>('[data-live-defence]')?.value
        ?? current.defencePlan) as typeof current.defencePlan,
      instructions } };
    apply(command);
  });
  const currentPackage = () => {
    const data = getData();
    const state = data?.career?.liveMatch;
    if (!data || !state) return undefined;
    const clubId = state.userSide === 0 ? state.input.homeTeam.teamId : state.input.awayTeam.teamId;
    return data.tacticalPackages?.[clubId]
      ?? createDefaultTacticPackage(clubId, data.squadSelections?.[clubId]?.formation ?? '4-4-2');
  };
  bindQuickSheet(root, currentPackage, (pkg) => {
    const wasPlaying = !paused;
    const ok = apply({ type: 'taktik', package: pkg });
    if (ok && wasPlaying) root.querySelector<HTMLButtonElement>('[data-live-pause]')?.click();
    if (ok) setStatus('Taktik anında uygulandı.');
    return ok;
  });
  root.querySelector('[data-live-substitute]')?.addEventListener('click', () => {
    const outPlayerId = root.querySelector<HTMLSelectElement>('[data-sub-out]')?.value ?? '';
    const inPlayerId = root.querySelector<HTMLSelectElement>('[data-sub-in]')?.value ?? '';
    apply({ type: 'oyuncu-degisikligi', outPlayerId, inPlayerId });
  });
  root.querySelector('[data-halftime-resume]')?.addEventListener('click', () => {
    paused = false; startMinute = lastMinute; startTime = performance.now();
    const panel = root.querySelector<HTMLElement>('[data-halftime]');
    if (panel) panel.hidden = true;
    const button = root.querySelector<HTMLElement>('[data-live-pause]');
    if (button) { button.textContent = 'Duraklat'; button.setAttribute('aria-pressed', 'false'); }
  });
  const loop = (time: number): void => {
    if (!canvas.isConnected) return;
    const data = getData();
    const state = data?.career?.liveMatch;
    if (!data || !state) return;
    const visualMinute = paused ? state.playedMinute
      : Math.min(90, startMinute + (time - startTime) * speed / 1000);
    if (time - lastDraw >= 16) {
      highlights = highlights.filter((item) => time - item.started < HIGHLIGHT_MS[item.kind]);
      drawLivePitch(canvas, data, state, visualMinute * 600, highlights, time);
      lastDraw = time;
    }
    if (!paused) {
      let target = playbackTarget(startMinute, time - startTime, speed);
      if (lastMinute < 45) target = Math.min(45, target);
      if (target > lastMinute) {
        const advanced = advanceLive(data, target >= 90 ? 'end' : target);
        if (advanced.ok) {
          setData(advanced.data);
          const nextMinute = advanced.data.career?.liveMatch?.playedMinute ?? target;
          lastMinute = nextMinute;
          startMinute = nextMinute;
          startTime = time;
          showHighlights(updateMatchDisplay(root, advanced.data), time);
          if (nextMinute >= 45 && !halftime) {
            halftime = true; stop();
            const panel = root.querySelector<HTMLElement>('[data-halftime]');
            if (panel) { panel.hidden = false; panel.scrollIntoView?.({ block: 'nearest' }); }
            const text = root.querySelector<HTMLElement>('[data-halftime-score]');
            const match = advanced.data.career?.liveMatch;
            if (text && match) {
              const session = sessionFor(match);
              const score = session.outputSoFar().score;
              text.textContent = `Devre skoru ${score.home}–${score.away} · ${Math.floor(nextMinute)}'`;
            }
          } else if (nextMinute >= 90) {
            const result = finishLiveMatch(advanced.data);
            if (result.ok) { setData(result.data); showResult(); render(); return; }
          }
        }
      }
    }
    activeFrame = requestAnimationFrame(loop);
  };
  updateSubstitutionStatus(root, initial);
  const tactics = getData()?.tacticalPackages?.[initial.userSide === 0
    ? initial.input.homeTeam.teamId : initial.input.awayTeam.teamId];
  if (tactics) {
    const attack = root.querySelector<HTMLSelectElement>('[data-live-attack]');
    const defence = root.querySelector<HTMLSelectElement>('[data-live-defence]');
    if (attack) attack.value = tactics.attackPlan;
    if (defence) defence.value = tactics.defencePlan;
    root.querySelectorAll<HTMLInputElement>('[data-live-instruction]').forEach((input) => {
      const setting = tactics.instructions[input.dataset.liveInstruction as keyof typeof tactics.instructions];
      if (setting) input.value = String(setting.raw);
    });
  }
  activeFrame = requestAnimationFrame(loop);
}

function sessionFor(
  state: NonNullable<PersistedWorld['career']>['liveMatch'] & {},
): ReturnType<typeof createFastSession> {
  const session = createFastSession(state.input, { manualSubsFor: state.userSide });
  for (const command of state.commands) {
    session.advanceToWindow(command.windowId);
    session.applyCommand(command.parameters as Parameters<typeof session.applyCommand>[0]);
  }
  session.advanceTo(state.playedMinute);
  return session;
}

function updateMatchDisplay(root: HTMLElement, data: PersistedWorld) {
  const state = data.career?.liveMatch;
  if (!state) return undefined;
  const output = sessionFor(state).outputSoFar();
  updateSubstitutionStatus(root, state);
  const score = root.querySelector<HTMLElement>('[data-testid="live-score"]');
  const minute = root.querySelector<HTMLElement>('[data-testid="live-minute"]');
  if (score) score.textContent = `${output.score.home} – ${output.score.away}`;
  if (minute) minute.textContent = `${Math.floor(state.playedMinute)}'`;
  const events = root.querySelector<HTMLOListElement>('[data-testid="live-events"]');
  if (events) events.innerHTML = mergeFeed(output.events.slice(-12).map((event) => ({
    minute: event.minute, html: (() => {
    const team = event.team === 0 ? state.input.homeTeam : state.input.awayTeam;
    const id = event.player >= 0 ? team.lineup[event.player]?.player.playerId
      ?? team.substitutes?.[event.player - 11]?.playerId : undefined;
    const player = data.players.find((item) => item.id === id);
    const name = player ? ` · ${player.givenName} ${player.familyName}` : '';
    const label: Record<string, string> = {
      goal: 'Gol', shot: 'Şut', foul: 'Faul', yellow: 'Sarı kart', red: 'Kırmızı kart',
      substitution: 'Oyuncu değişikliği', injury: 'Sakatlık', half_time: 'Devre arası',
      full_time: 'Maç sonu', corner: 'Korner', offside: 'Ofsayt', penalty_awarded: 'Penaltı',
    };
    return `<li class="ev-${event.type}">${event.minute}' · ${label[event.type] ?? 'Maç olayı'}${name}</li>`;
  })() })), state.commands);
  return output.events;
}

function updateSubstitutionStatus(
  root: HTMLElement,
  state: NonNullable<PersistedWorld['career']>['liveMatch'] & {},
): void {
  const pause = sessionFor(state).pause();
  const substitutions = root.querySelector<HTMLElement>('[data-sub-count]');
  const windows = root.querySelector<HTMLElement>('[data-window-count]');
  const usedWindows = new Set(state.commands.filter((record) => record.type === 'oyuncu-degisikligi'
    && record.windowId !== 'devre-arasi').map((record) => record.windowId));
  if (substitutions) substitutions.textContent = String(pause?.substitutionsLeft[state.userSide] ?? 0);
  if (windows) windows.textContent = String(Math.max(0, 3 - usedWindows.size));
}
