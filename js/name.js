// The name, set in one size on two lines. The loading screen and the 3D scene share this drawing,
// so one can hand over to the other without a jump.
export const COLS = 132;
const LINES = ['Mihretab', 'Melak'], FACE = '880 200px Display';
const CAP = 0.729, GAP = .16;
// The font's own spacing is made for small text. At this size every letter moves a little closer.
const TRACK = -0.012;

function measure(ctx, word) {
  ctx.font = FACE;
  const at = [];
  let kern = 0;
  for (let i = 0; i < word.length; i++) { if (i) kern += TRACK; at.push(ctx.measureText(word.slice(0, i)).width / 200 + kern); }
  const a = ctx.measureText(word[0]), z = ctx.measureText(word[word.length - 1]);
  const left = -a.actualBoundingBoxLeft / 200;
  const right = at[at.length - 1] + z.actualBoundingBoxRight / 200;
  return { at, left, wide: right - left };
}

// Returns where everything ended up, in screen pixels, so the scene can work around the letters.
export function drawName(canvas, w, h, scale, color = '#fff') {
  const bar = document.querySelector('header.bar'), rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  const head = bar.offsetHeight, foot = document.querySelector('.hero').offsetTop, pad = parseFloat(getComputedStyle(bar).paddingLeft);
  canvas.width = Math.round(w * scale); canvas.height = Math.round(h * scale);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  const m = LINES.map(l => measure(ctx, l)), tall = CAP * 2 + GAP;
  const top = head + rem * .75, room = Math.max(90, foot - top - rem * 1.5);
  const s = Math.min((w - pad * 2) / m[0].wide, room / tall);
  const first = top + Math.min((room - s * tall) * .3, rem * (w < h ? 1 : 3)) + s * CAP, second = first + s * (GAP + CAP);
  ctx.fillStyle = color; ctx.textBaseline = 'alphabetic'; ctx.font = FACE.replace('200px', `${s}px`);
  LINES.forEach((line, n) => [...line].forEach((ch, i) => ctx.fillText(ch, pad + (m[n].at[i] - m[n].left) * s, n ? second : first)));
  return { size: s, first, second, right: [pad + m[0].wide * s, pad + m[1].wide * s], head, foot, pad, rem };
}

// The pot never covers a letter. It takes the largest free spot: after the short second line, after both lines,
// or on tall screens under the name.
export function potRoom({ first, second, right, size: s, head, foot, pad, rem }, W, H) {
  const end = H - document.querySelector('footer.bar').offsetHeight - rem * .3, edge = W - pad * .6, gap = s * .14, phone = W / H < .95;
  const hero = document.querySelector('.hero'), acts = hero.querySelector('.acts'), low = x => hero.offsetLeft + acts.offsetLeft + acts.offsetWidth > x ? Math.min(end, foot + acts.offsetTop - rem * .5) : end;
  const spots = [[right[1] + gap, edge, first + gap, low(right[1] + gap)], [right[0] + gap, edge, head, low(right[0] + gap)]]; if (phone) spots.push([pad, W - pad, second + gap, foot - rem * 1.5]);
  let best = null;
  for (const [x0, x1, y0, y1] of spots) { const size = Math.max(0, Math.min((y1 - y0) / 3, (x1 - x0) / 2.55, H * .2)); if (!best || size > best.size) best = { size, x: (x0 + x1) / 2, y: (y0 + y1) / 2 }; }
  return best;
}

// A fixed, uneven order so the threads never look like a sine wave.
export const SLACK = Float32Array.from({ length: COLS }, (_, i) => {
  const r = Math.sin(i * 127.1 + 11.7) * 43758.5453, f = r - Math.floor(r);
  return (f * .75 + .25) * (i % 2 ? 1 : -1);
});
