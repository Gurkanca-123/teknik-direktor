import { describe, expect, it } from 'vitest';
import { mergeFeed, quickTacticSheet, tacticFeedText } from '../../src/ui/screens/live-tactics';
import { createDefaultTacticPackage } from '../../src/sim/world/squad/tactics';
import type { LiveCommandRecord } from '../../src/engine/match/session';

describe('maç içi hızlı taktik', () => {
  const pkg = createDefaultTacticPackage('club', '4-4-2');
  it('hazır mentaliteler, 3 talimat ve değişiklik tek sayfada', () => {
    const html = quickTacticSheet(pkg, '<details data-testid="live-substitution"></details>');
    expect(html).toContain('data-live-preset="Hücum"');
    expect(html).toContain('data-live-preset="Savunma"');
    for (const key of ['attacking_commitment', 'press_intensity', 'defensive_line_height']) {
      expect(html).toContain(`data-live-seg="${key}"`);
    }
    expect(html).toContain('live-substitution');
  });
  it('taktik komutu maç akışında dakikasıyla görünür', () => {
    const command: LiveCommandRecord = { minute: 60.4, windowId: 'w', type: 'taktik', sequence: 1,
      parameters: { type: 'taktik', side: 0, tactics: { attacking_commitment: 1, press_intensity: 0.75,
        defensive_line_height: 0 } } };
    expect(tacticFeedText({ attacking_commitment: 1, press_intensity: 0.75, defensive_line_height: 0 }))
      .toBe('Taktik değişti: mentalite çok hücumcu, pres yoğun, çizgi çok derin');
    const feed = mergeFeed([{ minute: 30, html: '<li>a</li>' }, { minute: 70, html: '<li>b</li>' }], [command]);
    expect(feed.indexOf('<li>b</li>')).toBeLessThan(feed.indexOf('ev-tactic'));
    expect(feed.indexOf('ev-tactic')).toBeLessThan(feed.indexOf('<li>a</li>'));
    expect(feed).toContain("60' · Taktik değişti");
  });
});
