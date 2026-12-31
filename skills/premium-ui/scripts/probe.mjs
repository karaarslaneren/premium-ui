#!/usr/bin/env node
// premium-ui probe: one command for everything a single screenshot can't show.
// Loads the page in several conditions at once and reports only what is wrong.
//
//   node probe.mjs <url> --quick      while building: verify.js at 1440 and 375 (and dark), under 15 s
//   node probe.mjs <url> [more urls] [--panel] [--size 1366x768[,1024x768]] [--storage FILE] [--out DIR] [--wait MS] [--waivers FILE]   (.premium-ui/waivers.json is read by itself)
//   Give one URL per screen or state (hash and query count); --panel: an app screen, landing-page rules off.
//
// 1. verify.js at 1440 light, 1440 dark, 1440 reduced motion, 375, 375 dark, 360×640.
//    A page with its own switch (.dark, [data-theme=dark], [data-mode], [data-bs-theme]) is switched
//    with it; dark runs are dropped (and said so) only when neither way changes the page.
//    The reduced run also compares pixels down the page (first 8 screens): whatever still moves
//    is `movesReduced`, however it is driven (canvas, requestAnimationFrame, GSAP, video, GIF).
// 2. Tab walk at 1440 and 375: controls without a visible focus change, focus on
//    something invisible or covered, a control no click reaches, focus that jumps back up, focus that gets stuck; then back with Shift+Tab (sticky headers).
// 3. Wider text spacing (WCAG 1.4.12: a reader's own style, dyslexia tools) at 1440 and 375:
//    text that gets cut or spills out of its box, and pages that start to scroll sideways.
// 4. Hover at 1440, light and dark: text that only becomes unreadable under the pointer.
// 5. Text over pictures, gradients and video at 1440 and 375, measured on real pixels.
// 6. No JavaScript: text that never appears without it.
// 7. Print (A4, dark theme): rows cut by a scrolling box, text not revealed, fixed bars, pale ink,
//    bars and dots that are only a background. Advice, never a fail.
// 8. Scrolled top to bottom at 1440 and 375: blocks that stay at opacity 0 and leave a blank band
//    (a reveal that never fired, or whose hiding rule outranks the showing one).
// 9. Forced colors (Windows contrast themes, dark): icon controls and meters that vanish, a selected or
//    checked state that looks like the others, text hidden by its backplate, focus rings made of shadow. Advice.
// 10. Demos that play by themselves (first 6 screens, up to 12 s each): a frame whose scene empties before the
//    loop starts again. Whoever looks at that moment sees a blank mock-up. Advice.
// 11. The reader's larger text setting: default size 24 px at 1440 (Chrome's "Very large"), 32 at 375.
//    Text that stays small because its size is in px, and text that gets cut because its box is. Advice.
// 12. Browser zoom at 400 %: a 1280×1024 window becomes 320×256 (WCAG 1.4.10). Fixed bars that cover half of it or
//    more, controls of a fixed box that lie outside it and can't be scrolled to, sideways scroll. Advice.
// 13. The page at rest, at its end and halfway at 1440: nobody touches it, nothing on the screen moves, and it still
//    computes. A canvas, a carousel or a timer that never stops when it leaves the screen; costs battery. Advice.
// 14. The menus at the top, really pressed: mouse at 1440 (rest on it, then click), finger at 375×600. A click that shuts what the
//    pointer had just opened, a button that does nothing, aria-expanded that lies, links below the edge no scroll reaches, Esc. Advice.
// Writes one first-screen PNG per condition to DIR (default ./probe). Exit code 1 on a fail.
// http(s) or file: URL; Node 22+, Chrome / Chromium / Edge (CHROME=/path overrides).
// Other clicks and drags depend on the page: script those with cdp.mjs (send('Input.dispatchMouseEvent', …)).
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { cpus, loadavg } from 'node:os';
import { browser, decodePng, outDir, pixelContrast, sleep } from './cdp.mjs';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i > -1 ? args[i + 1] : d; };
args.forEach((a, i) => { if (/\.html?([?#].*)?$/.test(a) && !/^\w+:/.test(a) && !/^--/.test(args[i - 1] ?? '') && existsSync(a.replace(/[?#].*$/, ''))) args[i] = pathToFileURL(resolve(a.replace(/[?#].*$/, ''))).href + (a.match(/[?#].*$/)?.[0] ?? ''); }); // a plain path will do
const urls = args.filter((a) => /^(https?|file):/.test(a)), url = urls[0], panel = args.includes('--panel'), storage = opt('storage') && JSON.parse(readFileSync(opt('storage'), 'utf8')), // { "localStorage": { "sepet": [...] } }: a full basket, a signed-in shop
   sizes = args.flatMap((a, i) => (args[i - 1] === '--size' ? a.split(',') : [])); // --size 1366x768 --size 1024x768: the screens the work is really done on
if (sizes.some((s) => !/^\d{3,4}x\d{3,4}$/.test(s))) { console.error(`--size ${sizes.join(',')}: write it as 1366x768, several with a comma`); process.exit(2); }
if (!url) { console.error('usage: node probe.mjs <http(s) or file URL> [more URLs] [--quick] [--panel] [--size 1366x768] [--storage FILE] [--out DIR] [--wait MS] [--waivers FILE]'); process.exit(2); }
const out = opt('out', '.premium-ui/probe'), wait = +opt('wait', 2500);
const verify = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'verify.js'), 'utf8');
const waivers = (() => { const f = opt('waivers', existsSync('.premium-ui/waivers.json') && '.premium-ui/waivers.json'); return f ? JSON.parse(readFileSync(f, 'utf8')) : []; })();
outDir(out);
if (urls.length > 1) { // one screen or state after the other, each in its own folder: { url: report }
  const all = {}, rest = args.filter((a, i) => !urls.includes(a) && a !== '--out' && args[i - 1] !== '--out');
  for (const [i, u] of urls.entries()) {
    console.error(`-- ${u}`);
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url), u, ...rest, '--out', join(out, String(i + 1))], { stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 1e8, timeout: 300000 });
    try { all[u] = JSON.parse(r.stdout); } catch { all[u] = { error: `no report (exit ${r.status ?? r.signal})` }; }
    process.exitCode ||= r.status ?? 1;
  }
  writeFileSync(1, JSON.stringify(all, null, 2) + '\n'); process.exit(); // written whole before leaving, also into a pipe
}

const open = async (w, h, media) => { // a small dev server drops connections when many arrive at once: once more, or the report describes a page without its CSS
  const b = await arrive(w, h, media); if (!b.lost.length) return b;
  b.close(); await sleep(800); return arrive(w, h, media);
};
// Which element pushes the page: the innermost one that reaches past the window, not cut by anything around it.
const WIDEST = `(() => { const W = document.documentElement.clientWidth, over = (e) => e.getBoundingClientRect().right > W + 1; let hit = null;
  for (const e of document.querySelectorAll('body *')) { if (!over(e) || !e.checkVisibility() || getComputedStyle(e).position === 'fixed') continue; let cut = false; for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).overflowX !== 'visible') { cut = true; break; } if (!cut && (!hit || hit.contains(e))) hit = e; }
  return hit ? ': ' + hit.tagName.toLowerCase() + (hit.id ? '#' + hit.id : [...hit.classList].slice(0, 2).map((c) => '.' + c).join('')) + ' "' + (hit.innerText || '').trim().replace(/\\s+/g, ' ').slice(0, 24) + '" is ' + Math.round(hit.getBoundingClientRect().width) + 'px wide and reaches ' + Math.round(hit.getBoundingClientRect().right) : ''; })()`;
const STIR = `[document.querySelector('canvas, video')?.tagName.toLowerCase(), document.body?.innerHTML.length, document.body?.innerHTML.match(/style="[^"]*"/g)?.join('').slice(0, 20000), document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getTiming().iterations !== Infinity).length, document.fonts.status, [...document.images].filter((i) => i.complete).length].join('|')`;
let pause = opt('wait') || args.includes('--quick') ? wait : undefined; // an asked-for wait is kept
const arrive = async (w, h, { dark, reduced, noJs, forced, zoomed } = {}) => {
  const b = await browser(w, h);
  if (zoomed) await b.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false }); // a narrow desktop window, not a phone
  await b.send('Emulation.setEmulatedMedia', { features: [
    { name: 'prefers-color-scheme', value: dark ? 'dark' : 'light' },
    { name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' },
    { name: 'forced-colors', value: forced ? 'active' : 'none' }] });
  if (noJs) await b.send('Emulation.setScriptExecutionDisabled', { value: true });
  if (storage) await b.send('Page.addScriptToEvaluateOnNewDocument', { source: `for (const [k, v] of Object.entries(${JSON.stringify(storage)})) if (k === 'localStorage' || k === 'sessionStorage') for (const [n, x] of Object.entries(v)) try { window[k].setItem(n, typeof x === 'string' ? x : JSON.stringify(x)); } catch {}` });
  await b.go(url, 100);
  for (let i = 0; i < 80 && !(await b.run('location.href !== "about:blank" && document.readyState === "complete"')); i++) await sleep(150); // slow CDN fonts
  if (pause !== undefined || noJs || reduced) await sleep(pause ?? wait);
  else { // the first visit watches the page for the whole wait: when did it last change by itself? The others wait that long and half a second more
    const t0 = Date.now(); let last = '', at = 0;
    while (Date.now() - t0 < wait) { const now = await b.run(STIR); if (now !== last) { last = now; at = Date.now() - t0; } await sleep(80); }
    pause = /canvas|video/.test(last) ? wait : Math.min(wait, Math.max(600, at + 500));
  }
  b.settled = noJs || await b.settle(); // an app shell is "complete" long before its data is there
  if (!noJs) await b.run('Promise.race([document.fonts.ready.then(() => 1), new Promise((r) => setTimeout(r, 6000))])');
  return b;
};
// Visible text, one entry per text node: what a visitor can read. Scrolls through first so reveals run.
const TEXT = `(() => { const seen = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) { const t = w.currentNode.textContent.trim().replace(/\\s+/g, ' '), e = w.currentNode.parentElement;
    if (t.length < 3 || e.closest('script, style, noscript, template, [aria-hidden="true"]')) continue;
    if (e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && e.getBoundingClientRect().height > 1) { seen.push(t.slice(0, 60)); const at = window.__PUI_AT ||= new Map(); at.set(e, (at.get(e) || new Set()).add(t.slice(0, 60))); } }
  return seen; })()`;
