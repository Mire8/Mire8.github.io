import { calm, wait } from '../kit.js';
import { t, lang, onLang } from '../lang.js';

// The till on the Odoo page. It follows the three rules a plain Odoo install doesn't know:
// VAT at 15%, tax that a company holds back when it pays you, and the Ethiopian calendar.
const RATE = { vat: .15, held: .03, noNumber: .3, goods: 20000, work: 10000, cash: 50000 };
const form = document.querySelector('#till'), bill = document.querySelector('#bill'), roll = bill.parentElement, says = document.querySelector('#till-says'), ledger = document.querySelector('.ledger'), machine = document.querySelector('.machine');
const items = [...form.querySelectorAll('li')], put = (key, text, r = bill) => { r.querySelectorAll(`[data-v="${key}"]`).forEach(e => { e.textContent = text; }); };
const birr = n => n.toLocaleString('en-US'), local = () => lang === 'en' ? 'en-GB' : lang;
let number = 47, last = null, busy = false;

function count() {
  const lines = items.map(li => ({ li, kind: li.dataset.kind, price: +li.dataset.price, qty: +li.dataset.qty })).filter(l => l.qty);
  const total = kind => lines.reduce((sum, l) => sum + (kind && l.kind !== kind ? 0 : l.price * l.qty), 0);
  const net = total(), vat = Math.round(net * RATE.vat), firm = form.querySelector('#by-firm').checked, known = form.querySelector('#has-tin').checked;
  // Goods and services are looked at separately, and only from their own starting amount.
  const base = firm ? ['goods', 'work'].reduce((sum, k) => sum + (total(k) >= RATE[k] ? total(k) : 0), 0) : 0, rate = known ? RATE.held : RATE.noNumber;
  const held = Math.round(base * rate), sum = net + vat;
  return { lines, net, vat, sum, held, rate, due: sum - held, cash: form.elements.paid.value === 'cash' };
}

// Every browser already knows the Ethiopian calendar, it only has to be asked.
function dates() {
  const now = new Date(), zone = { timeZone: 'Africa/Addis_Ababa' }, ask = (cal, o) => new Intl.DateTimeFormat(`${local()}-u-ca-${cal}-nu-latn`, { ...zone, ...o }).formatToParts(now);
  const get = (parts, k) => parts.find(p => p.type === k)?.value || '', et = ask('ethiopic', { day: 'numeric', month: 'long', year: 'numeric' }), n = +get(ask('ethiopic', { month: 'numeric' }), 'month'), year = parseInt(get(et, 'year'), 10);
  // The tax year starts on the first of Hamle, the eleventh month.
  return { et: `${get(et, 'day')} ${get(et, 'month')} ${year}`, gc: new Intl.DateTimeFormat(`${local()}-u-nu-latn`, { ...zone, day: 'numeric', month: 'long', year: 'numeric' }).format(now), fy: n >= 11 ? year + 1 : year };
}

function write(o) {
  const d = dates();
  put('no', String(o.no).padStart(4, '0')); put('et', d.et); put('gc', d.gc); put('fy', t('Tax year {year}.', { year: d.fy }));
  bill.querySelector('[data-v=lines]').replaceChildren(...o.lines.map(l => {
    const li = document.createElement('li'); [['span', l.li.querySelector('b').textContent], ['span', `${l.qty} \u00d7 ${birr(l.price)}`], ['b', birr(l.qty * l.price)]].forEach(([tag, text]) => { const e = document.createElement(tag); e.textContent = text; li.append(e); }); return li;
  }));
  put('net', birr(o.net)); put('vat', birr(o.vat)); put('sum', birr(o.sum)); put('due', birr(o.due)); put('held', `\u2212${birr(o.held)}`);
  put('held-name', t(o.rate === RATE.held ? 'Withholding 3%' : 'Withholding 30%')); bill.querySelector('[data-v=held-row]').hidden = !o.held;
}
async function book(o) {
  const rows = [...ledger.querySelectorAll('tbody tr, tfoot tr')];
  for (const row of rows) {
    const cells = [...row.querySelectorAll('[data-l]')]; cells.forEach(c => { c.textContent = birr(o[c.dataset.l]); });
    row.hidden = cells[0].dataset.l === 'held' && !o.held; row.classList.remove('new'); void row.offsetWidth; row.classList.add('new'); if (!calm) await wait(170);
  }
}

async function print(quiet) {
  const o = count(); says.classList.remove('no');
  const no = !o.net ? t('Add something first.') : o.cash && o.due > RATE.cash ? t('Cash stops at 50,000 birr. Take this one by phone or bank.') : '';
  if (no) { says.textContent = no; says.classList.add('no'); if (!calm) machine.animate([0, -5, 5, -3, 3, 0].map(x => ({ transform: `translateX(${x}px)` })), 320); return; }
  if (busy) return; busy = true; o.no = quiet ? number : ++number; if (!quiet) says.textContent = t('Printing');
  if (last && !calm) { // the one before is torn off and falls
    const old = bill.cloneNode(true); old.removeAttribute('id'); old.classList.add('old'); old.setAttribute('aria-hidden', 'true'); roll.append(old);
    old.animate([{ transform: 'none' }, { transform: `translate(${number % 2 ? '' : '-'}14%,120%) rotate(${number % 2 ? 9 : -11}deg)` }], { duration: 620, easing: 'cubic-bezier(.5,0,.9,.6)' }).finished.then(() => old.remove());
  }
  last = o; write(o); put('screen', birr(o.due), machine);
  if (!calm) await bill.animate([{ transform: 'translateY(-101%)' }, { transform: 'none' }], { duration: 1500, easing: 'steps(26, end)' }).finished;
  if (!quiet) says.textContent = o.held ? t('Printed. {due} birr to collect, {held} to claim back later.', { due: birr(o.due), held: birr(o.held) }) : t('Printed. {due} birr to collect.', { due: birr(o.due) });
  busy = false; await book(o);
}

items.forEach(li => {
  const [less, more] = li.querySelectorAll('button'), out = li.querySelector('output'), step = +li.dataset.step, show = () => { out.textContent = li.dataset.qty; less.disabled = +li.dataset.qty <= 0; more.disabled = +li.dataset.qty >= step * 40; };
  [[less, -step], [more, step]].forEach(([b, by]) => b.addEventListener('click', () => { li.dataset.qty = Math.max(0, Math.min(step * 40, +li.dataset.qty + by)); show(); changed(); })); show();
});
function changed() { form.querySelector('#has-tin').disabled = !form.querySelector('#by-firm').checked; says.classList.remove('no'); says.textContent = t('Changed. Print it again.'); put('screen', birr(count().due), machine); }
form.addEventListener('change', changed);
form.addEventListener('submit', e => { e.preventDefault(); print(); });
onLang(() => { if (last) write(last); hint(); });
function hint() { says.classList.remove('no'); says.textContent = t('Change anything and print it again.'); }

// The first one prints itself when you get there.
hint();
write({ ...count(), no: number });
new IntersectionObserver(([e], me) => { if (!e.isIntersecting) return; me.disconnect(); print(true); }, { threshold: .35 }).observe(roll);
