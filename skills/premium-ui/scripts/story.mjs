#!/usr/bin/env node
// premium-ui before/after story: a short video that shows what a redesign fixed.
// The "before" screen appears, its problems are marked one by one with redlines
// (taken from verify.js, not drawn by hand), then a wipe reveals the "after"
// screen while the count of problems drops. Headless Chrome renders every frame;
// ffmpeg encodes them.
//
// 1. Before you change anything (the before page is gone after the redesign):
//      node story.mjs capture <url> --name before [--dir .premium-ui/story]
//        [--width 1440] [--height 900] [--y 0] [--wait 3500]
// 2. After the redesign, same route, same size and scroll position:
//      node story.mjs capture <url> --name after
// 3. Render:
//      node story.mjs render [--dir .premium-ui/story] [--size 1080x1080 | 1920x1080]
//        [--fps 30] [--title "Sipariş paneli"] [--lang tr|en] [--out story.mp4]
//
// capture writes DIR/<name>.png and DIR/<name>.json (marks and counts).
// render writes DIR/story.html (opens in a browser and plays on its own) and
// DIR/story.mp4. Without ffmpeg it keeps the frames in DIR/frames and says so.
// Node 22+, Chrome / Chromium / Edge installed (CHROME=/path overrides).
// A local file needs a server (python3 -m http.server) so module scripts and fonts load.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { browser, decodePng, locate, measureText, sleep, which } from './cdp.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const cmd = args[0];
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i > -1 ? args[i + 1] : d; };
const dir = resolve(opt('dir', '.premium-ui/story'));
const usage = () => { console.error(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1).filter((l, i, a) => a.slice(0, i + 1).every((x) => x.startsWith('//'))).map((l) => l.replace(/^\/\/ ?/, '')).join('\n')); process.exit(2); };
if (!['capture', 'render'].includes(cmd)) usage();

// Checks a viewer can see in a screenshot, with their redline labels.
const LABELS = {
  tr: { aiWhole: 'yapay zekâ kalıbı', contrast: 'düşük kontrast', hitAreas: 'küçük tıklama alanı', horizontalOverflow: 'yana taşıyor', outOfReach: 'ulaşılamayan içerik', aiEyebrows: 'eyebrow etiketi', aiNumberedEyebrows: 'numaralı eyebrow', aiDashSeparators: 'tire ayırıcı', aiDotChains: 'nokta zinciri', aiCtaWrap: 'kırılan buton', aiPhrases: 'rozet / kaydır işareti', aiProof: 'doğrulanamayan iddia', aiFold: 'ilk ekranın dışında', cardInCard: 'kart içinde kart', aiEmoji: 'emoji ikon', aiGradientText: 'gradyan başlık', splitText: 'harf harf bölünmüş', layoutAnimations: 'düzeni oynatan animasyon', aiStatTiles: 'eşit sayı kutuları', fieldBorder: 'silik alan kenarı', tinyText: 'çok küçük yazı', turkishCaps: 'büyük harf hatası', aiCopyMoulds: 'kalıp söz', before: 'Önce', after: 'Sonra', issues: 'görünür sorun' },
  en: { aiWhole: 'machine-made pattern', contrast: 'low contrast', hitAreas: 'tiny target', horizontalOverflow: 'overflows', outOfReach: 'out of reach', aiEyebrows: 'eyebrow label', aiNumberedEyebrows: 'numbered eyebrow', aiDashSeparators: 'dash separator', aiDotChains: 'dot chain', aiCtaWrap: 'wrapping button', aiPhrases: 'badge / scroll cue', aiProof: 'unverifiable claim', aiFold: 'below the fold', cardInCard: 'card in card', aiEmoji: 'emoji icon', aiGradientText: 'gradient headline', splitText: 'split letters', layoutAnimations: 'layout animation', aiStatTiles: 'equal stat tiles', fieldBorder: 'faint field edge', tinyText: 'text too small', turkishCaps: 'broken capitals', aiCopyMoulds: 'stock phrase', before: 'Before', after: 'After', issues: 'visible issues' },
};
const VISIBLE = Object.keys(LABELS.en).filter((k) => !['before', 'after', 'issues'].includes(k));

