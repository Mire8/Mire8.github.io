// Small helpers every other file uses.
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const wait = ms => new Promise(r => setTimeout(r, ms));
export const root = document.documentElement;
export const body = document.body;

// The folder the site lives in, so it works at any address.
export const ROOT = new URL('../', import.meta.url).href;

export const keep = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* private window */ } }
};

export function tween(ms, draw) {
  const t0 = performance.now(), f = now => { const k = calm ? 1 : Math.max(0, Math.min(1, (now - t0) / ms)); draw(k); if (k < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
}

// Phones get smaller pictures wherever there is a choice.
export const small = Math.min(innerWidth, innerHeight) < 600;

const clock = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Addis_Ababa', hour: '2-digit', minute: '2-digit' });
export const addis = () => clock.format(new Date());