const LOOK = `(() => { const c = (e) => { const s = getComputedStyle(e); return s.backgroundColor + s.color; }; return [document.documentElement, document.body, ...document.querySelectorAll('main, section, header, h1, p')].slice(0, 40).map(c).join('|'); })()`;

// What still moves on this screen? Two shots 500 ms apart, compared in 24 px cells; a second pair
// later drops one-shot entrances and late images. An element whose text changed (clock, live value) is data.
const moving = async (b) => {
  const at = (cells) => b.run(`(${JSON.stringify(cells)}).map(([x, y]) => { const e = document.elementFromPoint(x, y); if (!e) return null;
    return [e.tagName.toLowerCase() + (e.id ? '#' + e.id : [...e.classList].slice(0, 2).map((c) => '.' + c).join('')), /^(BODY|HTML|MAIN|SECTION)$/.test(e.tagName) ? '' : (e.innerText || '').slice(0, 200)]; })`);
  const pair = async () => {
    const one = decodePng(await b.shot()), cells = [], S = 24;
    const grid = []; for (let y = S / 2; y < one.height; y += S) for (let x = S / 2; x < one.width; x += S) grid.push([x, y]);
    const before = await at(grid);
    await sleep(500);
    const two = decodePng(await b.shot()), after = await at(grid);
    grid.forEach(([cx, cy], i) => {
      let n = 0;
      for (let y = cy - S / 2; y < Math.min(cy + S / 2, one.height); y++) for (let x = cx - S / 2; x < Math.min(cx + S / 2, one.width); x++) {
        const o = (y * one.width + x) * one.bpp;
        if (Math.abs(one.px[o] - two.px[o]) + Math.abs(one.px[o + 1] - two.px[o + 1]) + Math.abs(one.px[o + 2] - two.px[o + 2]) > 24) n++;
      }
      if (n > 8 && before[i]?.[1] === after[i]?.[1]) cells.push([cx, cy, after[i]?.[0] || 'unknown']);
    });
    return cells;
  };
  if (!(await pair()).length) return [];
  await sleep(1200); await b.settle(8000);
  // Two more pairs, and only what moves in both: data arriving late moves once.
  const twice = await pair(); await sleep(400);
  const again = new Set((await pair()).map(([, , id]) => id));
  const by = new Map(); // element under the moving pixels → how many cells
  for (const [, , id] of twice) if (again.has(id)) by.set(id, (by.get(id) || 0) + 1);
  const own = [...by].filter(([id]) => !/^(html|body|main|section)\b/.test(id)); // the wrapper is only what the moving thing uncovered
  return own.length ? own : [...by];
};
const movesReduced = async (b, h) => {
  const found = new Map(), H = await b.run('document.documentElement.scrollHeight'); await b.run('document.head.append(Object.assign(document.createElement("style"), { textContent: "*{caret-color:transparent!important}" }))'); // the caret blinks everywhere
  for (let i = 0; i < 8 && i * h < H; i++) {
    await b.scroll(i * h); await sleep(700);
    for (const [id, n] of await moving(b)) if (!found.has(id)) found.set(id, `${id} keeps moving at scroll ${i * h}px (~${n * 576} px² per half second)`);
  }
  return [...found.values()].slice(0, 12);
};

// The page ignores the system theme: find the switch its CSS listens to and throw it.
const SWITCH = `(() => { const found = new Set();
  const walk = (rules) => { for (const r of rules) { const t = r.selectorText || '';
    if (/\\.dark(?![\\w-])/.test(t)) found.add('class');
    for (const m of t.matchAll(/\\[(data-[\\w-]+|theme)=["']?dark["']?\\]/g)) found.add(m[1]);
    if (r.cssRules) walk(r.cssRules); } };
  for (const s of document.styleSheets) { try { walk(s.cssRules); } catch {} }
  for (const k of found) for (const e of [document.documentElement, document.body]) { if (k === 'class') { e.classList.remove('light'); e.classList.add('dark'); } else e.setAttribute(k, 'dark'); }
  return [...found].map((k) => (k === 'class' ? '.dark' : '[' + k + '=dark]')).join(' '); })()`;

const audit = async (name, w, h, media) => {
  const b = await open(w, h, media);
  try {
    let look = await b.run(LOOK), by = '';
    if (media?.dark && look === res.desktop?.look && (by = await b.run(SWITCH))) { await sleep(700); look = await b.run(LOOK); }
    writeFileSync(join(out, `${name}.png`), await b.shot());
    const r = await b.run(`window.__PUI_PANEL = ${panel}; window.__PUI_WAIVERS = ${JSON.stringify(waivers)}; eval(${JSON.stringify(verify)})`);
    const broke = [...new Set(b.errors)].slice(0, 6);
    if (!r?.checks) return { name, look, error: r?.error || 'verify.js returned nothing (page still loading? raise --wait)', ...(broke.length && { scriptErrors: broke }) };
    const wrong = broke.filter((x) => !x.startsWith('picture ')), missing = broke.filter((x) => x.startsWith('picture '));
    if (b.lost.length) r.checks.notLoaded = { status: 'fail', items: [...new Set(b.lost)].slice(0, 6) }; // twice: the other results may be about a half page
    if (wrong.length) r.checks.scriptErrors = { status: 'fail', items: wrong };
    if (missing.length) r.checks.missingPictures = { status: 'warn', items: missing }; // a slot still waiting for its photo, or a wrong path
    const pick = (s) => Object.fromEntries(Object.entries(r.checks).filter(([, c]) => c.status === s).map(([k, c]) => [k, c.items.length ? c.items : c.note]));
    if (media?.reduced) { const still = await movesReduced(b, h); if (still.length) r.checks.movesReduced = { status: 'fail', items: still }; }
    return { name, look, ...(name === 'desktop' && r.checks.aiWhole ? { whole: { status: r.checks.aiWhole.status, tells: r.checks.aiWhole.items } } : {}), ...(by ? { switchedWith: by } : {}), ...(b.settled ? {} : { stillLoading: 'content was still arriving after 20 s: these results may describe a half-loaded page' }), fail: pick('fail'), warn: pick('warn'), unverified: pick('unverified') };
  } finally { b.close(); }
};

