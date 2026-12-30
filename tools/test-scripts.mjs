// Do the command-line scripts still run and say the right thing? One small site, every tool once, side by side.
//   node tools/test-scripts.mjs [name]      ~40 s; exit code 1 when something changes. check-fonts.py and neighbours.mjs need the network: not here.
import { spawn } from 'node:child_process';
import { mkdirSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import http from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { browser } from '../skills/premium-ui/scripts/cdp.mjs';
import { available } from '../skills/premium-ui/scripts/webkit.mjs';

const dir = mkdtempSync(join(tmpdir(), 'pui-test-')); process.on('exit', () => rmSync(dir, { recursive: true, force: true }));
const page = (style, body) => `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Fırın</title><meta name="description" content="Taş fırın"><style>body{margin:0;font:18px system-ui;color:#222;background:#fff}h1{font-size:80px;margin:40px}${style}</style></head><body>${body}</body></html>`;
const good = page('@media (prefers-color-scheme: dark){body{background:#111;color:#eee}}', '<main><h1>14 ekmek kaldı</h1><p>Ekmek 07:00’de çıkar.</p><div style="height:1800px"></div><p>Son satır</p></main>'), bad = page('p{color:#ccc}', '<main><h1>Bir</h1><p>Soluk yazı</p><script>olmayan()</script></main>'), other = page('body{background:#123;color:#fff}h1{text-align:right}', '<main><p>Üstte</p><h1>Bambaşka</h1></main>');
const bars = (fix) => page(`header{position:sticky;top:0;height:64px;background:#fff}.bar{position:fixed;inset:auto 0 0;height:100px;background:#fff}nav{position:fixed;left:0;top:64px;width:90px;background:#fff}nav a{display:block;padding:12px}${fix}`, '<header>Fırın</header><main><h1>Ekmek</h1><p style="height:3000px">Taze</p></main><nav><a href="#1">Bir</a><a href="#2">İki</a><a href="#3">Üç</a><a href="#4">Dört</a><a href="#5">Beş</a><a href="#6">Altı</a></nav><div class="bar"><button>Ayırt</button></div>');
const late = (css) => page('p{color:#ccc}', `<link rel="stylesheet" href="/${css}.css"><main><h1>Bir</h1><p>CSS gelince koyu</p></main>`);
const demo = (low) => page(`.kart{width:560px;height:330px;margin:40px;border:1px solid #999}.kart p{animation:tur 12s infinite}@keyframes tur{0%,75%{opacity:1}78%,95%{opacity:${low}}100%{opacity:1}}`, '<main><h1>Bir</h1><div class="kart" id="demo"><p>Geldi</p><p>Pişti</p><p>Paketlendi</p><p>Çıktı</p></div></main>');
const arrives = (style, script) => page(`p{margin:1500px 40px 900px}${style}`, `<main><h1>Bir</h1><p>Aşağıda beliren yazı</p>${script}</main>`);
const files = { '/csskaydir': arrives('@keyframes gel{from{opacity:0}}p{animation:gel .3s both;timeline-trigger:--g view() entry 20% exit 100%;animation-trigger:--g play-once}', ''), '/jskaydir': arrives('p{opacity:0}', '<script>new IntersectionObserver((e)=>{if(e[0].isIntersecting)e[0].target.style.opacity=1}).observe(document.querySelector("p"))</script>'), '/silinen': demo(0), '/kisilan': demo(0.4), '/kutu': page('body{display:flex;height:100vh;overflow:hidden}nav{width:200px;overflow:auto}main{flex:1;overflow:auto}p{height:600px}', '<nav><p>Menü</p><p>Son</p></nav><main id="is"><h1>Bir</h1><p>İki</p><p>Üç</p><p>Dört</p></main>'), '/cubuk': bars(''), '/cubuksuz': bars('@media (max-height:500px){header,.bar,nav{position:static}}'), '/': good, '/kotu': bad, '/baska': other, '/geldi': late('bir'), '/gelmedi': late('hic') }, srv = http.createServer((q, s) => { if (q.url === '/hic.css' || (q.url === '/bir.css' && !srv.once)) { srv.once ||= q.url === '/bir.css'; return q.socket.destroy(); } if (q.url === '/bir.css') { s.writeHead(200, { 'content-type': 'text/css' }); return s.end('p{color:#222!important}'); } const p = files[q.url]; s.writeHead(p ? 200 : 404, { 'content-type': 'text/html; charset=utf-8' }); s.end(p || ''); });
await new Promise((ok) => srv.listen(0, '127.0.0.1', ok)); const host = `http://127.0.0.1:${srv.address().port}`;
const run = (name, ...a) => new Promise((ok) => { const p = spawn(name.endsWith('.py') ? 'python3' : process.execPath, [...(name.endsWith('.py') ? ['-B'] : []), fileURLToPath(new URL(`../skills/premium-ui/scripts/${name}`, import.meta.url)), ...a], { cwd: dir }); let out = '', err = ''; p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', (d) => { err += d; }); p.on('close', (code) => ok({ code, out, err })); });
let bad_ = 0; const lines = [], is = (what, ok, got) => { if (!ok) bad_++; lines.push(`${ok ? 'ok  ' : 'FAIL'} ${what}${ok ? '' : `: ${String(got).slice(0, 400)}`}`); };
const tests = {
  probe: async () => {
    const [a, b] = await Promise.all([run('probe.mjs', `${host}/`, '--quick', '--out', join(dir, 'p1')), run('probe.mjs', `${host}/kotu`, '--quick', '--out', join(dir, 'p2'))]);
    is('probe --quick: a sound page passes', a.code === 0 && JSON.parse(a.out).screenshots, a.out + a.err); const r = JSON.parse(b.out).desktop.fail;
    is('probe --quick: names pale text and the script error', b.code === 1 && r.contrast && /olmayan/.test(r.scriptErrors), b.out);
  },
  lost: async () => {
    const [a, b] = await Promise.all(['geldi', 'gelmedi'].map((p) => run('probe.mjs', `${host}/${p}`, '--quick', '--wait', '300', '--out', join(dir, p))));
    is('probe: CSS dropped once is fetched again', !/did not arrive/.test(a.out) && !JSON.parse(a.out).desktop?.fail?.contrast, a.out + a.err); is('probe: CSS that never arrives is a fail', b.code === 1 && /hic\.css/.test(JSON.parse(b.out).desktop.fail.notLoaded), b.out + b.err);
  },
  zoom: async () => { // the whole probe, on a page whose bars fill a zoomed window and on the same page with the fix
    const [a, b] = await Promise.all(['cubuk', 'cubuksuz'].map((p) => run('probe.mjs', `${host}/${p}`, '--wait', '300', '--out', join(dir, p)))), z = (r) => JSON.parse(r.out).zoom400;
    is('probe: bars that fill the window at 400 % zoom', /cover 6\d%/.test(z(a)) && /Altı/.test(z(a)), a.out + a.err); is('probe: silent once they scroll away', b.out && !z(b), b.out + b.err);
  },
  loops: async () => { // a demo that rests on its finished scene for 9 s, then wipes it; and one that only dims
    const [a, b] = await Promise.all(['silinen', 'kisilan'].map((p) => run('probe.mjs', `${host}/${p}`, '--wait', '300', '--out', join(dir, p)))), z = (r) => JSON.parse(r.out).emptyFrames;
    is('probe: a long loop that wipes its scene', /demo/.test(z(a)), a.out + a.err); is('probe: silent when it only dims', b.out && !z(b), b.out + b.err);
  },
  noscript: async () => { // the same line below the fold, revealed by CSS alone and by a script
    const [a, b] = await Promise.all(['csskaydir', 'jskaydir'].map((p) => run('probe.mjs', `${host}/${p}`, '--wait', '300', '--out', join(dir, p)))), z = (r) => JSON.parse(r.out).noJs;
    is('probe: CSS that reveals on scroll needs no JavaScript', z(a)?.missingWithoutJs === 0, a.out + a.err); is('probe: text only a script reveals', /beliren/.test(z(b)?.examples), b.out + b.err);
  },
  scenes: async () => { const r = await run('scenes.mjs', `${host}/`, '--stops', '0,900', '--out', 's'); const f = existsSync(join(dir, 's')) ? readdirSync(join(dir, 's')).filter((x) => x.endsWith('.png')) : []; is('scenes: one picture per stop', r.code === 0 && f.length === 2, f + r.out + r.err);
    const k = await run('scenes.mjs', `${host}/kutu`, '--out', 'k'), o = JSON.parse(k.out || '{}'), pics = readdirSync(join(dir, 'k')).map((x) => readFileSync(join(dir, 'k', x)).toString('base64'));
    is('scenes: scrolls the box of a panel whose window stands still', o.scrolls === 'main#is' && o.shots === 3 && new Set(pics).size === 3, k.out + k.err);
  },
  share: async () => { const r = await run('share.mjs', `${host}/`, '--out', 'og.jpg'), f = join(dir, 'og.jpg'); is('share: a small JPEG and the tags', r.code === 0 && readFileSync(f).subarray(0, 2).toString('hex') === 'ffd8' && statSync(f).size < 280 * 1024 && existsSync(join(dir, 'og-small.jpg')) && /og:title" content="Fırın"/.test(r.out) && !/^!/m.test(r.out), r.out + r.err); },
  compare: async () => { const same = await run('compare.mjs', `${host}/`, `${host}/`), far = await run('compare.mjs', `${host}/`, `${host}/baska`); is('compare: tells a twin from another page', same.out !== far.out && same.out.length > 20 && !/Error/.test(same.err + far.err), same.out + same.err + far.out + far.err); },
  snapshot: async () => { writeFileSync(join(dir, 'a.html'), good); const r = await run('snapshot.py', join(dir, 'a.html')); is('snapshot.py runs on a local file', r.code === 0, r.out + r.err); },
  stretch: async () => { // one page with four faults for longer or mirrored text, one that holds
    const css = '.serit{display:flex;gap:12px;overflow-x:auto}.serit a{flex:none;width:220px}.gizli{position:absolute;width:1px;height:1px;overflow:hidden}', same = '<div class="serit"><a>Çavdar</a><a>Siyez</a><a>Kepekli</a><a>Zeytinli</a></div><p class="gizli">Sepete eklendi</p><p style="width:64px;border:1px solid;white-space:nowrap">1.249 ₺</p>';
    const go = async (style, body) => { writeFileSync(join(dir, 'dil.html'), page(css + style, body + same)); const b = await browser(375, 800); try { await b.go(`file://${join(dir, 'dil.html')}`, 400); return JSON.stringify(await b.run(readFileSync(new URL('../skills/premium-ui/scripts/stretch.js', import.meta.url), 'utf8'))); } finally { b.close(); } };
    const a = await go('.dugme{width:100px;height:50px;font:16px system-ui;padding:0}.kart{width:200px;height:54px;overflow:hidden}.atla{position:absolute;left:-9999px}', '<a class="atla">İçeriğe geç</a><button class="dugme">Yarına ekmek ayırt</button><div class="kart">Ekşi mayalı ekmek her sabah yedide çıkar</div><input placeholder="Adınız ve soyadınız" style="width:140px">');
    is('stretch: button spills, card and placeholder cut, parked link scrolls the mirrored page', /dugme[^,]*spills out/.test(a) && /kart[^,]*is cut/.test(a) && /placeholder is cut/.test(a) && /"mirrored":\[[^\]]*atla[^\]]*sideways/.test(a), a);
    const b = await go('.dugme{min-height:50px;padding:10px}.atla{position:absolute;transform:translateY(-200%)}', '<a class="atla">İçeriğe geç</a><button class="dugme">Yarına ekmek ayırt</button>');
    is('stretch: silent on a strip that scrolls, hidden text, a price and boxes that grow', b === '{"longer":[],"mirrored":[]}', b);
  },
  learn: async () => { // its own memory folder: the real one is never read or written
    const home = join(dir, 'hafiza'); mkdirSync(home); const pad = 'x'.repeat(200), all = Array.from({ length: 60 }, (_, i) => `- Ders${i} ${i === 3 ? 'seramik fırını' : i === 5 ? 'this user rejected cream' : 'başka'} ${pad} son${i}`); writeFileSync(join(home, 'lessons.md'), `# Lessons\n\n${all.join('\n')}\n- Livewire dersi ${pad} sonL\n`);
    process.env.PREMIUM_UI_HOME = home; const [a, f, n, w] = await Promise.all([run('learn.py', 'recall', '--for', 'site html seramik'), run('learn.py', 'recall', '--for', 'site html seramik', '--full'), run('learn.py', 'find', 'DERS7', 'ders8 '), run('learn.py', 'find', 'yokböyle')]); delete process.env.PREMIUM_UI_HOME;
    const whole = [...a.out.matchAll(/ son(\d+)$/gm)].map((m) => +m[1]); is('learn: topic first, then the taste, then the newest', whole.slice(0, 3).join() === '3,5,59' && whole.length > 15 && whole.length < 25, whole + a.err);
    is('learn: every other lesson is named, none of another stack', all.every((_, i) => a.out.includes(`Ders${i} `)) && !a.out.includes('Livewire') && a.out.length < 13000, a.out.length); is('learn: --full gives all, find gives whole ones', (f.out.match(/ son\d+$/gm) || []).length === 60 && / son7\n.* son8\n$/.test(n.out) && /no lesson/.test(w.out), f.err + n.out + w.out);
  },
  icons: async () => {
    const svg = (n, w) => `<?xml version="1.0"?><svg width="900" viewBox="0 0 300 200"><g fill="none" stroke="currentColor" stroke-width="${w}">${Array.from({ length: n }, (_, i) => `<path d="M200 ${100 - n * w + i * w * 2}h60"/>`).join('')}</g></svg>`; writeFileSync(join(dir, 'kalin.svg'), svg(2, 15)); writeFileSync(join(dir, 'ince.svg'), svg(11, 2.7)); writeFileSync(join(dir, 'bos.svg'), '<svg viewBox="0 0 10 10"></svg>'); writeFileSync(join(dir, 'kutusuz.svg'), '<svg><path d="M0 0h9"/></svg>');
    const [a, c, e, f, g] = await Promise.all([run('icons.mjs', 'kalin.svg', '--ground', '#ffffff', '--ink', '#a01030', '--name', 'Taş Fırın', '--out', 'i1'), run('icons.mjs', 'ince.svg', '--ground', '#fff', '--out', 'i2'), run('icons.mjs', 'kalin.svg', '--ground', '#fff', '--ink', '#e8e8e8', '--name', 'x', '--out', 'i3'), run('icons.mjs', 'bos.svg', '--out', 'i4'), run('icons.mjs', 'kutusuz.svg')]), at = (n) => readFileSync(join(dir, 'i1', n)), px = (n) => at(n).readUInt32BE(16);
    is('icons: all files in their sizes, a real .ico', a.code === 0 && px('apple-touch-icon.png') === 180 && px('icon-192.png') === 192 && px('icon-512.png') === 512 && px('icon-maskable.png') === 512 && at('favicon.ico').readUInt16LE(4) === 3 && at('favicon.ico').subarray(54, 58).toString('hex') === '89504e47' && JSON.parse(at('site.webmanifest')).name === 'Taş Fırın' && existsSync(join(dir, 'i1', 'look.png')), a.out + a.err);
    is('icons: silent on a thick mark, the empty room cut off', !/^!/m.test(a.out) && (() => { const v = String(at('icon.svg')).match(/viewBox="(19\d.*?|20\d.*?)"/)?.[1].split(' ').map(Number); return v && [200, 55, 60, 60].every((n, i) => Math.abs(n - v[i]) < 2); })(), a.out + at('icon.svg')); is('icons: names mud, a missing name, a mark as pale as its ground', /mud/.test(c.out) && /--name/.test(c.out) && /too close/.test(e.out), c.out + e.out); is('icons: an empty drawing, one without viewBox', e.code === 0 && f.code === 1 && /empty/.test(f.err) && g.code === 2 && /viewBox/.test(g.err), f.err + g.err);
  },
  webkit: async () => { if (!available()) return lines.push('--   webkit: needs a Mac with swiftc'); const r = await run('webkit.mjs', `${host}/`, '--out', 'w'); is('webkit: two sizes, light and dark', r.code === 0 && ['1440.png', '375.png', '1440-dark.png', '375-dark.png'].every((x) => existsSync(join(dir, 'w', x))), r.out + r.err); },
};
await Promise.all(Object.entries(tests).filter(([n]) => n.includes(process.argv[2] || '')).map(([n, t]) => t().catch((e) => is(`${n} ran to the end`, false, e.stack))));
srv.close(); console.log(`${lines.join('\n')}\n${bad_ ? `${bad_} failed` : 'all scripts run'}`); process.exitCode = bad_ ? 1 : 0;
