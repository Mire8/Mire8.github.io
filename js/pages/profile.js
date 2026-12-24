import { $, $$, addis, calm, tween } from '../kit.js';
import { t, onLang } from '../lang.js';

// The demo phone: hold the fingerprint to unlock it, then move some money around.
const phone = $('#phone'), finger = $('#finger'), label = $('#finger-t'), bal = $('#ph-bal'); let money = 48250, timer;
const lock = on => { phone.classList.toggle('locked', on); label.textContent = t(on ? 'Hold to unlock' : 'Unlocked. Tap to lock'); $$('.ph-acts button').forEach(b => { b.disabled = on; }); };
const roll = to => { const a = money; money = to; tween(500, k => { bal.textContent = Math.round(a + (to - a) * k).toLocaleString('en-US'); }); };
let held = false; const stop = () => { clearTimeout(timer); finger.classList.remove('hold'); };
finger.addEventListener('pointerdown', () => { held = false; if (!phone.classList.contains('locked')) return; finger.classList.add('hold'); label.textContent = t('Reading'); timer = setTimeout(() => { held = true; stop(); lock(false); }, 700); });
['pointerup', 'pointercancel', 'pointerleave'].forEach(n => finger.addEventListener(n, () => { if (finger.classList.contains('hold')) { stop(); label.textContent = t('Hold a little longer'); } }));
finger.addEventListener('contextmenu', e => e.preventDefault());
finger.addEventListener('click', e => { if (held) { held = false; return; } if (!phone.classList.contains('locked')) lock(true); else if (e.detail === 0) lock(false); });
$$('.ph-acts button').forEach(b => b.addEventListener('click', () => {
  const n = +b.dataset.tx, li = document.createElement('li'), l = $('#ph-list'); roll(money + n); li.dataset.tx = b.dataset.tx; li.className = 'new';
  li.innerHTML = `<i class="${n > 0 ? 'b' : 'c'}"><svg class="i" aria-hidden="true"><use href="#i-${b.dataset.ic}"/></svg></i><span></span><small></small><b class="${n > 0 ? 'up' : ''}"></b>`;
  $('span', li).textContent = b.dataset.label; $('small', li).textContent = addis(); $('b', li).textContent = (n > 0 ? '+' : '') + n.toLocaleString('en-US'); l.prepend(li); while (l.children.length > 4) l.lastChild.remove();
}));
lock(true);
onLang(() => { lock(phone.classList.contains('locked')); $$('#ph-list [data-tx]').forEach(li => { $('span', li).textContent = $(`.ph-acts [data-tx="${li.dataset.tx}"]`).dataset.label; }); });

// The frame around the portrait weaves itself once, side after side, when it comes into view.
const starts = ['0 0,0 0,var(--w) 100%,var(--w) 100%', '0 var(--w),100% 0,100% 0,0 var(--w)',
  'calc(100% - var(--w)) 0,calc(100% - var(--w)) 0,100% 100%,100% 100%', '0 100%,100% calc(100% - var(--w)),100% calc(100% - var(--w)),0 100%'];
if (!calm) new IntersectionObserver((seen, watch) => {
  if (!seen.some(e => e.isIntersecting)) return; watch.disconnect();
  $$('.frame i').forEach((side, k) => side.animate({ clipPath: [`polygon(${starts[k]})`, getComputedStyle(side).clipPath] }, { duration: 520, delay: 250 + k * 480, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'backwards' }));
}, { threshold: .2 }).observe($('.frame'));
