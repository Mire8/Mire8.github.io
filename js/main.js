import { COLS, SLACK, drawName } from './name.js';
import { LANGS, lang, t, onLang, setLang, firstLang } from './lang.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, wait = ms => new Promise(r => setTimeout(r, ms));
const root = document.documentElement, body = document.body, canvas = $('#gl');
const keep = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* private window */ } } };

await firstLang(keep.get('lang'));

// Phones get smaller pictures here. The cover on the page itself still loads the sharp one.
const size = Math.min(innerWidth, innerHeight) < 600 ? '-small' : '';
const WORK = [
  ['payments', 'Payments for Omotic PLC, 2025'], ['tarik', 'Streaming app for Twinkle PLC, 2025'], ['odoo', 'Tax rules and invoices for Twinkle PLC'],
  ['certificates', 'Versions 18 and 19'], ['gebeya', 'Shop app, my own idea'], ['fetan', 'Food delivery, my own idea'], ['tikete', 'Event tickets, my own idea'], ['first', 'Where the last version still lives']
].map(([id, line]) => {
  const page = $(`#p-${id}`), cover = $('.cover', page), at = cover.style.objectPosition, img = cover.getAttribute('src').replace('.webp', `${size}.webp`);
  cover.style.background = `url("${img}") ${at} / cover`; // loaded already, so a slow connection never shows an empty cover
  return { id, img, at, en: page.dataset.en, about: line, get line() { return t(line); }, get name() { return page.dataset.title; }, focus: at.split(' ').map(n => parseFloat(n) / 100) };
});
const VIEWS = { home: 'hero', work: 'spiral', slider: 'slider', grid: 'grid', list: 'list' }, HOME = document.title, titled = el => (el ? `${el.dataset.title}, Mihretab Melak` : t(HOME));
document.title = t(HOME);
let gl = null, view = 'hero', page = null, busy = false, pending = null;

