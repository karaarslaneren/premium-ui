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
import { spawn, execSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inflateSync } from 'node:zlib';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i > -1 ? args[i + 1] : d; };
const url = args.find((a) => /^(https?|file):/.test(a));
if (!url) { console.error('usage: node scenes.mjs <url> [--out DIR] [--width 1440] [--height 900] [--stops auto|y1,y2] | --contrast'); process.exit(2); }
const out = opt('out', 'scenes'), w = +opt('width', 1440), h = +opt('height', 900), stops = opt('stops', 'auto');
const contrast = args.includes('--contrast'), wait = +opt('wait', 3500);

// Minimal PNG decoder for Chrome's screenshots (8-bit RGB / RGBA, not interlaced).
const decodePng = (buf) => {
  let i = 8, width, height, type; const idat = [];
  while (i < buf.length) {
    const len = buf.readUInt32BE(i), name = buf.toString('latin1', i + 4, i + 8), data = buf.subarray(i + 8, i + 8 + len);
    if (name === 'IHDR') { width = data.readUInt32BE(0); height = data.readUInt32BE(4); type = data[9]; if (data[8] !== 8 || data[12]) throw new Error('unsupported PNG'); }
    else if (name === 'IDAT') idat.push(data);
    else if (name === 'IEND') break;
    i += 12 + len;
  }
  const bpp = type === 6 ? 4 : 3, stride = width * bpp, raw = inflateSync(Buffer.concat(idat)), px = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    const f = raw[y * (stride + 1)], row = y * stride, src = y * (stride + 1) + 1;
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? px[row + x - bpp] : 0, b = y ? px[row - stride + x] : 0, c = x >= bpp && y ? px[row - stride + x - bpp] : 0;
      let v = raw[src + x];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      px[row + x] = v & 255;
    }
  }
  return { width, height, bpp, px };
};
const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

