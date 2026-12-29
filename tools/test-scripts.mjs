// Do the command-line scripts still run and say the right thing? One small site, every tool once, side by side.
//   node tools/test-scripts.mjs [name]      ~20 s; exit code 1 when something changes. check-fonts.py and neighbours.mjs need the network: not here.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import http from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { available } from '../skills/premium-ui/scripts/webkit.mjs';

const dir = mkdtempSync(join(tmpdir(), 'pui-test-')); process.on('exit', () => rmSync(dir, { recursive: true, force: true }));
const page = (style, body) => `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Fırın</title><meta name="description" content="Taş fırın"><style>body{margin:0;font:18px system-ui;color:#222;background:#fff}h1{font-size:80px;margin:40px}${style}</style></head><body>${body}</body></html>`;
const good = page('@media (prefers-color-scheme: dark){body{background:#111;color:#eee}}', '<main><h1>14 ekmek kaldı</h1><p>Ekmek 07:00’de çıkar.</p><div style="height:1800px"></div><p>Son satır</p></main>'), bad = page('p{color:#ccc}', '<main><h1>Bir</h1><p>Soluk yazı</p><script>olmayan()</script></main>'), other = page('body{background:#123;color:#fff}h1{text-align:right}', '<main><p>Üstte</p><h1>Bambaşka</h1></main>');
const files = { '/': good, '/kotu': bad, '/baska': other }, srv = http.createServer((q, s) => { const p = files[q.url]; s.writeHead(p ? 200 : 404, { 'content-type': 'text/html; charset=utf-8' }); s.end(p || ''); });
await new Promise((ok) => srv.listen(0, '127.0.0.1', ok)); const host = `http://127.0.0.1:${srv.address().port}`;
const run = (name, ...a) => new Promise((ok) => { const p = spawn(name.endsWith('.py') ? 'python3' : process.execPath, [...(name.endsWith('.py') ? ['-B'] : []), fileURLToPath(new URL(`../skills/premium-ui/scripts/${name}`, import.meta.url)), ...a], { cwd: dir }); let out = '', err = ''; p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', (d) => { err += d; }); p.on('close', (code) => ok({ code, out, err })); });
let bad_ = 0; const lines = [], is = (what, ok, got) => { if (!ok) bad_++; lines.push(`${ok ? 'ok  ' : 'FAIL'} ${what}${ok ? '' : `: ${String(got).slice(0, 400)}`}`); };
const tests = {
  probe: async () => {
    const [a, b] = await Promise.all([run('probe.mjs', `${host}/`, '--quick', '--out', join(dir, 'p1')), run('probe.mjs', `${host}/kotu`, '--quick', '--out', join(dir, 'p2'))]);
    is('probe --quick: a sound page passes', a.code === 0 && JSON.parse(a.out).screenshots, a.out + a.err); const r = JSON.parse(b.out).desktop.fail;
    is('probe --quick: names pale text and the script error', b.code === 1 && r.contrast && /olmayan/.test(r.scriptErrors), b.out);
  },
  scenes: async () => { const r = await run('scenes.mjs', `${host}/`, '--stops', '0,900', '--out', 's'); const f = existsSync(join(dir, 's')) ? readdirSync(join(dir, 's')).filter((x) => x.endsWith('.png')) : []; is('scenes: one picture per stop', r.code === 0 && f.length === 2, f + r.out + r.err); },
  share: async () => { const r = await run('share.mjs', `${host}/`, '--out', 'og.jpg'), f = join(dir, 'og.jpg'); is('share: a small JPEG and the tags', r.code === 0 && readFileSync(f).subarray(0, 2).toString('hex') === 'ffd8' && statSync(f).size < 280 * 1024 && existsSync(join(dir, 'og-small.jpg')) && /og:title" content="Fırın"/.test(r.out) && !/^!/m.test(r.out), r.out + r.err); },
  compare: async () => { const same = await run('compare.mjs', `${host}/`, `${host}/`), far = await run('compare.mjs', `${host}/`, `${host}/baska`); is('compare: tells a twin from another page', same.out !== far.out && same.out.length > 20 && !/Error/.test(same.err + far.err), same.out + same.err + far.out + far.err); },
  snapshot: async () => { writeFileSync(join(dir, 'a.html'), good); const r = await run('snapshot.py', join(dir, 'a.html')); is('snapshot.py runs on a local file', r.code === 0, r.out + r.err); },
  webkit: async () => { if (!available()) return lines.push('--   webkit: needs a Mac with swiftc'); const r = await run('webkit.mjs', `${host}/`, '--out', 'w'); is('webkit: two sizes, light and dark', r.code === 0 && ['1440.png', '375.png', '1440-dark.png', '375-dark.png'].every((x) => existsSync(join(dir, 'w', x))), r.out + r.err); },
};
await Promise.all(Object.entries(tests).filter(([n]) => n.includes(process.argv[2] || '')).map(([n, t]) => t().catch((e) => is(`${n} ran to the end`, false, e.stack))));
srv.close(); console.log(`${lines.join('\n')}\n${bad_ ? `${bad_} failed` : 'all scripts run'}`); process.exitCode = bad_ ? 1 : 0;
