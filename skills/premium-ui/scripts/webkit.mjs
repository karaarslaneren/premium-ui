#!/usr/bin/env node
// Look at a page in Safari's engine, on a Mac: the WebKit that comes with the system. Nothing is installed and Safari itself isn't opened.
//   node webkit.mjs <url or file> [--panel] [--out DIR]     pictures at 1440 and 375 (and in dark, if the page follows the system), and what verify.js finds there but Chrome users wouldn't
// Needs swiftc (Xcode or its command line tools). First run compiles for a few seconds. Same call names as cdp.mjs, with real
// keys and a real mouse, given to its own hidden window only. No touch: swipes and the on-screen keyboard still need a hand on a real iPhone.
import { execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { outDir } from './cdp.mjs';

const HERE = dirname(fileURLToPath(import.meta.url)), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const available = () => { if (process.platform !== 'darwin') return false; try { execFileSync('xcrun', ['--find', 'swiftc'], { stdio: 'ignore' }); return true; } catch { return false; } };
const program = () => { // compiled once per version of the source
  const src = join(HERE, 'webkit.swift'), dir = join(tmpdir(), 'premium-ui-webkit'), bin = join(dir, createHash('sha1').update(readFileSync(src)).digest('hex').slice(0, 12));
  if (!existsSync(bin)) { mkdirSync(dir, { recursive: true }); execFileSync('xcrun', ['swiftc', '-O', '-suppress-warnings', '-o', bin, src]); }
  return bin;
};
const KEYS = { Tab: ['\t', 48], Enter: ['\r', 36], Escape: ['\u001b', 53], ' ': [' ', 49], Backspace: ['\u007f', 51], Delete: ['\uf728', 117], ArrowUp: ['\uf700', 126], ArrowDown: ['\uf701', 125], ArrowLeft: ['\uf702', 123], ArrowRight: ['\uf703', 124], Home: ['\uf729', 115], End: ['\uf72b', 119], PageUp: ['\uf72c', 116], PageDown: ['\uf72d', 121] }, LETTERS = { a: 0, s: 1, d: 2, f: 3, c: 8, v: 9, k: 40, z: 6 };
export const browser = async (width, height) => {
  const p = spawn(program(), [width, height].map(String), { stdio: ['pipe', 'pipe', 'ignore'] }), open = new Map(); let id = 0;
  createInterface({ input: p.stdout }).on('line', (l) => { const m = JSON.parse(l), q = open.get(m.id); open.delete(m.id); if (!q) return; if ('error' in m) q.no(new Error(m.error)); else q.ok(JSON.parse(m.value)); });
  p.on('exit', () => open.forEach((q) => q.no(new Error('WebKit closed'))));
  const ask = (m) => new Promise((ok, no) => { const i = ++id, late = setTimeout(() => { open.delete(i); no(new Error('no answer in 100 s')); }, 100000); open.set(i, { ok: (v) => { clearTimeout(late); ok(v); }, no: (e) => { clearTimeout(late); no(e); } }); p.stdin.write(`${JSON.stringify({ id: i, ...m })}\n`); });
  const run = (js) => ask({ run: js }).catch((e) => { if (/WebKit closed|no answer/.test(e.message)) throw e; return undefined; }); // like cdp.mjs: a script error is undefined
  return {
    run, go: async (url, wait = 300) => { await ask({ go: url }); await sleep(wait); }, size: (w, h) => ask({ size: [w, h] }), dark: (on) => ask({ dark: on }), shot: async () => Buffer.from(await ask({ shot: 1 }), 'base64'),
    settle: async (max = 15000) => { const end = Date.now() + max; let last = '', same = 0; while (Date.now() < end) { const now = await run('document.readyState + document.documentElement.outerHTML.length + document.fonts.status'); same = now === last && /^complete.*loaded$/.test(now) ? same + 1 : 0; last = now; if (same > 3) return true; await sleep(200); } return false; },
    scroll: (y) => run(`scrollTo(0, ${y})`), // Real keys and a real mouse, in the words of the DevTools protocol so that a script for cdp.mjs runs here too. The page gets trusted events; no touch.
    send: async (m, o = {}) => {
      if (m === 'Input.insertText') { for (const c of o.text) { await ask({ key: c, code: 0 }); await run('0'); } return; } // the question after each key comes back when the page has had the key
      if (m === 'Input.dispatchKeyEvent') { if (o.type === 'keyUp' || o.type === 'char') return; const [ch, code] = KEYS[o.key] ?? [o.key, LETTERS[o.key?.toLowerCase()] ?? 0], f = o.modifiers ?? 0; // keyDown presses and lets go
        await ask({ key: ch, code, flags: (f & 8 ? 1 << 17 : 0) | (f & 2 ? 1 << 18 : 0) | (f & 1 ? 1 << 19 : 0) | (f & 4 ? 1 << 20 : 0) }); await run('0'); return; }
      if (m === 'Input.dispatchMouseEvent' && o.type !== 'mouseWheel') { await ask({ mouse: o.type, x: o.x, y: o.y }); return; }
      throw new Error(`not possible in webkit.mjs: ${m}`); }, close: () => { p.stdin.end(); p.kill(); },
  };
};

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), o = args.indexOf('--out'), out = o < 0 ? '.premium-ui/webkit' : args.splice(o, 2)[1], pa = args.indexOf('--panel'), panel = pa >= 0 && !!args.splice(pa, 1);
  if (!args[0]) { console.error('node webkit.mjs <url or file> [--panel] [--out DIR]'); process.exit(2); }
  if (!available()) { console.error('needs a Mac with swiftc: xcode-select --install, or test on a real iPhone'); process.exit(2); }
  const url = /^(https?|file):/.test(args[0]) ? args[0] : pathToFileURL(resolve(args[0])).href, waivers = existsSync('.premium-ui/waivers.json') ? readFileSync('.premium-ui/waivers.json', 'utf8') : '[]', report = {}; // the same two as probe.mjs
  const verify = `window.__PUI_PANEL = ${panel}; window.__PUI_WAIVERS = ${waivers}; ${readFileSync(join(HERE, 'verify.js'), 'utf8')}`;
  outDir(out);
  for (const [w, h] of [[1440, 900], [375, 812]]) {
    const b = await browser(w, h);
    try {
      await b.go(url, 500); await b.settle(); const r = await b.run(`eval(${JSON.stringify(verify)})`), pick = (s) => Object.fromEntries(Object.entries(r?.checks || {}).filter(([, c]) => c.status === s).map(([k, c]) => [k, c.items]));
      // A face named first in the CSS, with plain letters to draw, and none of its files for those letters arrived. WebKit may call it "unloaded", not "error".
      const lost = await b.run(`(() => { const name = (f) => f.replace(/["']/g, '').trim(), files = [...document.fonts].filter((f) => /^U\\+0(-|,|$)|^U\\+0+-/i.test(f.unicodeRange)), out = new Set();
        const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) { if (!/[a-z]/i.test(w.currentNode.data) || !w.currentNode.parentElement.checkVisibility()) continue;
          const first = name(getComputedStyle(w.currentNode.parentElement).fontFamily.split(',')[0]), own = files.filter((f) => name(f.family) === first); if (own.length && !own.some((f) => f.status === 'loaded')) out.add(first); }
        return [...out]; })()`);
      report[w] = r?.checks ? { fail: pick('fail'), warn: Object.keys(pick('warn')), ...(pick('warn').smallTargets && { smallTargets: pick('warn').smallTargets }), // controls Safari draws smaller than Chrome
        ...(lost?.length && { 'fonts that did not load': url.startsWith('file:') ? lost.map((f) => `${f} (opened as a file: a font preload does this in Safari, pitfalls.md; from a server it may be fine)`) : lost }) } : { error: r?.error || 'the page could not be read' };
      writeFileSync(join(out, `${w}.png`), await b.shot());
      const look = "[document.documentElement, document.body, ...document.querySelectorAll('main, header, h1, p')].slice(0, 20).map((e) => getComputedStyle(e).backgroundColor + getComputedStyle(e).color).join()", light = await b.run(look); // follows the system's dark setting?
      await b.dark(true); await sleep(500);
      if (await b.run(look) !== light) { const d = await b.run(`eval(${JSON.stringify(verify)})`), low = d?.checks?.contrast; writeFileSync(join(out, `${w}-dark.png`), await b.shot()); if (low?.status === 'fail') report[w].fail = { ...report[w].fail, 'contrast in dark': low.items }; }
    } catch (e) { report[w] = { error: e.message }; } finally { b.close(); }
  }
  console.log(JSON.stringify({ ...report, pictures: out }, null, 1)); process.exit(Object.values(report).some((r) => r.error || Object.keys(r.fail || {}).length) ? 1 : 0);
}
