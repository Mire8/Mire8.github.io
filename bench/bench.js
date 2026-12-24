import { t, firstLang } from '../js/lang.js';
await firstLang();

// The cables are real ropes: a chain of points that keep their distance and fall.
// The payment logic is the part I get hired for: nothing is lost when a cable is out,
// and nothing is booked twice when a message arrives twice.
{
const $ = s => document.querySelector(s);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const bench = $('#bench'), canvas = $('#wires'), ctx = canvas.getContext('2d');
const say = t => { $('#say').textContent = t; };
const birr = n => n.toLocaleString('en-US');

// ---------- cables ----------
const N = 15;
let running = false, onscreen = true, ready = false;

class Wire {
  constructor(from, to, colour, tracer, name) {
    Object.assign(this, { from, to, colour, tracer, name, plugged: true, drag: null, pulses: [] });
    this.p = Array.from({ length: N }, () => ({ x: 0, y: 0, ox: 0, oy: 0 }));
    this.el = document.createElement('button');
    this.el.className = 'plug'; this.el.type = 'button';
    this.label();
    bench.append(this.el);
    this.listen();
  }
  label() { this.el.setAttribute('aria-label', t(this.plugged ? 'Unplug the cable {name}' : 'Plug in the cable {name}', { name: t(this.name) })); }
  place(first) {
    this.a = portXY(this.from); this.b = portXY(this.to);
    this.vertical = Math.abs(this.b.y - this.a.y) > Math.abs(this.b.x - this.a.x) * 1.1 && innerWidth < 1240;
    const d = Math.hypot(this.b.x - this.a.x, this.b.y - this.a.y);
    this.seg = (d * (this.vertical ? 1.1 : 1.14) + 26) / (N - 1);
    if (first) this.p.forEach((q, i) => {
      const t = i / (N - 1);
      q.x = q.ox = this.a.x + (this.b.x - this.a.x) * t;
      q.y = q.oy = this.a.y + (this.b.y - this.a.y) * t + Math.sin(t * Math.PI) * 24;
    });
  }
  listen() {
    let start = null;
    this.el.addEventListener('pointerdown', e => {
      this.el.setPointerCapture(e.pointerId);
      const o = bench.getBoundingClientRect();
      start = { x: e.clientX, y: e.clientY, moved: false };
      this.drag = { x: e.clientX - o.left, y: e.clientY - o.top };
      wake();
    });
    this.el.addEventListener('pointermove', e => {
      if (!start) return;
      const o = bench.getBoundingClientRect();
      if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 8) start.moved = true;
      this.drag = { x: e.clientX - o.left, y: e.clientY - o.top };
      if (start.moved && this.plugged && Math.hypot(this.drag.x - this.b.x, this.drag.y - this.b.y) > 34) this.pull();
      wake();
    });
    const up = () => {
      if (!start) return;
      const moved = start.moved; start = null;
      const near = this.drag && Math.hypot(this.drag.x - this.b.x, this.drag.y - this.b.y) < 60;
      this.drag = null;
      if (moved && !this.plugged && near) this.push();
      if (moved) this.skipClick = true;
      wake();
    };
    this.el.addEventListener('pointerup', up);
    this.el.addEventListener('pointercancel', up);
    this.el.addEventListener('click', () => {
      if (this.skipClick) { this.skipClick = false; return; }
      this.plugged ? this.pull() : this.push();
      wake();
    });
  }
  pull() {
    this.plugged = false; this.label();
    const lost = this.pulses.splice(0);
    lost.forEach(l => l.fail && l.fail());
    if (!lost.length) say(t('You pulled the cable {name}. Pay another invoice and see where the money waits.', { name: t(this.name) }));
  }
  push() {
    this.plugged = true; this.label();
    say(t('The cable {name} is back in.', { name: t(this.name) }));
    flushAll();
  }
  send(colour, done, fail) {
    if (calm) { done(); return; }
    this.pulses.push({ t: 0, colour, done, fail }); wake();
  }
  step() {
    const p = this.p, last = N - 1;
    for (const q of p) {
      const vx = (q.x - q.ox) * .965, vy = (q.y - q.oy) * .965;
      q.ox = q.x; q.oy = q.y; q.x += vx; q.y += vy + .55;
    }
    const hold = this.drag && !this.plugged ? this.drag : this.plugged ? this.b : null;
    for (let k = 0; k < 16; k++) {
      p[0].x = this.a.x; p[0].y = this.a.y;
      // The first stretch leaves the socket straight, like a real strain relief.
      if (this.vertical) p[1].x = this.a.x; else p[1].y = this.a.y + (p[1].y - this.a.y) * .5;
      if (hold) { p[last].x = hold.x; p[last].y = hold.y; }
      // Seated plugs hold the last bit of cable square to the socket.
      if (hold && this.plugged) for (const k of [1, 2]) {
        p[last - k].x = this.vertical ? hold.x : hold.x - 14 * k;
        p[last - k].y = this.vertical ? hold.y - 14 * k : hold.y;
      }
      for (let i = 0; i < last; i++) {
        const a = p[i], b = p[i + 1];
        let dx = b.x - a.x, dy = b.y - a.y; const d = Math.hypot(dx, dy) || .01;
        const f = (d - this.seg) / d * .5; dx *= f; dy *= f;
        a.x += dx; a.y += dy; b.x -= dx; b.y -= dy;
      }
    }
    if (hold) { p[last].x = hold.x; p[last].y = hold.y; }
    const floor = canvas.clientHeight - 14;
    for (const q of p) if (q.y > floor) { q.y = floor; q.ox = q.x - (q.x - q.ox) * .6; }
    for (const u of [...this.pulses]) {
      u.t += .022;
      if (u.t >= 1) { this.pulses.splice(this.pulses.indexOf(u), 1); u.done(); }
    }
    this.el.style.transform = `translate(${p[last].x - (this.vertical ? 0 : 10)}px,${p[last].y}px)`;
  }
  still() { return !this.drag && !this.pulses.length && this.p.every(q => Math.hypot(q.x - q.ox, q.y - q.oy) < .06); }
  path() {
    const p = this.p; ctx.beginPath(); ctx.moveTo(p[0].x, p[0].y);
    for (let i = 1; i < N - 1; i++) ctx.quadraticCurveTo(p[i].x, p[i].y, (p[i].x + p[i + 1].x) / 2, (p[i].y + p[i + 1].y) / 2);
    ctx.lineTo(p[N - 1].x, p[N - 1].y);
  }
  draw() {
    const p = this.p;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.save(); ctx.translate(0, 7); this.path(); ctx.strokeStyle = 'rgba(20,8,2,.22)'; ctx.lineWidth = 10; ctx.stroke(); ctx.restore();
    this.path(); ctx.strokeStyle = '#24130b'; ctx.lineWidth = 12; ctx.stroke();
    this.path(); ctx.strokeStyle = this.colour; ctx.lineWidth = 9; ctx.stroke();
    // Cloth cable: two dashed passes cross like a braid, then one thin line of light along the top.
    ctx.save(); ctx.lineCap = 'butt';
    ctx.strokeStyle = this.tracer; ctx.lineWidth = 9; ctx.setLineDash([1.5, 4.5]); ctx.stroke();
    ctx.lineWidth = 3.4; ctx.setLineDash([3, 3]); ctx.lineDashOffset = 2.2; ctx.stroke();
    ctx.setLineDash([]); ctx.translate(-1.3, -2.6); this.path(); ctx.strokeStyle = 'rgba(255,255,255,.42)'; ctx.lineWidth = 1.3; ctx.stroke(); ctx.restore();
    for (const u of this.pulses) {
      const f = u.t * (N - 1), i = Math.min(N - 2, f | 0), k = f - i;
      const x = p[i].x + (p[i + 1].x - p[i].x) * k, y = p[i].y + (p[i + 1].y - p[i].y) * k;
      ctx.beginPath(); ctx.arc(x, y, 14, 0, 7); ctx.fillStyle = '#24130b'; ctx.fill();
      ctx.beginPath(); ctx.arc(x, y, 11, 0, 7); ctx.fillStyle = u.colour; ctx.fill();
      ctx.fillStyle = '#4b2f22'; ctx.font = '700 10px Text'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ETB', x, y + .5);
    }
    socket(this.a.x, this.a.y, this.vertical, this.colour, false);
    const e = p[N - 1], c = p[N - 3];
    const ang = this.plugged && !this.drag ? (this.vertical ? Math.PI / 2 : 0) : Math.atan2(e.y - c.y, e.x - c.x);
    if (!this.plugged) socket(this.b.x, this.b.y, this.vertical, this.colour, true);
    ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(ang);
    if (!this.plugged) for (const y of [-6, 4]) { ctx.fillStyle = '#c79a4b'; ctx.fillRect(2, y, 11, 3); ctx.fillStyle = '#f7e3b4'; ctx.fillRect(2, y, 10, 1); }
    ctx.fillStyle = '#24130b'; round(-29, -13, 32, 26, 5); round(-35, -7, 9, 14, 3); ctx.fillStyle = this.colour; round(-26, -10, 26, 20, 3); round(-33, -5, 6, 10, 2);
    ctx.fillStyle = 'rgba(36,19,11,.2)'; round(-26, 4, 26, 6, 3); ctx.fillStyle = 'rgba(255,255,255,.5)'; round(-24, -8.6, 22, 1.8, 1);
    for (const x of [-22, -17, -12]) { ctx.fillStyle = 'rgba(36,19,11,.6)'; ctx.fillRect(x, -5.5, 2, 11); ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(x + 2, -5.5, .9, 11); }
    screw(-5, 0, 2.7, .6);
    ctx.restore();
  }
}
function round(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); }
function screw(x, y, r, turn) {
  ctx.fillStyle = '#7c6a5e'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.fillStyle = '#d8cbc1'; ctx.beginPath(); ctx.arc(x - r * .12, y - r * .15, r * .78, 0, 7); ctx.fill();
  ctx.strokeStyle = '#3b2a20'; ctx.lineWidth = r * .32; ctx.lineCap = 'butt'; const c = Math.cos(turn) * r * .75, s = Math.sin(turn) * r * .75; ctx.beginPath(); ctx.moveTo(x - c, y - s); ctx.lineTo(x + c, y + s); ctx.stroke();
}
function socket(x, y, vertical, colour, empty) {
  ctx.save(); ctx.translate(x, y); if (vertical) ctx.rotate(Math.PI / 2);
  const l = empty ? -4 : -10, w = empty ? 16 : 18;
  ctx.fillStyle = '#24130b'; round(l, -19, w, 38, 4); ctx.fillStyle = '#4a3a31'; round(l + 1.5, -17.5, w - 3, 35, 3); ctx.fillStyle = 'rgba(255,255,255,.22)'; round(l + 2.5, -16.8, w - 5, 1.2, .6);
  screw(l + w / 2, -13, 2.4, .9); screw(l + w / 2, 13, 2.4, 2.3);
  ctx.fillStyle = '#120904'; round(l + 3, -8.5, w - 6, 17, 2);
  if (empty) for (const y of [-6, 3]) { ctx.fillStyle = '#c79a4b'; ctx.fillRect(l + 5, y, w - 10, 3); }
  if (empty) { ctx.strokeStyle = colour; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(-1, 0, 24, 0, 7); ctx.setLineDash([5, 6]); ctx.stroke(); }
  ctx.restore();
}
function portXY(name) {
  const r = bench.querySelector(`[data-port="${name}"]`).getBoundingClientRect(), o = bench.getBoundingClientRect();
  return { x: r.left - o.left, y: r.top - o.top };
}