if (cmd === 'capture') {
  const url = args.find((a, i) => i > 0 && /^(https?|file):/.test(a));
  const name = opt('name');
  if (!url || !name) usage();
  const w = +opt('width', 1440), h = +opt('height', 900), y = +opt('y', 0), wait = +opt('wait', 3500);
  mkdirSync(dir, { recursive: true });
  const b = await browser(w, h);
  try {
    await b.go(url, wait); await b.settle();
    await b.scroll(y);
    await sleep(1200);
    const src = readFileSync(join(HERE, 'verify.js'), 'utf8');
    const report = await b.run(`window.__PUI_MARKS = true; window.__PUI_PROBE = true; eval(${JSON.stringify(src)})`);
    if (!report || report.error) throw new Error(report?.error || 'verify.js returned nothing');
    await sleep(400);
    // Text over an image or gradient: verify.js can't judge it, the pixels can.
    const png = await b.shot(), img = decodePng(png);
    let pixelFails = 0;
    for (const [i, p] of (report.contrastProbe || []).entries()) {
      const m = await measureText(b, i, img, await locate(b, i), p);
      if (m.status === 'fail') { pixelFails++; await b.run(`(() => { const el = document.querySelector('[data-pui-probe="${i}"]'); const had = (el.getAttribute('data-pui-mark') || '').split(' ').filter(Boolean); if (!had.includes('contrast')) el.setAttribute('data-pui-mark', [...had, 'contrast'].join(' ')); })()`); }
    }
    // Boxes hug the text, not the full width of its block; frames (cards) keep their box.
    const marks = await b.run(`[...document.querySelectorAll('[data-pui-mark]')].map((el) => {
      let r = el.getBoundingClientRect();
      const checks = el.getAttribute('data-pui-mark').split(' ');
      if (!checks.includes('cardInCard')) {
        const range = document.createRange(); range.selectNodeContents(el);
        const t = range.getBoundingClientRect();
        if (t.width > 2 && t.height > 2 && t.width * t.height < r.width * r.height) r = t;
      }
      const pad = 4;
      return { x: Math.round(r.left - pad), y: Math.round(r.top - pad), w: Math.round(r.width + pad * 2), h: Math.round(r.height + pad * 2), checks };
    }).filter((m) => m.w > 2 && m.h > 2 && m.y + m.h > 0 && m.y < innerHeight && m.x < innerWidth && m.x + m.w > 0)`);
    const shown = marks.map((m) => ({ ...m, checks: m.checks.filter((c) => VISIBLE.includes(c)) })).filter((m) => m.checks.length)
      // a mark inside another mark with the same check says nothing new
      .filter((m, i, all) => !all.some((o, j) => j !== i && o.checks.some((c) => m.checks.includes(c)) && o.x <= m.x && o.y <= m.y && o.x + o.w >= m.x + m.w && o.y + o.h >= m.y + m.h && (o.w * o.h > m.w * m.h)))
      .sort((a, c) => a.y - c.y || a.x - c.x)
      // two of a kind make the point; eight of them hide the page
      .filter((m, i, all) => m.checks.some((c) => all.slice(0, i).filter((o) => o.checks.includes(c)).length < 2));
    const issues = pixelFails + Object.entries(report.checks).filter(([k, c]) => VISIBLE.includes(k) && (c.status === 'warn' || c.status === 'fail')).reduce((n, [, c]) => n + c.count, 0);
    writeFileSync(join(dir, `${name}.png`), png);
    writeFileSync(join(dir, `${name}.json`), JSON.stringify({ url, width: w, height: h, y, issues, summary: report.summary, marks: shown }, null, 2));
    console.log(JSON.stringify({ name, png: join(dir, `${name}.png`), issues, marks: shown.length }));
  } finally { b.close(); }
}