// ---------- theme ----------
const themeBtn = $('#theme'); let painted = '';
function paint(theme) {
  painted = theme; if (root.dataset.theme !== theme) root.dataset.theme = theme; $('span', themeBtn).textContent = t(theme === 'dark' ? 'White' : 'Brown');
  themeBtn.title = t(theme === 'dark' ? 'Switch to the white version' : 'Switch to the brown version'); themeBtn.setAttribute('aria-label', themeBtn.title);
  const css = getComputedStyle(root); $('meta[name=theme-color]').content = css.getPropertyValue('--bg').trim();
  gl?.theme(css.getPropertyValue('--bg').trim(), css.getPropertyValue('--line').trim(), '#452b1f');
}
paint(keep.get('theme') || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'));
new MutationObserver(() => { if (root.dataset.theme !== painted) paint(root.dataset.theme === 'light' ? 'light' : 'dark'); }).observe(root, { attributeFilter: ['data-theme'] });
themeBtn.addEventListener('click', () => { const t = root.dataset.theme === 'dark' ? 'light' : 'dark'; keep.set('theme', t); paint(t); });

// ---------- clock ----------
function ahead() { // How far away is Addis? It never changes its clocks, so only the visitor's side can move.
  const d = 3 + new Date().getTimezoneOffset() / 60, time = new Intl.NumberFormat(`${lang}-u-nu-latn`, { style: 'unit', unit: 'hour', unitDisplay: 'long' }).format(Math.abs(d));
  $$('.ahead').forEach(e => { e.textContent = d ? t(d > 0 ? ', {time} ahead of you' : ', {time} behind you', { time }) : t(', same as where you are'); });
}
const tick = () => { const t = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Addis_Ababa', hour: '2-digit', minute: '2-digit' }).format(new Date()); $$('.clock').forEach(e => { e.textContent = t; }); };
ahead(); tick(); setInterval(tick, 15000);

// ---------- loading: the name is woven thread by thread as the real files arrive ----------
async function load() {
  const loader = $('#loader'), pct = $('#pct'), flick = $('#flick'), c = $('#weave'), ctx = c.getContext('2d'), src = document.createElement('canvas');
  await Promise.race([Promise.all([document.fonts.load('880 40px Display'), document.fonts.load('440 20px Text')]), wait(2500)]);
  let w, h, k; const fit = () => { w = innerWidth; h = innerHeight; k = Math.min(devicePixelRatio || 1, 2); c.width = w * k; c.height = h * k; drawName(src, w, h, k, getComputedStyle(root).getPropertyValue('--ink')); }; fit(); addEventListener('resize', fit);
  let done = 0, shown = 0, over = false; const total = WORK.length + 1, step = () => { done++; };
  const images = WORK.map(p => new Promise((ok, no) => { const i = new Image(); i.onload = () => { step(); flick.src = p.img; flick.hidden = false; ok(i); }; i.onerror = no; i.src = p.img; }));
  const module = import('./scene.js').then(m => { step(); return m; });
  let again = null; try { again = sessionStorage.getItem('seen'); sessionStorage.setItem('seen', '1'); } catch { /* private window */ }
  const min = calm ? 200 : again ? 700 : 1800, t0 = performance.now(); // nobody sits through the long one twice
 let lastFlick = 0, f = 0;
  const finish = new Promise(ok => {
    const draw = now => {
      const real = done / total, timed = Math.min(1, (now - t0) / min); shown += (Math.min(real, timed) - shown) * .14; if (real === 1 && timed === 1 && shown > .992) shown = 1;
      pct.textContent = Math.round(shown * 100); const e = calm ? 0 : Math.pow(1 - shown, 2.2); ctx.clearRect(0, 0, c.width, c.height);
      const cw = c.width / COLS; for (let i = 0; i < COLS; i++) { const x = Math.round(i * cw), x2 = Math.round((i + 1) * cw); ctx.drawImage(src, x, 0, x2 - x, src.height, x, -SLACK[i] * e * 1.25 * c.height, x2 - x, c.height); }
      if (now - lastFlick > 170 && done > 1) { lastFlick = now; flick.src = WORK[f++ % Math.max(1, Math.min(WORK.length, done - 1))].img; }
      if (shown === 1) ok(); else if (!over) requestAnimationFrame(draw);
    }; requestAnimationFrame(draw);
  });
  try {
    const [m, ...imgs] = await Promise.all([module, ...images]);
    gl = m.createScene(canvas, imgs, { active: onActive, focus: WORK.map(w => w.focus) }); paint(root.dataset.theme);
  } catch (err) { console.warn('3D is not available here, showing the list instead.', err); body.classList.add('no-gl'); over = true; }
  if (gl) await finish;
  removeEventListener('resize', fit); body.classList.remove('loading'); loader.classList.add('done'); setTimeout(() => loader.remove(), calm ? 0 : 650);
}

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
    finally { busy = false; if (pending !== null) { pending = null; route(); } }
  });
  return b;
}));
langBtn.addEventListener('click', () => openLangs(langList.hidden));
document.addEventListener('pointerdown', e => { if (!e.target.closest('.langs')) openLangs(false); });
$('.langs').addEventListener('focusout', e => { if (e.relatedTarget && !$('.langs').contains(e.relatedTarget)) openLangs(false); });
function showLang() {
  langBtn.textContent = LANGS[lang][1]; langBtn.setAttribute('aria-label', `${t('Language')}: ${LANGS[lang][0]}`);
  [...langList.children].forEach(b => b.setAttribute('aria-pressed', b.lang === lang)); $('.cv-lang').hidden = lang === 'en';
  $$('iframe.bench').forEach(f => { const src = `bench/index.html?lang=${lang}`; if (f.dataset.src) f.dataset.src = src; else if (!f.src.endsWith(src)) f.src = src; });
}
showLang();
onLang(() => { showLang(); paint(root.dataset.theme); ahead(); tick(); document.title = titled(page && $(`#p-${page}`)); $('#form-note').textContent = t(FORM_NOTE); $('#copy').textContent = t('Copy'); onActive(current); cvSay(t(`A4, ${cvNow().dataset.pages}`), 0); gl?.resize(); });

