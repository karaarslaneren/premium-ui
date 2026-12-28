// What does this trade's web look like, and what does nobody in it say? Step "neighbours" of references/direction-finding.md §1.
//   node neighbours.mjs <url> <url> … [--file urls.txt] [--out .premium-ui/neighbours] [--look "kahvaltı|check.?in"]
// Opens each home page at 1440×900, writes DIR/sheet.png (all first screens on one sheet) and prints counts plus one line per site.
// --look adds words of this trade to the count. 8 to 20 sites that compete for the same customer; one page each, no logins.
// A first screen that is one flat colour gets five more seconds; if it is still blank it is listed apart, not counted.
// Read the sheet yourself: the counts are pattern matches (a "price" may be a loan amount). The addresses stay out of the project's
// files and out of this skill (don't commit DIR): what travels is the pattern, never the site. Node 22+, Chrome.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { browser, decodePng, sleep } from './cdp.mjs';

const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf(`--${k}`); return i > -1 ? args[i + 1] : d; };
const vals = new Set(args.flatMap((a, i) => (a.startsWith('--') ? [args[i + 1]] : []))), file = opt('file');
const urls = [...new Set([...args.filter((a) => !a.startsWith('--') && !vals.has(a)), ...(file ? readFileSync(file, 'utf8').split(/\s+/) : [])].filter(Boolean).map((u) => (/^(https?|file):/.test(u) ? u : `https://${u}`)))];
if (!urls.length) { console.error('usage: node neighbours.mjs <url> <url> … [--file urls.txt] [--out DIR] [--look "word|word"]'); process.exit(2); }
const out = resolve(opt('out', '.premium-ui/neighbours')), look = opt('look', ''); mkdirSync(out, { recursive: true });

const READ = `(() => { const vh = innerHeight, vw = innerWidth, body = document.body.innerText || '';
  const seen = (e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && e.getBoundingClientRect().width > 1, first = (e) => { const r = e.getBoundingClientRect(); return seen(e) && r.top < vh && r.bottom > 0 && r.left < vw && r.right > 0; };
  const leaf = [...document.querySelectorAll('body *')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())), top = leaf.filter(first).map((e) => e.innerText).join(' \\n ');
  const price = /[₺€£$]\\s?\\d|\\d[\\d.,]*\\s?(₺|€|£|TL\\b)/, hours = /\\d{1,2}[:.]\\d{2}\\s*([-–—/]|ile|to|until)\\s*\\d{1,2}[:.]\\d{2}|\\d\\s?(am|pm)\\b.{0,12}\\d\\s?(am|pm)\\b/i, count = /\\d[\\d.,]*\\s*\\+?\\s*(yıl|yıllık|ülke|müşteri|proje|konut|çalışan|years|countries|clients|customers|projects|homes)/i;
  const share = Math.max(0, ...[...document.querySelectorAll('img, video, canvas')].filter(first).map((e) => { const r = e.getBoundingClientRect(); return (Math.min(r.right, vw) - Math.max(r.left, 0)) * (Math.min(r.bottom, vh) - Math.max(r.top, 0)) / (vw * vh); }), ...[...document.querySelectorAll('body *')].filter((e) => first(e) && /url\\(/.test(getComputedStyle(e).backgroundImage)).map((e) => { const r = e.getBoundingClientRect(); return (Math.min(r.right, vw) - Math.max(r.left, 0)) * (Math.min(r.bottom, vh) - Math.max(r.top, 0)) / (vw * vh); }));
  const mid = document.elementFromPoint(vw / 2, vh / 2);
  const over = [...document.querySelectorAll('body *')].some((e) => { const s = getComputedStyle(e); if (s.position !== 'fixed' || !first(e)) return false; const r = e.getBoundingClientRect(), text = (e.innerText || '').trim().length > 20 || e.querySelector('img');
    return text && r.width * r.height > vw * vh * .04 && (r.top > 90 || (r.height > vh * .8 && r.width > vw * .8 && e.contains(mid) && !e.querySelector('main, h1'))); }) || !!document.querySelector('dialog[open], [role=dialog][aria-modal=true]:not([hidden])')?.checkVisibility();
  const px = (e) => parseFloat(getComputedStyle(e).fontSize), h1 = [...document.querySelectorAll('h1')].find(first), big = leaf.filter((e) => first(e) && /\\p{L}{2}/u.test(e.innerText)).sort((a, b) => px(b) - px(a))[0], head = h1 && px(h1) >= 24 ? h1 : big;
  return { headline: (head?.innerText || '').replace(/\\s+/g, ' ').trim().slice(0, 80), face: head ? getComputedStyle(head).fontFamily.split(',')[0].replace(/"/g, '') : '', words: (body.match(/\\p{L}+/gu) || []).length, picture: +share.toFixed(2),
    has: { 'picture over most of the first screen': share > .6, 'box over the first screen (cookies, offer)': over, 'price, anywhere': price.test(body), 'price, first screen': price.test(top), 'opening hours, anywhere': hours.test(body), 'opening hours, first screen': hours.test(top), 'counters (years, clients…)': count.test(body),
      'phone to tap': !!document.querySelector('a[href^="tel:"]'), WhatsApp: !!document.querySelector('a[href*="wa.me"], a[href*="whatsapp"]'), 'map link': !!document.querySelector('a[href*="maps"], a[href*="goo.gl"], iframe[src*="maps"]'), 'form on the first screen': [...document.querySelectorAll('input:not([type=hidden]), select')].filter(first).length > 1${look ? `, ${JSON.stringify(look + ', anywhere')}: new RegExp(${JSON.stringify(look)}, 'i').test(body), ${JSON.stringify(look + ', first screen')}: new RegExp(${JSON.stringify(look)}, 'i').test(top)` : ''} } }; })()`;
