#!/usr/bin/env node
// premium-ui scene screenshots: scrolls a page in real time (headless Chrome over CDP) and
// captures one viewport per stop, so pinned / scrubbed scenes are seen the way a visitor sees
// them. Use it when there is no browser tool, or when the browser pane is hidden.
// snapshot.py's full-page shot can't show these pages: a tall window turns every 100vh scene huge.
//
// Usage (Node 22+, Chrome / Chromium / Edge installed; CHROME=/path overrides):
//   node scenes.mjs <url> [--out DIR] [--width 1440] [--height 900] [--stops auto|0,900,2400]
// A local file needs a server (python3 -m http.server) so module scripts and fonts load.
// A panel that scrolls a box instead of the window is scrolled in that box (`scrolls` names it).
// Writes DIR/NN-<y>.png (default DIR: ./scenes) and prints {height, shots}.
//
//   node scenes.mjs <url> --contrast [--width 1440] [--height 900] [--wait 3500]
// Pixel contrast instead of screenshots: runs verify.js, takes the text it could
// not judge (image, gradient or video behind it), scrolls to each, reads the
// pixels behind the letters from a screenshot and prints the measured ratios.
// fail = the median background misses AA; warn = the darkest/lightest quarter does.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { browser, outDir, pixelContrast, sleep } from './cdp.mjs';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i > -1 ? args[i + 1] : d; };
const url = args.find((a) => /^(https?|file):/.test(a));
if (!url) { console.error('usage: node scenes.mjs <url> [--out DIR] [--width 1440] [--height 900] [--stops auto|y1,y2] | --contrast [--wait 3500]'); process.exit(2); }
const out = opt('out', '.premium-ui/scenes'), w = +opt('width', 1440), h = +opt('height', 900), stops = opt('stops', 'auto');
const contrast = args.includes('--contrast'), wait = +opt('wait', 3500);

const b = await browser(w, h);
try {
  await b.go(url, wait); // fonts, intro, first reveals (raise --wait for long preloaders)
  if (!await b.settle()) console.error('content was still arriving after 20 s: these shots may show a half-loaded page');
  if (!await b.run('Promise.race([document.fonts.ready.then(() => 1), new Promise((r) => setTimeout(r, 8000, 0))])')) console.error('web fonts still loading after 8 s: these shots may show fallback faces (raise --wait)');
  if (contrast) {
    const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'verify.js'), 'utf8');
    const { probed, measured, fail, warn, unclear } = await pixelContrast(b, src, h);
    console.log(JSON.stringify({ probed, measured, fail, warn, unclear }, null, 2));
    process.exitCode = fail.length ? 1 : 0;
  } else {
    outDir(out);
    // An app shell often keeps the window still and scrolls a box inside it: then that box is what the stops move.
    const box = await b.run(`(() => { const d = document.documentElement; if (d.scrollHeight > innerHeight + 40) return null;
      const seen = (e) => { const r = e.getBoundingClientRect(); return Math.max(0, Math.min(r.right, innerWidth) - Math.max(r.left, 0)) * Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)); };
      const e = [...document.querySelectorAll('body, body *')].filter((e) => e.scrollHeight > e.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(e).overflowY) && seen(e) > innerWidth * innerHeight * .4).sort((a, b) => seen(b) - seen(a))[0];
      if (!e) return null; window.__box = e; return { name: e.tagName.toLowerCase() + (e.id ? '#' + e.id : ''), full: e.scrollHeight, view: e.clientHeight }; })()`);
    const H = box ? box.full : await b.run('document.documentElement.scrollHeight'), step = box ? box.view : h;
    const ys = stops === 'auto' ? Array.from({ length: Math.ceil(H / step) }, (_, i) => Math.max(0, Math.min(i * step, H - step))) : stops.split(',').map(Number);
    let n = 0;
    for (const y of [...new Set(ys)]) {
      if (box) await b.run(`(async () => { const a = __box.scrollTop; for (let i = 1; i <= 12; i++) { __box.scrollTop = a + (${y} - a) * i / 12; await new Promise((r) => setTimeout(r, 40)); } })()`);
      else await b.scroll(y);
      await sleep(1400); // let scroll-linked code settle
      writeFileSync(join(out, `${String(++n).padStart(2, '0')}-${y}.png`), await b.shot());
    }
    console.log(JSON.stringify({ height: H, ...(box && { scrolls: box.name }), shots: n, out, ...(await b.refused() && { notThePage: await b.refused() }) }));
  }
} finally { b.close(); }
