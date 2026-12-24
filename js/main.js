import { $, $$, calm, wait, root, body, ROOT, keep, addis } from './kit.js';
import { LANGS, lang, t, onLang, setLang, firstLang, learn } from './lang.js';
import { PLACES, WORK, VIEWS } from './places.js?v=4';

// Every page is its own file. Moving around fetches the next one and swaps it in, so the address in the bar
// always opens the same page again. Links are made absolute first, because the address changes underneath them.
const absolute = (el, base) => {
  $$('[href],[src],[srcset],[data-src],[data-file]', el).forEach(e => {
    for (const a of ['href', 'src', 'data-src', 'data-file']) { const v = e.getAttribute(a); if (v && !/^(#|data:)/.test(v)) e.setAttribute(a, new URL(v, base).href); }
    const set = e.getAttribute('srcset'); if (set) e.setAttribute('srcset', set.split(', ').map(s => { const [u, w] = s.split(' '); return `${new URL(u, base).href} ${w}`; }).join(', '));
  });
};
absolute(body, location.href);
await firstLang(keep.get('lang'));

const pages = $('#pages'), HOME = 'Mihretab Melak, Flutter and Odoo developer in Addis Ababa';
const titleOf = id => { const p = PLACES.find(x => x.id === id); return !p ? t(HOME) : lang === 'en' ? p.title : `${t(p.name)}, Mihretab Melak`; };
let stage = null, page = $('.page')?.id.slice(2) || null, busy = false, pending = null, lastView = 'work';

// ---------- theme ----------
const themeBtn = $('#theme'); let painted = '';
function paint(theme) {
  painted = theme; if (root.dataset.theme !== theme) root.dataset.theme = theme;
  themeBtn.setAttribute('aria-label', t(theme === 'dark' ? 'Day mode' : 'Night mode'));
  $('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--bg').trim(); stage?.theme();
}
paint(root.dataset.theme);
new MutationObserver(() => { if (root.dataset.theme !== painted) paint(root.dataset.theme === 'light' ? 'light' : 'dark'); }).observe(root, { attributeFilter: ['data-theme'] });
themeBtn.addEventListener('click', () => { const next = root.dataset.theme === 'dark' ? 'light' : 'dark'; keep.set('theme', next); paint(next); });

// ---------- clock ----------
function ahead() { // How far away is Addis? It never changes its clocks, so only the visitor's side can move.
  const all = $$('.ahead'); if (!all.length) return;
  const d = 3 + new Date().getTimezoneOffset() / 60, time = new Intl.NumberFormat(`${lang}-u-nu-latn`, { style: 'unit', unit: 'hour', unitDisplay: 'long' }).format(Math.abs(d));
  all.forEach(e => { e.textContent = d ? t(d > 0 ? ', {time} ahead of you' : ', {time} behind you', { time }) : t(', same as where you are'); });
}
function tick() {
  const now = addis();
  $$('.clock').forEach(e => { e.textContent = now; });
  $$('.clock-et').forEach(e => { e.textContent = `${(+now.slice(0, 2) + 5) % 12 + 1}:${now.slice(3)}`; }); // the Ethiopian day starts at sunrise, six hours later
}
ahead(); tick(); setInterval(tick, 15000);

// ---------- language ----------
const langBtn = $('#lang'), langList = $('#lang-list');
const openLangs = on => { langList.hidden = !on; langBtn.setAttribute('aria-expanded', on); };
langList.append(...Object.entries(LANGS).map(([code, [name]]) => {
  const b = document.createElement('button'); b.type = 'button'; b.lang = code; b.textContent = name;
  b.addEventListener('click', async () => {
    openLangs(false); langBtn.focus(); if (code === lang || busy) return; busy = true;
    try {
      await setLang(code, weave); keep.set('lang', code);
      const u = new URL(location.href); code === 'en' ? u.searchParams.delete('lang') : u.searchParams.set('lang', code);
      try { history.replaceState(null, '', u); } catch { /* some embedded windows block this */ }
    } catch (err) { console.warn('That language did not load.', err); }
    finally { free(); }
  });
  return b;
}));
langBtn.addEventListener('click', () => openLangs(langList.hidden));
document.addEventListener('pointerdown', e => { if (!e.target.closest('.langs')) openLangs(false); });
$('.langs').addEventListener('focusout', e => { if (e.relatedTarget && !$('.langs').contains(e.relatedTarget)) openLangs(false); });
function showLang() {
  langBtn.setAttribute('aria-label', `${t('Language')}: ${LANGS[lang][0]}`);
  [...langList.children].forEach(b => b.setAttribute('aria-pressed', b.lang === lang));
}
showLang();
onLang(() => { showLang(); paint(root.dataset.theme); ahead(); tick(); document.title = titleOf(page); $$('.page').forEach(p => { delete p.dataset.ready; words(p); }); if (page) reveal($(`#p-${page}`)); stage?.speak(); });

// ---------- pages ----------
const IDS = new Set(PLACES.map(p => p.id));
// Where does an address lead? Older links used #tarik or #cv-odoo on the first page, and those keep working.
function parse(url) {
  const u = new URL(url), base = new URL(ROOT); if (u.origin !== base.origin || !u.pathname.startsWith(base.pathname)) return null;
  const seg = u.pathname.slice(base.pathname.length).replace(/index\.html$/, '').replace(/\/$/, ''), hash = decodeURIComponent(u.hash.slice(1));
  if (IDS.has(seg)) return { id: seg, url: u.href };
  if (seg) return null;
  const [, id, sheet] = /^([a-z]+)(?:-(\w+))?$/.exec(hash) || [];
  if (IDS.has(id)) return { id, old: true, url: `${ROOT}${id}/${sheet ? `#${sheet}` : ''}` };
  if (hash === 'grid' || hash === 'list') return { view: 'work', old: true, url: `${ROOT}#work` }; // two views the site used to have
  return { view: VIEWS[hash] ? hash : 'home', url: u.href };
}

const tidy = to => { if (to.old) try { history.replaceState(null, '', to.url); } catch { /* some embedded windows block this */ } };

// Working models and forms only load on their own page.
const EXTRA = ['payments', 'odoo', 'certificates', 'medb', 'profile', 'contact', 'cv'];
const extra = id => { if (EXTRA.includes(id)) import(`./pages/${id}.js`).catch(err => console.warn('That part did not load.', err)); };
const files = new Map();
function fetchPage(id) {
  if (!files.has(id)) files.set(id, fetch(`${ROOT}${id}/index.html`).then(r => { if (!r.ok) throw new Error(`No ${id}`); return r.text(); }).catch(err => { files.delete(id); throw err; }));
  return files.get(id);
}
// The front page only carries its own styles. The rest comes with the first page somebody opens, without the fonts, which are there already.
let styles = $('link[rel=stylesheet]') && Promise.resolve();
const dress = () => styles ||= fetch(`${ROOT}css/style.css`).then(r => { if (!r.ok) throw new Error('No styles'); return r.text(); }).then(css => {
  const s = document.createElement('style'); s.textContent = css.replace(/@font-face\{[^}]*\}/g, '').replaceAll('../', ROOT); document.head.append(s);
}).catch(err => { styles = null; throw err; });
async function bring(id) {
  const here = $(`#p-${id}`); if (here) return here;
  const [html] = await Promise.all([fetchPage(id), dress()]), el = document.adoptNode($('.page', new DOMParser().parseFromString(html, 'text/html')));
  absolute(el, `${ROOT}${id}/`); el.hidden = true; pages.append(el); learn(el); words(el); tick(); ahead(); frame(el); extra(id);
  const cover = $('.cover', el), w = WORK.find(x => x.id === id); if (cover && w) cover.style.background = `url("${w.thumb}") ${w.at} / cover`; // loaded already, so a slow connection never shows an empty cover
  return el;
}
const frame = el => $$('iframe[data-src]', el).forEach(f => { f.src = `${f.dataset.src}?lang=${lang}`; });

const curtain = $('#curtain'), strips = innerWidth < 761 ? 11 : 23;
curtain.innerHTML = '<i></i>'.repeat(strips);
async function weave(swap) {
  if (calm || document.hidden) { await swap(); return; }
  curtain.classList.add('on'); const bars = [...curtain.children], o = i => 150 * Math.abs(Math.sin(i * 12.9898));
  const run = (a, b, side) => Promise.all(bars.map((el, i) => { el.style.transformOrigin = (i % 2 ? side : !side) ? 'top' : 'bottom'; return el.animate([{ transform: `scaleY(${a})` }, { transform: `scaleY(${b})` }], { duration: 400, delay: o(i), easing: 'cubic-bezier(.7,0,.2,1)', fill: 'both' }).finished; }));
  try { await run(0, 1, true); await swap(); await wait(30); await run(1, 0, false); } finally { curtain.classList.remove('on'); }
}
const bar = () => $('header.bar').offsetHeight, coverBox = () => [bar(), innerWidth < 761 ? Math.max(250, innerWidth * .62) : innerHeight * .72];
// The picture at the end of a page grows until it is the cover of the next one.
async function grow(pic, el, at) {
  const r = pic.getBoundingClientRect(), [top, h] = coverBox(), veil = document.createElement('div'), copy = new Image();
  const box = (x, y, w, tall, borderRadius) => ({ left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${tall}px`, borderRadius });
  const from = box(r.left, r.top, r.width, r.height, '.75rem'), full = box(0, top, innerWidth, h, '0');
  copy.src = pic.currentSrc; copy.alt = ''; Object.assign(copy.style, from, { objectPosition: at });
  veil.className = 'veil'; veil.append(copy); body.append(veil); await copy.decode().catch(() => {}); const hide = on => [pic, pic.nextElementSibling].forEach(e => { e.style.visibility = on ? 'hidden' : ''; }); hide(true);
  veil.animate([{ backgroundColor: 'transparent' }, { backgroundColor: getComputedStyle(root).getPropertyValue('--bg').trim() }], { duration: 480, fill: 'forwards' });
  await copy.animate([from, full], { duration: 720, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' }).finished;
  show(el); hide(false); await wait(40); await veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }).finished; veil.remove();
}
function show(el) {
  $$('.page').forEach(p => { p.hidden = p !== el; }); page = el ? el.id.slice(2) : null; body.classList.toggle('paged', !!el); stage?.cover(!!el);
  document.title = titleOf(page); $('link[rel=canonical]').href = page ? `${ROOT}${page}/` : ROOT; if (!el) return;
  el.scrollTop = 0; el.tabIndex = -1; el.focus({ preventScroll: true }); reveal(el); el.dispatchEvent(new Event('show'));
  const next = $('.next', el); if (next && !navigator.connection?.saveData) setTimeout(() => fetchPage(parse(next.href).id).catch(() => {}), 1200);
}

const free = () => { busy = false; if (pending) { const p = pending; pending = null; route(...p); } };
export async function go(url, how = {}) {
  const to = parse(url); if (!to) { location.assign(url); return; }
  if (to.view && !stage) { location.assign(to.url); return; } // the first screen only lives in the first file
  if (to.url !== location.href) try { history.pushState(null, '', to.url); } catch { /* some embedded windows block this */ }
  await route(to, how);
}
async function route(to, how = {}) {
  if (busy) { pending = [to, how]; return; }
  if (to.id === page && to.id) { $(`#p-${page}`).dispatchEvent(new Event('show')); return; }
  busy = true;
  try {
    if (to.id) {
      const work = WORK.findIndex(w => w.id === to.id), coming = bring(to.id); coming.catch(() => {});
      if (!page && work >= 0 && stage && !calm && !document.hidden && await stage.fly(work, coverBox(), how.at)) { show(await coming); stage.rest(); }
      else if (page && work >= 0 && how.pic?.naturalWidth && !calm) await grow(how.pic, await coming, WORK[work].at);
      else await weave(async () => { show(await coming); stage?.leave(); });
      if (how.about) $$('[name=about]').forEach(i => { i.checked = i.value === how.about; });
    } else {
      if (to.view !== 'home') lastView = to.view;
      const was = WORK.findIndex(w => w.id === page), el = page && $(`#p-${page}`);
      if (page && !(was >= 0 && el.scrollTop < innerHeight * .25 && !calm && await stage.land(was, to.view, coverBox(), () => show(null)))) await weave(() => { show(null); stage.look(to.view, true); });
      else stage.look(to.view);
    }
  } catch (err) { console.warn('That page did not load here, opening it directly.', err); location.assign(to.url); }
  finally { free(); }
}
const back = () => go(`${ROOT}#${lastView}`);
// The scene may still be loading, so this tries again until there is something to land on.
function skipTo(link, left = 40) {
  const to = stage.gl ? $('#now-open') : $('#rows a'); to.focus();
  if (left && [link, body].includes(document.activeElement)) setTimeout(() => skipTo(link, left - 1), 250);
}
$('#close').addEventListener('click', back);
addEventListener('popstate', () => { const to = parse(location.href); if (!to) return; tidy(to); if (to.view && !stage) location.reload(); else route(to); });
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]'); if (!a || a.target || a.hasAttribute('download') || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (a.matches('.skip')) { e.preventDefault(); if (stage) { go(`${ROOT}#work`); setTimeout(() => skipTo(a), 600); } else $('.page').focus(); return; }
  if (!parse(a.href)) return; e.preventDefault(); if ($('#menu').open) closeMenu();
  go(a.href, { pic: a.matches('.next') ? $('img', a) : null, about: a.dataset.about });
});
// Start fetching a page as soon as someone points at its link.
['pointerover', 'focusin', 'touchstart'].forEach(n => document.addEventListener(n, e => { const a = e.target.closest?.('a[href]'), to = a && !a.target && parse(a.href); if (to?.id && to.id !== page) fetchPage(to.id).catch(() => {}); }, { passive: true }));
addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); menu.open ? closeMenu() : openMenu(); return; }
  if (menu.open || /INPUT|TEXTAREA/.test(document.activeElement?.tagName) || e.key !== 'Escape') return;
  if (!langList.hidden) { openLangs(false); langBtn.focus(); } else if (page) back(); else if (stage?.view !== 'hero') go(ROOT);
});