// ---------- the browsing views ----------
const nowText = $('#now-text'), nowName = $('#now-name'), nowLine = $('#now-line'), nowOpen = $('#now-open');
let current = 0;
function onActive(i) {
  current = i; const p = WORK[i]; nowName.textContent = p.name; nowLine.textContent = p.line; nowOpen.href = `#${p.id}`; nowOpen.setAttribute('aria-label', t('Open {name}', { name: p.name }));
  nowText.classList.remove('swap'); void nowText.offsetWidth; nowText.classList.add('swap');
}
function setView(v, jump) {
  view = v; body.dataset.view = v; $$('.views a').forEach(a => { a.dataset.to === v ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
  if (!gl) return; if (v === 'list') { gl.stop(); hideCursor(); } else { gl.go(v, jump); if (!page) gl.start(); }
}

// Wheel, drag, touch and keys all feed the same number, so it feels the same on every device.
let down = null, wheelLock = 0;
const along = e => view === 'slider' || innerWidth < 761 ? -(view === 'slider' ? e.dx * 1.15 : e.dy * .95 + e.dx * .5) : -(e.dy + e.dx * .8);
addEventListener('wheel', e => {
  if (page || view === 'list' || !gl || $('#menu').open) return; e.preventDefault?.();
  const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX, px = e.deltaMode === 1 ? d * 30 : d;
  if (view === 'hero') { if (Math.abs(px) > 6 && performance.now() > wheelLock) { wheelLock = performance.now() + 900; location.hash = '#work'; } return; }
  if (performance.now() < wheelLock || view === 'grid') return; gl.push(Math.max(-1.2, Math.min(1.2, px * .0032)));
}, { passive: false });
canvas.addEventListener('pointerdown', e => { if (!gl || (e.pointerType === 'mouse' && e.button)) return; try { canvas.setPointerCapture(e.pointerId); } catch { /* synthetic */ } down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, far: 0, id: e.pointerId, start: gl.goal, speed: 0 }; gl.down(true); gl.pointer(e.clientX, e.clientY, true); });
canvas.addEventListener('pointermove', e => {
  if (!gl) return; gl.pointer(e.clientX, e.clientY, true);
  if (down && e.pointerId === down.id) {
    const dx = e.clientX - down.lx, dy = e.clientY - down.ly; down.lx = e.clientX; down.ly = e.clientY; down.far = Math.max(down.far, Math.hypot(e.clientX - down.x, e.clientY - down.y));
    if (view === 'spiral' || view === 'slider') { const n = along({ dx, dy }) / Math.min(innerWidth, 900) * 1.7; down.speed = down.speed * .6 + n * .4; gl.push(n); }
  }
  if (e.pointerType === 'mouse') moveCursor(e);
});
const release = e => {
  if (!down || e.pointerId !== down.id) return; const d = down; down = null; gl.down(false); if (e.pointerType !== 'mouse') gl.pointer(e.clientX, e.clientY, false);
  if (e.type === 'pointercancel') return;
  if (d.far < 9) { if (view === 'hero') location.hash = '#work'; else { const i = gl.hit(e.clientX, e.clientY); if (i >= 0) { from = [e.clientX, e.clientY]; location.hash = `#${WORK[i].id}`; } } }
  else if (view === 'spiral' || view === 'slider') gl.settle(d.start, d.speed);
  else if (view === 'hero' && e.pointerType !== 'mouse' && d.y - e.clientY > 70) location.hash = '#work';
};
canvas.addEventListener('pointerup', release); canvas.addEventListener('pointercancel', release); canvas.addEventListener('pointerleave', () => { gl?.pointer(0, 0, false); gl?.unhover(); hideCursor(); });
let from = null;
addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); $('#menu').open ? closeMenu() : openMenu(); return; }
  if ($('#menu').open || /INPUT|TEXTAREA/.test(document.activeElement?.tagName)) return;
  if (e.key === 'Escape') { if (!langList.hidden) { openLangs(false); langBtn.focus(); } else if (page) back(); else if (view !== 'hero') location.hash = '#home'; return; }
  if (page || view === 'list' || !gl) return;
  const n = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[e.key]; if (!n) return;
  e.preventDefault(); if (view === 'hero') { if (n > 0) location.hash = '#work'; } else gl.nudge(n);
});

$('#back').addEventListener('click', () => gl?.nudge(-1)); $('#forth').addEventListener('click', () => gl?.nudge(1));

// ---------- list filter ----------
$$('#filter button').forEach(b => b.addEventListener('click', () => {
  $$('#filter button').forEach(x => x.setAttribute('aria-pressed', x === b)); $$('#rows li').forEach(li => { li.hidden = !!b.dataset.kind && li.dataset.kind !== b.dataset.kind; }); $('#list').scrollTop = 0;
}));

