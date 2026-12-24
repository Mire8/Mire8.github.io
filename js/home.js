import { COLS, SLACK, drawName, potRoom } from './name.js';
import { $, $$, calm, wait, root, body, ROOT, small } from './kit.js';
import { t } from './lang.js';
import { WORK, VIEWS } from './places.js';

// The first screen: loading, the 3D scene and the four ways to look at the work.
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
  let gl = null, view = 'hero', covered = !!page, current = 0, down = null, wheelLock = 0;
  const to = v => go(v === 'home' ? ROOT : `${ROOT}#${v}`);

  // ---------- the browsing views ----------
  const nowText = $('#now-text'), nowName = $('#now-name'), nowLine = $('#now-line'), nowOpen = $('#now-open');
  function onActive(i) {
    current = i; const p = WORK[i]; nowName.textContent = t(p.name); nowLine.textContent = t(p.line); nowOpen.href = `${ROOT}${p.id}/`; nowOpen.setAttribute('aria-label', t('Open {name}', { name: t(p.name) }));
    nowText.classList.remove('swap'); void nowText.offsetWidth; nowText.classList.add('swap');
  }
  function setView(v, jump) {
    if (!gl && v !== 'hero') v = 'list';
    view = v; body.dataset.view = v; $$('.views a').forEach(a => { a.dataset.to === v ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
    if (!gl) return; if (v === 'list') { gl.stop(); hideCursor(); } else { gl.go(v, jump); if (!covered) gl.start(); }
  }

  // ---------- loading: the name is woven thread by thread as the real files arrive ----------
  async function load() {
    const loader = $('#loader'), pct = $('#pct'), flick = $('#flick'), c = $('#weave'), ctx = c.getContext('2d'), src = document.createElement('canvas'), light = !strong();
    let w, h, k, name; const fit = () => { w = innerWidth; h = innerHeight; k = Math.min(devicePixelRatio || 1, 2); c.width = w * k; c.height = h * k; name = drawName(src, w, h, k, getComputedStyle(root).getPropertyValue('--ink')); };
    const font = Promise.race([document.fonts.load('880 40px Display'), wait(2500)]);
    let done = 0, shown = 0; const count = p => p.then(v => { done++; return v; });
    const sheet = new Image(); sheet.src = `${ROOT}img/thumbs.webp`;
    const parts = [count(sheet.decode()), ...(light ? [] : [count(import('./scene.js')), count(import('./vendor/three.min.js'))])], total = parts.length;
    parts.forEach(p => p.catch(() => {}));
    await font; fit(); addEventListener('resize', fit);
    let again = null; try { again = sessionStorage.getItem('seen'); sessionStorage.setItem('seen', '1'); } catch { /* private window */ }
    const min = calm || page || document.hidden ? 0 : again ? 500 : 1300, t0 = performance.now(); // nobody sits through the long one twice
    let last = 0, f = 0, stop = false;
    const finish = new Promise(ok => {
      const draw = now => {
        const real = done / total, timed = min ? Math.min(1, (now - t0) / min) : 1; shown += (Math.min(real, timed) - shown) * (min ? .16 : .5); if (real === 1 && timed === 1 && shown > .99) shown = 1;
        pct.textContent = Math.round(shown * 100); const e = calm ? 0 : Math.pow(1 - shown, 2.2); ctx.clearRect(0, 0, c.width, c.height);
        const cw = c.width / COLS; for (let i = 0; i < COLS; i++) { const x = Math.round(i * cw), x2 = Math.round((i + 1) * cw); ctx.drawImage(src, x, 0, x2 - x, src.height, x, -SLACK[i] * e * 1.25 * c.height, x2 - x, c.height); }
        if (now - last > 150 && sheet.naturalWidth) { last = now; flick.hidden = false; flick.style.backgroundPosition = `${f % 4 / 3 * 100}% ${Math.floor(f / 4) % 2 * 100}%`; f++; }
        if (shown === 1 || stop) ok(); else requestAnimationFrame(draw);
      }; requestAnimationFrame(draw);
      // Nothing is drawn in a tab nobody is looking at, so that tab doesn't wait for the drawing.
      if (document.hidden) Promise.all(parts).then(ok, ok); else document.addEventListener('visibilitychange', () => Promise.all(parts).then(ok, ok), { once: true });
    });
    try {
      const [, m] = await Promise.all(parts);
      if (!light) gl = m.createScene(canvas, { sheet, focus: WORK.map(p => p.focus), active: onActive });
    } catch (err) { console.warn('3D is not available here, showing the list instead.', err); }
    if (!gl) still(name, fit); await finish;
    removeEventListener('resize', fit); body.classList.remove('loading'); loader.classList.add('done'); setTimeout(() => loader.remove(), calm ? 0 : 650);
    if (gl) sharpen();
  }
  // The covers start as thumbnails cut from one small file, and the sharp ones follow one by one.
  async function sharpen() {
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
    body.classList.add('no-gl'); const c = document.createElement('canvas'), pot = new Image(); c.className = 'still'; pot.className = 'still-pot'; pot.alt = ''; pot.src = `${ROOT}img/pot.webp`; canvas.after(c, pot);
    const place = () => { const n = drawName(c, innerWidth, innerHeight, Math.min(devicePixelRatio || 1, 2), getComputedStyle(root).getPropertyValue('--ink')), s = potRoom(n, innerWidth, innerHeight); pot.style.cssText = `left:${s.x}px;top:${s.y}px;height:${s.size * 3}px`; };
    place(); addEventListener('resize', place); draws = place;
  }
  let draws = () => {};

  // Wheel, drag, touch and keys all feed the same number, so it feels the same on every device.
  const along = e => view === 'slider' || innerWidth < 761 ? -(view === 'slider' ? e.dx * 1.15 : e.dy * .95 + e.dx * .5) : -(e.dy + e.dx * .8);
  addEventListener('wheel', e => {
    if (covered || view === 'list' || menu.open) return; if (gl) e.preventDefault();
    const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX, px = e.deltaMode === 1 ? d * 30 : d;
    if (view === 'hero') { if (Math.abs(px) > 6 && performance.now() > wheelLock) { wheelLock = performance.now() + 900; to('work'); } return; }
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

  // ---------- list filter ----------
  $$('#filter button').forEach(b => b.addEventListener('click', () => {
    $$('#filter button').forEach(x => x.setAttribute('aria-pressed', x === b)); $$('#rows li').forEach(li => { li.hidden = !!b.dataset.kind && li.dataset.kind !== b.dataset.kind; }); $('#list').scrollTop = 0;
  }));

  // ---------- cursor label ----------
  function moveCursor(e) {
    if (view === 'hero') { hideCursor(); return; }
    const i = down ? -1 : gl.hover(e.clientX, e.clientY); cursor.textContent = i >= 0 ? t('Open {name}', { name: t(WORK[i % WORK.length].name) }) : t('Drag'); const show = i >= 0 || (down && down.far > 9);
    cursor.classList.toggle('on', !!show); canvas.style.cursor = i >= 0 ? 'pointer' : ''; if (view === 'grid' && i >= 0 && i % WORK.length !== current) onActive(i % WORK.length); cursor.style.transform = `translate(${Math.min(e.clientX + 16, innerWidth - cursor.offsetWidth - 10)}px,${e.clientY + 18}px)`;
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
