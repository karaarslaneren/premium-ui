// Shared by scenes.mjs, story.mjs and probe.mjs: headless Chrome over the DevTools protocol,
// a minimal PNG decoder, and the pixel contrast measurement. No dependencies (Node 22+).
import { spawn, execSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inflateSync } from 'node:zlib';

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const which = (c) => { try { return execSync(`command -v ${c}`, { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { return ''; } };

// A folder for pictures and reports. Inside a project's .premium-ui it brings its own .gitignore, so nobody commits it by accident.
// Run from inside the skill, reports of all projects would pile up in it, and the waivers of one would silence the audit of the next.
export const outDir = (dir) => {
  const skill = realpathSync(join(dirname(fileURLToPath(import.meta.url)), '..')), to = relative(skill, resolve(realpathSync(process.cwd()), dir)); // real paths: the skill is often a link
  if (!to.startsWith('..') && !isAbsolute(to)) { console.error(`${dir} would be inside the skill's own folder. Go to the project first (cd …; node ${join(skill, 'scripts')}/…), or give --out with a folder of the project`); process.exit(2); }
  mkdirSync(dir, { recursive: true });
  if (/(^|[\\/])\.premium-ui[\\/]/.test(dir) && !existsSync(join(dir, '.gitignore'))) writeFileSync(join(dir, '.gitignore'), '*\n');
  return dir;
};

// chrome-headless-shell comes first: the full Chrome flashes an icon in the macOS Dock at every start, even headless.
// Newest version in the folder `npx @puppeteer/browsers install chrome-headless-shell@stable --path ~/.cache/puppeteer` fills.
const shells = () => { const root = join(homedir(), '.cache', 'puppeteer', 'chrome-headless-shell'); try {
  return readdirSync(root).sort((a, b) => b.split('-').pop().localeCompare(a.split('-').pop(), 'en', { numeric: true }))
    .flatMap((v) => readdirSync(join(root, v)).map((d) => join(root, v, d, 'chrome-headless-shell'))); } catch { return []; } };
const chromePath = () => [process.env.CHROME, ...shells(),
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  ...['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge'].map(which),
].find((p) => p && existsSync(p));

for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.once(s, () => process.exit(1)); // so the exit handlers run

const told = new Set(); // one warning per address, however many browsers open it
const reaps = new Set(); process.on('exit', () => reaps.forEach((f) => f())); // one listener, however many browsers

// Start a headless browser with one page at width×height.
export const browser = async (width, height) => {
  const chrome = chromePath();
  if (!chrome) { console.error('No Chrome/Chromium/Edge found; set CHROME=/path/to/browser'); process.exit(2); }
  const dir = mkdtempSync(join(tmpdir(), 'pui-'));
  const proc = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--hide-scrollbars', '--disable-component-update', '--allow-file-access-from-files',
    ...(process.platform === 'darwin' && chrome.endsWith('chrome-headless-shell') ? ['--use-angle=metal'] : []), 'about:blank'], { stdio: 'ignore' });
  // A script that crashes or calls process.exit() must leave neither its browser running nor its profile (~10 MB) on disk.
  // Chrome's helpers may write for a moment after it dies, so the removal is tried again, blocking: exit handlers can't await.
  const wipe = () => { for (let i = 0; i < 12 && existsSync(dir); i++) { try { rmSync(dir, { recursive: true, force: true }); } catch {} if (existsSync(dir)) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 80); } };
  const reap = () => { try { proc.kill('SIGKILL'); } catch {} wipe(); }; reaps.add(reap);
  proc.once('exit', () => setTimeout(() => { wipe(); reaps.delete(reap); }, 150));
  proc.unref(); // a browser nobody closed (its connection broke while it was being set up) must not hold a finished script open; the exit handler ends it
  let target;
  for (let t = 0; t < 50 && !target; t++) { await sleep(200); try { const port = readFileSync(join(dir, 'DevToolsActivePort'), 'utf8').split('\n')[0]; target = (await (await fetch(`http://127.0.0.1:${port}/json`, { signal: AbortSignal.timeout(5000) })).json()).find((x) => x.type === 'page'); } catch {} }
  if (!target) { proc.kill(); throw new Error('Chrome did not open a debugging port'); }
  // Three tries, each with an end: on a busy computer the first connection may be refused, and an open that never comes would hold the script for ever.
  const connect = () => new Promise((ok) => { const s = new WebSocket(target.webSocketDebuggerUrl), done = (v) => { clearTimeout(late); s.onopen = s.onerror = s.onclose = null; if (!v) try { s.close(); } catch {} ok(v); }, late = setTimeout(() => done(null), 8000); s.onopen = () => done(s); s.onerror = s.onclose = () => done(null); });
  let ws = null; for (let t = 0; t < 3 && !ws; t++) { if (t) await sleep(500); ws = await connect(); }
  if (!ws) { proc.kill(); throw new Error('Chrome opened its port but takes no connection'); }
  let id = 0; const pending = new Map();
  let main = null; // how the server answered for the page itself; its frame carries the target's id
  const errors = [], lost = [], kinds = new Map(), open = new Map(); // requests still running → start time (streams never finish, so they don't count)
  ws.onmessage = (m) => { const d = JSON.parse(m.data);
    if (d.method === 'Network.requestWillBeSent' && !/EventSource|WebSocket|Ping|Media/.test(d.params.type || '')) open.set(d.params.requestId, Date.now());
    if (d.method === 'Network.requestWillBeSent' && /Stylesheet|Script|Font/.test(d.params.type || '')) kinds.set(d.params.requestId, { type: d.params.type, url: d.params.request.url, page: d.params.documentURL });
    if (d.method === 'Network.loadingFailed' && !d.params.canceled && kinds.has(d.params.requestId)) { const k = kinds.get(d.params.requestId); try { if (new URL(k.url).host === new URL(k.page).host) lost.push(`${k.type.toLowerCase()} did not arrive: ${k.url.slice(-90)} (${d.params.errorText})`); } catch {} } // the site's own CSS, script or font: a page without it is not the page
    if (d.method === 'Network.responseReceived' && d.params.type === 'Document' && d.params.frameId === target.id) main = d.params.response;
    if (d.method === 'Runtime.exceptionThrown') { const x = d.params.exceptionDetails; errors.push(`${(x.exception?.description || x.text || '').split('\n')[0].slice(0, 160)}${x.url ? ` (${x.url.split('/').pop()}:${x.lineNumber + 1})` : ''}`); }
    else if (d.method === 'Network.responseReceived' && d.params.response.status >= 400 && !/favicon/.test(d.params.response.url)) errors.push(`${d.params.type === 'Image' ? 'picture ' : ''}${d.params.response.status} ${d.params.response.url.slice(-90)}`);
    if (d.method === 'Network.loadingFinished' || d.method === 'Network.loadingFailed') open.delete(d.params.requestId);
    if (d.id && pending.has(d.id)) { pending.get(d.id).ok(d.result); pending.delete(d.id); } };
  const drop = (why) => { for (const p of pending.values()) p.no(new Error(why)); pending.clear(); };
  ws.onclose = () => drop('Chrome closed the connection');
  // Never wait forever: a sleeping laptop or a crashed tab leaves calls unanswered.
  const send = (method, params = {}) => new Promise((res, rej) => {
    if (ws.readyState > 1) return rej(new Error('Chrome closed the connection')); // it may break before onclose is set
    const i = ++id, late = setTimeout(() => { pending.delete(i); rej(new Error(`${method}: no answer in 60 s`)); }, 60000);
    pending.set(i, { ok: (v) => { clearTimeout(late); res(v); }, no: (e) => { clearTimeout(late); rej(e); } });
    try { ws.send(JSON.stringify({ id: i, method, params })); } catch (e) { pending.get(i).no(e); pending.delete(i); }
  });
  const run = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.value;
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 });
  await send('Page.enable');
  await send('Network.enable'); await send('Runtime.enable'); // the page's own script errors
  await send('Emulation.setFocusEmulationEnabled', { enabled: true }); // :focus styles paint as in a front window
  // Wait until the page has really arrived: no request running and the same content for ~1 s.
  // A request over 10 s old is a long poll. Returns false when `max` ms pass first.
  const settle = async (max) => { const calm = await still(max), no = await refused(); if (no && !told.has(no)) { told.add(no); console.error(no); } return calm; };
  const still = async (max = 20000) => {
    const end = Date.now() + max; let last = '', same = 0;
    while (Date.now() < end) {
      const now = await run(`document.readyState + document.documentElement.scrollHeight + '|' + document.getElementsByTagName('*').length`);
      const busy = [...open.values()].some((t) => Date.now() - t < 10000);
      same = !busy && now === last && /^complete/.test(now) ? same + 1 : 0; last = now;
      if (same >= 4) return true;
      await sleep(250);
    }
    return false;
  };
  // An error page or a bot wall loads as calmly as the real thing. '' when the page itself arrived.
  const refused = async () => (/^chrome-error:/.test(await run('location.href')) ? 'the page did not open (no server, no network?): what follows describes the browser\'s own error page'
    : main?.status >= 400 ? `the server answered ${main.status} for ${main.url.slice(0, 90)}: what follows describes that error page or bot wall, not the page you asked for` : '');
  return {
    send, run, settle, refused, errors, lost,
    go: async (url, wait) => { await send('Page.navigate', { url }); await sleep(wait); },
    shot: async () => Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64'),
    // Scroll in steps so scroll-linked code (ScrollTrigger, Lenis, observers) sees the path.
    scroll: (y) => run(`(async()=>{const a=scrollY,b=${y};for(let i=1;i<=12;i++){scrollTo(0,a+(b-a)*i/12);await new Promise(r=>setTimeout(r,40));}})()`),
    close: () => { ws.onclose = null; try { ws.close(); } catch {} proc.kill(); const hard = setTimeout(() => proc.kill('SIGKILL'), 3000); proc.once('exit', () => clearTimeout(hard)); }, // politely first, so its helpers stop too; a busy Chrome may ignore that and hold the script open for an hour
  };
};