if (cmd === 'render') {
  const lang = opt('lang', 'tr') === 'en' ? 'en' : 'tr', L = LABELS[lang];
  const [W, H] = opt('size', '1080x1080').split('x').map(Number);
  const fps = +opt('fps', 30), title = opt('title', '');
  const out = resolve(opt('out', join(dir, 'story.mp4')));
  const load = (n) => {
    const f = join(dir, `${opt(n, n)}.json`);
    if (!existsSync(f)) { console.error(`${f} not found: run "node story.mjs capture <url> --name ${opt(n, n)}" first`); process.exit(2); }
    return { ...JSON.parse(readFileSync(f, 'utf8')), png: `${opt(n, n)}.png` };
  };
  const before = load('before'), after = load('after');
  // At most 12 redlines: one of each kind first, then the rest in reading order.
  const kinds = new Set(), first = [], rest = [];
  for (const m of before.marks) (m.checks.some((c) => !kinds.has(c)) ? first : rest).push(m), m.checks.forEach((c) => kinds.add(c));
  const marks = [...first, ...rest].slice(0, 12).sort((a, c) => a.y - c.y || a.x - c.x)
    .map((m) => ({ ...m, label: m.checks.map((c) => L[c]).join(' · ') }));

  // The composition is one HTML page whose render(t) is a pure function of time,
  // so the browser can play it and the encoder can step it frame by frame.
  const html = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>${title || 'story'}</title><style>
*{box-sizing:border-box;margin:0}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:#101112;color:#ededed;font:500 15px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif}
.stage{position:absolute;left:50%;top:50%;width:${W * 0.9}px;transform:translate(-50%,-50%)}
.top,.bottom{display:flex;justify-content:space-between;align-items:center;height:40px}
.top{margin-bottom:14px}.bottom{margin-top:16px}
.state{font-size:${Math.round(W / 45)}px;font-weight:600;letter-spacing:-.01em}
.title{color:#a1a1a6;font-size:${Math.round(W / 60)}px}
.card{position:relative;width:100%;aspect-ratio:${before.width}/${before.height};border-radius:14px;overflow:hidden;box-shadow:0 0 0 1px rgba(255,255,255,.08)}
.card img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:top}
.layer{position:absolute;inset:0}
.mark{position:absolute;border:2px solid #ff5a4e;border-radius:6px;opacity:0}
.mark span{position:absolute;left:-2px;bottom:calc(100% + 4px);white-space:nowrap;background:#ff5a4e;color:#1a0604;font:600 ${Math.max(11, Math.round(W / 85))}px/1.5 ui-monospace,Menlo,monospace;padding:1px 7px;border-radius:4px}
.mark.low span{bottom:auto;top:calc(100% + 4px)}
.divider{position:absolute;top:0;bottom:0;width:2px;background:#ededed;opacity:0}
.count{font:600 ${Math.round(W / 40)}px/1 ui-monospace,Menlo,monospace;font-variant-numeric:tabular-nums}
.count small{font:500 ${Math.round(W / 60)}px/1 system-ui,sans-serif;color:#a1a1a6;margin-left:10px}
</style></head><body><div class="stage" id="stage">
<div class="top"><div class="state" id="state">${L.before}</div><div class="title">${title.replace(/</g, '&lt;')}</div></div>
<div class="card"><img src="${after.png}" alt=""><div class="layer" id="before"><img src="${before.png}" alt="">
${marks.map((m, i) => `<div class="mark${m.y < before.height * 0.06 ? ' low' : ''}" id="m${i}" style="left:${(m.x / before.width * 100).toFixed(3)}%;top:${(m.y / before.height * 100).toFixed(3)}%;width:${(m.w / before.width * 100).toFixed(3)}%;height:${(m.h / before.height * 100).toFixed(3)}%"><span>${m.label}</span></div>`).join('\n')}
</div><div class="divider" id="divider"></div></div>
<div class="bottom"><div></div><div class="count"><span id="count">${before.issues}</span><small>${L.issues}</small></div></div>
</div><script>
const N = ${marks.length}, FROM = ${before.issues}, TO = ${after.issues}, END = 10;
const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 4); // one curve, ease-out
const seg = (t, a, b) => ease((t - a) / (b - a));
window.render = (t) => {
  const st = document.getElementById('stage');
  st.style.opacity = seg(t, 0, .6) * (1 - seg(t, 9.4, 10));
  st.style.transform = 'translate(-50%, calc(-50% + ' + (10 * (1 - seg(t, 0, .6))) + 'px))';
  const step = Math.min(.3, 2.4 / Math.max(N, 1));
  for (let i = 0; i < N; i++) {
    const p = seg(t, .8 + i * step, .8 + i * step + .35), m = document.getElementById('m' + i);
    m.style.opacity = p; m.style.transform = 'scale(' + (1.04 - .04 * p) + ')';
  }
  const wipe = seg(t, 4.6, 6.0);
  document.getElementById('before').style.clipPath = 'inset(0 0 0 ' + (wipe * 100) + '%)';
  const d = document.getElementById('divider');
  d.style.left = 'calc(' + (wipe * 100) + '% - 1px)'; d.style.opacity = wipe > 0 && wipe < 1 ? 1 : 0;
  document.getElementById('state').textContent = wipe < .5 ? ${JSON.stringify(L.before)} : ${JSON.stringify(L.after)};
  document.getElementById('count').textContent = Math.round(FROM + (TO - FROM) * seg(t, 4.8, 6.2));
};
// Labels that would overlap an earlier one go below their box, then step right.
const placeLabels = () => {
  const taken = [];
  const hit = (r) => taken.some((q) => r.left < q.right + 4 && r.right + 4 > q.left && r.top < q.bottom + 2 && r.bottom + 2 > q.top);
  for (let i = 0; i < N; i++) {
    const span = document.querySelector('#m' + i + ' span');
    for (let tries = 0; tries < 8 && hit(span.getBoundingClientRect()); tries++) {
      if (tries === 0) span.parentElement.classList.toggle('low');
      else span.style.left = (parseFloat(span.style.left || -2) + 60) + 'px';
    }
    taken.push(span.getBoundingClientRect());
  }
};
window.ready = Promise.all([...document.images].map((i) => i.decode().catch(() => {}))).then(placeLabels);
if (!location.search.includes('capture')) {
  let t0; const loop = (now) => { t0 ??= now; render(((now - t0) / 1000) % END); requestAnimationFrame(loop); };
  ready.then(() => requestAnimationFrame(loop));
} else render(0);
</script></body></html>`;
  const page = join(dir, 'story.html');
  writeFileSync(page, html);

  const frames = join(dir, 'frames');
  rmSync(frames, { recursive: true, force: true }); mkdirSync(frames, { recursive: true });
  const b = await browser(W, H);
  try {
    await b.go(pathToFileURL(page).href + '?capture', 800);
    await b.run('render(0)');
    await b.run('ready');
    const total = Math.round(10 * fps);
    for (let i = 0; i < total; i++) {
      await b.run(`render(${i / fps})`);
      writeFileSync(join(frames, `${String(i).padStart(5, '0')}.png`), await b.shot());
    }
  } finally { b.close(); }

  if (!which('ffmpeg')) {
    console.log(JSON.stringify({ html: page, frames, video: null, note: 'ffmpeg not found (brew install ffmpeg): frames kept; story.html plays in a browser' }));
  } else {
    const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', join(frames, '%05d.png'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-movflags', '+faststart', out], { stdio: 'inherit' });
    if (r.status !== 0) { console.error('ffmpeg failed; frames kept in ' + frames); process.exit(1); }
    if (!args.includes('--keep-frames')) rmSync(frames, { recursive: true, force: true });
    console.log(JSON.stringify({ html: page, video: out, seconds: 10, size: `${W}x${H}`, marks: marks.length, issues: `${before.issues} → ${after.issues}` }));
  }
}
