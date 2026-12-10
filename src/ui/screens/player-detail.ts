import './player-detail.css';
import type { HiddenTraitKey, Player } from '../../data/generators/player';
import { hiddenTraitKeys } from '../../data/generators/player';
import type { PlayerHistoryPoint } from '../../sim/world/player-history';

/** Gizli özellikler sayı olarak gösterilmez; yalnız belirgin uçlar izlenim cümlesine dönüşür. */
const traitPhrases: Partial<Record<HiddenTraitKey, [high: string, low: string]>> = {
  professionalism: ['Antrenmana çok sıkı bağlı, örnek bir profesyonel.', 'Antrenman disiplini zaman zaman aksıyor.'],
  ambition: ['Kariyerinde yükselmeye çok hevesli.', 'Bulunduğu seviyeden memnun, hırsı sınırlı.'],
  consistency: ['Maçtan maça istikrarlı oynuyor.', 'Performansı haftadan haftaya dalgalanıyor.'],
  big_match_temperament: ['Büyük maçlarda öne çıkıyor.', 'Büyük maç baskısında sönükleşebiliyor.'],
  pressure_resilience: ['Baskı altında soğukkanlı kalıyor.', 'Baskı arttığında hata yapmaya yatkın.'],
  injury_proneness: ['Sakatlıklara yatkın görünüyor; yükü dikkatli yönet.', 'Bedeni dayanıklı, nadiren sakatlanıyor.'],
  openness_to_learning: ['Yeni şeyleri hızla öğreniyor.', 'Alışkanlıklarını değiştirmekte zorlanıyor.'],
  temperament: ['Sahada sakin ve kontrollü.', 'Sinirli anlarında kart görmeye yatkın.'],
  loyalty: ['Kulübüne bağlılığıyla biliniyor.', 'Daha iyi teklif gelirse ayrılmayı düşünebilir.'],
  adaptability: ['Yeni ortamlara kolay uyum sağlıyor.', 'Yeni ortamlara alışması zaman alıyor.'],
  competitiveness: ['Kaybetmeye tahammülü yok, rekabetçi.', 'Rekabetçi damarı zayıf.'],
  confidence_stability: ['Kötü bir maçtan sonra çabuk toparlanıyor.', 'Hata sonrası özgüveni çabuk düşüyor.'],
};

export const OUTSIDER_HINT = 'Karakteri hakkında yeterli gözlem yok; kadroya katılınca netleşir.';

export function traitHints(player: Pick<Player, 'hiddenTraits'>, limit = 3): string[] {
  const hints = hiddenTraitKeys.flatMap((key, index) => {
    const phrases = traitPhrases[key];
    const value = player.hiddenTraits[index] ?? 10;
    if (!phrases || (value < 16 && value > 5)) return [];
    return [{ text: value >= 16 ? phrases[0] : phrases[1], strength: Math.abs(value - 10.5) }];
  }).sort((a, b) => b.strength - a.strength || a.text.localeCompare(b.text, 'tr')).slice(0, limit);
  return hints.length ? hints.map((hint) => hint.text)
    : ['Belirgin bir karakter özelliği göze çarpmıyor; dengeli bir profil.'];
}

const series = [
  { key: 'overall', label: 'Genel', color: '#f5c542' },
  { key: 'technical', label: 'Teknik', color: '#4cc3ff' },
  { key: 'mental', label: 'Zihinsel', color: '#b48cff' },
  { key: 'physical', label: 'Fiziksel', color: '#5fd38d' },
] as const;

const pointLabel = (point: PlayerHistoryPoint) => `S${point.season} H${point.week}`;

export function developmentChart(points: readonly PlayerHistoryPoint[]): string {
  const legend = series.map((item) =>
    `<span><i style="background:${item.color}"></i>${item.label}</span>`).join('');
  if (points.length < 2) {
    const only = points[0];
    const now = only ? ` Şu an genel ${only.overall}/20.` : '';
    return `<div class="dev-chart empty" data-dev-chart data-dev-points="${points.length}">`
      + `<p>Grafik için en az iki haftalık veri gerekiyor; her hafta otomatik kaydedilir.${now}</p></div>`;
  }
  const values = points.flatMap((point) => series.map((item) => point[item.key]));
  const min = Math.max(0, Math.floor(Math.min(...values)) - 1);
  const max = Math.min(20, Math.ceil(Math.max(...values)) + 1);
  const width = 320; const height = 150; const pad = 22;
  const x = (index: number) => pad + index * (width - pad * 2) / (points.length - 1);
  const y = (value: number) => height - pad - (value - min) / Math.max(1, max - min) * (height - pad * 2);
  const lines = series.map((item) => `<polyline fill="none" stroke="${item.color}" `
    + `stroke-width="${item.key === 'overall' ? 3 : 1.6}" points="${points.map((point, index) =>
      `${x(index).toFixed(1)},${y(point[item.key]).toFixed(1)}`).join(' ')}"/>`).join('');
  const first = points[0]!; const last = points[points.length - 1]!;
  const delta = last.overall - first.overall;
  const trend = delta > 0 ? `+${delta} gelişti` : delta < 0 ? `${delta} geriledi` : 'yatay seyrediyor';
  return `<div class="dev-chart" data-dev-chart data-dev-points="${points.length}">`
    + `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Gelişim grafiği">`
    + `<line x1="${pad}" y1="${height - pad}" x2="${width - pad}" y2="${height - pad}" class="axis"/>`
    + `<text x="2" y="${y(max) + 4}">${max}</text><text x="2" y="${y(min) + 4}">${min}</text>`
    + `${lines}<text x="${pad}" y="${height - 4}">${pointLabel(first)}</text>`
    + `<text x="${width - pad}" y="${height - 4}" text-anchor="end">${pointLabel(last)}</text></svg>`
    + `<div class="dev-legend">${legend}</div>`
    + `<p class="dev-trend">Genel puan ${first.overall} → ${last.overall} (${trend}).</p></div>`;
}

export function ratingValues(player: Pick<Player, 'formHistory'>, count = 5): number[] {
  return Array.from(player.formHistory).filter((raw) => raw !== 0).slice(-count)
    .map((raw) => Math.round(Math.max(1, Math.min(10, 6 + raw / 20)) * 10) / 10);
}

export function ratingBars(player: Pick<Player, 'formHistory'>): string {
  const ratings = ratingValues(player);
  if (!ratings.length) return '<p data-rating-bars data-rating-count="0">Henüz maç notu yok.</p>';
  const tone = (value: number) => value >= 7.5 ? 'good' : value >= 6.3 ? 'mid' : 'bad';
  const bars = ratings.map((value, index) => `<div class="rating-col"><span class="rating-bar ${tone(value)}" `
    + `style="height:${Math.round(value * 10)}%"></span><b>${value.toLocaleString('tr-TR',
      { minimumFractionDigits: 1 })}</b><small>${index === ratings.length - 1 ? 'Son'
      : `-${ratings.length - 1 - index}`}</small></div>`).join('');
  return `<div class="rating-bars" data-rating-bars data-rating-count="${ratings.length}">${bars}</div>`;
}