const tab = async (w, h, media) => {
  const b = await open(w, h, media);
  try {
    // The resting look of every control, to compare with its focused look.
    await b.run(`(() => { window.__look = (e, w) => { const s = getComputedStyle(e, w); if (w && s.content === 'none') return ''; const drawn = (k) => (s[k + 'Style'] === 'none' || s[k + 'Width'] === '0px' ? '' : s[k + 'Style'] + s[k + 'Width'] + s[k + 'Color']); return [...['outline', 'borderTop', 'borderRight', 'borderBottom', 'borderLeft'].map(drawn), s.boxShadow, s.backgroundColor, s.backgroundImage, s.textDecorationLine, s.color, ...(w ? [s.content, s.opacity, s.transform, s.width] : [])].join('|'); };
      window.__rest = new Map(); document.querySelectorAll('a[href], button, input, select, textarea, summary, [tabindex]').forEach((e) => { const at = []; for (let p = e, i = 0; p && i < 4; p = p.parentElement, i++) at.push([p, __look(p)]);
        // The ring may be drawn on ::before/::after, on a child or on the label beside it.
        for (const w of ['::before', '::after']) at.push([e, __look(e, w), w]); for (const p of [...[...e.querySelectorAll('*')].slice(0, 8), e.nextElementSibling]) if (p) at.push([p, __look(p)]);
        __rest.set(e, at); });
      window.__cover = (e) => { if (e.type === 'range' && getComputedStyle(e).pointerEvents === 'none') return false; const r = e.getBoundingClientRect(), x = Math.min(Math.max(r.left + r.width / 2, 0), innerWidth - 1), y = Math.min(Math.max(r.top + r.height / 2, 0), innerHeight - 1), top = document.elementFromPoint(x, y);
        return !!top && !e.contains(top) && !top.contains(e) && ![...(e.labels || [])].some((l) => l.contains(top)) && !e.parentElement?.contains(top); };
      // Tab gets there, a finger doesn't: a card's own ::after or a link stretched over the whole card takes every press.
      window.__dead = (e) => { if (!e.matches('a[href], button, summary, select, textarea, [role=button], input:not([type=range], [type=radio], [type=checkbox], [type=file])') || e.disabled || getComputedStyle(e).pointerEvents === 'none') return '';
        const cuts = [], up = []; for (let p = e; p && p !== document.body; p = p.parentElement) { up.push(p); if (p !== e && getComputedStyle(p).overflow !== 'visible') cuts.push(p.getBoundingClientRect()); }
        const tops = []; for (const r of e.getClientRects()) if (r.width > 3 && r.height > 3) for (const [x, y] of [[.5, .5], [.2, .5], [.8, .5], [.5, .25], [.5, .75]].map(([a, c]) => [r.left + r.width * a, r.top + r.height * c])) if (x >= 0 && y >= 0 && x < innerWidth && y < innerHeight && cuts.every((c) => x > c.left && x < c.right && y > c.top && y < c.bottom)) tops.push(document.elementFromPoint(x, y));
        if (!tops.length || tops.some((t) => !t || e.contains(t) || [...(e.labels || [])].some((l) => l.contains(t)))) return '';
        const top = tops[0], over = top.contains(e);
        if (!over && !e.parentElement?.contains(top)) return ''; // __cover speaks of that one
        const press = top.closest('a[href], button, label, summary, [role=button], [onclick]');
        if (press?.contains(e) || (over && getComputedStyle(top).cursor === 'pointer') || (press?.href && press.href === e.href) || (!over && !e.matches('a, button, summary, [role=button]'))) return '';
        const by = (p) => p.tagName.toLowerCase() + (p.id ? '#' + p.id : [...p.classList].slice(0, 2).map((c) => '.' + c).join(''));
        const drawn = over && ['::after', '::before'].find((w) => { const s = getComputedStyle(top, w); return s.content !== 'none' && /absolute|fixed/.test(s.position) && s.pointerEvents !== 'none'; });
        if (over && !drawn && !up.some((p) => p !== top && top.contains(p) && +getComputedStyle(p).zIndex < 0)) return '';
        return press ? by(press) + ' lies over it and is pressed instead: lift this one above it (position: relative; z-index: 1)' : over && !drawn ? 'it lies behind ' + by(top) + ' (negative z-index)' : by(top) + (drawn || '') + ' lies over it: pointer-events: none on that layer; controls only for show: inert'; };
      window.__id = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + ' "' + (e.getAttribute('aria-label') || e.innerText || e.labels?.[0]?.innerText || e.name || '').trim().replace(/\\s+/g, ' ').slice(0, 40) + '"'; })()`);
    const press = async (back, ms) => {
      for (const type of ['rawKeyDown', 'keyUp']) await b.send('Input.dispatchKeyEvent', { type, key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, modifiers: back ? 8 : 0 });
      await sleep(ms);
      await b.run('new Promise((ok) => { let y = scrollY, still = 0, n = 0; const t = setInterval(() => { still = scrollY === y ? still + 1 : 0; y = scrollY; if (still > 1 || ++n > 40) { clearInterval(t); ok(1); } }, 40); })'); // smooth scrolling
    };
    const steps = [], issues = new Set(), dead = new Map();
    let stuck = 0, inner = 0; // day, month and year of a date field, a player's buttons, an embed's links: many stops on one element
    for (let i = 0; i < 60 + inner; i++) {
      await press(false, i < 3 ? 260 : 120); // skip links and rings may fade in
      const s = await b.run(`(() => { const e = document.activeElement; if (!e || e === document.body) return null;
        const r = e.getBoundingClientRect(); window.__n ??= new Map(); if (!__n.has(e)) __n.set(e, __n.size);
        return { n: __n.get(e), id: __id(e), room: e.matches('iframe') ? 25 : e.matches('video, audio, input:is([type=date], [type=time], [type=datetime-local], [type=month], [type=week])') ? 12 : 1, modal: !!e.closest('dialog:modal, [aria-modal="true"]'),
          changed: !__rest.has(e) || __rest.get(e).some(([p, was, w]) => __look(p, w) !== was), native: /^(range|radio|checkbox|file|color|date)$/.test(e.type || ''),
          hidden: r.width < 2 || r.height < 2 || !e.checkVisibility({ visibilityProperty: true }) || (+getComputedStyle(e).opacity < .1 && !/^(radio|checkbox|range|file)$/.test(e.type || '')),
          off: r.bottom < 0 || r.top > innerHeight, away: /^(radio|checkbox|range|file)$/.test(e.type || '') ? '' : !e.checkVisibility({ opacityProperty: true }) ? 'hidden' : r.right <= 0 || r.left >= innerWidth ? 'off' : '', covered: __cover(e), dead: __dead(e),
          y: r.top + scrollY, x: r.left, fixed: !!(function f(p) { return p && p !== document.body && (/fixed|sticky/.test(getComputedStyle(p).position) || f(p.parentElement)); })(e) }; })()`);
      if (!s) break; // left the page: done
      if (s.away) { await sleep(600); // a menu may slide or fade in when focus arrives
        if (await b.run(`(() => { const e = document.activeElement, r = e.getBoundingClientRect(); return ${s.away === 'off' ? 'r.right <= 0 || r.left >= innerWidth' : '!e.checkVisibility({ opacityProperty: true })'}; })()`)) s[s.away] = true; }
      const last = steps.at(-1);
      if (last && s.n === last.n) { if (++stuck > s.room) { issues.add(s.room === 25 ? `${s.id}: the walk ended inside this embed after 25 stops; Tab past it by hand` : `${s.id}: focus is stuck here`); break; } if (s.room > 1) inner++; continue; }
      stuck = 0;
      if (steps.length && s.n === steps[0].n) break; // wrapped around
      const been = steps.findIndex((x) => x.n === s.n); // back at a control in the middle of the page: Tab goes round and never gets out (an open dialog may)
      if (been > 1) { if (!s.modal) issues.add(`keyboard trap: Tab goes round between ${steps.slice(been).map((x) => x.id).slice(0, 4).join(', ')} and never leaves; whatever comes after is out of reach`); break; }
      if (!s.changed && !s.native) issues.add(`${s.id}: no visible change on focus`);
      if (s.hidden) issues.add(`${s.id}: focused while invisible (use inert or display: none)`);
      else if (s.off) issues.add(`${s.id}: focused outside the screen`);
      else if (s.covered) issues.add(`${s.id}: covered by another layer while focused`);
      else if (s.dead) dead.set(s.dead, [...(dead.get(s.dead) || []), s.id]);
      if (last && !s.fixed && !last.fixed && s.y < last.y - h * 0.6 && Math.abs(s.x - last.x) < w * 0.25) issues.add(`${s.id}: focus jumps back up ${Math.round(last.y - s.y)}px after ${last.id}`);
      steps.push(s);
    }
    for (const [why, ids] of dead) issues.add(`${ids.slice(0, 3).join(', ')}${ids.length > 3 ? ` and ${ids.length - 3} more` : ''}: a click or tap does not reach it, ${why}`);
    // Back up with Shift+Tab: the browser counts a control under a sticky header as on screen and doesn't scroll to it.
    const under = new Set();
    if (!stuck) for (let i = 0; i < steps.length + inner; i++) {
      await press(true, 40);
      const id = await b.run(`(() => { const e = document.activeElement; if (!e || e === document.body) return null; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && r.bottom > 0 && r.top < innerHeight && __cover(e) ? __id(e) : ''; })()`);
      if (id === null && i) break;
      if (id && !issues.has(`${id}: covered by another layer while focused`)) under.add(id);
    }
    if (under.size) issues.add(`${[...under].slice(0, 3).join(', ')}${under.size > 3 ? ` and ${under.size - 3} more` : ''}: covered by another layer when reached with Shift+Tab (scroll-margin, craft-baseline.md §2)`);
    const links = steps.length ? 0 : await b.run(`[...document.querySelectorAll('a[href], button:not(:disabled), input:not(:disabled), select, textarea')].filter((e) => e.checkVisibility({ visibilityProperty: true })).length`);
    if (links) issues.add(`the Tab walk reached none of ${links} links and controls: run it again, or something swallows the Tab key`);
    return { stops: steps.length, issues: [...issues] };
  } finally { b.close(); }
};

// Text cut by a clipping box, or taller / wider than the box it is written in.
const CUT = `(() => { const out = [], own = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), range = document.createRange();
  while (w.nextNode()) { const n = w.currentNode, e = n.parentElement; if (!n.textContent.trim() || e.closest('script, style, noscript, svg, [aria-hidden="true"]') || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    range.selectNodeContents(n); const t = range.getBoundingClientRect(); if (t.width < 2 || t.height < 2) continue;
    let first = true, moved = false; // the text's own box, not a slider or a cropped picture around it
    for (let p = e, i = 0; p && p !== document.body && i < 4; p = p.parentElement, i++) { const s = getComputedStyle(p); if (s.display === 'inline' || s.display === 'contents') continue; if (s.transform !== 'none' || s.translate !== 'none') moved = true;
      if (s.textOverflow === 'ellipsis' || s.webkitLineClamp !== 'none' || /auto|scroll/.test(s.overflowX + s.overflowY)) break; // shortened on purpose, or scrollable
      const r = p.getBoundingClientRect(); if (r.width <= 1 || r.height <= 1) break; // screen-reader text
      const clip = /hidden|clip/.test(s.overflowX + s.overflowY), box = clip || s.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(s.borderTopWidth) > 0;
      if (box && (t.bottom > r.bottom + 3 || t.top < r.top - 3 || t.right > r.right + 3 || t.left < r.left - 3)) { out.push(p.tagName.toLowerCase() + (p.id ? '#' + p.id : [...p.classList].slice(0, 2).map((c) => '.' + c).join('')) + ' "' + n.textContent.trim().replace(/\\s+/g, ' ').slice(0, 40) + '"' + (clip ? ' is cut' : ' spills out')); if ((first || clip && !moved && t.width > r.width + 3) /* a line wider than the section that cuts it: never all of it to be seen */ && t.right > r.left && t.left < r.right && !p.getAnimations({ subtree: true }).length) own.push(out.at(-1)); break; }
      first = false; if (clip) break; } }
  return { cut: [...new Set(out)], own: [...new Set(own)], wide: document.documentElement.scrollWidth - document.documentElement.clientWidth, who: ${WIDEST} }; })()`;
const spacing = async (w, h) => {
  const b = await open(w, h);
  try {
    const was = await b.run(CUT);
    await b.run(`(() => { const s = document.createElement('style'); s.textContent = '* { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important; } p { margin-bottom: 2em !important; }'; document.head.append(s); })()`);
    await sleep(500);
    const now = await b.run(CUT);
    const wider = [...now.cut.filter((c) => !was.cut.includes(c)).slice(0, 12), ...(now.wide > 1 && was.wide <= 1 ? [`the page scrolls sideways by ${now.wide}px${now.who}`] : [])];
    return { atRest: was.own.slice(0, 12), wider };
  } finally { b.close(); }
};

// Larger default text, set the way the browser's own setting does it: rem, em and media queries follow, px does not.
const READ = `(() => { const list = window.__read ??= [...document.querySelectorAll('body *')].filter((e) => !e.closest('script, style, noscript, svg, [aria-hidden="true"]') && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }));
  return list.map((e) => [parseFloat(getComputedStyle(e).fontSize), [...e.childNodes].reduce((n, c) => n + (c.nodeType === 3 ? c.textContent.trim().length : 0), 0), e.tagName.toLowerCase() + (e.id ? '#' + e.id : [...e.classList].slice(0, 2).map((c) => '.' + c).join(''))]); })()`;
const larger = async (w, h, size) => {
  const b = await open(w, h);
  try {
    const was = await b.run(CUT), before = await b.run(READ);
    await b.send('Page.setFontSizes', { fontSizes: { standard: size, fixed: Math.round(size * 13 / 16) } });
    await sleep(700);
    const now = await b.run(CUT), after = await b.run(READ), fixed = new Map();
    let all = 0, stuck = 0;
    before.forEach(([px, n, id], i) => { if (px > 20) return; all += n; // a headline is large already
      if (after[i][0] < px * 1.1) { stuck += n; const k = `${id} ${px}px`; fixed.set(k, (fixed.get(k) || 0) + n); } });
    const share = Math.round(stuck / (all || 1) * 100);
    writeFileSync(join(out, `larger-text-${w}.png`), await b.shot());
    return [...(share >= 5 ? [`${share}% of the reading text ignores the setting: ${[...fixed].sort((x, y) => y[1] - x[1]).slice(0, 5).map(([k]) => k).join(', ')}`] : []),
      ...now.cut.filter((c) => !was.cut.includes(c)).slice(0, 12), ...(now.wide > 1 && was.wide <= 1 ? [`the page scrolls sideways by ${now.wide}px${now.who}`] : [])];
  } finally { b.close(); }
};