// How much of the screen below the header is one flat colour? Intro films and loaders leave it blank for a while.
const flat = (png) => { const { px, bpp, width, height } = decodePng(png), by = new Map(); let n = 0;
  for (let y = Math.round(height * 0.14); y < height; y += 9) for (let x = 4; x < width; x += 9) { const i = (y * width + x) * bpp, k = (px[i] >> 3) << 10 | (px[i + 1] >> 3) << 5 | px[i + 2] >> 3; by.set(k, (by.get(k) || 0) + 1); n++; }
  return Math.max(...by.values()) / n; };
const rows = [], queue = urls.map((u, i) => [i + 1, u]);
await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) {
  const [n, url] = queue.shift(), b = await browser(1440, 900);
  try {
    await Promise.race([(async () => { await b.go(url, 2500); await b.settle(4000); let shot = await b.shot(); for (let i = 0; i < 2 && flat(shot) > 0.97; i++) { await sleep(2500); shot = await b.shot(); } const r = await b.run(READ), blank = flat(shot) > 0.97; // Chrome's own error page and bot walls are not neighbours
      if (!r || r.words < 8 || /^(chrome-error|about):/.test(await b.run('location.href'))) throw new Error('empty or blocked'); writeFileSync(join(out, `${n}.png`), shot); rows.push({ n, ...r, blank }); })(), new Promise((_, no) => setTimeout(() => no(new Error('took too long')), 19000))]);
  } catch (e) { rows.push({ n, error: e.message }); } finally { b.close(); }
  console.error(`${rows.length}/${urls.length}`);
} }));
rows.sort((a, b) => a.n - b.n); const ok = rows.filter((r) => !r.error), cols = Math.min(4, Math.ceil(Math.sqrt(ok.length || 1)));
if (ok.length) { // one sheet, numbered, so the sameness is visible at a glance
  const b = await browser(cols * 480 + 20, Math.ceil(ok.length / cols) * 324 + 20);
  writeFileSync(join(out, 'sheet.html'), `<!doctype html><meta charset="utf-8"><style>body{margin:10px;display:grid;grid-template-columns:repeat(${cols},470px);gap:10px;font:700 14px system-ui;background:#fff}figure{margin:0;position:relative}img{width:470px;height:294px;display:block}b{position:absolute;left:6px;top:6px;background:#000;color:#fff;padding:2px 7px}</style>${ok.map((r) => `<figure><img src="${r.n}.png"><b>${r.n}</b></figure>`).join('')}`);
  await b.go(`file://${join(out, 'sheet.html')}`, 600); writeFileSync(join(out, 'sheet.png'), await b.shot()); b.close();
}
const drawn = ok.filter((r) => !r.blank), counts = {}; for (const r of drawn) for (const [k, v] of Object.entries(r.has)) counts[k] = (counts[k] || 0) + v;
console.log(JSON.stringify({ measured: drawn.length, 'blank for 7 s or more (not counted)': ok.filter((r) => r.blank).map((r) => r.n), failed: rows.filter((r) => r.error).map((r) => `${r.n}: ${r.error}`), counts, sites: drawn.map(({ n, headline, face, words, picture }) => ({ n, headline, face, words, picture })), sheet: join(out, 'sheet.png'), next: 'open the sheet; then write: the shared look, the question nobody answers, what this business can say instead' }, null, 2));
