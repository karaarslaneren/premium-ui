#!/usr/bin/env node
// inventory.js on many pages at once: record the old site, then prove what the new one kept (redesign.md §3, §3b).
//   node inventory.mjs save https://eski.site/ https://eski.site/iletisim.html …   → .premium-ui/before/*.json
//   node inventory.mjs compare http://localhost:3000 [--addresses list.txt]        → .premium-ui/after/*.json and a summary
// compare opens each recorded path on the new host, and asks it for every address the old pages linked to
// (plus one address per line from --addresses: sitemap, Search Console, server log). Addresses that look like they
// do something when opened (log out, delete, add to basket) are skipped and listed.
// --dir DIR instead of .premium-ui. Exit code 1 when something was lost. Pages behind a sign-in: paste inventory.js by hand.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { browser } from './cdp.mjs';

const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'inventory.js'), 'utf8'), args = process.argv.slice(2);
const take = (name) => { const i = args.indexOf(name); return i < 0 ? '' : args.splice(i, 2)[1]; };
const dir = take('--dir') || '.premium-ui', extra = take('--addresses'), [mode, ...urls] = args, stop = (t) => { console.error(t); process.exit(2); };
if (!['save', 'compare'].includes(mode) || !urls.length || urls.some((u) => !/^https?:/.test(u)) || (mode === 'compare' && urls.length > 1)) stop('node inventory.mjs save <url> [more urls]\nnode inventory.mjs compare <new host> [--addresses list.txt]');
const fileOf = (at) => `${decodeURIComponent(at).replace(/^\/|\/$/g, '').replace(/[^\p{L}\d.-]+/gu, '_') || 'index'}.json`;
const out = join(dir, mode === 'save' ? 'before' : 'after'), before = join(dir, 'before');
const jobs = mode === 'save' ? urls.map((u) => ({ url: u, at: new URL(u).pathname + new URL(u).search }))
  : (existsSync(before) ? readdirSync(before).filter((f) => f.endsWith('.json')) : []).map((f) => { const was = JSON.parse(readFileSync(join(before, f), 'utf8')), at = was.at || was.url; return { was, at, url: new URL(at, urls[0]).href }; });
if (!jobs.length) stop(`no records in ${before}: run save on the old site first`);
if (mode === 'save') for (const j of jobs) if (existsSync(join(out, fileOf(j.at)))) stop(`${join(out, fileOf(j.at))} exists. The old site can't be recorded twice: move the file away if you are sure.`);
mkdirSync(out, { recursive: true });

// Every address the old site is known by.
const acts = /log-?out|sign-?out|c[ıi]k[ıi][sş]|\bsil\b|delete|remove|kald[ıi]r|iptal|sepete?-?ekle|add-to-cart/i, known = new Set(), skipped = new Set();
const add = (a) => { if (a.startsWith('/') && !a.startsWith('//')) (acts.test(decodeURIComponent(a)) ? skipped : known).add(a); };
if (mode === 'compare') {
  for (const { was, at } of jobs) { add(at); (was.links || []).forEach((l) => add(l.startsWith('#') ? at + l : l)); }
  if (extra) readFileSync(extra, 'utf8').split(/\s+/).filter(Boolean).forEach((l) => add(/^https?:/.test(l) ? new URL(l).pathname + new URL(l).search + new URL(l).hash : l));
}

let bad = 0; const b = await browser(1440, 900);
try {
  for (const [i, { url, at, was }] of jobs.entries()) {
    await b.go(url, 300); await b.settle(15000);
    const r = await b.run(`${was ? `window.__PUI_BEFORE = ${JSON.stringify(was)}; ${i ? '' : `window.__PUI_ADDRESSES = ${JSON.stringify([...known])};`}` : ''} ${src}`);
    if (!r || r.error || (await b.run('location.protocol')) === 'chrome-error:') { bad++; console.log(`${at}\n  could not be read: ${r?.error || 'the page did not open'}`); continue; }
    writeFileSync(join(out, fileOf(at)), `${JSON.stringify({ at, ...r }, null, 1)}\n`);
    if (!was) { console.log(`${at}  ${r.links.length} links, ${r.forms.length} forms, ${r.facts.length} facts, "${r.seo.title}"`); continue; }
    if (r.status === 'fail') bad++;
    console.log(`${at}  ${r.status}  ${Object.entries({ ...r.kept, ...(r.seo?.foundBy && { 'found-by words': r.seo.foundBy }), ...(r.seo?.addresses && { 'old addresses': r.seo.addresses }) }).filter(([, v]) => !/\/0$/.test(v)).map(([k, v]) => `${k} ${v}`).join(', ')}`);
    for (const [how, lost] of Object.entries(r.lost)) for (const [what, list] of Object.entries(lost)) {
      const l = [list].flat().map((x) => (typeof x === 'string' ? x : JSON.stringify(x)));
      if (what === 'seo') l.forEach((x) => console.log(`  ${how} ${x}`)); else console.log(`  ${how} ${what}: ${l.slice(0, 10).join(' | ')}${l.length > 10 ? ` … ${l.length - 10} more` : ''}`);
    }
  }
} finally { b.close(); }
if (skipped.size) console.log(`not asked, they may do something: ${[...skipped].join(', ')}`);
console.log(mode === 'save' ? `${jobs.length - bad} of ${jobs.length} recorded in ${out}` : `${bad} of ${jobs.length} pages lost something. Full lists: ${out}`); process.exitCode = bad ? 1 : 0;