// Browser zoom shrinks the window, not the bars: what stays put while the page scrolls by 40 px, in rows of 4 px?
const HELD = `(async () => { const H = innerHeight, W = document.documentElement.clientWidth, seen = { opacityProperty: true, visibilityProperty: true };
  const stuck = (e) => { for (let p = e; p && p !== document.documentElement; p = p.parentElement) if (/fixed|sticky/.test(getComputedStyle(p).position)) return p; return null; };
  const name = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : [...e.classList].slice(0, 2).map((c) => '.' + c).join(''));
  const rows = []; for (let y = 2; y < H; y += 4) rows.push([.2, .5, .8].map((x) => stuck(document.elementFromPoint(W * x, y))));
  const boxes = [...new Set(rows.flat().filter(Boolean))], tops = boxes.map((e) => e.getBoundingClientRect().top), from = scrollY;
  scrollBy({ top: 40, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 200));
  const held = new Set(scrollY - from < 20 ? [] : boxes.filter((e, i) => { const s = getComputedStyle(e).position, r = e.getBoundingClientRect(); return Math.abs(r.top - tops[i]) < 2 && !(s === 'sticky' && r.height > H * .8); })); // a tall sticky box is a pinned scene
  const covered = rows.filter((r) => r.filter((e) => held.has(e)).length > 1).length * 4, out = [];
  if (covered >= H / 2) out.push('fixed bars cover ' + Math.round(covered / H * 100) + '% of the window: ' + [...held].filter((e) => e.getBoundingClientRect().width > W / 2).map((e) => name(e) + ' ' + Math.round(e.getBoundingClientRect().height) + 'px').join(', '));
  for (const e of document.querySelectorAll('body *')) { if (getComputedStyle(e).position !== 'fixed' || !e.checkVisibility(seen)) continue;
    const r = e.getBoundingClientRect(); if (r.right <= 0 || r.left >= W || r.bottom <= 0 || r.top >= H) continue; // parked off screen
    const lost = [...e.querySelectorAll('a[href], button, input, select, textarea')].filter((c) => { const q = c.getBoundingClientRect(); if (!q.width || !c.checkVisibility(seen) || (q.top < H - 4 && q.bottom > 4)) return false;
      for (let p = c.parentElement; p; p = p.parentElement) { if (/auto|scroll/.test(getComputedStyle(p).overflowY)) return false; if (p === e) break; } return true; });
    if (lost.length) out.push(name(e) + ': ' + lost.length + ' of its controls lie outside the window and it does not scroll, first: "' + (lost[0].textContent.trim() || lost[0].getAttribute('aria-label') || lost[0].tagName).replace(/\\s+/g, ' ').slice(0, 40) + '"'); }
  const wide = document.documentElement.scrollWidth - W; if (wide > 1) out.push('the page scrolls sideways by ' + wide + 'px' + ${WIDEST});
  return out; })()`;
const zoomed = async () => {
  const b = await open(320, 256, { zoomed: true });
  try { await b.scroll(700); await sleep(500); const found = await b.run(HELD); writeFileSync(join(out, 'zoom-400.png'), await b.shot()); return found; } finally { b.close(); }
};

// Contrast again with every control, row and card held in :hover (and the page's own dark switch).
const hover = async (dark) => {
  const b = await open(1440, 900, { dark });
  try {
    if (dark && await b.run(LOOK) === res.desktop?.look) { await b.run(SWITCH); await sleep(500); if (await b.run(LOOK) === res.desktop?.look) return []; }
    const contrast = async () => (await b.run(`window.__PUI_ALL = true; eval(${JSON.stringify(verify)})?.checks?.contrast?.all || []`));
    const rest = new Set((await contrast()).map((i) => i.split(/ \d/)[0]));
    await b.send('DOM.enable'); await b.send('CSS.enable');
    const { root } = await b.send('DOM.getDocument', { depth: 0 });
    const { nodeIds = [] } = await b.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: 'a[href], button, summary, [role=button], [role=tab], label, tbody tr, li, article' }) || {};
    await Promise.all(nodeIds.slice(0, 600).map((nodeId) => b.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: ['hover'] })));
    await sleep(900); // hover transitions
    return (await contrast()).filter((i) => !rest.has(i.split(/ \d/)[0])).slice(0, 12);
  } finally { b.close(); }
};

// What paper loses: an app shell prints one screen of a long list, and scroll reveals print as gaps.
const PRINT = `(() => { const out = [], label = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : [...e.classList].slice(0, 2).map((c) => '.' + c).join(''));
  const shown = (e, o) => e.checkVisibility({ visibilityProperty: true, ...o });
  for (const e of document.querySelectorAll('body *')) { if (!shown(e) || e.closest('textarea, select, svg, [aria-hidden="true"]')) continue; const s = getComputedStyle(e);
    if (/auto|scroll|hidden|clip/.test(s.overflowY) && e.clientHeight > 100 && e.scrollHeight > e.clientHeight + 40 && e.innerText.trim() && s.webkitLineClamp === 'none') out.push(label(e) + ': prints ' + e.clientHeight + ' of ' + e.scrollHeight + 'px');
    if (s.position === 'fixed' && e.innerText.trim() && shown(e, { opacityProperty: true })) out.push(label(e) + ': fixed, prints over every sheet'); }
  const texts = [...document.querySelectorAll('h1, h2, h3, p, li, td, dd')].filter((e) => e.innerText.trim() && shown(e) && !e.closest('[aria-hidden="true"], [inert]'));
  const gone = texts.filter((e) => !shown(e, { opacityProperty: true }));
  if (gone.length) out.push(gone.length + ' texts at opacity 0 print as gaps, first: "' + gone[0].innerText.trim().slice(0, 40) + '"');
  const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const kept = (e) => { for (let p = e; p; p = p.parentElement) { const s = getComputedStyle(p); if (s.backgroundImage !== 'none' || !/^(transparent|rgba\\(0, 0, 0, 0\\))$/.test(s.backgroundColor)) return (s.printColorAdjust || s.webkitPrintColorAdjust) === 'exact'; } return false; }; // its ground is printed too
  const light = texts.filter((e) => { if (kept(e)) return false; c.clearRect(0, 0, 1, 1); c.fillStyle = getComputedStyle(e).color; c.fillRect(0, 0, 1, 1); const [r, g, b, a] = c.getImageData(0, 0, 1, 1).data; return a > 200 && .2126 * r + .7152 * g + .0722 * b > 150; });
  if (light.length > texts.length / 2) out.push('light text on paper: the dark theme is printed (browsers drop backgrounds). Dark words on white in @media print, or print-color-adjust: exact where the colour matters');
  // Bars, dots and heat cells drawn as an empty box with a background: gone on paper (SVG, borders and print-color-adjust: exact stay).
  const lost = {}, solid = (e, p) => { const s = getComputedStyle(e, p), w = p ? parseFloat(s.width) : e.offsetWidth, h = p ? parseFloat(s.height) : e.offsetHeight;
    if (p && s.content !== '""' || !(w > 3 && h > 3) || w * h > 60000 || (s.printColorAdjust || s.webkitPrintColorAdjust) === 'exact' || s.boxShadow.includes('inset') || s.borderTopStyle !== 'none' && parseFloat(s.borderTopWidth) > 0 || s.backgroundImage.includes('url(') || +s.opacity === 0) return false;
    if (s.backgroundImage !== 'none') return true;
    c.clearRect(0, 0, 1, 1); c.fillStyle = '#fff'; c.fillRect(0, 0, 1, 1); c.fillStyle = s.backgroundColor; c.fillRect(0, 0, 1, 1); const [r, g, b] = c.getImageData(0, 0, 1, 1).data; return Math.min(r, g, b) < 200; };
  for (const e of document.querySelectorAll('body *')) { if (e.closest('svg, button, a, label, nav, select, [role=switch]') || !shown(e, { opacityProperty: true })) continue;
    const empty = !e.childElementCount && !e.textContent.trim() && !/^(IMG|VIDEO|CANVAS|IFRAME|INPUT|TEXTAREA|PROGRESS|METER|HR)$/.test(e.tagName);
    for (const p of [empty ? null : 0, '::before', '::after']) if (p !== 0 && solid(e, p)) (lost[label(e).replace(/#.*/, '') + (p || '')] ??= []).push(e); }
  for (const [k, v] of Object.entries(lost)) if (v.length > 2) out.push(k + ': ' + v.length + ' marks made only of a background (bar, dot, cell) vanish on paper; print-color-adjust: exact, or say it in words');
  return out.slice(0, 12); })()`;
const print = async () => {
  const b = await open(1440, 900, { dark: true });
  try {
    if (await b.run(LOOK) === res.desktop?.look) await b.run(SWITCH);
    await b.send('Emulation.setDeviceMetricsOverride', { width: 718, height: 1000, deviceScaleFactor: 1, mobile: false }); // A4 inside its margins
    await b.send('Emulation.setEmulatedMedia', { media: 'print', features: [{ name: 'prefers-color-scheme', value: 'dark' }] });
    await sleep(900);
    return await b.run(PRINT);
  } finally { b.close(); }
};