// ---------- cursor label ----------
const cursor = $('#cursor');
function moveCursor(e) {
  if (view === 'hero') { hideCursor(); return; }
  const i = down ? -1 : gl.hover(e.clientX, e.clientY); cursor.textContent = i >= 0 ? t('Open {name}', { name: WORK[i % WORK.length].name }) : t('Drag'); const show = i >= 0 || (down && down.far > 9);
  cursor.classList.toggle('on', !!show); canvas.style.cursor = i >= 0 ? 'pointer' : ''; if (view === 'grid' && i >= 0 && i % WORK.length !== current) onActive(i % WORK.length); cursor.style.transform = `translate(${Math.min(e.clientX + 16, innerWidth - cursor.offsetWidth - 10)}px,${e.clientY + 18}px)`;
}
function hideCursor() { cursor.classList.remove('on'); }

const peek = $('#peek');
$$('#rows a[href^="#"]').forEach(a => {
  const p = WORK.find(w => `#${w.id}` === a.getAttribute('href'));
  a.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; if (peek.dataset.id !== p.id) { peek.dataset.id = p.id; peek.src = p.img; } peek.hidden = false; peek.style.transform = `translate(${Math.min(e.clientX + 24, innerWidth - peek.offsetWidth - 16)}px,${Math.max(76, Math.min(e.clientY - peek.offsetHeight / 2, innerHeight - peek.offsetHeight - 76))}px)`; });
  a.addEventListener('pointerleave', () => { peek.hidden = true; });
});

// ---------- pages ----------
const curtain = $('#curtain'), strips = innerWidth < 761 ? 11 : 23;
curtain.innerHTML = '<i></i>'.repeat(strips);
async function weave(swap) {
  if (calm) { swap(); return; }
  curtain.classList.add('on'); const bars = [...curtain.children], o = i => 150 * Math.abs(Math.sin(i * 12.9898));
  const run = (a, b, side) => Promise.all(bars.map((el, i) => { el.style.transformOrigin = (i % 2 ? side : !side) ? 'top' : 'bottom'; return el.animate([{ transform: `scaleY(${a})` }, { transform: `scaleY(${b})` }], { duration: 400, delay: o(i), easing: 'cubic-bezier(.7,0,.2,1)', fill: 'both' }).finished; }));
  await run(0, 1, true); swap(); await wait(30); await run(1, 0, false); curtain.classList.remove('on');
}
// The picture at the end of a page grows until it is the cover of the next one.
let nextPic = null;
async function grow(pic, id) {
  const r = pic.getBoundingClientRect(), [top, h] = coverBox(), veil = document.createElement('div'), copy = new Image();
  const box = (x, y, w, tall, borderRadius) => ({ left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${tall}px`, borderRadius });
  const small = box(r.left, r.top, r.width, r.height, '.75rem'), full = box(0, top, innerWidth, h, '0');
  copy.src = pic.currentSrc; copy.alt = ''; Object.assign(copy.style, small, { objectPosition: WORK.find(w => w.id === id).at });
  veil.className = 'veil'; veil.append(copy); body.append(veil); await copy.decode().catch(() => {}); const hide = on => [pic, pic.nextElementSibling].forEach(e => { e.style.visibility = on ? 'hidden' : ''; }); hide(true);
  veil.animate([{ backgroundColor: 'transparent' }, { backgroundColor: getComputedStyle(root).getPropertyValue('--bg').trim() }], { duration: 480, fill: 'forwards' });
  await copy.animate([small, full], { duration: 720, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' }).finished;
  show(id); hide(false); await wait(40); await veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }).finished; veil.remove();
}
const bar = () => $('header.bar').offsetHeight, coverBox = () => [bar(), innerWidth < 761 ? Math.max(250, innerWidth * .62) : innerHeight * .72];
function show(id) {
  $$('.page').forEach(p => { p.hidden = p.id !== `p-${id}`; }); page = id; body.classList.toggle('paged', !!id); $('#stage').inert = !!id; $('footer.bar').inert = !!id;
  hideCursor(); peek.hidden = true; const el = id && $(`#p-${id}`); document.title = titled(el); if (!el) return;
  el.scrollTop = 0; el.tabIndex = -1; el.focus({ preventScroll: true });
  $$('iframe[data-src]', el).forEach(f => { f.src = f.dataset.src; f.removeAttribute('data-src'); }); reveal(el);
}
let lastView = 'work';
// #cv, #cv-flutter and #cv-odoo are one page showing a different sheet
const cvRoute = id => { const m = /^cv(?:-(\w+))?$/.exec(id); if (!m) return id; pickCv(m[1] || 'full'); return 'cv'; };
async function route() {
  const raw = decodeURIComponent(location.hash.slice(1)) || 'home'; if (busy) { pending = raw; return; }
  const id = cvRoute(raw);
  const target = $(`#p-${CSS.escape(id)}`) ? id : null, v = VIEWS[id]; if (!target && !v) { location.replace('#home'); return; }
  if (target === page && !v) return; busy = true;
  const work = WORK.findIndex(w => w.id === target), at = from, pic = nextPic; from = nextPic = null;
  try {
    if (target) {
      if (!page && work >= 0 && gl && view !== 'list' && !calm) {
        if (view === 'hero') { setView('spiral'); lastView = 'work'; }
        body.classList.add('paged'); await new Promise(ok => { gl.open(work, ...coverBox(), at || undefined, ok); setTimeout(ok, 2500); }); show(target); gl.stop();
      } else if (page && work >= 0 && pic?.naturalWidth && !calm) await grow(pic, target);
      else await weave(() => { show(target); gl?.stop(); gl?.reset(); });
    } else {
      lastView = id; const was = WORK.findIndex(w => w.id === page), el = page && $(`#p-${page}`);
      if (page && was >= 0 && gl && v !== 'list' && v !== 'hero' && el.scrollTop < innerHeight * .25 && !calm) { setView(v, true); gl.close(was, ...coverBox()); show(null); gl.start(); await wait(500); }
      else if (page) await weave(() => { show(null); gl?.reset(); setView(gl ? v : 'list', true); });
      else setView(gl ? v : 'list');
    }
  } finally { busy = false; if (pending !== null) { const p = pending; pending = null; if (p !== raw) route(); } }
}
$('#close').addEventListener('click', () => back());
function back() { location.hash = `#${lastView}`; }
addEventListener('hashchange', route);
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault();
  nextPic = a.matches('.next') ? $('img', a) : null;
  if (a.matches('.skip')) setTimeout(() => $('#rows a').focus(), 600);
  if (a.dataset.about) $$('[name=about]').forEach(i => { i.checked = i.value === a.dataset.about; });
  if ($('#menu').open) closeMenu();
  const h = a.getAttribute('href'); if (h === location.hash || (h === '#home' && !location.hash)) route(); else location.hash = h;
});