const which = (c) => { try { return execSync(`command -v ${c}`, { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { return ''; } };
const chrome = [process.env.CHROME,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  ...['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge'].map(which),
].find((p) => p && existsSync(p));
if (!chrome) { console.error('No Chrome/Chromium/Edge found; set CHROME=/path/to/browser'); process.exit(2); }

if (!contrast) mkdirSync(out, { recursive: true });
const port = 9300 + Math.floor(Math.random() * 600);
const proc = spawn(chrome, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'pui-'))}`, '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws, id = 0; const pending = new Map();
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
const run = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.value;

try {
  let target;
  for (let t = 0; t < 50 && !target; t++) { await sleep(200); try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page'); } catch {} }
  if (!target) throw new Error('Chrome did not open a debugging port');
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d.result); pending.delete(d.id); } };
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 600 });
  await send('Page.enable');
  await send('Page.navigate', { url });
  await sleep(wait); // fonts, intro, first reveals (raise --wait for long preloaders)
  if (contrast) {
    const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'verify.js'), 'utf8');
    const report = await run(`window.__PUI_PROBE = true; eval(${JSON.stringify(src)})`);
    const probe = report?.contrastProbe || [];
    const fail = [], warn = [], unclear = []; let measured = 0, last = null, img = null;
    for (const [i, p] of probe.entries()) {
      const top = Math.max(0, Math.round(p.y + p.h / 2 - h / 2));
      if (top !== last) {
        // Step there like a visitor so smooth-scroll and scroll-linked code follow, then settle.
        await run(`(async()=>{const a=scrollY,b=${top};for(let i=1;i<=12;i++){scrollTo(0,a+(b-a)*i/12);await new Promise(r=>setTimeout(r,40));}})()`);
        await run(`(() => { const el = document.querySelector('[data-pui-probe="${i}"]'); const r = el?.getBoundingClientRect(); if (r && (r.top < 0 || r.bottom > innerHeight)) el.scrollIntoView({ block: 'center', behavior: 'instant' }); })()`);
        await sleep(700); last = top;
        img = decodePng(Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
      }
      // Where the text is now (pinned and smooth-scrolled pages move it), and whether
      // another layer (a preloader, a modal, a sticky bar) covers it.
      const at = await run(`(() => { const el = document.querySelector('[data-pui-probe="${i}"]'); if (!el) return null;
        const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        if (cx < 0 || cy < 0 || cx >= innerWidth || cy >= innerHeight) return { x: r.left, y: r.top, w: r.width, h: r.height, off: true };
        const t = document.elementFromPoint(cx, cy);
        // A decorative child of the same control (an icon, a ripple) is not a cover.
        const own = el.parentElement?.parentElement?.contains(t) && !(t.innerText || '').trim();
        const cover = t && !own && !el.contains(t) && !t.contains(el) ? (t.id ? t.tagName.toLowerCase() + '#' + t.id : t.tagName.toLowerCase() + (t.classList[0] ? '.' + t.classList[0] : '')) : null;
        return { x: r.left, y: r.top, w: r.width, h: r.height, cover }; })()`);
      if (!at) { unclear.push(`${p.sel}: gone from the page`); continue; }
      if (at.off) { unclear.push(`${p.sel}: outside the viewport (horizontal track or hidden slide): check by eye`); continue; }
      if (at.cover) { unclear.push(`${p.sel}: covered by ${at.cover} (preloader or overlay? raise --wait)`); continue; }
      const x0 = Math.max(0, Math.round(at.x)), y0 = Math.max(0, Math.round(at.y));
      const x1 = Math.min(img.width, Math.round(at.x + at.w)), y1 = Math.min(img.height, Math.round(at.y + at.h));
      if (x1 - x0 < 2 || y1 - y0 < 2) { unclear.push(`${p.sel}: not on screen`); continue; }
      // Background pixels = those clearly unlike the text colour (glyphs and their anti-aliasing drop out).
      const bg = [];
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
        const o = (y * img.width + x) * img.bpp, c = [img.px[o], img.px[o + 1], img.px[o + 2]];
        if (Math.hypot(c[0] - p.fg[0], c[1] - p.fg[1], c[2] - p.fg[2]) > 80) bg.push(ratio(c, p.fg));
      }
      if (bg.length < (x1 - x0) * (y1 - y0) * 0.2) { unclear.push(`${p.sel}: background too close to the text colour to separate (check by eye)`); continue; }
      bg.sort((a, b) => a - b); measured++;
      const med = bg[bg.length >> 1], q = bg[Math.floor(bg.length / 4)];
      const line = `${p.sel}: median ${med.toFixed(2)}:1, worst quarter ${q.toFixed(2)}:1 (need ${p.need})`;
      if (med < p.need - 0.05) fail.push(line); else if (q < p.need) warn.push(line);
    }
    console.log(JSON.stringify({ probed: probe.length, measured, fail, warn, unclear }, null, 2));
    process.exitCode = fail.length ? 1 : 0;
  } else {
  const H = await run('document.documentElement.scrollHeight');
  const ys = stops === 'auto' ? Array.from({ length: Math.ceil(H / h) }, (_, i) => Math.min(i * h, H - h)) : stops.split(',').map(Number);
  let n = 0;
  for (const y of [...new Set(ys)]) {
    // scroll in steps so scroll-linked code (ScrollTrigger, Lenis, observers) sees the path, then let it settle
    await run(`(async()=>{const a=scrollY,b=${y};for(let i=1;i<=12;i++){scrollTo(0,a+(b-a)*i/12);await new Promise(r=>setTimeout(r,40));}})()`);
    await sleep(1400);
    const { data } = await send('Page.captureScreenshot', { format: 'png' });
    writeFileSync(join(out, `${String(++n).padStart(2, '0')}-${y}.png`), Buffer.from(data, 'base64'));
  }
  console.log(JSON.stringify({ height: H, shots: n, out }));
  }
} finally { try { ws?.close(); } catch {} proc.kill(); }