// Contrast themes replace every background with one colour and drop shadows and gradients. Measured before and after.
const FORCED = `(() => { const label = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : [...e.classList].slice(0, 2).map((c) => '.' + c).join('')) + ' "' + (e.getAttribute('aria-label') || e.innerText || e.title || '').trim().replace(/\\s+/g, ' ').slice(0, 40) + '"';
  const shown = (e) => e.checkVisibility({ visibilityProperty: true, opacityProperty: true });
  const t = document.createElement('i'); t.style.cssText = 'position:absolute;color:Canvas'; document.body.append(t); const page = getComputedStyle(t).color; t.remove();
  // A see-through box shows what is behind it: here "transparent" and a painted page colour are the same picture.
  const clear = (c) => /^rgba\\(.*, 0\\)$/.test(c), behind = (e) => { for (; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (!clear(c)) return c; } return page; };
  const one = (e, p, root) => { const s = getComputedStyle(e, p); if (p && /^(none|normal)$/.test(s.content)) return ''; const line = (k) => (s[k + 'Style'] === 'none' || s[k + 'Width'] === '0px' ? '' : s[k + 'Width'] + s[k + 'Style'] + s[k + 'Color']);
    return [s.display, s.visibility, s.opacity, s.color, clear(s.backgroundColor) ? behind(e) : s.backgroundColor, s.backgroundImage, s.boxShadow, s.fontWeight, s.fontStyle, s.textDecorationLine, s.transform, s.translate, root.contains(e.offsetParent) ? s.left : '', s.fill, s.stroke, s.content, ...['borderTop', 'borderRight', 'borderBottom', 'borderLeft', 'outline'].map(line)].join('|'); };
  const look = (e) => [e, ...e.querySelectorAll('*')].slice(0, 40).map((x) => x.tagName + one(x, null, e) + one(x, '::before', e) + one(x, '::after', e)).join('/');
  const bare = (e) => { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const p = w.currentNode.parentElement; if (w.currentNode.textContent.trim() && shown(p) && p.getBoundingClientRect().width > 4) return false; } return true; };
  const spots = window.__spots ??= [...document.querySelectorAll('button, a[href], summary, [role=button], [role=switch], [role=checkbox], [role=radio], [role=slider], [role=progressbar], [role=meter]')].filter((e) => shown(e) && bare(e)).slice(0, 60);
  const same = [], pair = (on, off) => { if (on && off && shown(on) && shown(off) && look(on) === look(off)) same.push(label(on)); };
  for (const [yes, no] of [['[aria-selected=true]', '[aria-selected=false]'], ['[aria-pressed=true]', '[aria-pressed=false]'], ['[aria-checked=true]', '[aria-checked=false]'], ['[aria-current]:not([aria-current=false])', ':not([aria-current])']])
    for (const on of [...document.querySelectorAll(yes)].slice(0, 40)) for (let p = on.parentElement, i = 0; p && i < 3; p = p.parentElement, i++) { const off = [...p.querySelectorAll(no)].find((o) => o.tagName === on.tagName && o.className.length && on.className.length ? [...o.classList].some((c) => on.classList.contains(c)) : o.tagName === on.tagName); if (off) { pair(on, off); break; } }
  // A choice made with a hidden or restyled input shows on its label, on the input itself or on the box around both.
  for (const on of [...document.querySelectorAll('input[type=radio]:checked, input[type=checkbox]:checked')].slice(0, 40)) { if (shown(on) && getComputedStyle(on).appearance !== 'none' && on.getBoundingClientRect().width > 4) continue; // the browser draws it
    const all = 'input[type=' + on.type + ']', label1 = on.labels?.[0]; if (!label1 || !shown(label1)) continue;
    const box = (i) => { while (i.parentElement && i.parentElement.querySelectorAll(all).length === 1) i = i.parentElement; return i; };
    const off = [...document.querySelectorAll(all + ':not(:checked, :disabled)')].find((o) => o.form === on.form && (on.type === 'radio' ? o.name === on.name : box(o).parentElement === box(on).parentElement) && o.labels?.[0]?.className === label1.className && shown(o.labels[0]));
    if (off && look(label1) === look(off.labels[0]) && (!shown(on) || look(on) === look(off)) && (box(on) === on || look(box(on)) === look(box(off)))) same.push(label(label1)); }
  const lum = (c) => { const v = c.match(/[\\d.]+/g).slice(0, 3).map((x) => (x /= 255) <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const plate = lum(page);
  const hidden = matchMedia('(forced-colors: active)').matches ? [...document.querySelectorAll('body *')].filter((e) => { const s = getComputedStyle(e); if (s.forcedColorAdjust !== 'auto' || e.closest('svg, script, style, select') || ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) || !shown(e)) return false;
    const l = lum(s.color); return (Math.max(l, plate) + .05) / (Math.min(l, plate) + .05) < 3; }).map(label) : [];
  // Text inside a drawing keeps its own colour in these themes: grey axis labels vanish on black. On a filled shape it may still be fine.
  if (matchMedia('(forced-colors: active)').matches) { const by = new Map();
    for (const t of document.querySelectorAll('svg text')) { const s = getComputedStyle(t), v = s.fill.match(/^rgba?\\(/) && t.textContent.trim() && shown(t) && !t.closest('[aria-hidden="true"] [aria-hidden="true"]'); if (!v) continue;
      const l = lum(s.fill); if ((Math.max(l, plate) + .05) / (Math.min(l, plate) + .05) >= 3) continue;
      const r = t.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, root = t.ownerSVGElement;
      if ([...root.querySelectorAll('rect, path, circle, ellipse, polygon')].some((h) => { const q = h.getBoundingClientRect(); return getComputedStyle(h).fill !== 'none' && q.left <= x && q.right >= x && q.top <= y && q.bottom >= y; })) continue;
      by.set(root, [...(by.get(root) || []), t.textContent.trim()]); }
    for (const [root, texts] of by) hidden.push(label(root.closest('[id]') || root) + ': ' + texts.length + ' texts in the drawing (' + texts.slice(0, 3).join(', ') + ')'); }
  return { same, hidden, spots: spots.map((e) => { const r = e.getBoundingClientRect(), i = Math.max(parseFloat(getComputedStyle(e).borderTopWidth) + 1, Math.min(r.width, r.height) * .15); // inside the edge: a border that stays must not hide an icon that went
    return { id: label(e), x: r.left + scrollX + i, y: r.top + scrollY + i, width: r.width - 2 * i, height: r.height - 2 * i }; }) }; })()`;
const forced = async () => {
  const b = await open(1440, 900, { dark: true });
  try {
    // Does the box show anything at all? Contrast between its lightest and darkest pixel.
    const range = async ({ id, ...r }) => {
      if (r.width < 4 || r.height < 4 || r.x < 0 || r.y < 0 || r.width > 1440 || r.height > 900) return 0;
      await b.run(`(scrollTo({ top: ${Math.max(0, r.y + r.height / 2 - 450)}, behavior: 'instant' }), new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => ok(1)))))`);
      const s = await b.send('Page.captureScreenshot', { format: 'png', clip: { ...r, scale: 1 } }); if (!s?.data) return 0;
      const { px, bpp } = decodePng(Buffer.from(s.data, 'base64')), lin = (v) => ((v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
      let lo = 1, hi = 0; for (let i = 0; i < px.length; i += bpp) { const l = .2126 * lin(px[i]) + .7152 * lin(px[i + 1]) + .0722 * lin(px[i + 2]); if (l < lo) lo = l; if (l > hi) hi = l; }
      return (hi + .05) / (lo + .05);
    };
    const measure = async () => { const m = await b.run(FORCED); for (const s of m.spots) s.range = await range(s); return m; };
    const was = await measure();
    await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }, { name: 'forced-colors', value: 'active' }] });
    await sleep(700);
    const now = await measure(), keys = await tab(1440, 900, { dark: true, forced: true });
    await b.run("scrollTo({ top: 0, behavior: 'instant' })");
    writeFileSync(join(out, 'forced-colors.png'), await b.shot());
    return [...now.spots.filter((s, i) => s.range < 1.5 && was.spots[i]?.range >= 1.5).map((s) => `${s.id}: vanishes`),
      ...now.same.filter((l) => !was.same.includes(l)).map((l) => `${l}: selected looks like the others`),
      ...now.hidden.map((l) => (/ texts in the drawing /.test(l) ? `${l}: unreadable, the page under it is black now. @media (forced-colors: active) { text { fill: CanvasText } } for words outside a painted shape; forced-color-adjust: none is what keeps them dark` : `${l}: text has the colour of its backplate`)),
      ...keys.issues.filter((i) => /no visible change/.test(i))];
  } finally { b.close(); }
};

const pixels = async (w, h) => {
  const b = await open(w, h);
  try { const { probed, measured, fail, warn } = await pixelContrast(b, verify, h); return { probed, measured, ...(fail.length ? { fail } : {}), ...(warn.length ? { warn } : {}) }; } finally { b.close(); }
};

// Blocks that hold their place on the page but never appear while a visitor scrolls past them.
// Skipped as hidden on purpose: overlays (absolute / fixed), panels stacked on a sibling, closed accordions, hover-only controls.
const BLANK = `(() => { const seen = window.__shown ??= new Set(), all = window.__blank ??= new Set();
  for (const e of document.querySelectorAll('body *')) { if (seen.has(e) || +getComputedStyle(e).opacity >= .05) { seen.add(e); all.delete(e); continue; }
    const r = e.getBoundingClientRect(); if (r.width > 40 && r.height > 16 && r.top < innerHeight * .7 && r.bottom > innerHeight * .1) all.add(e); }
  return (window.__left = [...all].filter((e) => { if (!e.isConnected || e.closest('[aria-hidden="true"], [inert], svg') || e.parentElement.closest('a, button, label')) return false;
    const r = e.getBoundingClientRect(), text = (e.textContent || '').trim();
    if (r.height < 48 && !e.matches('h1, h2, h3, h4') && !e.querySelector('h1, h2, h3, h4')) return false; // a line inside a demo, not a blank band
    if (!(e.matches('h1, h2, h3, h4, p, li, img, picture, video, figure') || e.querySelector('h1, h2, h3, h4, p, li, img, video') || text.length > 40)) return false;
    for (let p = e; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (/absolute|fixed/.test(s.position) || (p !== e && (all.has(p) || (s.overflowY !== 'visible' && p.clientHeight < 10)))) return false; }
    return ![...e.parentElement.children].some((o) => { if (o === e) return false; const q = o.getBoundingClientRect();
      return Math.max(0, Math.min(r.right, q.right) - Math.max(r.left, q.left)) * Math.max(0, Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top)) > r.width * r.height / 2; });
  })).map((e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : [...e.classList].slice(0, 2).map((c) => '.' + c).join('')) + ' "' + (e.textContent || e.alt || '').trim().replace(/\\s+/g, ' ').slice(0, 40) + '" (' + Math.round(e.getBoundingClientRect().height) + 'px high)'); })()`;