// Minimal PNG decoder for Chrome's screenshots (8-bit RGB / RGBA, not interlaced).
export const decodePng = (buf) => {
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

// Where probe element i (tagged data-pui-probe by verify.js) is now, and whether
// another layer (a preloader, a modal, a sticky bar) covers it.
export const locate = (b, i) => b.run(`(() => { const el = document.querySelector('[data-pui-probe="${i}"]'); if (!el) return null;
  const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  if (cx < 0 || cy < 0 || cx >= innerWidth || cy >= innerHeight) return { x: r.left, y: r.top, w: r.width, h: r.height, off: true };
  const t = document.elementFromPoint(cx, cy);
  // A decorative child of the same control (an icon, a ripple) is not a cover.
  const own = el.parentElement?.parentElement?.contains(t) && !(t.innerText || '').trim();
  const cover = t && !own && !el.contains(t) && !t.contains(el) ? (t.id ? t.tagName.toLowerCase() + '#' + t.id : t.tagName.toLowerCase() + (t.classList[0] ? '.' + t.classList[0] : '')) : null;
  return { x: r.left, y: r.top, w: r.width, h: r.height, cover }; })()`);

// Contrast of probe p at rect `at` in decoded screenshot img. Background pixels are
// those clearly unlike the text colour (glyphs and their anti-aliasing drop out).
// Returns { med, q, status: 'fail'|'warn'|'pass', line } or { unclear }.
export const measure = (img, at, p, bare = false) => { // bare: the letters are hidden, every pixel is background
  if (!at) return { unclear: 'gone from the page' };
  if (at.off) return { unclear: 'outside the viewport (horizontal track or hidden slide): check by eye' };
  if (at.cover) return { unclear: `covered by ${at.cover} (preloader or overlay? raise --wait)` };
  const x0 = Math.max(0, Math.round(at.x)), y0 = Math.max(0, Math.round(at.y));
  const x1 = Math.min(img.width, Math.round(at.x + at.w)), y1 = Math.min(img.height, Math.round(at.y + at.h));
  if (x1 - x0 < 2 || y1 - y0 < 2) return { unclear: 'not on screen' };
  const bg = [];
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const o = (y * img.width + x) * img.bpp, c = [img.px[o], img.px[o + 1], img.px[o + 2]];
    if (bare || Math.hypot(c[0] - p.fg[0], c[1] - p.fg[1], c[2] - p.fg[2]) > 80) bg.push(ratio(c, p.fg));
  }
  if (bg.length < (x1 - x0) * (y1 - y0) * 0.2) return { unclear: 'background too close to the text colour to separate (check by eye)', close: true };
  bg.sort((a, b) => a - b);
  const med = bg[bg.length >> 1], q = bg[Math.floor(bg.length / 4)];
  return { med, q, status: med < p.need - 0.05 ? 'fail' : q < p.need ? 'warn' : 'pass', line: `${p.sel}: median ${med.toFixed(2)}:1, worst quarter ${q.toFixed(2)}:1 (need ${p.need})` };
};

