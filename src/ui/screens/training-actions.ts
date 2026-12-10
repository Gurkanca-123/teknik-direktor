import type { PersistedWorld } from '../../store/persistence';
import { saveTrainingSettings, setIndividualTraining, dismissCareerNews, markCareerNewsRead }
  from '../../store/commands/training';

export function bindTrainingActions(root: HTMLElement, getData: () => PersistedWorld | null,
  setData: (data: PersistedWorld) => void, render: () => void): void {
  root.querySelector('[data-save-training]')?.addEventListener('click', () => {
    const data = getData();
    if (!data) return;
    const result = saveTrainingSettings(data,
      root.querySelector<HTMLSelectElement>('#training-focus')?.value ?? '',
      root.querySelector<HTMLSelectElement>('#training-intensity')?.value ?? '');
    if (result.ok) setData(result.data);
    const status = root.querySelector<HTMLElement>('[data-training-status]');
    if (status) status.textContent = result.ok ? 'Antrenman ayarları kaydedildi.' : result.message;
    if (result.ok) render();
  });
  root.querySelectorAll<HTMLSelectElement>('[data-individual-focus]').forEach((select) => {
    select.addEventListener('change', () => {
      const data = getData();
      if (!data) return;
      const result = setIndividualTraining(data, select.dataset.individualFocus ?? '',
        (select.value || null) as Parameters<typeof setIndividualTraining>[2]);
      if (result.ok) { setData(result.data); render(); }
      else alert(result.message);
    });
  });
  root.querySelectorAll<HTMLButtonElement>('[data-news-dismiss], [data-news-read]').forEach((button) => {
    button.addEventListener('click', () => {
      const data = getData();
      if (!data) return;
      const id = button.dataset.newsDismiss ?? button.dataset.newsRead ?? '';
      const result = button.dataset.newsDismiss
        ? dismissCareerNews(data, id) : markCareerNewsRead(data, id);
      if (result.ok) { setData(result.data); render(); }
    });
  });
}
