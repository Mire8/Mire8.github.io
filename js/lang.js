import { ROOT } from './kit.js';

// The page is written in English. Each file in lang/ pairs an English text with its translation,
// and anything that isn't in the file simply stays English.
export const LANGS = { en: ['English', 'EN'], am: ['አማርኛ', 'አማ'], ar: ['العربية', 'ع'], fr: ['Français', 'FR'], es: ['Español', 'ES'], zh: ['中文', '中'] };
const FONTS = { am: ['Ethiopic', 'ሀ'], ar: ['Arabic', 'ا'], zh: ['Chinese', '中'] };
const NAMES = ['aria-label', 'alt', 'title', 'placeholder', 'data-title', 'data-label'], SKIP = 'svg,script,style,noscript,canvas,.papers,.clock';
const root = document.documentElement, base = new URL('../lang/', import.meta.url), after = [];
let words = {};
export let lang = 'en';

export const t = (text, fill = {}) => (words[text] ?? text).replace(/\{(\w+)\}/g, (_, k) => fill[k]);
export const onLang = f => after.push(f);

// Remember every piece of English before anything on the page changes.
const pieces = [];
const whole = h => h.replace(/M-Pesa/g, '<span class="nb">M-Pesa</span>');
// Links inside a sentence are written as #page in the translations, wherever the site itself is living.
const near = h => h.replace(/href="([^"]+)"/g, (all, v) => { const u = new URL(v, document.baseURI).href; return u.startsWith(ROOT) ? `href="#${u.slice(ROOT.length).replace(/\/$/, '')}"` : all; });
const far = h => h.replace(/href="#([a-z]+)"/g, (_, id) => `href="${ROOT}${id}/"`);
function read(el) {
  if (el.matches(SKIP)) return;
  NAMES.forEach(a => { const en = el.getAttribute(a); if (en) pieces.push([en, v => el.setAttribute(a, v)]); });
  const texts = [...el.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim());
  // A sentence with a link or a bold word in it is translated in one go, so the word order can change.
  if (texts.length && el.children.length && !el.querySelector('svg,img,button,input,textarea,i')) {
    pieces.push([near(el.innerHTML.trim().replace(/<span class="nb">M-Pesa<\/span>/g, 'M-Pesa')), v => { el.innerHTML = whole(far(v)); }]); return;
  }
  // This one is split into words later on, so each part of it gets a holder that stays.
  if (el.matches('.words')) { texts.forEach(n => { const h = document.createElement('bdi'), en = n.textContent.trim(); h.textContent = en; n.replaceWith(' ', h, ' '); pieces.push([en, v => { h.textContent = v; }]); }); return; }
  texts.forEach(n => { const [, a, en, b] = /^(\s*)([\s\S]*?)(\s*)$/.exec(n.textContent); pieces.push([en, v => { n.textContent = a + (lang === 'en' ? v : v.replace(/M-Pesa/g, 'M-\u2060Pesa')) + b; }]); });
  [...el.children].forEach(read);
}
read(document.body);
export function learn(el) { const from = pieces.length; read(el); if (lang !== 'en') pieces.slice(from).forEach(([en, set]) => set(t(en))); }

async function fetchWords(code) {
  if (code === 'en') return {};
  const r = await fetch(new URL(`${code}.json`, base)); if (!r.ok) throw new Error(`No ${code}`); return r.json();
}
function put(code, next) {
  const was = lang; lang = code; words = next; root.lang = code; root.dir = code === 'ar' ? 'rtl' : 'ltr';
  if (was !== code) pieces.forEach(([en, set]) => set(t(en)));
  after.forEach(f => f());
}
const fonts = code => { const [name, sample] = FONTS[code] || []; return name && Promise.race([Promise.all([document.fonts.load(`880 40px "${name} Display"`, sample), document.fonts.load(`440 20px "${name} Text"`, sample)]).catch(() => {}), new Promise(r => setTimeout(r, 2500))]); };

// around() lets the page close its curtain while the words change.
export async function setLang(code, around = f => f()) {
  const next = await fetchWords(code); root.lang === code || await fonts(code);
  await around(() => put(code, next));
}
// ?lang=fr in the address wins, then what the visitor picked last time.
export async function firstLang(saved) {
  const code = [new URLSearchParams(location.search).get('lang'), saved].find(c => LANGS[c]) || 'en';
  if (code !== 'en') try { put(code, await fetchWords(code)); fonts(code); } catch { /* stays English */ }
  delete root.dataset.wait;
}