// ---------- text that sharpens as you read ----------
const splitWords = () => $$('.words bdi').forEach(p => { [...p.childNodes].forEach(n => { if (n.nodeType !== 3) return; const f = document.createDocumentFragment(); n.textContent.split(lang === 'zh' ? '' : /(\s+)/).forEach(w => { if (!w.trim()) { f.append(w); return; } const s = document.createElement('span'); s.textContent = w; f.append(s); }); n.replaceWith(f); }); });
splitWords(); onLang(() => { splitWords(); $$('.page').forEach(p => { delete p.dataset.ready; }); if (page) reveal($(`#p-${page}`)); });
function reveal(el) {
  const words = $$('.words span', el); if (!words.length || el.dataset.ready) return; el.dataset.ready = 1; if (calm) return;
  const box = words[0].parentElement, go = () => { const r = box.getBoundingClientRect(), k = Math.max(.55, (innerHeight * .95 - r.top) / (r.height + innerHeight * .1)); words.forEach((w, i) => { if (i / words.length < k) setTimeout(() => w.classList.add('in'), Math.min(i * 28, 900)); }); if (k >= 1) el.removeEventListener('scroll', go); };
  el.addEventListener('scroll', go, { passive: true }); setTimeout(go, 60); setTimeout(() => words.forEach(w => w.classList.add('in')), 3500);
}

