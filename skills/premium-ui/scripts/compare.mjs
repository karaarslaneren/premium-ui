#!/usr/bin/env node
// premium-ui compare: are two directions different in composition, or one layout in two skins?
// Labels each cell of the first screen (12x8 desktop, 6x8 phone) by what stands there: . empty,
// t reading text, D display type, P picture, X type over a picture. Colour and typeface are ignored,
// a mirrored layout counts as the same.
//
//   node compare.mjs <url A> <url B> [more…]      (http or file URLs; Node 22+, Chrome)
//
// Share of cells that differ: under 0.35 one direction, 0.35–0.5 look again, over 0.5 different.
// Measured: one split hero in three skins 0.06–0.13; 13 unrelated real pages, median 0.65.
// Blind spot: it can't see inside pictures. Two full-screen photo pages look the same to it.
import { browser, sleep } from './cdp.mjs';

const urls = process.argv.slice(2).filter((a) => /^(https?|file):/.test(a));
if (urls.length < 2) { console.error('usage: node compare.mjs <url A> <url B> [more…]'); process.exit(2); }
const MAP = String.raw`(() => {
  const W = innerWidth, H = innerHeight, C = W < 600 ? 6 : 12, R = 8, big = W < 600 ? 32 : 40;
  const clip = (r) => { const x0 = Math.max(0, r.left), y0 = Math.max(0, r.top), x1 = Math.min(W, r.right), y1 = Math.min(H, r.bottom); return x1 - x0 > 1 && y1 - y0 > 1 ? [x0, y0, x1, y1] : null; };
  const shown = (e) => { const s = getComputedStyle(e); return e.checkVisibility ? e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) : s.visibility !== 'hidden' && +s.opacity > 0; };
  const pics = [], disp = [], text = []; let words = 0, maxPx = 0, maxWord = ''; const lefts = {};
  for (const e of document.querySelectorAll('body *')) {
    const inSvg = e.closest('svg') && e.tagName !== 'svg';
    const field = /^(SELECT|INPUT|TEXTAREA)$/.test(e.tagName) && !/range|hidden|checkbox|radio/.test(e.type);
    if (e.closest('option,select') && !field) continue;
    const own = e.getBoundingClientRect(); if (own.width <= 2 || own.height <= 2) continue; // visually hidden
    const isText = field || [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (!isText && inSvg) continue;
    if (!shown(e)) continue;
    const s = getComputedStyle(e);
    const media = /^(IMG|VIDEO|CANVAS|svg|PICTURE)$/.test(e.tagName) || e.hasAttribute('data-picture') || /url\(/.test(s.backgroundImage);
    if (media) { const b = clip(e.getBoundingClientRect()); if (b && (b[2] - b[0]) * (b[3] - b[1]) > 3600) pics.push(b); }
    if (!isText || e.closest('[aria-hidden=true]') && !e.closest('[data-visual-text]') && e.closest('script,style')) continue;
    if (/^(SCRIPT|STYLE|NOSCRIPT)$/.test(e.tagName)) continue;
    let px = parseFloat(s.fontSize);
    if (inSvg) { const m = e.getScreenCTM?.(); if (m) px *= Math.hypot(m.a, m.b); }
    if (field) { const b = clip(own), v = e.selectedOptions?.[0]?.text || e.value || e.placeholder || ''; if (b && v) { (px >= big ? disp : text).push(b); words += v.split(/\s+/).length; maxPx = Math.max(maxPx, px); } continue; }
    for (const n of e.childNodes) { if (n.nodeType !== 3 || !n.textContent.trim()) continue;
      const g = document.createRange(); g.selectNodeContents(n);
      let first = true;
      for (const q of g.getClientRects()) { const b = clip(q); if (!b) continue; (px >= big ? disp : text).push(b);
        if (first) { words += n.textContent.trim().split(/\s+/).length; first = false; const k = Math.round(b[0] / 8) * 8; lefts[k] = (lefts[k] || 0) + 1; }
        if (px > maxPx) { maxPx = px; maxWord = n.textContent.trim().slice(0, 30); } } }
  }
  const cover = (list, x0, y0, x1, y1) => { const N = 6; let c = 0; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = x0 + (i + .5) * (x1 - x0) / N, y = y0 + (j + .5) * (y1 - y0) / N; if (list.some((b) => x >= b[0] && x < b[2] && y >= b[1] && y < b[3])) c++; } return c / N / N; };
  const map = []; const share = { '.': 0, t: 0, D: 0, P: 0, X: 0 };
  for (let r = 0; r < R; r++) { let line = ''; for (let c = 0; c < C; c++) {
    const q = [c * W / C, r * H / R, (c + 1) * W / C, (r + 1) * H / R], p = cover(pics, ...q), d = cover(disp, ...q), t = cover(text, ...q);
    const k = p > .4 && (d > .2 || t > .2) ? 'X' : d > .2 ? 'D' : p > .4 ? 'P' : t > .08 ? 't' : '.'; line += k; share[k]++; } map.push(line); }
  for (const k in share) share[k] = +(share[k] / (C * R)).toFixed(2);
  return { w: W, map, share, words, display: Math.round(maxPx), displayText: maxWord, leftEdges: Object.entries(lefts).filter(([, n]) => n > 1).length, scrollH: +(document.documentElement.scrollHeight / H).toFixed(1) };
})()`;
const diff = (a, b) => { const x = a.join(''), y = b.join(''), m = b.map((r) => [...r].reverse().join('')).join(''); const d = (p, q) => [...p].filter((c, i) => c !== q[i]).length / p.length; return Math.min(d(x, y), d(x, m)); };
const out = {};
for (const [name, w, h] of [['desktop', 1440, 900], ['phone', 375, 812]]) {
  const maps = [];
  for (const url of urls) { const b = await browser(w, h); try { await b.go(url, 800); await b.settle(10000); await sleep(600); maps.push(await b.run(MAP)); } finally { b.close(); } }
  const pairs = [];
  maps.forEach((a, i) => maps.slice(i + 1).forEach((b, j) => { const d = diff(a.map, b.map); pairs.push({ pair: `${i + 1} and ${i + j + 2}`, differs: +d.toFixed(2), verdict: d < 0.35 ? 'one direction in two skins' : d < 0.5 ? 'look again' : 'different' }); }));
  out[name] = { pairs, screens: maps.map((m, i) => ({ n: i + 1, words: m.words, largestType: m.display, map: m.map })) };
}
console.log(JSON.stringify(out, null, 1));
