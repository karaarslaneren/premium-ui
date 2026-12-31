#!/usr/bin/env node
// The picture people see when the page's link is sent on WhatsApp or posted: 1200 × 630, JPEG, under 280 KB.
//   node share.mjs <url or file> [--out og.jpg]     also writes og-small.jpg (300 px wide, about its size in a chat): look at that one
// The page is opened at 1200 × 630 with class "share" on <html>, so its own CSS can compose the card:
//   html.share :is(header nav, .cta, footer, #cerez) { display: none }   html.share h1 { font-size: 96px }
// Prints the tags for <head>. The address of the picture must be absolute, so the live host has to be known.
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { browser, sleep } from './cdp.mjs';

const args = process.argv.slice(2), o = args.indexOf('--out'), out = o < 0 ? 'og.jpg' : args.splice(o, 2)[1];
if (!args[0]) { console.error('node share.mjs <url or file> [--out og.jpg]'); process.exit(2); }
const url = /^(https?|file):/.test(args[0]) ? args[0] : pathToFileURL(resolve(args[0])).href, b = await browser(1200, 630), kb = (d) => Math.round(d.length / 1024);
try {
  await b.go(url, 500); await b.settle(); await b.run("document.documentElement.classList.add('share'); scrollTo(0, 0); document.getAnimations().forEach((a) => { try { a.finish(); } catch {} })"); await sleep(400);
  const jpeg = async (quality, scale = 1) => Buffer.from((await b.send('Page.captureScreenshot', { format: 'jpeg', quality, clip: { x: 0, y: 0, width: 1200, height: 630, scale } })).data, 'base64');
  let q = 90, pic = await jpeg(q); while (pic.length > 280 * 1024 && q > 40) pic = await jpeg(q -= 10);
  writeFileSync(out, pic); writeFileSync(out.replace(/(\.\w+)?$/, '-small.jpg'), await jpeg(85, .25));
  const page = await b.run(`(() => { const meta = (n) => document.querySelector('meta[name="' + n + '"], meta[property="' + n + '"]')?.content?.trim() || '', big = [...document.querySelectorAll('h1, h2, p, b, strong, span')].filter((e) => e.childNodes.length && [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && e.checkVisibility({ opacityProperty: true })).map((e) => [parseFloat(getComputedStyle(e).fontSize), e.getBoundingClientRect()]).filter(([, r]) => r.width && r.top >= 0 && r.bottom <= 630 && r.left >= 0 && r.right <= 1200);
    return { title: meta('og:title') || document.title.trim(), text: meta('og:description') || meta('description'), largest: Math.max(0, ...big.map(([s]) => s)) }; })()`);
  // Words of 28 px and up that begin on the card and don't end there: past its edge, or cut by a box with overflow hidden or a line limit.
  const cut = await b.run(`(() => { const blocks = new Map(), pen = document.createElement('canvas').getContext('2d'), walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode());) {
      const e = n.parentElement, size = parseFloat(getComputedStyle(e).fontSize);
      if (!n.data.trim() || size < 28 || e.closest('[aria-hidden="true"], script, style') || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      let box = [0, 0, 1200, 630], block = e; while (/^(inline|contents)/.test(getComputedStyle(block).display) && block.parentElement) block = block.parentElement;
      for (let p = e; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p), r = p.getBoundingClientRect();
        if (s.overflowX !== 'visible' && s.display !== 'inline') box = [Math.max(box[0], r.left), box[1], Math.min(box[2], r.right), box[3]];
        if (s.overflowY !== 'visible' && s.display !== 'inline') box = [box[0], Math.max(box[1], r.top), box[2], Math.min(box[3], r.bottom)];
        if (s.position === 'fixed') break; }
      const f = getComputedStyle(e); pen.font = [f.fontStyle, f.fontWeight, f.fontSize, f.fontFamily].join(' '); const ink = pen.measureText(n.data.trim()), tall = ink.fontBoundingBoxAscent + ink.fontBoundingBoxDescent;
      const range = document.createRange(); range.selectNodeContents(n); const sum = blocks.get(block) || { seen: 0, lost: false };
      for (const r of range.getClientRects()) { if (r.width < 2) continue;
        const by = r.height / tall, line = r.top + ink.fontBoundingBoxAscent * by, top = line - ink.actualBoundingBoxAscent * by, bottom = line + ink.actualBoundingBoxDescent * by; // the letters, tails included, not the line box
        const w = Math.min(r.right, box[2]) - Math.max(r.left, box[0]), h = Math.min(bottom, box[3]) - Math.max(top, box[1]);
        if (w > size * .3 && h > size * .1) sum.seen++;
        if (w < r.width - size * .15 || h < bottom - top - size * .06) sum.lost = true; }
      blocks.set(block, sum); }
    return [...blocks].filter(([, s]) => s.seen && s.lost).map(([e]) => e.innerText.trim().replace(/\\s+/g, ' ').slice(0, 60)); })()`);
  const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;'), notes = [];
  if (page.largest < 56 && !cut.length) notes.push(`the largest whole line of text is ${Math.round(page.largest)} px: in a chat the picture is about 300 px wide, so under 56 px nobody reads it`);
  for (const words of cut.slice(0, 3)) notes.push(`cut on the card: "${words}". Under html.share make it smaller or shorter, or hide it`);
  if (page.title.length > 65) notes.push(`the title is ${page.title.length} characters: a chat cuts it at about 60, so put the fact first or shorten it`);
  if (!page.text) notes.push('no description on the page: write one sentence with the fact people ask for');
  if (pic.length > 280 * 1024) notes.push(`${kb(pic)} KB: some chats show no picture over 300 KB; use a calmer picture`);
  console.log(`${out}  1200 × 630, ${kb(pic)} KB\n\n<meta property="og:title" content="${esc(page.title)}">\n<meta property="og:description" content="${esc(page.text)}">\n<meta property="og:image" content="https://CANLI-ADRES/${out.split('/').pop()}">\n<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">\n<meta property="og:url" content="https://CANLI-ADRES/">\n<meta name="twitter:card" content="summary_large_image">${notes.length ? `\n\n${notes.map((n) => `! ${n}`).join('\n')}` : ''}`);
} finally { b.close(); }