// measure(), and when the text melts into its background (white on near-white is the failure
// itself) the letters are hidden for one more shot to read what is really behind them.
export const measureText = async (b, i, img, at, p) => {
  const m = measure(img, at, p);
  if (!m.close) return m;
  const ink = (v) => b.run(`(() => { const e = document.querySelector('[data-pui-probe="${i}"]'); e.style.setProperty('transition', 'none', 'important'); ${v ? "e.style.setProperty('-webkit-text-fill-color', 'transparent', 'important'); e.style.setProperty('text-shadow', 'none', 'important')" : "['transition', '-webkit-text-fill-color', 'text-shadow'].forEach((k) => e.style.removeProperty(k))"}; return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(1)))); })()`);
  await ink(true);
  const bare = measure(decodePng(await b.shot()), at, p, true);
  await ink(false);
  return bare;
};

// Contrast of the text verify.js could not judge (image, gradient or video behind it), read from
// screenshots. One shot serves every text already on screen; the page scrolls only for the rest.
export const pixelContrast = async (b, verifySrc, h) => {
  const probe = (await b.run(`window.__PUI_PROBE = true; eval(${JSON.stringify(verifySrc)})`))?.contrastProbe || [];
  const fail = [], warn = [], unclear = []; let measured = 0, img = null;
  for (const [i, p] of probe.entries()) {
    let at = img && await locate(b, i);
    if (!at || at.off || at.cover || at.y < 0 || at.y + at.h > h) {
      await b.scroll(Math.max(0, Math.round(p.y + p.h / 2 - h / 2)));
      await b.run(`(() => { const el = document.querySelector('[data-pui-probe="${i}"]'); const r = el?.getBoundingClientRect(); if (r && (r.top < 0 || r.bottom > innerHeight)) el.scrollIntoView({ block: 'center', behavior: 'instant' }); })()`);
      await sleep(700);
      img = decodePng(await b.shot()); at = await locate(b, i);
    }
    const m = await measureText(b, i, img, at, p);
    if (m.unclear) { unclear.push(`${p.sel}: ${m.unclear}`); continue; }
    measured++;
    if (m.status === 'fail') fail.push(m.line); else if (m.status === 'warn') warn.push(m.line);
  }
  return { probed: probe.length, measured, fail, warn, unclear };
};
