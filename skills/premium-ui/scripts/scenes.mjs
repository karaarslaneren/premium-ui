#!/usr/bin/env node
// premium-ui scene screenshots: scrolls a page in real time (headless Chrome over CDP) and
// captures one viewport per stop, so pinned / scrubbed scenes are seen the way a visitor sees
// them. Use it when there is no browser tool, or when the browser pane is hidden.
// snapshot.py's full-page shot can't show these pages: a tall window turns every 100vh scene huge.
//
// Usage (Node 22+, Chrome / Chromium / Edge installed; CHROME=/path overrides):
//   node scenes.mjs <url> [--out DIR] [--width 1440] [--height 900] [--stops auto|0,900,2400]
// A local file needs a server (python3 -m http.server) so module scripts and fonts load.
// Writes DIR/NN-<y>.png (default DIR: ./scenes) and prints {height, shots}.
//
//   node scenes.mjs <url> --contrast [--width 1440] [--height 900] [--wait 3500]
// Pixel contrast instead of screenshots: runs verify.js, takes the text it could
// not judge (image, gradient or video behind it), scrolls to each, reads the
// pixels behind the letters from a screenshot and prints the measured ratios.
// fail = the median background misses AA; warn = the darkest/lightest quarter does.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { browser, pixelContrast, sleep } from './cdp.mjs';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i > -1 ? args[i + 1] : d; };
const url = args.find((a) => /^(https?|file):/.test(a));
if (!url) { console.error('usage: node scenes.mjs <url> [--out DIR] [--width 1440] [--height 900] [--stops auto|y1,y2] | --contrast [--wait 3500]'); process.exit(2); }
const out = opt('out', 'scenes'), w = +opt('width', 1440), h = +opt('height', 900), stops = opt('stops', 'auto');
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
    mkdirSync(out, { recursive: true });
    const H = await b.run('document.documentElement.scrollHeight');
    const ys = stops === 'auto' ? Array.from({ length: Math.ceil(H / h) }, (_, i) => Math.min(i * h, H - h)) : stops.split(',').map(Number);
    let n = 0;
    for (const y of [...new Set(ys)]) {
      await b.scroll(y);
      await sleep(1400); // let scroll-linked code settle
      writeFileSync(join(out, `${String(++n).padStart(2, '0')}-${y}.png`), await b.shot());
    }
    console.log(JSON.stringify({ height: H, shots: n, out }));
  }
} finally { b.close(); }