const blank = async (w, h) => {
  const b = await open(w, h);
  try {
    let left = [];
    for (let y = 0; y < Math.min(await b.run('document.documentElement.scrollHeight'), 30000); y += h * .5) { await b.run(`(async () => { const a = scrollY; for (let i = 1; i <= 4; i++) { scrollTo(0, a + (${y} - a) * i / 4); await new Promise((r) => setTimeout(r, 40)); } })()`); await sleep(200); left = await b.run(BLANK); }
    // Go back and stand in front of each one: slow entrances and demos that play step by step get 5 s.
    const spots = left.length ? await b.run(`[...new Set(__left.map((e) => { const r = e.getBoundingClientRect(); return Math.max(0, Math.round((r.top + scrollY + Math.min(r.height, innerHeight) / 2 - innerHeight / 2) / 300) * 300); }))].slice(0, 5)`) : [];
    for (const y of spots) { await b.scroll(y); for (let i = 0; i < 17 && left.length; i++) { await sleep(300); left = await b.run(BLANK); } }
    return left.length > 12 ? [...left.slice(0, 12), `and ${left.length - 12} more`] : left;
  } finally { b.close(); }
};

// A self-playing demo that wipes its scene before starting over. Sampled every 200 ms without touching anything:
// a region inside a visible frame that had content, then shows nothing for 600 ms or more. Content = text, pictures, drawn
// shapes; a neighbour painted over the same place (next slide, tab panel) means it isn't blank.
const EMPTIES = `(() => { const S = window.__loop = { got: new Map(), out: new Map(), base: null, moved: false }, len = new WeakMap(), min = innerWidth * innerHeight * .04;
  const label = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : [...e.classList].slice(0, 2).map((c) => '.' + c).join(''));
  const undrawn = (e, s) => { if (s.fill !== 'none' || s.strokeDasharray === 'none' || !e.getTotalLength) return false; // a stroke not drawn yet, or wiped
    if (!len.has(e)) len.set(e, e.pathLength?.baseVal || e.getTotalLength()); const L = len.get(e), d = s.strokeDasharray.split(/[ ,]+/).map(parseFloat); if (d.length > 2) return false;
    const p = d[0] + (d[1] ?? d[0]), o = ((parseFloat(s.strokeDashoffset) % p) + p) % p; return p > 0 && o >= d[0] * .98 && o + L <= p * 1.02; };
  const tick = () => { const memo = new Map(), solid = (e) => { if (!e || e === document.documentElement) return 1; if (memo.has(e)) return memo.get(e); const s = getComputedStyle(e);
      const v = s.display === 'none' || /inset\\([^)]*100%/.test(s.clipPath) ? 0 : +s.opacity * solid(e.parentElement); memo.set(e, v); return v; };
    const leaves = [], boxes = new Map();
    for (const e of document.body.querySelectorAll('*')) { const r = e.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) continue;
      if (r.width * r.height >= min && !(e instanceof SVGElement && e.tagName !== 'svg')) boxes.set(e, r);
      const shape = e.matches('svg path, svg circle, svg rect, svg line, svg polyline, svg polygon, svg ellipse, svg text, svg use') && !e.closest('defs, clipPath, mask, symbol');
      if (!(shape || e.matches('img, video, canvas, picture, input') || [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) || r.width + r.height < 3) continue;
      const s = getComputedStyle(e); if (s.visibility !== 'visible' || solid(e) < .2 || (shape && undrawn(e, s))) continue;
      leaves.push({ e, shape, x: r.left + r.width / 2, y: r.top + r.height / 2, a: r.width * r.height }); }
    const sum = leaves.length; if (S.base !== null && S.base !== sum) S.moved = true; S.base = sum;
    const framed = (e) => { for (let p = e; p && p !== document.body; p = p.parentElement) { if (!boxes.has(p) || solid(p) < .2) continue; if (p.tagName === 'svg') return p; const s = getComputedStyle(p);
      if (boxes.get(p).height < innerHeight * .95 && (s.boxShadow !== 'none' || (parseFloat(s.borderTopWidth) > 0 && parseFloat(s.borderBottomWidth) > 0) || (s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.backgroundColor !== getComputedStyle(p.parentElement).backgroundColor))) return p; } };
    const inside = (r) => leaves.filter((l) => l.x > r.left && l.x < r.right && l.y > r.top && l.y < r.bottom && !(l.shape && l.a > r.width * r.height * .6)); // the shell of a drawn phone isn't its content
    for (const [e, r] of boxes) { const n = inside(r).filter((l) => e.contains(l.e)).length, g = S.got.get(e); if (n >= (e.tagName === 'svg' ? 2 : 3) && n >= (g?.n || 0) && framed(e)) S.got.set(e, { ...g, n, r, blank: 0 }); }
    for (const [e, g] of S.got) { if (!e.isConnected || !framed(e.parentElement.closest('body *') && !boxes.has(e) ? e.parentElement : e)) { g.blank = 0; continue; }
      g.blank = inside(g.r).length ? 0 : g.blank + 1; if (g.blank >= 4) S.out.set(e, Math.max(S.out.get(e) || 0, g.blank)); } };
  clearInterval(window.__loopT); tick(); window.__loopT = setInterval(tick, 200);
  window.__loopEnd = () => { clearInterval(window.__loopT); return [...S.out].filter(([e]) => ![...S.out.keys()].some((o) => o !== e && o.contains(e))).map(([e, n]) => label(e) + ': its scene empties for ' + ((n - 1) / 5).toFixed(1) + ' s before the loop starts again'); }; })()`;
// The longest round, in ms, of the endless CSS or WAAPI loops on this screen that can hide something. Timers in a script can't be asked: those get the 3 s and 9 s.
const ROUND = `Math.max(0, ...document.getAnimations().map((a) => { const t = a.effect?.getTiming(), r = a.effect?.target?.getBoundingClientRect();
  if (a.playState !== 'running' || t?.iterations !== Infinity || !(a.timeline instanceof DocumentTimeline) || !r || r.bottom < 0 || r.top > innerHeight) return 0;
  return a.effect.getKeyframes().some((k) => ['opacity', 'strokeDashoffset', 'strokeDasharray', 'clipPath', 'visibility', 'display'].some((p) => p in k)) ? (+t.duration || 0) * (/^alternate/.test(t.direction) ? 2 : 1) : 0; }))`;
const empties = async (from) => {
  const b = await open(1440, 900), found = new Set();
  try {
    const H = await b.run('document.documentElement.scrollHeight');
    for (let y = from * 900; y < Math.min(H, (from + 3) * 900); y += 900) {
      await b.scroll(y); await sleep(1200); await b.run(EMPTIES); await sleep(3000);
      // Something appears or leaves by itself: watch a whole round. A loop that rests on its finished scene hasn't moved yet, so ask how long its round is.
      const round = await b.run(ROUND); await sleep(Math.max(await b.run('__loop.moved') ? 9000 : 0, round ? Math.min(round, 24000) - 2000 : 0));
      (await b.run('__loopEnd()')).forEach((i) => found.add(i));
    }
    return [...found].slice(0, 8);
  } finally { b.close(); }
};

const texts = async (noJs) => {
  const b = await open(1440, 900, { noJs });
  try {
    const seen = new Set(await b.run(TEXT));
    if (noJs) writeFileSync(join(out, 'no-js.png'), await b.shot());
    { // collect along the way: reveals, story steps; without JavaScript too, CSS can reveal on scroll by itself (b.scroll waits for a timer, which never fires there)
      const H = Math.min(await b.run('document.documentElement.scrollHeight'), 30000);
      for (let y = 0; y < H; y += 700) { await (noJs ? b.run(`scrollTo({ top: ${y}, behavior: 'instant' })`) : b.scroll(y)); await sleep(250); (await b.run(TEXT)).forEach((t) => seen.add(t)); }
      // One element that said four or more things (a counter, a caption that follows the scroll) is one finding, not many.
      await sleep(400); (await b.run(TEXT)).forEach((t) => seen.add(t));
      if (noJs) return seen;
      const turns = await b.run(`[...(window.__PUI_AT || [])].filter(([, s]) => s.size > 3).map(([e, s]) => ({ all: [...s], last: e.textContent.trim().replace(/\\s+/g, ' ').slice(0, 60) }))`);
      seen.turns = turns.map(({ all, last }) => { all.forEach((t) => t !== last && seen.delete(t)); seen.add(last); return { n: all.length, last }; });
    }
    return seen;
  } finally { b.close(); }
};

// Between the two widths everybody looks at: a small laptop, a tablet both ways. What spills out of its card there, and does the page scroll sideways?
const BETWEEN = `(() => { const out = [], name = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : [...e.classList].slice(0, 2).map((c) => '.' + c).join('')), says = (e) => (e.innerText || e.getAttribute('aria-label') || e.value || '').trim().replace(/\\s+/g, ' ').slice(0, 30);
  for (const e of document.querySelectorAll('button, a[href], input:not([type=hidden]), select, textarea, [role=button]')) { if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || e.closest('[aria-hidden="true"], [inert]')) continue;
    const r = e.getBoundingClientRect(), own = getComputedStyle(e); if (r.width < 4 || r.height < 4 || /absolute|fixed/.test(own.position)) continue;
    for (let p = e.parentElement, i = 0; p && p !== document.body && i < 4; p = p.parentElement, i++) { const s = getComputedStyle(p); if (/auto|scroll/.test(s.overflowX) || s.transform !== 'none') break;
      const box = s.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(s.borderLeftWidth) > 0 || /hidden|clip/.test(s.overflowX); if (!box) { if (/absolute|fixed/.test(s.position)) break; continue; }
      const q = p.getBoundingClientRect(), by = Math.round(Math.max(r.right - q.right, q.left - r.left)); if (by > 3) out.push(name(e) + ' "' + says(e) + '" sticks ' + by + 'px out of ' + name(p)); break; } }
  const wide = document.documentElement.scrollWidth - document.documentElement.clientWidth; if (wide > 1) out.unshift('the page scrolls sideways by ' + wide + 'px' + ${WIDEST}); return [...new Set(out)].slice(0, 6); })()`;
