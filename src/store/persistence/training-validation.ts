function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function integer(value: unknown, min = 0, max = Number.MAX_SAFE_INTEGER): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;
}

export function validateTrainingState(career: Record<string, unknown>, playerIds: ReadonlySet<string>): void {
  const training = career.training;
  const focuses = ['attack', 'defense', 'physical', 'tactical', 'set-piece', 'balanced'];
  const intensities = ['low', 'normal', 'high'];
  const individualFocuses = ['technical', 'mental', 'physical', 'goalkeeping',
    'GK', 'DC', 'DL', 'DR', 'DM', 'MC', 'ML', 'MR', 'AMC', 'ST'];
  if (training !== undefined && (!isRecord(training)
    || !focuses.includes(String(training.focus)) || !intensities.includes(String(training.intensity))
    || !isRecord(training.individual)
    || Object.entries(training.individual).some(([id, value]) => !playerIds.has(id)
      || !individualFocuses.includes(String(value))))) throw new Error('Antrenman ayarı geçersiz.');
  const lastTick = career.lastTrainingTick;
  if (lastTick !== undefined && lastTick !== null && (!isRecord(lastTick)
    || !integer(lastTick.season, 1) || !integer(lastTick.week, 1, 46))) {
    throw new Error('Antrenman hafta işareti geçersiz.');
  }
  const news = career.news;
  if (news !== undefined && (!Array.isArray(news) || news.length > 10_000
    || news.some((item) => !isRecord(item) || typeof item.id !== 'string' || !item.id
      || typeof item.text !== 'string' || item.text.length < 1 || item.text.length > 240
      || !integer(item.season, 1) || !integer(item.week, 1, 46)
      || typeof item.read !== 'boolean' || typeof item.dismissed !== 'boolean'))
    || Array.isArray(news) && new Set(news.map((item) => isRecord(item) ? item.id : undefined)).size !== news.length) {
    throw new Error('Kariyer haberleri geçersiz.');
  }
}