const wires = {
  payM: new Wire('phone-mpesa', 'mpesa-in', '#3fa45b', '#ffffff', 'from the phone to M-Pesa'),
  payC: new Wire('phone-chapa', 'chapa-in', '#5aa7e0', '#ffffff', 'from the phone to Chapa'),
  backM: new Wire('mpesa-out', 'module-in-m', '#f0a8ba', '#b5371f', 'from M-Pesa to my module'),
  backC: new Wire('chapa-out', 'module-in-c', '#ef7d32', '#24130b', 'from Chapa to my module'),
  book: new Wire('module-out', 'odoo-in', '#f2c230', '#2f5fb0', 'from my module to Odoo')
};
const all = Object.values(wires);

function size(first) {
  const w = bench.clientWidth, h = bench.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
  canvas.width = w * d; canvas.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0);
  all.forEach(x => x.place(first === true)); ready = true; if (first === true) for (let i = 0; i < 160; i++) all.forEach(x => x.step());
  wake();
}
let before = 0;
function wake() { if (ready && !running && onscreen) { running = true; before = performance.now(); requestAnimationFrame(frame); } }
let carry = 0;
function frame(now) {
  carry = Math.min(carry + now - before, 60); before = now;
  while (carry >= 16.6) { all.forEach(x => x.step()); carry -= 16.6; }
  ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
  all.forEach(x => x.draw());
  if (onscreen && !all.every(x => x.still())) requestAnimationFrame(frame); else running = false;
}
new IntersectionObserver(([e]) => { onscreen = e.isIntersecting; if (onscreen) wake(); }).observe(bench);