$$('[data-to^="#"]').forEach(b => b.addEventListener('click', () => $(b.dataset.to).scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' })));

// ---------- bench, certificates, phone ----------
function tween(ms, draw) { const t0 = performance.now(), f = t => { const k = calm ? 1 : Math.max(0, Math.min(1, (t - t0) / ms)); draw(k); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
addEventListener('message', e => { const f = $('iframe.bench'); if (e.source === f.contentWindow && e.data?.bench > 200) f.style.height = `${Math.ceil(e.data.bench)}px`; });
$$('.flip').forEach(b => b.addEventListener('click', () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); }));
{
  const phone = $('#phone'), finger = $('#finger'), label = $('#finger-t'), bal = $('#ph-bal'); let money = 48250, timer;
  const lock = on => { phone.classList.toggle('locked', on); label.textContent = t(on ? 'Hold to unlock' : 'Unlocked. Tap to lock'); $$('.ph-acts button').forEach(b => { b.disabled = on; }); };
  const roll = to => { const a = money; money = to; tween(500, k => { bal.textContent = Math.round(a + (to - a) * k).toLocaleString('en-US'); }); };
  let held = false; const stop = () => { clearTimeout(timer); finger.classList.remove('hold'); };
  finger.addEventListener('pointerdown', () => { held = false; if (!phone.classList.contains('locked')) return; finger.classList.add('hold'); label.textContent = t('Reading'); timer = setTimeout(() => { held = true; stop(); lock(false); }, 700); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => finger.addEventListener(n, () => { if (finger.classList.contains('hold')) { stop(); label.textContent = t('Hold a little longer'); } }));
  finger.addEventListener('contextmenu', e => e.preventDefault());
  finger.addEventListener('click', e => { if (held) { held = false; return; } if (!phone.classList.contains('locked')) lock(true); else if (e.detail === 0) lock(false); });
  $$('.ph-acts button').forEach(b => b.addEventListener('click', () => { const n = +b.dataset.tx; roll(money + n); const li = document.createElement('li'); li.textContent = b.dataset.label; li.dataset.tx = b.dataset.tx; const s = document.createElement('b'); s.textContent = (n > 0 ? '+' : '') + n.toLocaleString('en-US'); li.append(s); const l = $('#ph-list'); l.prepend(li); while (l.children.length > 4) l.lastChild.remove(); }));
  lock(true);
  onLang(() => { lock(phone.classList.contains('locked')); $$('#ph-list [data-tx]').forEach(li => { li.firstChild.textContent = $(`.ph-acts [data-tx="${li.dataset.tx}"]`).dataset.label; }); });
}
{ const n = $('[data-count]'), to = +n.dataset.count; let ran = false; new IntersectionObserver(([e]) => { if (!e.isIntersecting || ran || calm) return; ran = true; tween(1100, k => { n.textContent = Math.round(to * (1 - (1 - k) ** 3)).toLocaleString('en-US'); }); }).observe(n); }

// ---------- contact ----------
const FORM_NOTE = 'This opens your own email app with everything filled in.', MAIL = 'mihretab8melak@gmail.com';
$('#copy').addEventListener('click', async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(MAIL); b.textContent = t('Copied'); } catch { const r = document.createRange(); r.selectNodeContents(b.previousElementSibling); const s = getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent = t('Selected'); } setTimeout(() => { b.textContent = t('Copy'); }, 1800); });
$('#form').addEventListener('submit', e => {
  e.preventDefault(); const f = e.target, note = $('#form-note'); let bad = null;
  [f.name, f.email, f.message].forEach(i => { const el = f.elements[i?.name] || i; const ok = el.checkValidity(); el.setAttribute('aria-invalid', !ok); if (!ok && !bad) bad = el; });
  if (bad) { note.textContent = bad.type === 'email' && bad.value ? t('That email address looks incomplete.') : t('Fill in your name, email and a message first.'); bad.focus(); return; }
  const v = n => f.elements[n].value; note.textContent = t('Your email app should be open now. If it isn’t, write to {mail}.', { mail: MAIL });
  location.href = `mailto:${MAIL}?subject=${encodeURIComponent(`${v('about')}, from ${v('name')}`)}&body=${encodeURIComponent(`${v('message')}\n\n${v('name')}\n${v('email')}`)}`;
});

// ---------- CV: three versions, each with its own address, printout and PDF ----------
const papers = $$('.paper'), cvNote = $('#cv-note'), cvPdf = $('#pdf');
const cvNow = () => papers.find(p => !p.hidden), cvHash = kind => kind === 'full' ? '#cv' : `#cv-${kind}`;
const cvSay = (text, back = 2600) => { cvNote.textContent = text; clearTimeout(cvSay.t); if (back) cvSay.t = setTimeout(() => { cvNote.textContent = t(`A4, ${cvNow().dataset.pages}`); }, back); };
function pickCv(kind) {
  const next = papers.find(p => p.dataset.cv === kind) || papers[0], same = !next.hidden;
  papers.forEach(p => { p.hidden = p !== next; }); $$('.tools [data-cv]').forEach(b => b.setAttribute('aria-pressed', b.dataset.cv === next.dataset.cv));
  cvPdf.href = next.dataset.file; cvPdf.download = next.dataset.file.replace('mihretab-melak-cv', 'Mihretab-Melak-CV'); cvSay(t(`A4, ${next.dataset.pages}`), 0);
  if (!same && !calm) next.animate([{ transform: 'translateY(3rem) rotate(-1.4deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.2,.75,.2,1)' });
}
$$('.tools [data-cv]').forEach(b => b.addEventListener('click', () => { pickCv(b.dataset.cv); try { history.replaceState(null, '', cvHash(b.dataset.cv)); } catch { /* some embedded windows block this */ } }));
$('#print').addEventListener('click', () => {
  let opened = false; const seen = () => { opened = true; }, title = document.title; addEventListener('beforeprint', seen, { once: true });
  document.title = cvPdf.download.replace('.pdf', ''); print(); setTimeout(() => { document.title = title; }, 1000);
  setTimeout(() => { removeEventListener('beforeprint', seen); if (!opened) cvSay(t('Printing is switched off in this window. Use Download PDF instead.'), 0); }, 400);
});
const cvPlain = () => $$('.sheet > *', cvNow()).map(part => {
  const say = (s, r = part) => { const el = $(s, r); return el ? el.textContent.trim() : ''; };
  if (part.matches('.top')) return [say('.who'), say('.role'), ...$$('.reach li', part).map(l => l.textContent)].join('\n');
  if (!part.matches('section')) return '';
  const lines = [say('h3').toUpperCase()];
  $$('div > p:not(.job p), .job, dl > div, .rows > li', part).forEach(el => {
    if (el.matches('.job')) lines.push(`${lines.length > 1 ? '\n' : ''}${say('h4', el)} (${say('.when', el)})`, ...$$('li', el).map(l => `- ${l.textContent}`), say('.made', el));
    else if (el.matches('dl > div')) lines.push(`${say('dt', el)}: ${say('dd', el)}`); else lines.push(el.matches('li') ? `- ${el.textContent}` : el.textContent);
  });
  return lines.filter(Boolean).join('\n');
}).filter(Boolean).join('\n\n');
async function copy(text, said) { try { await navigator.clipboard.writeText(text); cvSay(said); } catch { cvSay(t('Copying is switched off in this window.')); } }
$('#cv-text').addEventListener('click', () => copy(cvPlain(), t('Copied. Paste it into any job form.')));
$('#cv-link').addEventListener('click', () => copy(location.href.split('#')[0] + cvHash(cvNow().dataset.cv), t('Link copied.')));

// ---------- menu, which is also the search ----------
const menu = $('#menu'), find = $('#find'), links = $('#links'), plain = [...links.children];
const PLACES = [...WORK.map(w => [w.en, `#${w.id}`, w.about]), ['Profile', '#profile', 'about bio jobs skills experience'], ['How I work', '#process', 'steps process workflow'], ['Questions', '#questions', 'faq price'], ['Contact', '#contact', 'email phone whatsapp telegram qr'], ['CV', '#cv', 'resume print pdf'], ['CV for Flutter jobs', '#cv-flutter', 'resume print pdf'], ['CV for Odoo jobs', '#cv-odoo', 'resume print pdf'], ['Spiral', '#work', 'work'], ['Slider', '#slider', 'work'], ['Grid', '#grid', 'work'], ['List', '#list', 'all work archive'], ['GitHub', 'https://github.com/Mire8', 'code'], ['LinkedIn', 'https://www.linkedin.com/in/mihretabm', ''], ['Odoo profile', 'https://www.odoo.com/profile/user/9392843', 'certificate']];
let sel = 0;
function search() {
  const q = find.value.trim().toLowerCase(); links.classList.toggle('found', !!q); $('#none').hidden = true; if (!q) { links.replaceChildren(...plain); return; }
  const hits = PLACES.map(([n, h, more]) => [t(n), h, `${t(n)} ${n} ${t(more)} ${more}`.toLowerCase()]).filter(p => p[2].includes(q)).sort((a, b) => b[0].toLowerCase().startsWith(q) - a[0].toLowerCase().startsWith(q)).slice(0, 6); sel = 0;
  links.replaceChildren(...hits.map(([n, h], i) => { const li = document.createElement('li'), a = document.createElement('a'); a.href = h; a.textContent = n; if (h[0] !== '#') { a.target = '_blank'; a.rel = 'noopener'; } a.classList.toggle('sel', !i); li.append(a); return li; })); $('#none').hidden = hits.length > 0;
}
// On a wide screen the menu also shows a picture of the page you're about to open.
// The pictures are the ones at the end of each page, so nothing loads twice.
const menuPic = $('#menu-pic'), PICS = Object.fromEntries($$('.next').map(a => { const i = $('img', a); return [a.hash, { src: i.getAttribute('src'), at: i.style.objectPosition || $('.cover', $(a.hash.replace('#', '#p-')) || a)?.style.objectPosition || '' }]; }));
let looking = '';
async function look(a) {
  const h = a?.getAttribute('href') || (page ? `#${page}` : '#work'), p = PICS[h.startsWith('#cv') ? '#cv' : h] || (h[0] === '#' && PICS[`#${WORK[current].id}`]);
  if (!p || p.src === looking || !menuPic.offsetWidth) return;
  looking = p.src; const img = new Image(); img.alt = ''; img.src = p.src; img.style.objectPosition = p.at;
  await img.decode().catch(() => {}); if (looking !== p.src) return; // the pointer has already moved on
  menuPic.append(img); if (!calm) await img.animate([{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 480, easing: 'cubic-bezier(.7,0,.2,1)' }).finished;
  while (img.parentNode && menuPic.firstChild !== img) menuPic.firstChild.remove();
}
$('#menu-btn').addEventListener('pointerenter', () => { if (innerWidth >= 1000) new Image().src = (PICS[`#${page}`] || PICS[`#${WORK[current].id}`]).src; }); // a head start
['pointerover', 'focusin'].forEach(e => links.addEventListener(e, ev => { const a = ev.target.closest('a'); if (a) look(a); }));

function openMenu() { find.value = ''; search(); menu.showModal(); look(); menu.scrollTop = 0; if (matchMedia('(hover:hover)').matches) find.focus(); else $('#menu-close').focus(); if (!calm) menu.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 520, easing: 'cubic-bezier(.7,0,.2,1)' }); gl?.stop(); }
async function closeMenu() { if (!menu.open || menu.dataset.closing) return; menu.dataset.closing = 1; if (gl && !page && view !== 'list') gl.start(); if (!calm) await menu.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 100% 0)' }], { duration: 380, easing: 'cubic-bezier(.7,0,.2,1)' }).finished; delete menu.dataset.closing; menu.close(); }
$('#menu-btn').addEventListener('click', openMenu); $('#menu-close').addEventListener('click', closeMenu); menu.addEventListener('cancel', e => { e.preventDefault(); closeMenu(); });
find.addEventListener('input', () => { search(); look($('.sel', links)); });
find.addEventListener('keydown', e => { const a = $$('a', links); if (e.key === 'Enter' && a[find.value ? sel : 0]) { e.preventDefault(); a[find.value ? sel : 0].click(); } else if (find.value && (e.key === 'ArrowDown' || e.key === 'ArrowUp') && a.length) { e.preventDefault(); a[sel].classList.remove('sel'); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + a.length) % a.length; a[sel].classList.add('sel'); look(a[sel]); } });

// ---------- go ----------
let rs; addEventListener('resize', () => { cancelAnimationFrame(rs); rs = requestAnimationFrame(() => gl?.resize()); });
canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); gl?.stop(); gl = null; body.classList.add('no-gl'); if (!page) setView('list'); });
await load();
if (!gl) setView('list');
{ const id = cvRoute(decodeURIComponent(location.hash.slice(1))); if (id && id !== 'home' && (VIEWS[id] || $(`#p-${CSS.escape(id)}`))) { if (VIEWS[id]) { setView(gl ? VIEWS[id] : 'list', true); lastView = id; } else { if (gl) setView('spiral', true); show(id); gl?.still(); } } else if (gl) setView('hero'); }
if (gl && !page && view !== 'list') gl.start();
window.site = { get gl() { return gl; }, get state() { return { view, page, busy, current }; } };
