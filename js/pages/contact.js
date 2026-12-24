import { $ } from '../kit.js';
import { t, onLang } from '../lang.js';

const addisNow = () => new Date(Date.now() + 3 * 36e5); // Addis Ababa is always three hours ahead of UTC
function hands() {
  const d = addisNow(), h = d.getUTCHours(), m = d.getUTCMinutes();
  $('#hand-h').setAttribute('transform', `rotate(${((h + 6) % 12 + m / 60) * 30})`); $('#hand-m').setAttribute('transform', `rotate(${m * 6})`);
  $('.day').textContent = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short' }).format(d);
}
hands(); setInterval(hands, 15000); $('#hand-s').style.animationDelay = `-${new Date().getSeconds()}s`;

const FORM_NOTE = 'Your own app opens with everything filled in, and nothing goes out until you press send there.', MAIL = 'mihretab8melak@gmail.com';
$('#copy').addEventListener('click', async e => {
  const b = e.currentTarget, icon = $('use', b); let said = 'Copied';
  try { await navigator.clipboard.writeText(MAIL); } catch { said = 'Selected'; getSelection().selectAllChildren(b.previousElementSibling); }
  b.setAttribute('aria-label', t(said)); icon.setAttribute('href', '#i-done'); clearTimeout(b.timer);
  b.timer = setTimeout(() => { b.setAttribute('aria-label', t('Copy')); icon.setAttribute('href', '#i-copy'); }, 1800);
});
// The letter goes out through the visitor's own mail or WhatsApp. Only the mail needs an address to answer to.
const letter = $('#form'), wrote = n => letter.elements[n].value.trim();
function ready(names) {
  const note = $('#form-note'); let bad = null;
  ['name', 'email', 'message'].forEach(n => { const el = letter.elements[n], ok = !names.includes(n) || (el.checkValidity() && !!el.value.trim()); el.setAttribute('aria-invalid', !ok); if (!ok) bad ||= el; });
  if (bad) { note.textContent = t(bad.name === 'email' && bad.value ? 'That email address looks incomplete.' : names.includes('email') ? 'Fill in your name, email and a message first.' : 'Fill in your name and a message first.'); bad.focus(); }
  return !bad;
}
letter.addEventListener('submit', e => {
  e.preventDefault(); if (!ready(['name', 'email', 'message'])) return;
  $('#form-note').textContent = t('Your email app should be open now. If it isn’t, write to {mail}.', { mail: MAIL });
  location.href = `mailto:${MAIL}?subject=${encodeURIComponent(`${wrote('about')}, from ${wrote('name')}`)}&body=${encodeURIComponent(`${wrote('message')}\n\n${wrote('name')}\n${wrote('email')}`)}`;
});
$('#by-wa').addEventListener('click', () => {
  if (!ready(['name', 'message'])) return;
  $('#form-note').textContent = t('WhatsApp should be open now, with your message in it.');
  open(`https://wa.me/251903259899?text=${encodeURIComponent(`${wrote('about')}, from ${wrote('name')}\n\n${wrote('message')}`)}`, '_blank', 'noopener');
});
onLang(() => { $('#form-note').textContent = t(FORM_NOTE); $('#copy').setAttribute('aria-label', t('Copy')); });
