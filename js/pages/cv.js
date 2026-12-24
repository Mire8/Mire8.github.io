import { $, $$, calm, ROOT } from '../kit.js';
import { t, lang, onLang } from '../lang.js';

// Three versions of the CV, each with its own address, printout and PDF.
const papers = $$('.paper'), cvNote = $('#cv-note'), cvPdf = $('#pdf');
const cvNow = () => papers.find(p => !p.hidden), cvHash = kind => kind === 'full' ? location.pathname : `#${kind}`;
const cvSay = (text, back = 2600) => { cvNote.textContent = text; clearTimeout(cvSay.t); if (back) cvSay.t = setTimeout(() => { cvNote.textContent = t(`A4, ${cvNow().dataset.pages}`); }, back); };
function pickCv(kind) {
  const next = papers.find(p => p.dataset.cv === kind) || papers[0], same = !next.hidden;
  papers.forEach(p => { p.hidden = p !== next; }); $$('.tools [data-cv]').forEach(b => b.setAttribute('aria-pressed', b.dataset.cv === next.dataset.cv));
  cvPdf.href = next.dataset.file; cvPdf.download = next.dataset.file.split('/').pop().replace('mihretab-melak-cv', 'Mihretab-Melak-CV'); cvSay(t(`A4, ${next.dataset.pages}`), 0);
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
$('#cv-link').addEventListener('click', () => copy(`${ROOT}cv/${cvNow().dataset.cv === 'full' ? '' : `#${cvNow().dataset.cv}`}`, t('Link copied.')));

// cv/, cv/#flutter and cv/#odoo are one page showing a different sheet.
const fromAddress = () => pickCv(location.hash.slice(1) || 'full');
const speak = () => { $('.cv-lang').hidden = lang === 'en'; cvSay(t(`A4, ${cvNow().dataset.pages}`), 0); };
$('#p-cv').addEventListener('show', fromAddress); onLang(speak); fromAddress(); speak();
