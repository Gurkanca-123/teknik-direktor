import { describe, expect, it } from 'vitest';
import { HIGHLIGHT_MS, highlightFor, newHighlights } from '../../src/ui/screens/live-highlight';
import type { MatchEvent } from '../../src/engine/match/types';

const event = (type: MatchEvent['type'], extra: Partial<MatchEvent> = {}): MatchEvent =>
  ({ minute: 10, seq: 0, type, team: 0, player: 3, ...extra });

describe('canlı maç saha vurguları', () => {
  it('şut, korner, penaltı ve gol vurgulanır; gol ile biten şut tekrar vurgulanmaz', () => {
    expect(highlightFor(event('goal'), 0)?.label).toBe('GOL!');
    expect(highlightFor(event('shot', { outcome: 'saved', x: 16, y: -4 }), 0))
      .toMatchObject({ kind: 'shot', label: 'ŞUT · KURTARIŞ', x: 16, y: -4 });
    expect(highlightFor(event('shot', { outcome: 'goal' }), 0)).toBeUndefined();
    expect(highlightFor(event('corner', { team: 1 }), 0)).toMatchObject({ kind: 'corner', team: 1 });
    expect(highlightFor(event('penalty_awarded'), 0)?.kind).toBe('penalty');
    expect(highlightFor(event('foul'), 0)).toBeUndefined();
  });

  it('yalnız yeni olaylardan vurgu üretir; gol vurgusu en uzun sürer', () => {
    const events = [event('shot', { outcome: 'off_target' }), event('foul'), event('corner'), event('goal')];
    expect(newHighlights(events, 2, 500).map((item) => item.kind)).toEqual(['corner', 'goal']);
    expect(newHighlights(events, 4, 500)).toHaveLength(0);
    expect(Math.max(...Object.values(HIGHLIGHT_MS))).toBe(HIGHLIGHT_MS.goal);
  });
});