const between = async () => { const all = {}; for (const [w, h] of [[1280, 800], [1024, 768], [768, 1024]]) { const b = await open(w, h); try { const r = [...(await b.run(BETWEEN) ?? []), ...((await b.run(verify))?.checks?.textOverText?.items ?? [])]; if (r.length) all[w] = r; } finally { b.close(); } } return all; };

// Processor time, not clock time (a very busy machine only doubles it), while the reader stands still on a still screen.
const REST = 50; // ms per second; an empty frame loop takes 3, a page that sleeps 0
const atRest = async () => {
  const b = await open(1440, 900);
  try {
    await b.send('Performance.enable', { timeDomain: 'threadTicks' }); await b.send('Profiler.enable');
    const now = async () => Object.fromEntries((await b.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
    const H = await b.run('document.documentElement.scrollHeight - innerHeight');
    for (let i = 1; i <= 5 && H > 0; i++) await b.scroll(Math.round(H * i / 5)); // whatever starts on sight has started
    for (const y of H > 900 ? [H, Math.round(H / 2)] : [Math.max(0, H)]) {
      await b.scroll(y); await sleep(1500);
      const one = decodePng(await b.shot()); await sleep(300);
      await b.send('Profiler.start'); const from = await now(), t = Date.now(); await sleep(2000);
      const to = await now(), s = (Date.now() - t) / 1000, { profile } = await b.send('Profiler.stop'), two = decodePng(await b.shot());
      let moved = 0; for (let o = 0; o < one.px.length; o += one.bpp) if (Math.abs(one.px[o] - two.px[o]) + Math.abs(one.px[o + 1] - two.px[o + 1]) + Math.abs(one.px[o + 2] - two.px[o + 2]) > 24) moved++;
      const per = (k, by = 1) => Math.round((to[k] - from[k]) * by / s), ms = per('TaskDuration', 1000);
      if (ms < REST || moved > one.width * one.height / 2000) continue; // something moves here: that is what the work is for
      const nodes = new Map(profile.nodes.map((n) => [n.id, n.callFrame])), own = new Map();
      profile.samples.forEach((id, i) => { const c = nodes.get(id); if (!c.url) return; const k = `${c.functionName || 'unnamed function'} (${c.url.split(/[?#]/)[0].split('/').pop() || 'inline'}:${c.lineNumber + 1})`; own.set(k, (own.get(k) || 0) + profile.timeDeltas[i] / 1000 / s); });
      const code = [...own].sort((p, q) => q[1] - p[1]).filter(([, v]) => v >= 2).slice(0, 3).map(([k]) => k);
      const css = await b.run(`[...new Set(document.getAnimations().filter((a) => { const r = a.effect?.target?.getBoundingClientRect(); return a.playState === 'running' && r && (r.bottom < 0 || r.top > innerHeight) && a.effect.getComputedTiming().endTime === Infinity; }).map((a) => { const e = a.effect.target; return e.tagName.toLowerCase() + (e.id ? '#' + e.id : [...e.classList].slice(0, 2).map((c) => '.' + c).join('')); }))].slice(0, 4)`);
      return [`at scroll ${y}px nothing moves, yet the page works ${ms} ms of every second (${per('RecalcStyleCount')} restyles, ${per('LayoutCount')} layouts)${code.length ? `; busiest: ${code.join(', ')}` : ''}${css?.length ? `; endless animations off the screen: ${css.join(', ')}` : ''}. Stop it when it leaves the screen (motion-engine.md §7)`];
    }
    return [];
  } finally { b.close(); }
};

// The first screen's menu buttons are pressed like a visitor does; whatever becomes visible is the menu.
const MENUS = `(() => { const seen = { opacityProperty: true, visibilityProperty: true }, H = innerHeight, W = innerWidth, M = window.__menu = {}, all = 'a[href], button, input, summary, li, p, h2, h3, span, img';
  const at = (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const hit = (e) => { const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || !e.checkVisibility(seen)) return false; const [x, y] = at(e); if (x < 0 || y < 0 || x >= W || y >= H) return false; const t = document.elementFromPoint(x, y); return !!t && (e.contains(t) || t.contains(e) && t.closest('a, button, li') !== null); };
  M.list = [...document.querySelectorAll('button, summary, [role=button], a[aria-haspopup], a[aria-expanded], a[href="#"]')].filter((e) => { const r = e.getBoundingClientRect(); if (r.top > 160 || !hit(e) || e.disabled || (e.type === 'submit' && e.form)) return false;
    return e.matches('summary, [aria-expanded], [aria-haspopup], [popovertarget]') || /menu|menü|burger|nav-?toggle/i.test([e.id, e.getAttribute('class'), e.getAttribute('aria-label'), e.title, e.textContent.trim().slice(0, 20)].join(' ')); }).slice(0, 6);
  M.start = () => { M.base = new Set([...document.querySelectorAll(all)].filter(hit)); M.url = location.href; };
  M.fresh = (i) => [...document.querySelectorAll(all)].filter((e) => !M.base.has(e) && !M.list[i].contains(e) && hit(e));
  M.at = (i) => { const e = M.list[i]; return e?.isConnected && hit(e) ? at(e) : null; };
  M.name = (i) => { const e = M.list[i]; return e.tagName.toLowerCase() + (e.id ? '#' + e.id : [...e.classList].slice(0, 2).map((c) => '.' + c).join('')) + ' "' + (e.getAttribute('aria-label') || e.innerText || e.title || '').trim().replace(/\\s+/g, ' ').slice(0, 30) + '"'; };
  M.state = (i) => { const e = M.list[i], now = M.fresh(i), over = now.map((n) => { for (let p = n; p && p !== document.body; p = p.parentElement) if (/fixed|absolute/.test(getComputedStyle(p).position) && !p.contains(e)) return p; return null; }).find(Boolean), lost = [];
    let host = over; for (let p = now[0]; p && !host; p = p.parentElement) if (getComputedStyle(p).position === 'fixed') host = p; // a list that unfolds inside the fixed bar itself
    if (host) for (const c of host.querySelectorAll('a[href], button')) { const r = c.getBoundingClientRect(); if (!r.width || r.top < H - 4 || !c.checkVisibility(seen)) continue; let can = false;
      for (let p = c.parentElement; p && !can; p = p.parentElement) { const s = getComputedStyle(p); if (p !== document.body && p !== document.documentElement && /auto|scroll/.test(s.overflowY) && p.scrollHeight > p.clientHeight + 1) can = true; else if (s.position === 'fixed') break;
        else if (p === document.documentElement) can = ![p, document.body].some((x) => /hidden|clip/.test(getComputedStyle(x).overflowY)) && p.scrollHeight >= r.bottom + scrollY - 1; }
      if (!can) lost.push(c); }
    return { n: now.length, less: [...M.base].filter((x) => !hit(x)).length, over: !!over, says: e.getAttribute('aria-expanded'), moved: location.href !== M.url, lost: lost.length, first: (lost[0]?.innerText || lost[0]?.getAttribute('aria-label') || '').trim().replace(/\\s+/g, ' ').slice(0, 30) }; };
  return M.list.length; })()`;
const menus = async (w, h, touch) => {
  const b = await open(w, h), out = [], end = Date.now() + 40000; // a heavy shop loads again for every menu
  try {
    const mouse = (type, x, y, more) => b.send('Input.dispatchMouseEvent', { type, x, y, ...more });
    if (touch) await b.send('Emulation.setTouchEmulationEnabled', { enabled: true });
    const n = await b.run(MENUS) || 0;
    for (let i = 0; i < n && Date.now() < end; i++) {
      if (i) { await b.go(url, 800); await b.settle(6000); await b.run(MENUS); } // the last one may still be open
      if (!touch) { await mouse('mouseMoved', w / 2, h - 3); await sleep(200); }
      await b.run('__menu.start()'); const p = await b.run(`__menu.at(${i})`); if (!p) continue;
      const name = await b.run(`__menu.name(${i})`), state = () => b.run(`__menu.state(${i})`), was = await state(); let rest = was;
      if (was.n) continue; // something moves here by itself: no telling what the press did
      if (touch) await b.send('Input.synthesizeTapGesture', { x: p[0], y: p[1] });
      else {
        await mouse('mouseMoved', p[0] - 3, p[1]); await mouse('mouseMoved', ...p); await sleep(700); rest = await state();
        for (const type of ['mousePressed', 'mouseReleased']) await mouse(type, ...p, { button: 'left', clickCount: 1 });
      }
      await sleep(700); let now = await state(); if (now && !now.n && !rest.n) { await sleep(1300); now = await state(); } // a menu fetched on the first press
      if (!now || now.moved) continue; // a link after all
      if (rest.n && !now.n) { out.push(`${name}: opens under the pointer, and the click shuts it`); continue; }
      if (!now.n) { if (now.says === was.says && Math.abs(now.less - was.less) < 2) out.push(`${name}: ${touch ? 'a tap' : 'a click'} on it does nothing`); continue; }
      if (now.says === 'false') out.push(`${name}: open, but aria-expanded still says false`);
      if (now.lost) out.push(`${name}: ${now.lost} of its links lie below the ${h}px high window and nothing scrolls to them, first: "${now.first}"`);
      if (!now.over) continue; // it pushes the page down like an accordion: nothing to escape from
      for (const type of ['keyDown', 'keyUp']) await b.send('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
      await sleep(700); if ((await state())?.n >= now.n / 2) out.push(`${name}: Escape does not close it`);
    }
    return out;
  } finally { b.close(); }
};

const jobs = {
  desktop: () => audit('desktop', 1440, 900), dark: () => audit('desktop-dark', 1440, 900, { dark: true }), reduced: () => audit('desktop-reduced', 1440, 900, { reduced: true }),
  phone: () => audit('phone', 375, 812), phoneDark: () => audit('phone-dark', 375, 812, { dark: true }), small: () => audit('phone-small', 360, 640),
  ...Object.fromEntries(sizes.map((s) => [s, () => audit(s, ...s.split('x').map(Number))])),
  pixels: () => pixels(1440, 900), pixelsPhone: () => pixels(375, 812),
  hover: () => hover(false), hoverDark: () => hover(true),
  blank: () => blank(1440, 900), blankPhone: () => blank(375, 812),
  between, empties: () => empties(0), emptiesBelow: () => empties(3), print, space: () => spacing(1440, 900), spacePhone: () => spacing(375, 812),
  larger: () => larger(1440, 900, 24), largerPhone: () => larger(375, 812, 32), zoomed, atRest, menus: () => menus(1440, 900), menusPhone: () => menus(375, 600, true),
  forced, tab: () => tab(1440, 900), tabPhone: () => tab(375, 812), js: () => texts(false), noJs: () => texts(true),
};
const res = {};
if (args.includes('--quick')) { // while building: the audit at two sizes (and dark, if the page has it), seconds instead of minutes
  const [d, p, k, ...z] = await Promise.all(['desktop', 'phone', 'dark', ...sizes].map((n) => jobs[n]().catch((e) => ({ name: n, error: String(e.message || e) }))));
  const brief = ({ name, look, whole, ...r }) => { for (const s of ['warn', 'unverified']) delete r[s]?.performance; for (const s of ['fail', 'warn', 'unverified']) if (r[s] && !Object.keys(r[s]).length) delete r[s]; return Object.keys(r).length ? r : 'nothing to fix'; };
  writeFileSync(1, JSON.stringify({ ...(d.whole?.tells.length ? { aiWhole: d.whole } : {}), desktop: brief(d), phone: brief(p), ...Object.fromEntries(z.map((r, i) => [sizes[i], brief(r)])), ...(k.look !== d.look ? { dark: brief(k) } : {}), screenshots: out, next: 'before showing the result, run once without --quick' }, null, 2) + '\n');
  process.exit([d, p, k, ...z].some((r) => r.error || Object.keys(r.fail || {}).length) ? 1 : 0);
}
res.desktop = await jobs.desktop().catch((e) => ({ name: 'desktop', error: String(e.message || e) })); // alone, so its performance numbers aren't disturbed by the others
// Longest first, so none of them runs alone at the end. More at once only on an idle machine: a busy one gives late frames and false results.
const slow = ['menus', 'empties', 'emptiesBelow', 'reduced', 'tab', 'tabPhone', 'forced', 'js', 'blankPhone', 'blank'], rank = (k) => (slow.indexOf(k) + 1) || 99;
const queue = Object.entries(jobs).filter(([k]) => k !== 'desktop').sort((x, y) => rank(x[0]) - rank(y[0]));
const lanes = cpus().length >= 8 && loadavg()[0] < cpus().length / 2 && loadavg()[0] > 0 ? 6 : 4;
await Promise.all(Array.from({ length: lanes }, async () => { while (queue.length) { const [k, f] = queue.shift(); try { res[k] = await f(); } catch (e) { res[k] = { error: String(e.message || e) }; } console.error(`${Object.keys(res).length}/${Object.keys(jobs).length} ${k}`); } })); // progress on stderr, the report on stdout

const report = { ...(res.desktop.whole ? { aiWhole: res.desktop.whole } : {}), conditions: {}, keyboard: { desktop: res.tab, phone: res.tabPhone }, screenshots: out };
report.overPictures = { desktop: res.pixels, phone: res.pixelsPhone }; // a fail counts like contrast
report.hoverContrast = { light: res.hover, dark: res.hoverDark };
report.staysBlank = { desktop: res.blank, phone: res.blankPhone }; // a fail
const part = (k) => ({ desktop: res.space[k] || res.space, phone: res.spacePhone[k] || res.spacePhone });
const wiped = res.empties.error ? res.empties : res.emptiesBelow.error ? res.emptiesBelow : [...new Set([...res.empties, ...res.emptiesBelow])];
if (wiped.error || wiped.length) report.emptyFrames = wiped; // the loop's restart shows a blank mock-up
report.between = res.between; // 1280, 1024 and 768 px
report.textCut = part('atRest'); // no wider spacing needed: letters are missing for everyone
report.textSpacing = part('wider');
if (res.larger.error || res.larger.length || res.largerPhone.error || res.largerPhone.length) report.largerText = { desktop: res.larger, phone: res.largerPhone };
if (res.zoomed.error || res.zoomed.length) report.zoom400 = res.zoomed;
if (res.atRest.error || res.atRest.length) report.busyAtRest = res.atRest;
if (res.menus.error || res.menus.length || res.menusPhone.error || res.menusPhone.length) report.menus = { desktop: res.menus, phone: res.menusPhone };
if (res.print?.error || res.print?.length) report.print = res.print; // needed where people print: lists, slips, invoices
const lostForced = res.forced.error ? res.forced : res.forced.filter((i) => !res.tab.issues?.includes(i)).slice(0, 20); // not what the normal Tab walk already says
if (lostForced.error || lostForced.length) report.forcedColors = lostForced;
const themed = res.dark.look !== res.desktop.look;
if (!themed) report.dark = 'the page looks the same with a dark system theme; if it has its own switch, probe.mjs could not find it: set it and run again';
for (const k of ['desktop', 'dark', 'reduced', 'phone', 'phoneDark', 'small', ...sizes]) {
  if (!themed && /dark/i.test(k)) continue;
  const { name, look, whole, ...r } = res[k];
  if (k !== 'desktop') delete r.warn?.performance;
  // Repeat only what this condition adds to its light, full-motion twin.
  const twin = { dark: 'desktop', reduced: 'desktop', phoneDark: 'phone', small: 'phone' }[k] ?? (sizes.includes(k) ? 'desktop' : undefined);
  if (twin) for (const s of ['fail', 'warn', 'unverified']) for (const c of Object.keys(r[s] || {})) if (JSON.stringify(r[s][c]) === JSON.stringify(res[twin][s]?.[c])) delete r[s][c];
  report.conditions[name || k] = Object.fromEntries(Object.entries(r).filter(([, v]) => typeof v === 'string' || Object.keys(v).length));
}
if (res.js.error || res.noJs.error) report.noJs = { error: res.js.error || res.noJs.error };
else {
  const digits = (t) => t.replace(/[\d.,:₺%]+/g, '#'); // counters and clocks differ between two loads
  const plain = new Set([...res.noJs].map(digits));
  const lost = [...res.js].filter((t) => !plain.has(digits(t)));
  report.noJs = { textWithJs: res.js.size, missingWithoutJs: lost.length, examples: lost.slice(0, 12), ...(res.js.turns.length && { changingText: res.js.turns.slice(0, 6).map(({ n, last }) => `${n} texts in one place; without JavaScript its last one ${plain.has(digits(last)) ? 'is there' : 'is missing'}: "${last}"`) }) };
}
// What to do about it, once for each kind that turned up: a reader who only learned what is wrong has made it worse before.
const said = JSON.stringify(report), any = (x) => ['desktop', 'phone'].some((k) => Array.isArray(x?.[k]) && x[k].length);
const cures = Object.fromEntries([
  ['focus is stuck here', 'a script puts the focus back (focus() on blur or keydown). Let Tab go on; hold it only inside a modal <dialog>'],
  ['keyboard trap', 'only a <dialog> opened with showModal() may keep Tab, and Esc leaves it. Elsewhere no preventDefault() on Tab; inside a widget the arrow keys move'],
  ['no visible change on focus', ':focus-visible { outline: 3px solid; outline-offset: 2px }. It is there and still missing? A parent cuts it off (overflow, clip-path): outline-offset: -3px'],
  ['focused while invisible', 'the closed menu or drawer gets inert (or display: none), not only opacity: 0'],
  ['focused outside the screen', 'a parked drawer gets inert until it opens; a skip link moves into view on :focus'],
  ['covered by another layer while focused', 'html { scroll-padding-block } as high as the fixed bars; a layer that is only decoration: pointer-events: none and below the control'],
  ['focus jumps back up', 'Tab follows the HTML, not the picture: change the order there instead of order, grid-area, row-reverse or a positive tabindex'],
  ['keeps moving at scroll', '@media (prefers-reduced-motion: reduce) for CSS, matchMedia with the same words before a canvas, GSAP or timer loop starts, no autoplay on video: a still that says the same'],
  ['selected looks like the others', 'this theme drops backgrounds: a line or a tick only the chosen one has, or forced-color-adjust: none with Highlight and HighlightText (craft-baseline.md §2)'],
  [': vanishes', 'drawn by a background alone, which this theme drops: @media (forced-colors: active) { forced-color-adjust: none; background: CanvasText }, or a transparent border where the edge is'],
  ['prints over every sheet', '@media print { position: static }, or display: none for a bar nobody needs on paper'],
  ['at opacity 0 print', '@media print { opacity: 1 !important; transform: none !important; animation: none !important } on everything that is revealed by scrolling'],
  ['ignores the setting', 'that size stands in px: rem, and the box in min-height or rem'],
  ['the click shuts it', 'the hover opened it and the click toggles: a mouse click only opens, a keyboard click (event.detail === 0) toggles (recipes.md "Site menu", assets/site-menu.js)'],
  ['on it does nothing', 'no listener, its script failed first (look at the console), or a tap opens it as a hover and shuts it as a click; a menu that needs no script: popovertarget'],
  ['still says false', 'the same line that opens the menu sets aria-expanded; popovertarget and <summary> do it by themselves'],
  ['nothing scrolls to them', 'the open menu gets max-height: 100dvh (less the bar), overflow-y: auto and overscroll-behavior: contain'],
  ['Escape does not close it', 'popover or <dialog> bring it; otherwise keydown Escape closes and puts the focus back on the button'],
  ['sideways', 'the child that is too wide: min-width: 0 in flex and grid, flex-wrap, overflow-wrap: anywhere for one long word, overflow: clip on the section for decoration'],
].filter(([k]) => said.includes(k)));
if (any(report.staysBlank)) cures.staysBlank = 'visible without the script: hide only under a class the script itself sets (.js .reveal), show it when it is on screen at load too, and once shown never again';
if (any(report.textCut) || any(report.textSpacing)) cures.textCut = 'min-height instead of height, no nowrap without room, line-clamp only with a way to read the rest';
if (Object.keys(report.between || {}).length) cures.between = 'the row wraps (flex-wrap) or the card answers to its own width (@container), not to the window\'s (panel-patterns.md §2)';
if (Object.keys(cures).length) report.cures = cures;
console.log(JSON.stringify(report, null, 2));
process.exitCode = Object.values(res).some((r) => r?.error || Object.keys(r?.fail || {}).length) || res.hover?.length || res.hoverDark?.length || res.blank?.length || res.blankPhone?.length || res.tab.issues?.length ? 1 : 0;
