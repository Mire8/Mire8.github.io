import { COLS, SLACK, drawName, potRoom } from './name.js';
import { $, $$, calm, wait, root, body, ROOT, small } from './kit.js';
import { t } from './lang.js';
import { WORK, VIEWS } from './places.js?v=5';

// The first screen: loading, the 3D scene and the two ways to look at the work.
const canvas = $('#gl'), cursor = $('#cursor'), peek = $('#peek'), langList = $('#lang-list'), menu = $('#menu');
const colors = () => { const css = getComputedStyle(root); return [css.getPropertyValue('--bg').trim(), css.getPropertyValue('--line').trim(), '#452b1f']; };

// A computer without a graphics chip would draw this frame by frame on its processor. It gets a still picture instead.
function strong() {
  if (/[?&]3d\b/.test(location.search)) return true;
  try {
    const g = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true }); if (!g) return false;
    const info = g.getExtension('WEBGL_debug_renderer_info'), name = g.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : g.RENDERER);
    g.getExtension('WEBGL_lose_context')?.loseContext(); return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
  } catch { return false; }
}

export async function open({ go, view: wanted, page }) {
  let gl = null, later = false, building = null, clear = () => $('.still-pot')?.remove(), view = 'hero', asked = 'hero', covered = !!page, current = 0, down = null, wheelLock = 0;
  const to = v => go(v === 'home' ? ROOT : `${ROOT}#${v}`);

  // ---------- the browsing views ----------
  const nowText = $('#now-text'), nowName = $('#now-name'), nowLine = $('#now-line'), nowOpen = $('#now-open');
  function onActive(i) {
    current = i; const p = WORK[i]; nowName.textContent = t(p.name); nowLine.textContent = t(p.line); nowOpen.href = `${ROOT}${p.id}/`; nowOpen.setAttribute('aria-label', t('Open {name}', { name: t(p.name) }));
    nowText.classList.remove('swap'); void nowText.offsetWidth; nowText.classList.add('swap');
  }
  function setView(v, jump) {
    asked = v; // someone can change their mind while the scene is being built
    if (!gl && later && v !== 'hero') { build().then(() => { if (asked === v) setView(v, jump); }); return; }
    if (!gl && v !== 'hero') v = 'list';
    view = v; body.dataset.view = v; $$('.views a').forEach(a => { a.dataset.to === v ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
    if (!gl) return; if (v === 'list') { gl.stop(); hideCursor(); } else { gl.go(v, jump); if (!covered) gl.start(); }
  }

  // ---------- loading: the name is woven thread by thread as the real files arrive ----------
  async function load() {
    const loader = $('#loader'), pct = $('#pct'), flick = $('#flick'), box = $('#weave'), src = document.createElement('canvas'), now = page || wanted !== 'home';
    // The name is cut into strips that hang down like threads. Only their position moves, which the graphics chip
    // does by itself, so they keep gliding while the scene is being built.
    const strips = innerWidth < 761 ? COLS / 6 : COLS / 2, slack = i => SLACK[Math.floor(i * COLS / strips)]; let threads = [], moves = [];
    const hang = i => `translateY(${-slack(i) * 125}vh)`;
    const fit = () => {
      const w = innerWidth, h = innerHeight, k = Math.min(devicePixelRatio || 1, 2); drawName(src, w, h, k, getComputedStyle(root).getPropertyValue('--ink'));
      const cut = i => Math.round(i * src.width / strips);
      threads = Array.from({ length: strips }, (_, i) => { const s = document.createElement('canvas'); s.width = cut(i + 1) - cut(i); s.height = src.height; s.style.cssText = `left:${cut(i) / k}px;width:${s.width / k}px;height:${h}px`; s.getContext('2d').drawImage(src, -cut(i), 0); return s; });
      box.replaceChildren(...threads);
    };
    const drop = ms => { moves = calm ? [] : threads.map((s, i) => s.animate([{ transform: hang(i) }, { transform: `translateY(${-slack(i) * 22}vh)` }], { duration: ms, easing: 'cubic-bezier(.2,.6,.3,1)', fill: 'both' })); };
    const tie = () => Promise.all(threads.map((s, i) => { if (calm || !moves[i]) return null; const now = getComputedStyle(s).transform; moves[i].cancel(); return s.animate([{ transform: now }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,0,.1,1)', fill: 'both' }).finished; }));
    const font = Promise.race([document.fonts.load('880 40px Display'), wait(2500)]);
    let done = 0; const count = p => p.then(v => { done++; return v; });
    const sheet = new Image(); sheet.src = `${ROOT}img/covers.webp?v=4`;
    const parts = [count(sheet.decode()), ...(now ? [count(import('./scene.js?v=5')), count(import('./vendor/three.min.js'))] : [])], total = parts.length;
    theSheet = sheet; parts.forEach(p => p.catch(() => {}));
    await font; fit(); addEventListener('resize', fit);
    let again = null; try { again = sessionStorage.getItem('seen'); sessionStorage.setItem('seen', '1'); } catch { /* private window */ }
    const min = calm || page || document.hidden ? 0 : again ? 350 : 1000, t0 = performance.now(); // nobody sits through the long one twice
    drop(min || 1);
    let f = 0, part = 0; const tick = () => {
      part = Math.max(part, Math.min(done / total, min ? (performance.now() - t0) / min : 1)); pct.textContent = Math.round(part * 99);
      if (sheet.naturalWidth) { flick.hidden = false; flick.style.backgroundPosition = `${f % 4 * 100 / 3}% ${Math.floor(f / 4) * 50}%`; f = (f + 1) % WORK.length; }
    }, ticking = setInterval(tick, 150); tick();
    try {
      await Promise.all(parts); later = true; if (now) await build(sheet);
    } catch (err) { later = false; console.warn('3D is not available here, showing the list instead.', err); }
    if (!gl) still();
    if (later && !gl) onWake(() => build(sheet).catch(() => {}));
    // Nothing moves in a tab nobody is looking at, so that tab doesn't wait for the threads.
    const seen = document.hidden ? null : new Promise(ok => document.addEventListener('visibilitychange', ok, { once: true }));
    if (seen) await Promise.race([wait(Math.max(0, min - (performance.now() - t0))).then(tie), seen]);
    clearInterval(ticking); pct.textContent = 100; removeEventListener('resize', fit); body.classList.remove('loading'); loader.classList.add('done'); setTimeout(() => loader.remove(), calm ? 0 : 650);
  }
  // The 3D scene is heavy, so the first screen opens as a still picture and the scene is built when the visitor
  // first moves, taps or presses a key. Someone who only looks gets it after a while too.
  let theSheet = null;
  function onWake(f) {
    const events = ['pointermove', 'pointerdown', 'wheel', 'keydown', 'touchstart'];
    const once = () => { events.forEach(n => removeEventListener(n, once)); clearTimeout(timer); setTimeout(f, 30); }, timer = setTimeout(once, 9000);
    events.forEach(n => addEventListener(n, once, { passive: true }));
    // The files come in quietly, so a slow connection doesn't delay the scene once it's wanted.
    setTimeout(() => {
      for (const f of ['scene.js?v=5', 'vendor/three.min.js']) { const l = document.createElement('link'); l.rel = 'modulepreload'; l.href = `${ROOT}js/${f}`; l.fetchPriority = 'low'; document.head.append(l); }
      new Image().src = `${ROOT}img/hem.webp`;
    }, 2500);
  }
  function build(sheet) {
    theSheet = sheet || theSheet;
    return building ||= (async () => {
      try {
        if (!strong()) { later = false; body.classList.add('no-gl'); return; }
        const [m] = await Promise.all([import('./scene.js?v=5'), import('./vendor/three.min.js')]);
        const g = m.createScene(canvas, { sheet: theSheet, focus: WORK.map(p => p.focus), active: onActive });
        const was = colors(), size = [innerWidth, innerHeight];
        await g.prepare(...was); gl = g; later = false; clear();
        if (`${was}` !== `${colors()}`) gl.theme(...colors()); if (`${size}` !== `${[innerWidth, innerHeight]}`) gl.resize(); // changed while it was being built
        sharpen(); if (!covered && view !== 'list') gl.start();
      } catch (err) { later = false; body.classList.add('no-gl'); console.warn('3D is not available here, showing the list instead.', err); }
    })();
  }
  // The covers start as thumbnails cut from one small file, and the sharp ones follow one by one.
  async function sharpen() {
    await wait(700); // the loading screen fades out first
    for (let i = 0; i < WORK.length; i++) {
      const n = (current + i) % WORK.length, url = small ? WORK[n].thumb : WORK[n].pic;
      try {
        const blob = await (await fetch(url)).blob();
        let pic; try { pic = await createImageBitmap(blob, { imageOrientation: 'flipY' }); } catch { pic = new Image(); pic.src = url; await pic.decode(); }
        gl?.picture(n, pic); await wait(60);
      } catch { /* the thumbnail stays */ }
    }
  }
  // Without 3D the name and the pot stand still, and the work opens as a list.
  function still() {
    body.classList.toggle('no-gl', !later); const c = document.createElement('canvas'), pot = $('.still-pot') || new Image(); c.className = 'still'; if (!pot.src) { pot.className = 'still-pot'; pot.alt = ''; pot.src = `${ROOT}img/pot.webp`; } canvas.after(c, pot);
    const place = () => { const n = drawName(c, innerWidth, innerHeight, Math.min(devicePixelRatio || 1, 2), getComputedStyle(root).getPropertyValue('--ink')), s = potRoom(n, innerWidth, innerHeight); pot.style.cssText = `left:${s.x}px;top:${s.y}px;height:${s.size * 3}px`; };
    place(); addEventListener('resize', place); draws = place;
    clear = () => { removeEventListener('resize', place); draws = () => {}; c.remove(); pot.style.transition = 'opacity .3s'; pot.style.opacity = 0; setTimeout(() => pot.remove(), 350); };
  }
  let draws = () => {};

  // Wheel, drag, touch and keys all feed the same number, so it feels the same on every device.
  const along = e => view === 'slider' || innerWidth < 761 ? -(view === 'slider' ? e.dx * 1.15 : e.dy * .95 + e.dx * .5) : -(e.dy + e.dx * .8);
  addEventListener('wheel', e => {
    if (covered || view === 'list' || menu.open) return; if (gl) e.preventDefault();
    const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX, px = e.deltaMode === 1 ? d * 30 : d;
    if (view === 'hero') { if (Math.abs(px) > 6 && performance.now() > wheelLock) { wheelLock = performance.now() + 900; to('work'); } return; }
    if (performance.now() < wheelLock) return; gl.push(Math.max(-1.2, Math.min(1.2, px * .0032)));
  }, { passive: false });
  // A tap or a swipe up on the still picture opens the work too, even if the scene gets ready halfway through it.
  let early = null;
  canvas.addEventListener('pointerdown', e => { early = !gl && later && view === 'hero' && !(e.pointerType === 'mouse' && e.button) ? { id: e.pointerId, x: e.clientX, y: e.clientY } : null; });
  addEventListener('pointerup', e => {
    if (!early || e.pointerId !== early.id) return; const d = early; early = null;
    if (view === 'hero' && !covered && (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 9 || (e.pointerType !== 'mouse' && d.y - e.clientY > 70))) to('work');
  });
  addEventListener('pointercancel', () => { early = null; });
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
    if (d.far < 9) { if (view === 'hero') to('work'); else { const i = gl.hit(e.clientX, e.clientY); if (i >= 0) go(`${ROOT}${WORK[i].id}/`, { at: [e.clientX, e.clientY] }); } }
    else if (view === 'spiral' || view === 'slider') gl.settle(d.start, d.speed);
    else if (view === 'hero' && e.pointerType !== 'mouse' && d.y - e.clientY > 70) to('work');
  };
  canvas.addEventListener('pointerup', release); canvas.addEventListener('pointercancel', release); canvas.addEventListener('pointerleave', () => { gl?.pointer(0, 0, false); gl?.unhover(); hideCursor(); });
  addEventListener('keydown', e => {
    if (menu.open || covered || view === 'list' || !langList.hidden || /INPUT|TEXTAREA/.test(document.activeElement?.tagName)) return;
    const n = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[e.key]; if (!n) return;
    e.preventDefault(); if (view === 'hero') { if (n > 0) to('work'); } else gl.nudge(n);
  });
  $('#back').addEventListener('click', () => gl?.nudge(-1)); $('#forth').addEventListener('click', () => gl?.nudge(1));

  // ---------- cursor label ----------
  function moveCursor(e) {
    if (view === 'hero') { hideCursor(); return; }
    const i = down ? -1 : gl.hover(e.clientX, e.clientY); cursor.textContent = i >= 0 ? t('Open {name}', { name: t(WORK[i % WORK.length].name) }) : t('Drag'); const show = i >= 0 || (down && down.far > 9);
    cursor.classList.toggle('on', !!show); canvas.style.cursor = i >= 0 ? 'pointer' : ''; cursor.style.transform = `translate(${Math.min(e.clientX + 16, innerWidth - cursor.offsetWidth - 10)}px,${e.clientY + 18}px)`;
  }
  function hideCursor() { cursor.classList.remove('on'); }
  $$('#rows a').forEach(a => {
    const p = WORK.find(w => a.href === `${ROOT}${w.id}/`); if (!p) return;
    a.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; if (peek.dataset.id !== p.id) { peek.dataset.id = p.id; peek.src = p.thumb; } peek.hidden = false; peek.style.transform = `translate(${Math.min(e.clientX + 24, innerWidth - peek.offsetWidth - 16)}px,${Math.max(76, Math.min(e.clientY - peek.offsetHeight / 2, innerHeight - peek.offsetHeight - 76))}px)`; });
    a.addEventListener('pointerleave', () => { peek.hidden = true; });
  });

  let rs; addEventListener('resize', () => { cancelAnimationFrame(rs); rs = requestAnimationFrame(() => gl?.resize()); });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); gl?.stop(); gl = null; still(); if (!covered) setView('list'); });
  await load();

  // What the rest of the site may ask the first screen to do.
  return {
    get gl() { return gl; }, get view() { return view; }, get current() { return current; },
    theme() { gl?.theme(...colors()); draws(); },
    speak() { onActive(current); gl?.resize(); },
    ready() { const v = VIEWS[wanted] || 'hero'; if (page) { if (gl) setView('spiral', true); gl?.still(); } else setView(v, v !== 'hero'); },
    look(v, jump) { if (jump) gl?.reset(); setView(VIEWS[v], jump); },
    rest() { gl?.stop(); }, wake() { if (gl && view !== 'list') gl.start(); },
    leave() { gl?.stop(); gl?.reset(); },
    cover(on) { covered = on; $('#stage').inert = on; $('footer.bar').inert = on; hideCursor(); peek.hidden = true; },
    // A card flies out to the exact spot where its page shows the cover, and back again.
    async fly(i, box, at) {
      if (!gl || view === 'list') return false; if (view === 'hero') setView('spiral');
      body.classList.add('paged'); await new Promise(ok => { gl.open(i, ...box, at, ok); setTimeout(ok, 2500); }); return true;
    },
    async land(i, v, box, uncover) {
      if (!gl || v === 'list' || v === 'home') return false;
      setView(VIEWS[v], true); gl.close(i, ...box); uncover(); gl.start(); await wait(500); return true;
    }
  };
}