// ---------- payments ----------
let no = 41;
const prices = [3200, 1150, 5450, 700, 1200, 2480, 960];
const make = () => ({ no: String(no).padStart(4, '0'), amount: prices[no++ % prices.length], state: 'open' });
let invoices = [make(), make(), make(), make()];
let taken = 0, booked = 0, last = null, refs = 700;
const names = { mpesa: 'M-Pesa', chapa: 'Chapa' };
const gates = {
  mpesa: { el: $('#mpesa .status'), pay: wires.payM, back: wires.backM, out: [], tries: 0 },
  chapa: { el: $('#chapa .status'), pay: wires.payC, back: wires.backC, out: [], tries: 0 }
};
const queue = []; const seen = new Set(); let handing = false;

function set(el, text, tone = '') { el.textContent = text; el.className = `status ${tone}`; }
const modStatus = (t, tone) => set($('#module .status'), t, tone);
const step = (id, how) => { $(id).className = how || ''; };

function showInvoices(flash) {
  $('#rows').replaceChildren(...invoices.map(v => {
    const tr = document.createElement('tr');
    tr.className = (v.state === 'paid' ? 'paid' : '') + (flash === v ? ' flash' : '');
    for (const cell of [v.no, `ETB ${birr(v.amount)}`, t(v.state === 'paid' ? 'Paid' : 'Not paid')]) tr.insertCell().textContent = cell;
    return tr;
  }));
  $('#taken').textContent = birr(taken); $('#booked').textContent = birr(booked);
  $('#diff').textContent = birr(taken - booked); $('.diff').classList.toggle('off', taken !== booked);
  const next = invoices.find(v => v.state === 'open');
  $('#inv-no').textContent = next.no; $('#inv-amt').textContent = birr(next.amount);
}
function topUp() {
  while (invoices.filter(v => v.state === 'open').length < 2) invoices.push(make());
  while (invoices.length > 5 && invoices[0].state === 'paid') invoices.shift();
}

