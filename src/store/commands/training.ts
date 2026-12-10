import type { PersistedWorld } from '../persistence';
import { DEFAULT_TRAINING, type IndividualFocus, type TrainingFocus, type TrainingIntensity }
  from '../../sim/world/training/types';
import { tickTraining } from '../../sim/world/training';

export type TrainingCommandResult = { ok: true; data: PersistedWorld }
  | { ok: false; code: string; message: string };

function fail(code: string, message: string): TrainingCommandResult { return { ok: false, code, message }; }

function validFocus(value: string): value is TrainingFocus {
  return ['attack', 'defense', 'physical', 'tactical', 'set-piece', 'balanced'].includes(value);
}

function validIntensity(value: string): value is TrainingIntensity {
  return ['low', 'normal', 'high'].includes(value);
}

function careerReady(data: PersistedWorld): TrainingCommandResult | undefined {
  if (!data.career?.userClubId) return fail('KARIYER_YOK', 'Önce yöneteceğin kulübü seç.');
  if (data.career.liveMatch) return fail('CANLI_MAC_SURUYOR', 'Canlı maç sırasında antrenman değiştirilemez.');
}

export function saveTrainingSettings(data: PersistedWorld, focus: string,
  intensity: string): TrainingCommandResult {
  const problem = careerReady(data);
  if (problem) return problem;
  if (!validFocus(focus) || !validIntensity(intensity)) {
    return fail('ANTRENMAN_AYARI_GECERSIZ', 'Takım antrenman ayarı geçersiz.');
  }
  const training = data.career!.training ?? { ...DEFAULT_TRAINING, individual: {} };
  return { ok: true, data: { ...data, career: { ...data.career!,
    training: { ...training, focus, intensity } } } };
}

export function setIndividualTraining(data: PersistedWorld, playerId: string,
  focus: IndividualFocus | null): TrainingCommandResult {
  const problem = careerReady(data);
  if (problem) return problem;
  const player = data.players.find((item) => item.id === playerId);
  if (!player || player.clubId !== data.career!.userClubId) {
    return fail('OYUNCU_KULUBUNDE_DEGIL', 'Yalnızca kulübündeki oyuncuya bireysel odak verebilirsin.');
  }
  const allowed = ['technical', 'mental', 'physical', 'goalkeeping',
    'GK', 'DC', 'DL', 'DR', 'DM', 'MC', 'ML', 'MR', 'AMC', 'ST'];
  if (focus !== null && !allowed.includes(focus)) {
    return fail('BIREYSEL_ODAK_GECERSIZ', 'Bireysel antrenman odağı geçersiz.');
  }
  const current = data.career!.training ?? { ...DEFAULT_TRAINING, individual: {} };
  const individual = { ...current.individual };
  if (focus === null) delete individual[playerId];
  else individual[playerId] = focus;
  return { ok: true, data: { ...data, career: { ...data.career!,
    training: { ...current, individual } } } };
}

export function tickTrainingWeek(data: PersistedWorld, season: number, week: number): TrainingCommandResult {
  const problem = careerReady(data);
  if (problem) return problem;
  if (!Number.isInteger(season) || season !== data.career!.season
    || !Number.isInteger(week) || week < 1 || week > 46) {
    return fail('ANTRENMAN_HAFTASI_GECERSIZ', 'Antrenman sezonu veya haftası geçersiz.');
  }
  return { ok: true, data: tickTraining(data, season, week) };
}

function updateNews(data: PersistedWorld, id: string, field: 'read' | 'dismissed'): TrainingCommandResult {
  if (!data.career) return fail('KARIYER_YOK', 'Kariyer bulunamadı.');
  const news = data.career.news ?? [];
  if (!news.some((item) => item.id === id)) return fail('HABER_BULUNAMADI', 'Haber bulunamadı.');
  if (news.find((item) => item.id === id)?.[field]) return { ok: true, data };
  return { ok: true, data: { ...data, career: { ...data.career,
    news: news.map((item) => item.id === id ? { ...item, [field]: true } : item) } } };
}

export function markCareerNewsRead(data: PersistedWorld, id: string): TrainingCommandResult {
  return updateNews(data, id, 'read');
}

export function dismissCareerNews(data: PersistedWorld, id: string): TrainingCommandResult {
  return updateNews(data, id, 'dismissed');
}
