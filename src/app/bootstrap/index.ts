import { renderApp } from '../../ui/screens';
import { installPressFeedback } from '../../ui/press-feedback';
import '../../ui/screens/press-feedback.css';

const root = document.querySelector<HTMLElement>('#app');
if (!root) throw new Error('Uygulama kökü bulunamadı.');
renderApp(root);
installPressFeedback();
