import { $ } from '../kit.js';
import { lang, onLang } from '../lang.js';

// The model runs in its own frame and says how tall it is.
addEventListener('message', e => { const f = $('iframe.bench'); if (e.source === f?.contentWindow && e.data?.bench > 200) f.style.height = `${Math.ceil(e.data.bench)}px`; });
onLang(() => { const f = $('iframe.bench'), src = new URL(f.src); if (src.searchParams.get('lang') === lang) return; src.searchParams.set('lang', lang); f.src = src.href; });
