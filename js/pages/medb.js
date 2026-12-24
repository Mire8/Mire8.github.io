import { $, ROOT } from '../kit.js';

// The demo is a whole React app, so it only loads when somebody starts it.
const box = $('#medb-demo'), start = $('#medb-start');
start.addEventListener('click', () => {
  const app = document.createElement('iframe'); app.title = box.getAttribute('aria-label'); app.src = `${ROOT}medb/app/index.html`;
  $('img', box).replaceWith(app); start.remove(); app.addEventListener('load', () => app.focus(), { once: true });
  box.scrollIntoView({ block: 'start', behavior: 'instant' });
});