// ---------- text that sharpens as you read ----------
function words(el) { $$('.words bdi', el).forEach(p => { [...p.childNodes].forEach(n => { if (n.nodeType !== 3) return; const f = document.createDocumentFragment(); n.textContent.split(lang === 'zh' ? '' : /(\s+)/).forEach(w => { if (!w.trim()) { f.append(w); return; } const s = document.createElement('span'); s.textContent = w; f.append(s); }); n.replaceWith(f); }); }); }
function reveal(el) {
  const all = $$('.words span', el); if (!all.length || el.dataset.ready) return; el.dataset.ready = 1; if (calm) return;
  const box = all[0].parentElement, step = () => { const r = box.getBoundingClientRect(), k = Math.max(.55, (innerHeight * .95 - r.top) / (r.height + innerHeight * .1)); all.forEach((w, i) => { if (i / all.length < k) setTimeout(() => w.classList.add('in'), Math.min(i * 28, 900)); }); if (k >= 1) el.removeEventListener('scroll', step); };
  el.addEventListener('scroll', step, { passive: true }); setTimeout(step, 60); setTimeout(() => all.forEach(w => w.classList.add('in')), 3500);
}
document.addEventListener('click', e => { const b = e.target.closest('[data-to^="#"]'); if (b) $(b.dataset.to).scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' }); });

// ---------- menu, which is also the search ----------
const menu = $('#menu'), find = $('#find'), links = $('#links'), plain = [...links.children];
const FINDS = [...PLACES.map(p => [p.name, `${ROOT}${p.id}/`, p.words]), ['CV for Flutter jobs', `${ROOT}cv/#flutter`, 'resume print pdf'], ['CV for Odoo jobs', `${ROOT}cv/#odoo`, 'resume print pdf'], ['Spiral', `${ROOT}#work`, 'work'], ['Slider', `${ROOT}#slider`, 'work'], ['GitHub', 'https://github.com/Mire8', 'code'], ['LinkedIn', 'https://www.linkedin.com/in/mihretabm', ''], ['Odoo profile', 'https://www.odoo.com/profile/user/9392843', 'certificate']];
let sel = 0;
function search() {
  const q = find.value.trim().toLowerCase(); links.classList.toggle('found', !!q); $('#none').hidden = true; if (!q) { links.replaceChildren(...plain); return; }
  const hits = FINDS.map(([n, h, more]) => [t(n), h, `${t(n)} ${n} ${t(more)} ${more}`.toLowerCase()]).filter(p => p[2].includes(q)).sort((a, b) => b[0].toLowerCase().startsWith(q) - a[0].toLowerCase().startsWith(q)).slice(0, 6); sel = 0;
  links.replaceChildren(...hits.map(([n, h], i) => { const li = document.createElement('li'), a = document.createElement('a'); a.href = h; a.textContent = n; if (!h.startsWith(ROOT)) { a.target = '_blank'; a.rel = 'noopener'; } a.classList.toggle('sel', !i); li.append(a); return li; })); $('#none').hidden = hits.length > 0;
}
// On a wide screen the menu also shows a picture of the page you're about to open.
const menuPic = $('#menu-pic'); let looking = '';
const picOf = id => PLACES.find(p => p.id === id) || WORK[stage?.current || 0];
async function look(a) {
  const to = a && parse(a.href), p = a && !to ? null : picOf(to ? to.id : page);
  if (!p || p.pic === looking || !menuPic.offsetWidth) return;
  looking = p.pic; const img = new Image(); img.alt = ''; img.src = p.pic; img.style.objectPosition = p.at || '';
  await img.decode().catch(() => {}); if (looking !== p.pic) return; // the pointer has already moved on
  menuPic.append(img); if (!calm) await img.animate([{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 480, easing: 'cubic-bezier(.7,0,.2,1)' }).finished;
  while (img.parentNode && menuPic.firstChild !== img) menuPic.firstChild.remove();
}
$('#menu-btn').addEventListener('pointerenter', () => { if (innerWidth >= 1000) new Image().src = picOf(page).pic; }); // a head start
['pointerover', 'focusin'].forEach(e => links.addEventListener(e, ev => { const a = ev.target.closest('a'); if (a) look(a); }));

function openMenu() { find.value = ''; search(); menu.showModal(); look(); menu.scrollTop = 0; if (matchMedia('(hover:hover)').matches) find.focus(); else $('#menu-close').focus(); if (!calm) menu.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 520, easing: 'cubic-bezier(.7,0,.2,1)' }); stage?.rest(); }
async function closeMenu() { if (!menu.open || menu.dataset.closing) return; menu.dataset.closing = 1; if (!page) stage?.wake(); if (!calm) await menu.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 100% 0)' }], { duration: 380, easing: 'cubic-bezier(.7,0,.2,1)' }).finished; delete menu.dataset.closing; menu.close(); }
$('#menu-btn').addEventListener('click', openMenu); $('#menu-close').addEventListener('click', closeMenu); menu.addEventListener('cancel', e => { e.preventDefault(); closeMenu(); });
find.addEventListener('input', () => { search(); look($('.sel', links)); });
find.addEventListener('keydown', e => { const a = $$('a', links); if (e.key === 'Enter' && a[find.value ? sel : 0]) { e.preventDefault(); a[find.value ? sel : 0].click(); } else if (find.value && (e.key === 'ArrowDown' || e.key === 'ArrowUp') && a.length) { e.preventDefault(); a[sel].classList.remove('sel'); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + a.length) % a.length; a[sel].classList.add('sel'); look(a[sel]); } });

// ---------- go ----------
document.title = titleOf(page);
if (page) { const el = $('.page'); words(el); reveal(el); frame(el); extra(page); }
else {
  const to = parse(location.href); tidy(to);
  const first = to.id ? bring(to.id).catch(() => null) : null;
  stage = await (await import('./home.js?v=4')).open({ go, view: to.view, page: to.id });
  paint(root.dataset.theme);
  if (first) { const el = await first; if (el) show(el); else location.assign(to.url); }
  stage.ready();
}
window.site = { get gl() { return stage?.gl; }, get state() { return { view: stage?.view, page, busy, current: stage?.current }; } };
