import { $, $$, calm, tween } from '../kit.js';

$$('.flip').forEach(b => b.addEventListener('click', () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); }));

// The points count up once, when they come into view.
const n = $('[data-count]'), to = +n.dataset.count;
const seen = new IntersectionObserver(([e]) => { if (!e.isIntersecting || calm) return; seen.disconnect(); tween(1100, k => { n.textContent = Math.round(to * (1 - (1 - k) ** 3)).toLocaleString('en-US'); }); });
seen.observe(n);
