#!/usr/bin/env node
// The picture people see when the page's link is sent on WhatsApp or posted: 1200 × 630, JPEG, under 280 KB.
//   node share.mjs <url or file> [--out og.jpg]     also writes og-small.jpg (300 px wide, about its size in a chat): look at that one
// The page is opened at 1200 × 630 with class "share" on <html>, so its own CSS can compose the card:
//   html.share :is(header nav, .cta, footer) { display: none }   html.share h1 { font-size: 96px }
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
  const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;'), notes = [];
  if (page.largest < 56) notes.push(`the largest whole line of text is ${Math.round(page.largest)} px: in a chat the picture is about 300 px wide, so under 56 px nobody reads it`);
  if (!page.text) notes.push('no description on the page: write one sentence with the fact people ask for');
  if (pic.length > 280 * 1024) notes.push(`${kb(pic)} KB: some chats show no picture over 300 KB; use a calmer picture`);
  console.log(`${out}  1200 × 630, ${kb(pic)} KB\n\n<meta property="og:title" content="${esc(page.title)}">\n<meta property="og:description" content="${esc(page.text)}">\n<meta property="og:image" content="https://CANLI-ADRES/${out.split('/').pop()}">\n<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">\n<meta property="og:url" content="https://CANLI-ADRES/">\n<meta name="twitter:card" content="summary_large_image">${notes.length ? `\n\n${notes.map((n) => `! ${n}`).join('\n')}` : ''}`);
} finally { b.close(); }