function pay() {
  const via = document.querySelector('input[name=via]:checked').value, g = gates[via];
  const inv = invoices.find(v => v.state === 'open');
  if (!g.pay.plugged) {
    set($('#phone-status'), t('Can’t reach {name}. Nothing was charged.', { name: names[via] }), 'bad');
    say(t('That cable is out, so the payment never started. The customer keeps their money and can try again.'));
    return;
  }
  $('#pay').disabled = true;
  set($('#phone-status'), t('Paying'));
  const p = { ref: `QK${++refs}`, inv, via };
  g.pay.send('#fff', () => {
    inv.state = 'sent'; taken += inv.amount; topUp();
    set($('#phone-status'), t('Paid. Thank you.'), 'ok'); $('#pay').disabled = false;
    set(g.el, t('Took ETB {n}', { n: birr(inv.amount) }), 'ok');
    g.out.push(p); showInvoices(); flushGate(via);
  }, () => {
    $('#pay').disabled = false;
    set($('#phone-status'), t('Connection dropped. Nothing was charged.'), 'bad');
    say(t('You cut the line mid-payment. It was never confirmed, so nobody was charged.'));
  });
}

function flushGate(via) {
  const g = gates[via]; clearTimeout(g.timer);
  if (!g.out.length || g.busy) return;
  const p = g.out[0];
  const failed = () => {
    g.busy = false; g.tries++;
    set(g.el, t('Callback for {ref} not delivered. Try {n}, trying again.', { ref: p.ref, n: g.tries }), 'bad');
    say(t('{name} has the money and can’t tell Odoo yet. It keeps trying, and the difference shows what is still on its way.', { name: names[via] }));
    g.timer = setTimeout(() => flushGate(via), 2200);
  };
  if (!g.back.plugged) return failed();
  g.busy = true;
  g.back.send('#fff', () => { g.busy = false; g.tries = 0; g.out.shift(); set(g.el, t('Callback delivered'), 'ok'); receive(p); flushGate(via); }, failed);
}

