import { describe, expect, it } from 'vitest';
import { makeCareer } from '../world/match-world';
import { advanceCareerDay } from '../../src/store/commands/day-advance';
import { encodeWorld, decodeWorld, stableJson, checksum } from '../../src/store/persistence';
import { migrateExportPayload, migrateRecord } from '../../src/store/migrations';
import { recordPlayerHistory, PLAYER_HISTORY_LIMIT } from '../../src/sim/world/player-history';
import { developmentChart, ratingValues, traitHints } from '../../src/ui/screens/player-detail';
import { playerCardScreen } from '../../src/ui/screens/squad';
import { SCHEMA_VERSION } from '../../src/shared/constants';

function managed() {
  const data = makeCareer();
  const clubId = data.world.clubs[0]!.id;
  data.career = { ...data.career!, userClubId: clubId, calendarWeek: 1, dayOfWeek: 0 };
  return { data, clubId };
}

describe('oyuncu detay sayfası ve gelişim geçmişi', () => {
  it('haftalık tik kullanıcı kadrosu için gelişim noktası yazar, aynı haftayı tekrarlamaz', () => {
    const { data, clubId } = managed();
    let current = recordPlayerHistory(data, 1, 1);
    for (let day = 0; day < 7; day += 1) {
      const result = advanceCareerDay(current);
      if (!result.ok) throw new Error(result.code);
      current = result.data;
    }
    const own = current.players.find((player) => player.clubId === clubId)!;
    const points = current.career?.playerHistory?.[own.id] ?? [];
    expect(points.map((point) => point.week)).toEqual([1, 2]);
    expect(recordPlayerHistory(current, 1, 2)).toBe(current);
    const other = current.players.find((player) => player.clubId && player.clubId !== clubId)!;
    expect(current.career?.playerHistory?.[other.id]).toBeUndefined();
    expect(decodeWorld(encodeWorld(current)).career?.playerHistory?.[own.id]).toEqual(points);
  });

  it('geçmiş oyuncu başına sınırlıdır ve grafik iki noktadan sonra çizilir', () => {
    const { data, clubId } = managed();
    let current = data;
    for (let week = 0; week < PLAYER_HISTORY_LIMIT + 10; week += 1) {
      current = recordPlayerHistory(current, 1 + Math.floor(week / 46), week % 46);
    }
    const own = current.players.find((player) => player.clubId === clubId)!;
    const points = current.career!.playerHistory![own.id]!;
    expect(points).toHaveLength(PLAYER_HISTORY_LIMIT);
    expect(developmentChart(points.slice(0, 1))).toContain('data-dev-points="1"');
    expect(developmentChart(points.slice(0, 1))).not.toContain('<svg');
    const chart = developmentChart(points.slice(-6));
    expect(chart).toContain('<svg');
    expect(chart.match(/<polyline/g)).toHaveLength(4);
  });

  it('karakter ipuçları yalnız kendi oyuncusunda gizli özelliğe göre değişir, sayı göstermez', () => {
    const { data, clubId } = managed();
    const own = data.players.find((player) => player.clubId === clubId)!;
    const pro = { ...own, hiddenTraits: new Uint8Array(16).fill(10) };
    pro.hiddenTraits[4] = 20;
    expect(traitHints(pro)).toEqual(['Antrenmana çok sıkı bağlı, örnek bir profesyonel.']);
    expect(traitHints({ hiddenTraits: new Uint8Array(16).fill(10) })[0]).toContain('dengeli');
    const html = playerCardScreen(pro, '', 1, 1, [], clubId);
    expect(html).toContain('data-trait-hints');
    expect(html).toContain('örnek bir profesyonel');
    expect(html).not.toMatch(/professionalism|hiddenTraits/);
    const outsider = data.players.find((player) => player.clubId && player.clubId !== clubId)!;
    const changed = { ...outsider, hiddenTraits: new Uint8Array(16).fill(20) };
    expect(playerCardScreen(changed, '', 1, 1, [], clubId)).toBe(playerCardScreen(outsider, '', 1, 1, [], clubId));
  });

  it('son 5 maç notunu çubuk olarak gösterir', () => {
    const { data } = managed();
    const player = { ...data.players[0]!, formHistory: Int8Array.from([0, 0, 0, 0, -40, 0, 10, 20, 30, 40]) };
    expect(ratingValues(player)).toEqual([4, 6.5, 7, 7.5, 8]);
    const html = playerCardScreen(player);
    expect(html).toContain('data-rating-count="5"');
    expect(html.match(/class="rating-bar /g)).toHaveLength(5);
  });

  it('v11 kaydı v12 gelişim geçmişine göç eder', async () => {
    const { data, clubId } = managed();
    const { playerHistory: _drop, ...career } = data.career!;
    const legacy = { ...JSON.parse(encodeWorld(data)), career: { ...career } };
    delete legacy.career.playerHistory;
    const json = stableJson(legacy);
    const migrated = await migrateRecord({ slot: 1, schemaVersion: 11, json, hash: checksum(json), updatedAt: 0 });
    expect(SCHEMA_VERSION).toBe(12);
    expect(migrated.schemaVersion).toBe(12);
    const decoded = decodeWorld(migrated.json);
    const own = decoded.players.filter((player) => player.clubId === clubId);
    expect(Object.keys(decoded.career!.playerHistory!)).toHaveLength(own.length);
    expect(decoded.career!.playerHistory![own[0]!.id]![0]).toMatchObject({ season: 1, week: 1 });
    const exported = migrateExportPayload(legacy, 11);
    expect(exported.schemaVersion).toBe(12);
  });
});
