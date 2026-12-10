import { describe, expect, it } from 'vitest';
import { dismissCareerNews, markCareerNewsRead, saveTrainingSettings, setIndividualTraining,
  tickTrainingWeek }
  from '../../src/store/commands';
import { makeCareer } from '../world/match-world';

describe('antrenman ve haber komutları', () => {
  it('takım ayarlarını doğrular ve yalnız kullanıcının oyuncusuna odak verir', () => {
    const data = makeCareer();
    const clubId = data.world.clubs[0]!.id;
    const player = data.players.find((item) => item.clubId === clubId)!;
    data.career = { ...data.career!, userClubId: clubId };
    const settings = saveTrainingSettings(data, 'physical', 'high');
    expect(settings.ok).toBe(true);
    if (!settings.ok) return;
    expect(settings.data.career?.training).toMatchObject({ focus: 'physical', intensity: 'high' });
    const individual = setIndividualTraining(settings.data, player.id, 'ST');
    expect(individual.ok && individual.data.career?.training?.individual[player.id]).toBe('ST');
    expect(setIndividualTraining(data, 'missing-player', 'technical')).toMatchObject({
      ok: false, code: 'OYUNCU_KULUBUNDE_DEGIL',
    });
    expect(saveTrainingSettings(data, 'cheat', 'high').ok).toBe(false);
  });

  it('haber okundu/kapatıldı işlemleri kimlikli ve yinelenebilir', () => {
    const data = makeCareer();
    data.career = { ...data.career!, news: [{ id: 'news-1', text: 'Bir oyuncu ayrıldı.',
      season: 1, week: 3, read: false, dismissed: false }] };
    const read = markCareerNewsRead(data, 'news-1');
    expect(read.ok).toBe(true);
    if (!read.ok) return;
    expect(read.data.career?.news?.[0]?.read).toBe(true);
    const repeatedRead = markCareerNewsRead(read.data, 'news-1');
    expect(repeatedRead.ok).toBe(true);
    if (repeatedRead.ok) expect(repeatedRead.data).toBe(read.data);
    const dismissed = dismissCareerNews(read.data, 'news-1');
    expect(dismissed.ok).toBe(true);
    if (!dismissed.ok) return;
    expect(dismissed.data.career?.news?.[0]?.dismissed).toBe(true);
    const repeatedDismiss = dismissCareerNews(dismissed.data, 'news-1');
    expect(repeatedDismiss.ok).toBe(true);
    if (repeatedDismiss.ok) expect(repeatedDismiss.data).toBe(dismissed.data);
  });

  it('haftalık tick komutu sezon/haftayı doğrular ve yinelenince değişiklik yapmaz', () => {
    const data = makeCareer();
    data.career = { ...data.career!, userClubId: data.world.clubs[0]!.id };
    const first = tickTrainingWeek(data, 1, 3);
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    const repeated = tickTrainingWeek(first.data, 1, 3);
    expect(repeated.ok).toBe(true);
    if (repeated.ok) expect(repeated.data).toBe(first.data);
    expect(tickTrainingWeek(data, 2, 3).ok).toBe(false);
  });
});