function receive(p) {
  last = p; $('#again').disabled = false;
  step('#step-real', 'yes'); step('#step-new'); step('#step-book');
  if (seen.has(p.ref)) {
    step('#step-new', 'no'); modStatus(t('{ref} came in before. Ignored.', { ref: p.ref }), 'ok');
    say(t('Same callback, second time. The module has seen that reference, so nothing is booked twice.'));
    return;
  }
  seen.add(p.ref); step('#step-new', 'yes'); queue.push(p); flushQueue();
}

function flushQueue() {
  if (!queue.length || handing) return;
  const p = queue[0];
  if (!wires.book.plugged) {
    modStatus(t('Holding {n} for Odoo', { n: queue.length }), 'bad');
    say(t('Odoo is out of reach, so my module keeps the payment and waits. Plug the cable back in.'));
    return;
  }
  handing = true;
  wires.book.send('#fff', () => {
    handing = false; queue.shift(); step('#step-book', 'yes'); modStatus(t('Listening'));
    p.inv.state = 'paid'; booked += p.inv.amount; showInvoices(p.inv);
    say(t(taken === booked
      ? 'Invoice {no} is paid and reconciled. Difference zero. Try it again with a plug pulled out.'
      : 'Invoice {no} is in. Still catching up on the rest.', { no: p.inv.no }));
    flushQueue();
  }, () => { handing = false; flushQueue(); });
}
function flushAll() { flushGate('mpesa'); flushGate('chapa'); flushQueue(); }

let touched = false;
$('#pay').addEventListener('click', () => { touched = true; pay(); });
// Run one payment by itself so the page explains itself.
if (!calm) setTimeout(() => { if (!touched && onscreen && scrollY < 200 && all.every(w => w.plugged)) pay(); }, 1500);
$('#again').addEventListener('click', () => {
  const back = gates[last.via].back, p = last;
  if (!back.plugged) { say(t('That cable is out. Plug it back in, then send the callback again.')); return; }
  back.send('#ffd9e1', () => receive(p));
});

showInvoices();
document.fonts.ready.then(() => { size(true); new ResizeObserver(() => size()).observe(bench); });
addEventListener('resize', () => ready && size());
}
// Tell the page around this one how tall the bench is.
if (parent !== window) new ResizeObserver(() => parent.postMessage({ bench: document.documentElement.offsetHeight }, '*')).observe(document.documentElement);
