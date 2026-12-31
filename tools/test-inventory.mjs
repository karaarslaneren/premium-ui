// Does inventory.js notice what a search engine would lose in a redesign? Every rule once failing, once silent, on a local server.
//   node tools/test-inventory.mjs      exit code 1 when a case changes
import { browser } from '../skills/premium-ui/scripts/cdp.mjs';
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import http from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const src = readFileSync(new URL('../skills/premium-ui/scripts/inventory.js', import.meta.url), 'utf8'); let bad = 0, n = 0;
const is = (name, got, want) => { n++; const ok = want instanceof RegExp ? want.test(got) : got === want; if (!ok) bad++; console.log(ok ? 'ok  ' : 'BAD ', name, ok ? '' : `got ${JSON.stringify(got)}`); };
const LD = (o) => `<script type="application/ld+json">${typeof o === 'string' ? o : JSON.stringify(o)}</script>`;
const BIZ = { '@type': 'LocalBusiness', telephone: '+90 262 000 41 17', offers: { '@type': 'Offer', price: '1450.00' } };
const html = ({ title = 'Gebze asansör bakım | Firma', desc = 'Gebze asansör bakım ve onarım', head = '', h1 = '<h1>GEBZE ASANSÖR BAKIM</h1>', ld = LD(BIZ), body = '' } = {}) => `<!doctype html><html lang="tr"><meta charset="utf-8"><title>${title}</title>${desc ? `<meta name="description" content="${desc}">` : ''}${head}${ld}<body>${h1}<h2 id="fiyat">Fiyatlar</h2><p>Tel 0262 000 41 17, ayda 1.450 TL, 20 yıllık tecrübe. Asansörünüzü her ay kontrol ederiz.</p><a href="/">ANA SAYFA</a> <a href="/"><img alt="" src="data:,"></a><button>KAYDET</button>${body}</body>`;
let now = html(); const srv = http.createServer((q, s) => { const u = q.url;
  if (u === '/eski') { s.writeHead(301, { location: '/' }); return s.end(); }
  if (u === '/yok.pdf') { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); s.end(u === '/ayni' ? html() : now); }).listen(8854, '127.0.0.1');
