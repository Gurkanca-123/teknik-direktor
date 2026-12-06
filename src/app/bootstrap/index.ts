import { renderApp } from '../../ui/screens';
const root = document.querySelector<HTMLElement>('#app');
if (!root) throw new Error('Uygulama kökü bulunamadı.');
renderApp(root);
