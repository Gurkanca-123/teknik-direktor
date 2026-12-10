import type { PersistedWorld } from '../../store/persistence';

export function careerNewsMarkup(data: PersistedWorld, departureOnly = false): string {
  const news = (data.career?.news ?? []).filter((item) => !item.dismissed
    && (!departureOnly || item.text.includes('kadrodan ayrıldı')));
  return news.map((item) => `<article class="career-news ${item.read ? '' : 'unread'}" `
    + `data-news-id="${item.id}"><p>${item.text}</p><small>Sezon ${item.season} · Hafta ${item.week}</small>`
    + `${item.read ? '' : `<button data-news-read="${item.id}">Okundu</button>`}`
    + `<button data-news-dismiss="${item.id}">Kapat</button></article>`).join('');
}