const b = await browser(1440, 900), at = async (h, path = '/') => { now = h; await b.go('http://127.0.0.1:8854' + path, 60); for (let i = 0; i < 100 && !(await b.run(`document.readyState === 'complete' && location.port === '8854'`)); i++) await new Promise((r) => setTimeout(r, 30)); }; // these pages are finished when they are loaded: no waiting for late content
await at(html({ head: '<link rel="canonical" href="https://firma.example/">' })); const before = await b.run(src);
const cmp = async (o, path, addr) => { await at(typeof o === 'string' ? o : html(o), path); const r = await b.run(`window.__PUI_BEFORE = ${JSON.stringify(before)}; ${addr ? `window.__PUI_ADDRESSES = ${JSON.stringify(addr)};` : ''} ${src}`); return { r, f: (r?.lost.fail.seo || []).join(' || '), w: (r?.lost.warn.seo || []).join(' || ') }; };
const C = '<link rel="canonical" href="https://firma.example/">';
let x = await cmp({ head: C }); is('nothing changed', x.r.status, 'pass');
x = await cmp(html({ head: C, h1: '<h1>Gebze asansör bakım</h1>' }).replace('ANA SAYFA', 'Ana sayfa').replace('KAYDET', 'Kaydet').replace('<a href="/"><img alt="" src="data:,"></a>', '<img alt="" src="data:,">')); is('only capitals changed, unnamed twin link gone', x.r.status, 'pass');
x = await cmp({ head: C, title: 'Ana sayfa' }); is('title change is shown', x.w, /title: "Gebze asansör bakım \| Firma" → "Ana sayfa"/);
x = await cmp({ head: C, desc: '' }); is('lost description', x.f, /description/);
x = await cmp({ title: 'T', head: '' }); is('lost canonical', x.f, /canonical/);
x = await cmp({ head: C.replace('firma.example', 'staging.firma.example') }); is('canonical on a test host', x.f, /test host/);
x = await cmp({ head: C.replace('example/', 'example/baska') }); is('canonical to another page', x.w, /names another page/);
x = await cmp({ head: C + '<meta name="robots" content="noindex">' }); is('noindex left in', x.f, /robots/);
x = await cmp({ head: C, h1: '<div>Gebze asansör bakım</div>' }); is('h1 gone', x.f, /h1: gone/);
x = await cmp({ head: C, ld: '' }); is('structured data gone', x.f, /LocalBusiness gone/);
x = await cmp({ head: C, ld: LD('{oops') }); is('broken JSON-LD', x.f, /does not parse/);
x = await cmp({ head: C, ld: LD({ ...BIZ, telephone: '+90 262 999 99 99' }) }); is('phone the page does not show', x.f, /telephone/);
x = await cmp({ head: C, body: '<p>GÃ¼neÅŸ</p>' }); is('broken letters', x.f, /encoding/);
x = await cmp({ head: C }, '/yeni'); is('address changed', x.f, /address: \/ → \/yeni/);
x = await cmp({ head: C }, '/', ['/', '/#fiyat']); is('old addresses answer', `${x.r.seo.addresses} ${x.f}`, '2/2 ');
x = await cmp({ head: C }, '/', ['/yok.pdf', '/#yok', '/eski', '/ayni']); is('dead file and dead anchor', x.f, /yok\.pdf → 404 .*#yok is gone/); is('redirect is listed', x.r.seo.moved?.join(), '/eski → /'); is('same title twice', x.w, /the same title/);
x = await cmp({ head: C, body: '<table><tr><td>ISO</td><td>22.09.2017</td></tr></table><p>01.01.2020 tarihinden itibaren geçerli</p><p>31.12.2099</p>' }); is('a past date is asked about, a start and a future date are not', x.w, /^over or ending, ask the owner: 22\.09\.2017 in "ISO 22\.09\.2017"$/);
x = await cmp(html({ head: C }).replace('20 yıllık tecrübe', '%20 KDV, 2026')); is('"20" is not found inside "%20" or "2026"', (x.r.lost.warn.facts || []).join(), '20');
x = await cmp(html({ head: C }).replace('Asansörünüzü her ay kontrol ederiz.', '').replace('<h2 id="fiyat">Fiyatlar</h2>', '')); is('a word people search for is gone', x.w, /fiyatlar/);
const { seo, ...plain } = before; await at(html({ head: C })); is('a record from the old version still compares', (await b.run(`window.__PUI_BEFORE = ${JSON.stringify(plain)}; ${src}`)).status, 'pass');
{ // two links to one address made into one, and "2001'de" written as "2001": nothing lost. Two buttons on "#" made into one: a function gone
  const old = (menu) => html({ head: C, body: `${menu}<p>Firma 2001'de kuruldu.</p>` }); await at(old('<a href="/urunler">Ürünler</a><a href="/urunler">Ürünleri görün</a><a href="#">Yazdır</a><a href="#">Paylaş</a>')); const was = await b.run(src);
  const now = async (menu, y) => { await at(html({ head: C, body: `${menu}<p>Kuruluş: ${y}</p>` })); return (await b.run(`window.__PUI_BEFORE = ${JSON.stringify(was)}; ${src}`)).lost; };
  const one = await now('<a href="/urunler">Ürünler</a><a href="#">Yazdır</a><a href="#">Paylaş</a>', '2001'); is('two links to one address may become one', `${(one.fail.links || []).length} ${(one.warn.links || []).length}`, '0 1'); is('a year without its ending is the same year', (one.warn.facts || []).join(), ''); is('two on "#" may not', ((await now('<a href="/urunler">Ürünler</a><a href="/urunler">Ürünleri görün</a><a href="#">Yazdır</a>', '2001')).fail.links || []).join(), /paylaş/i);
}
// The same on many pages, from the command line.
const dir = mkdtempSync(join(tmpdir(), 'pui-test-')), cli = (...a) => new Promise((ok) => { const p = spawn(process.execPath, [fileURLToPath(new URL('../skills/premium-ui/scripts/inventory.mjs', import.meta.url)), ...a, '--dir', dir]); let t = ''; p.stdout.on('data', (d) => { t += d; }); p.stderr.on('data', (d) => { t += d; }); p.on('close', (code) => ok(`${code} ${t}`)); }), host = 'http://127.0.0.1:8854';
try {
  now = html({ head: C, body: '<a href="/yok.pdf">Liste</a><a href="/cikis">Çıkış</a>' }); is('records two pages', await cli('save', `${host}/`, `${host}/hizmet`), /^0 [\s\S]*2 of 2 recorded/);
  is('never records over the old site', await cli('save', `${host}/`), /^2 .*can't be recorded twice/);
  now = html({ head: C, desc: '', body: '<a href="/yok.pdf">Liste</a><a href="/cikis">Çıkış</a>' }); const t = await cli('compare', host);
  is('compares both, asks old addresses, leaves log-out alone', t, /^1 (?=[\s\S]*fail description)(?=[\s\S]*fail old address: \/yok\.pdf → 404)(?=[\s\S]*not asked, they may do something: \/cikis)[\s\S]*2 of 2 pages lost/);
} finally { rmSync(dir, { recursive: true, force: true }); }
srv.close(); b.close(); console.log(`${n - bad}/${n}`); process.exitCode = bad ? 1 : 0; setTimeout(() => process.exit(), 500);
