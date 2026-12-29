// Drives every ready-made piece in skills/premium-ui/assets in headless Chrome with real keys, pointer and files.
//   node tools/test-assets.mjs            all of them, ~10 s
//   node tools/test-assets.mjs chart      only the ones whose name contains "chart"
//   ENGINE=webkit node tools/test-assets.mjs     the same in Safari's engine, on a Mac (what needs real keys or a pointer is left out)
// Run it after changing an asset, verify.js or cdp.mjs. Exit code 1 when something fails.
import cases from './asset-cases.mjs';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { cpus, tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sleep } from '../skills/premium-ui/scripts/cdp.mjs';
const { browser } = await import(process.env.ENGINE === 'webkit' ? '../skills/premium-ui/scripts/webkit.mjs' : '../skills/premium-ui/scripts/cdp.mjs');

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'skills', 'premium-ui'), asset = (n) => readFileSync(join(root, 'assets', n), 'utf8');
const dir = mkdtempSync(join(tmpdir(), 'pui-test-')); process.on('exit', () => rmSync(dir, { recursive: true, force: true }));
const only = process.argv[2] || '', KEYS = { ArrowDown: 40, ArrowUp: 38, ArrowLeft: 37, ArrowRight: 39, Enter: 13, Escape: 27, Tab: 9, Home: 36, End: 35 };
const doc = (body, js = '', css = '') => `<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Test</title><style>:root{--ink:#17202a;--muted:#5b6672;--line:#dde2e7;--accent:#0b6e63;--ring:#0a58ca}[hidden]{display:none!important}body{margin:16px;font:16px system-ui}${css}</style>${body}<script type="module">${js}</script>`;

const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.188.0/build/three.module.js';
// The code as printed in a section of references/recipes.md: { html, css, js }. "…" marks what the reader fills in.
const recipe = (title) => { const t = readFileSync(join(root, 'references', 'recipes.md'), 'utf8'), i = t.indexOf(`\n## ${title}`), part = t.slice(i, t.indexOf('\n## ', i + 5)); if (i < 0) throw new Error(`no recipe "${title}"`);
  return Object.fromEntries([...part.matchAll(/```(\w+)\n([\s\S]*?)```/g)].map(([, l, c]) => [l, c.replaceAll('…', '')])); };
// The code blocks of any guide's section, by the start or a part of its heading.
const code = (guide, title, lang = 'js') => { const t = readFileSync(join(root, 'references', `${guide}.md`), 'utf8'), part = t.split(/\n(?=## )/).find((p) => p.startsWith('## ') && p.split('\n')[0].includes(title)); if (!part) throw new Error(`no "${title}" in ${guide}`); return [...part.matchAll(new RegExp('```' + lang + '\\n([\\s\\S]*?)```', 'g'))].map((m) => m[1]); };
const tests = { ...cases({ doc, asset, recipe, sleep }),
  'combobox.js': { page: () => doc('<form><label for="il">İl</label><select id="il" name="il" data-search><option value=""></option><option value="1">Balıkesir</option><option value="2">Şırnak</option><option value="3">İzmir</option></select></form>', asset('combobox.js'), '.cb ul{position:absolute}'),
    run: async ({ b, key, type, is }) => {
      const now = () => b.run('[document.getElementById("il").value, new FormData(document.forms[0]).get("il")].join("|")');
      await b.run('document.getElementById("il").focus()'); await type('sir'); is('names that start with the text come first', await b.run('document.querySelector(".cb li").textContent'), 'Şırnak');
      await key('Enter'); is('Enter picks', await now(), 'Şırnak|2');
      await b.run('document.getElementById("il").select()'); await type('IZM'); await key('Escape'); is('Escape goes back', await now(), 'Şırnak|2');
      await b.run('document.getElementById("il").select()'); await type('izmir'); await key('Tab'); is('an exact name counts on leaving', await now(), 'İzmir|3');
      await b.run('(() => { const s = document.querySelector("select"); s.value = "1"; s.dispatchEvent(new Event("change", { bubbles: true })); })()'); is('follows a value set from outside', await now(), 'Balıkesir|1');
    } },
  'reorder.js': { page: () => doc(`<ol data-reorder>${[0, 1, 2, 3].map((i) => `<li data-id="${i}"><button type="button" class="tut" hidden aria-label="Satır ${i}">⠿</button><select aria-label="Sıra ${i}"><option>1<option>2<option>3<option>4</select></li>`).join('')}</ol>`, asset('reorder.js'), 'ol{list-style:none;padding:0;margin:0}li{height:60px}.tut{width:44px;height:44px;touch-action:none}'),
    run: async ({ b, key, mouse, is }) => {
      const order = () => b.run('[...document.querySelectorAll("li")].map((l) => l.dataset.id).join("")');
      const drag = async (dy) => { await mouse('mousePressed', 38, 40); for (let i = 1; i <= 6; i++) { await mouse('mouseMoved', 38, 40 + dy * i / 6); await sleep(25); } };
      await drag(125); is('order changes while the row is held', await order(), '1203'); await key('Escape'); is('Escape restores', await order(), '0123'); await mouse('mouseReleased', 38, 165); await sleep(250); // the row glides home first; a press now would miss it
      await drag(125); await mouse('mouseReleased', 38, 165); is('drop keeps', await order(), '1203');
      await b.run(`(() => { const h = document.querySelector('.tut'), at = (type, y) => h.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, clientX: 38, clientY: y, button: 0 })); h.setPointerCapture = () => {}; at('pointerdown', 40); at('pointermove', 165); at('pointerup', 165); })()`); is('a flick faster than one frame still counts', await order(), '2013');
      await b.run('(() => { const l = document.querySelector("ol"); l.prepend(l.querySelector("[data-id=\\"1\\"]")); })()'); await sleep(250);
      await b.run('document.querySelector(".tut").focus()'); await key('ArrowDown'); is('arrow key moves', await order(), '2103'); is('focus stays on the row', await b.run('document.activeElement.closest("li")?.dataset.id'), '1');
      await b.run('document.querySelector("ol").append(document.querySelector("li"))'); await sleep(50); is('numbers follow a change from outside', await b.run('[...document.querySelectorAll("li select")].map((s) => s.value).join("")'), '1234');
    } },
  'price-change.js': { page: () => doc('', `${asset('price-change.js').replaceAll('export ', '')}\nObject.assign(window, { newPrice, plan, undo });`),
    run: async ({ b, is }) => {
      is('rounding', await b.run("[newPrice(125, 12, '0,50'), newPrice(100, 1, '1,00'), newPrice(124990, 12, ',90'), newPrice(125, -5, '0,50'), newPrice(10, -90, '1,00')].join(' ')"), '150 100 139990 100 10');
      is('reasons', await b.run("plan([{ id: 1, price: 125, cost: 70 }, { id: 2, price: 6400, cost: 7320 }, { id: 3, price: 100, cost: 50, campaign: true }, { id: 4, price: 10000, cost: 5000 }], 12, '0,50', { 4: 10500 }).map((r) => [r.to, r.why.join()].join(':')).join(' | ')"), '150:Yuvarlama oranı bozdu | 7150:Alışın altında | 100:Kampanyada, dokunulmadı | 10500:');
      is('a cut, a free item, no rule, a bad entry', await b.run("[plan([{ id: 1, price: 100 }], -5, '0,50'), plan([{ id: 1, price: 0 }], 12, '0,50'), plan([{ id: 1, price: 1015 }], 0, '0,50'), plan([{ id: 1, price: 1000 }], 12, '0,50', { 1: NaN })].map(([r]) => [r.to, r.real, r.changes, r.why.join()].join(':')).join(' | ')"), '100:0:false:Yuvarlayınca değişmedi | 0:0:false: | 1015:0:false: | 1000:0:false:Yazılan fiyat okunamadı');
      is('undo leaves later edits', await b.run("(() => { const c = { a: 150, b: 999 }, r = undo(c, [{ id: 'a', from: 125, to: 150 }, { id: 'b', from: 100, to: 112 }]); return [c.a, c.b, r.kept[0].id].join(' '); })()"), '125 999 b');
    } },
  'count.js': { page: () => doc('', `${asset('count.js').replaceAll('export ', '')}\nObject.assign(window, { enter, result, readField });`),
    run: async ({ b, is }) => {
      is('sales during the count stay', await b.run("(() => { const l = enter({ id: 1, stock: 25, count: null }, 22, 25); return 23 + result([l])[0].diff; })()"), 20);
      is('weights stay clean', await b.run("(() => { const l = { id: 1, stock: 5, count: null }; enter(l, 2.1, 5); enter(l, .2, 5, true); return l.count + ' ' + result([l])[0].diff; })()"), '2.3 -2.7');
      is('uncounted is not zero', await b.run("[result([{ id: 1, stock: 5, count: null }]).length, result([{ id: 1, stock: 5, count: null }], 'zero')[0].diff].join(' ')"), '0 -5');
      is('sold between two shelves', await b.run("(() => { const l = { id: 1, stock: 9, count: null }; enter(l, 4, 9); enter(l, 3, 8, true); return result([l])[0].recount; })()"), true);
      is('quantity or barcode', await b.run("(() => { const m = new Map([['8690001000017', 'vida']]); return ['12', '2,5', '1.250', '8690001000017', '8690001000999', ''].map((t) => JSON.stringify(readField(t, m))).join(' '); })()"), '{"qty":12} {"qty":2.5} {"bad":"1.250"} {"product":"vida"} {"unknown":"8690001000999"} {"bad":""}');
    } },
  'undo-log.js': { page: () => doc('', `${asset('undo-log.js').replaceAll('export ', '')}\nObject.assign(window, { commit, undo });`),
    run: async ({ b, is }) => {
      is('later work stays', await b.run("(() => { const db = { a: new Map([[1, { at: '12:10' }], [2, { at: '15:00' }]]) }, s = commit(db, [['a', 1]], () => { db.a.get(1).at = '13:40'; }); commit(db, [['a', 2]], () => { db.a.get(2).at = '16:00'; }); return undo(db, s) + db.a.get(1).at + db.a.get(2).at + undo(db, s); })()"), '12:1016:00Bu işlem zaten geri alındı.');
      is('refuses when changed since, or the place is taken', await b.run("(() => { const db = { a: new Map([[1, { at: '12:10' }]]) }, s = commit(db, [['a', 1]], () => { db.a.get(1).at = '13:40'; }), t = undo(db, s, () => '12:10 artık dolu.'); db.a.get(1).at = '14:00'; return t + undo(db, s); })()"), 'Geri alınamadı: 12:10 artık dolu.Bu kayıt sonradan değişti. Önce sonraki işlemi geri alın.');
    } },
  'stills.js': { page: () => doc('<div id="s"><div class="subject"><img alt=""></div></div><input id="r" type="range" min="0" max="90" step="1" value="0">', `${asset('stills.js').replace('export ', '')}\nconst f = ['a', 'b', 'c', 'd'].map((n) => "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='3' height='3' id='" + n + "'/%3E"); stills(s, r, f);`),
    run: async ({ b, is }) => { is('one stop per picture', await b.run('+r.step'), 30); await b.run('r.value = 60; r.dispatchEvent(new Event("input"))'); await sleep(150); is('the picture follows', await b.run('s.querySelector("img").src.includes("id=\'c\'")'), true); await b.run('s.classList.add("live")'); await sleep(50); is('live 3D gets the fine steps back', await b.run('+r.step'), 1); } },
  'recipe: ruler': { page: () => { const g = readFileSync(join(root, 'references', 'depth.md'), 'utf8'), p = g.slice(g.indexOf('## 6. The page')), css = p.match(/```css\n([\s\S]*?)```/)[1]; return `<!doctype html><html lang="tr"><meta charset="utf-8"><title>x</title><style>body{margin:0;font:16px/1.4 system-ui}ol{list-style:none;margin:0;padding:0}h3{margin:0}${css}</style><div style="height:100vh"></div><div class="day"><div class="now" aria-hidden="true"></div><ol>${[['22:00', 30], ['22:30', 360], ['04:30', 195]].map(([t, m], i) => `<li id="r${i}" style="--min:${m}"><div><h3>${t}</h3></div></li>`).join('')}</ol></div><div style="height:100vh"></div>`; },
    run: async ({ b, is }) => { const jump = async (id) => { await b.run(`document.getElementById('${id}').scrollIntoView()`); await sleep(120); return b.run('Math.floor(+getComputedStyle(document.querySelector(".now")).getPropertyValue("--t") + .01)'); }; is('a link to 04:30 reads 04:30', await jump('r2'), 1710); is('and 22:30 reads 22:30', await jump('r1'), 1350); } },
  'recipe: who changed it': { page: () => doc('', `${recipe('Who changed it?').js}\nwindow.story = story;`),
    run: async ({ b, is }) => {
      const tell = (log) => b.run(`story(${JSON.stringify(log)}, { price: { label: 'Fiyat', show: (v) => '₺' + v.toLocaleString('tr') }, note: { label: 'Not', long: true } }).map((e) => e.who + ' ' + e.at + ': ' + e.lines.join('; ')).join(' | ')`), m = 60e3;
      is('two people, newest first', await tell([{ at: 0, who: 'Elif', before: { price: 1400 }, after: { price: 1450 } }, { at: m, who: 'Can', before: { note: 'a' }, after: { note: 'b' } }]), 'Can 60000: Not değişti | Elif 0: Fiyat: ₺1.400 → ₺1.450');
      is('corrections close together are one entry', await tell([{ at: 0, who: 'Elif', before: { price: 400 }, after: { price: 4500 } }, { at: 5 * m, who: 'Elif', before: { price: 4500 }, after: { price: 450 } }, { at: 60 * m, who: 'Elif', before: { price: 450 }, after: { price: null } }]), 'Elif 3600000: Fiyat: ₺450 → boş | Elif 0: Fiyat: ₺400 → ₺450');
      is('undone and unnamed fields are not hidden', await tell([{ at: 0, who: 'Can', before: { price: 400, vat: 10 }, after: { price: 1, vat: 20 } }, { at: m, who: 'Can', before: { price: 1 }, after: { price: 400 } }]), 'Can 0: Fiyat değiştirildi, sonra geri alındı; vat: 10 → 20');
    } },
  'recipe: booking days on a phone': { page: () => { const h = recipe('Booking').html, one = h.match(/<label>[\s\S]*?<\/label>/)[0]; return doc(`<form>${h.replace(one, one.repeat(9))}</form>`); },
    run: async ({ b, is }) => { is('nine days scroll in their strip, not the page', await b.run('(() => { const d = document.querySelector(".days"); return (document.documentElement.scrollWidth <= innerWidth) + " " + (d.scrollWidth > d.clientWidth); })()'), 'true true'); } },
  'recipe: WhatsApp': { page: () => { const x = recipe('Hand over to WhatsApp'); return doc(x.html, `${x.js.replace('location.href = ', 'window.went = ')}\nwindow.waLink = waLink;`); },
    run: async ({ b, is }) => {
      is('every way to write a number', await b.run("['0555 000 00 00', '+90 (555) 000 00 00', '0090 555 000 00 00', '555 000 00 00', '905550000000', '+49 30 1234567', '444 0 123', ''].map((n) => waLink(n, ['a']).split('?')[0].slice(14)).join(' ')"), '905550000000 905550000000 905550000000 905550000000 905550000000 49301234567  ');
      await b.run('arac.value = "Şahin & 1998"; document.getElementById("wa").requestSubmit()'); is('answers in the message, marks and line breaks intact', await b.run('new URL(went).searchParams.get("text")'), 'Merhaba, siteden yazıyorum.\nAraç ve yılı: Şahin & 1998\nHangi gün: Bugün');
    } },
  'copy.md: ek()': { page: () => { const g = readFileSync(join(root, 'references', 'copy.md'), 'utf8'); return doc('', `${g.slice(g.indexOf('const SOZ')).split('```')[0]}\nwindow.ek = ek;`); },
    run: async ({ b, is }) => {
      const all = (hal, list) => b.run(`${JSON.stringify(list)}.map((n) => ek(n, '${hal}')).join(' ')`);
      is('-de', await all('de', [0, 1, 3, 4, 5, 6, 9, 10, 20, 30, 40, 60, 70, 90, 100, 1000, 2026, '1.000.000']), "0'da 1'de 3'te 4'te 5'te 6'da 9'da 10'da 20'de 30'da 40'ta 60'ta 70'te 90'da 100'de 1000'de 2026'da 1.000.000'da");
      is('hours', await all('den', ['07:00', '10:40', '00:00', '9.30', '13:05']), "07:00'den 10:40'tan 00:00'dan 9.30'dan 13:05'ten");
      is('-e, -i, -in', [await all('e', [2, 6, 9, 1250]), await all('i', [2, 3, 6, 10, '%20']), await all('in', [4, 6, 7, 2027])].join(' | '), "2'ye 6'ya 9'a 1250'ye | 2'yi 3'ü 6'yı 10'u %20'yi | 4'ün 6'nın 7'nin 2027'nin");
      is('decimals, and no ending for a name', await all('de', ['1,5', '12,40', 'Ayşe', '', '3 kg']), "1,5'te 12,40'ta Ayşe  3 kg");
    } },
  'guide: form flow': { page: () => doc(`<form id="f"><label for="ad">Ad</label><input id="ad" name="ad" required><p id="ad-err"></p><label for="mail">E-posta</label><input id="mail" name="mail" type="email" required><p id="mail-err"></p><label><input type="checkbox" id="onay" required> Kabul</label><p id="onay-err"></p><button>Gönder</button></form>`, `const form = document.getElementById('f');\n${code('component-craft', 'Form flow')[0]}\nwindow.messageFor = messageFor; window.sent = 0; f.addEventListener('submit', (e) => { if (!e.defaultPrevented) window.sent++; e.preventDefault(); });`, 'p{margin:0}p:not(:empty){height:60px}'),
    run: async ({ b, key, type, mouse, is }) => {
      const err = (id) => b.run(`document.getElementById('${id}-err').textContent`), at = (id) => b.run(`(() => { const r = document.getElementById('${id}').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
      await b.run('ad.focus()'); await key('Tab'); is('leaving an empty field says nothing', await err('ad'), ''); await type('a@'); is('nor does typing', await err('mail'), '');
      const p = await at('onay'); await mouse('mousePressed', ...p); await sleep(60); is('no error while the button is down', await err('mail'), ''); await mouse('mouseReleased', ...p); await sleep(60); is('the press counts, then the error comes', `${await b.run('onay.checked')} ${await err('mail')}`, 'true ad@ornek.com gibi yazın');
      await b.run('mail.focus(); mail.setSelectionRange'); await key('End'); await type('b.co'); is('goes as soon as it is right', await err('mail'), ''); await b.run('f.requestSubmit()'); is('submit shows what is missing and goes there', `${await b.run('sent + document.activeElement.id')} ${await err('ad')}`, '0ad Burası boş kaldı'); await type('Can'); await b.run('f.requestSubmit()'); is('then it goes', await b.run('sent'), 1);
      is('a sentence for every rule', await b.run(`(() => { const say = (tag, set) => { const x = document.createElement(tag); Object.assign(x, set); if (set.err) x.dataset.err = set.err; return messageFor(x); }; return [say('input', { type: 'number', min: 1000, value: '5' }), say('input', { type: 'date', max: '2026-01-01', value: '2027-01-01' }), say('select', { required: true }), say('input', { pattern: '\\\\d+', title: '34 ABC 123 gibi', value: 'x' }), say('input', { required: true, err: 'Plakayı yazın' })].join(' | '); })()`), 'En az 1.000 | Daha önceki bir tarih seçin | Birini seçin | 34 ABC 123 gibi | Plakayı yazın');
    } },
  'guide: sheet': { page: () => doc(`<button id="ac">Aç</button><dialog class="sheet" id="d"><div class="sheet__scrim"></div><div class="sheet__panel"><div class="sheet__handle"></div><div style="height:260px">İçerik</div><button>Kapat</button></div></dialog>`, `${code('motion-engine', '10.').find((c) => /spring/.test(c))}\n${code('motion-catalog', 'Sheet / drawer')[0]}\nwindow.api = sheet(d); ac.onclick = () => api.open();`, code('motion-catalog', 'Sheet / drawer', 'css')[0]),
    run: async ({ b, key, mouse, is }) => {
      const top = () => b.run('Math.round(document.querySelector(".sheet__panel").getBoundingClientRect().top)'), open = async () => { await b.run('ac.click()'); await sleep(900); };
      const drag = async (by, steps, wait) => { const y = await top() + 20; await mouse('mousePressed', 180, y); for (let i = 1; i <= steps; i++) { await mouse('mouseMoved', 180, y + by * i / steps); await sleep(wait); } return y + by; };
      await open(); const rest = await top(); is('opens to its place', await b.run('d.open && Math.abs(innerHeight - document.querySelector(".sheet__panel").getBoundingClientRect().bottom) < 1'), true);
      let y = await drag(60, 6, 40); await sleep(150); await mouse('mouseReleased', 180, y); await sleep(900); is('a slow short drag comes back', `${await b.run('d.open')} ${await top() === rest}`, 'true true');
      // Inside the page and in one go: from outside, a busy computer turns the flick into a slow drag.
      await b.run(`(() => { const g = document.querySelector('.sheet__handle'), y = g.getBoundingClientRect().top + 20; g.setPointerCapture = () => {}; const at = (type, dy) => g.dispatchEvent(new PointerEvent(type, { bubbles: true, isPrimary: true, pointerId: 1, clientX: 180, clientY: y + dy })), rest = (ms) => { const t = performance.now(); while (performance.now() - t < ms); }; at('pointerdown', 0); for (const d of [25, 50, 80]) { rest(10); at('pointermove', d); } rest(5); at('pointerup', 80); delete g.setPointerCapture; })()`); await sleep(900); is('a flick of about that length closes', await b.run('d.open'), false);
      await open(); y = await drag(-120, 6, 20); is('resists upwards', rest - await top() < 60, true); await sleep(120); await mouse('mouseReleased', 180, y); await sleep(700); await key('Escape'); await sleep(900); is('Esc closes', await b.run('d.open'), false);
    } },
  'guide: phone menu': { page: () => { const h = code('mobile', '6. Navigation', 'html')[0].replace('…', Array.from({ length: 9 }, (_, i) => `<a href="#b${i}" style="min-height:44px">Bölüm ${i}</a>`).join('')); return doc(`${h}<div id="b3" style="margin-top:2000px">Üç</div>`); },
    run: async ({ b, key, is }) => {
      await b.run('document.querySelector(".open").click()'); await sleep(350); is('opens', await b.run('menu.open'), true);
      await b.send('Emulation.setDeviceMetricsOverride', { width: 640, height: 320, deviceScaleFactor: 1, mobile: true }); await sleep(100);
      is('phone on its side: the first link can be reached', await b.run('(() => { menu.scrollTop = 0; const c = menu.querySelector(".close").getBoundingClientRect(), a = menu.querySelector("nav a").getBoundingClientRect(); return a.top >= c.bottom - 1; })()'), true);
      await b.run('menu.scrollTop = 9999'); is('and the last one', await b.run('menu.querySelector("nav a:last-child").getBoundingClientRect().bottom <= innerHeight + 1'), true);
      await b.send('Emulation.setDeviceMetricsOverride', { width: 375, height: 640, deviceScaleFactor: 1, mobile: true }); await sleep(100); is('upright: links sit by the thumb', await b.run('(() => { menu.scrollTop = 0; return innerHeight - menu.querySelector("nav a:last-child").getBoundingClientRect().bottom < 40; })()'), true);
      await b.run('menu.querySelector("[href$=b3]").click()'); await sleep(350); is('a link closes it and goes there', await b.run('!menu.open && scrollY > 500'), true);
    } },
  'guide: count-up': { page: () => doc('<b id="n" data-value="100">100</b>', `const reduced = false;\n${code('motion-catalog', 'Count-up')[0]}\nwindow.countTo = countTo;`),
    run: async ({ b, is }) => {
      const now = () => b.run('+n.textContent.replaceAll(".", "")'); await b.run('countTo(n, 5000)'); await sleep(150); const mid = await now(); is('starts from the number on screen', mid > 100 && mid < 5000, true);
      await b.run('window.low = 1e9; window.high = 0; new MutationObserver(() => { const v = +n.textContent.replaceAll(".", ""); low = Math.min(low, v); high = Math.max(high, v); }).observe(n, { childList: true, characterData: true, subtree: true }); countTo(n, 100, 300)'); await sleep(600);
      is('turns round without a jump', `${await b.run('high') <= mid + 900} ${await now()}`, 'true 100');
    } },
  'guide: packet': { page: () => doc('<svg id="s" viewBox="0 0 200 50" width="200"><path id="p" d="M10 25H190" fill="none"/></svg>', `${code('motion-catalog', 'SVG flow')[0]}\nwindow.packet = packet;`),
    run: async ({ b, is }) => { // the way is recorded inside the page: a busy computer would look too late
      const [way, left] = await b.run('(async () => { const xs = []; new MutationObserver(() => { const c = s.querySelector("circle"); if (c?.hasAttribute("cx")) xs.push(+c.getAttribute("cx")); }).observe(s, { subtree: true, childList: true, attributes: true }); await packet(s, p, "red", false, 300); return [xs, s.querySelectorAll("circle").length]; })()');
      is('goes along the path, never back', way.length > 1 && way.every((x, i) => x >= 10 && x <= 190 && (!i || x >= way[i - 1] - .01)), true); is('arrives and is gone', left, 0); } },
  'guide: pointer field': { page: () => doc(`<div id="k" style="position:relative;display:grid;grid-template-columns:repeat(5,50px);gap:10px">${'<i data-field-item style="height:50px;background:#ccc"></i>'.repeat(15)}</div>`, `${code('motion-engine', '10.').find((c) => /spring/.test(c))}\n${code('motion-catalog', 'Pointer field')[0]}\npointerField(k);`),
    run: async ({ b, mouse, is }) => {
      const far = (i) => b.run(`(() => { const m = new DOMMatrix(getComputedStyle(k.children[${i}]).transform); return Math.hypot(m.e, m.f); })()`);
      await b.run('window.r = k.getBoundingClientRect()'); await mouse('mouseMoved', await b.run('r.left + 95'), await b.run('r.top + 25')); await sleep(900); is('near ones give way more than far ones', await far(2) > 3 && await far(2) > await far(14), true);
      await mouse('mouseMoved', 360, 600); await sleep(1200); is('and come home', await far(2), 0);
    } },
  'guide: popover origin': { page: () => doc('<button id="trigger" popovertarget="menu" style="position:absolute;left:250px;top:300px">Diğer</button><div id="menu" popover class="menu" style="position:fixed;inset:auto;margin:0;left:100px;top:340px;width:200px;height:100px">x</div>', code('motion-catalog', 'Popover / menu')[0], code('motion-catalog', 'Popover / menu', 'css')[0]),
    run: async ({ b, is }) => { await b.run('trigger.click()'); await sleep(300); const [x, y] = (await b.run('getComputedStyle(menu).transformOrigin')).split(' ').map(parseFloat); is('grows from the trigger', `${x > 150 && x <= 200} ${y}`, 'true 0'); } },
  'depth: distances': { page: () => doc(`<div style="height:700px"></div><section class="scene"><div class="pin"><div class="far">uzak</div><div class="near">yakın</div></div></section><div style="height:900px"></div>`, '', code('depth', '1. Speeds', 'css')[0]),
    run: async ({ b, is }) => {
      const x = (c) => b.run(`new DOMMatrix(getComputedStyle(document.querySelector('.${c}')).transform).e`); await b.run('scrollTo(0, document.querySelector(".scene").offsetTop)'); await sleep(150);
      is('the near one moves twenty times the far one', Math.round(await x('near') / await x('far')), 20); await b.run('scrollBy(0, innerHeight * 1.4)'); await sleep(150); is('and they line up at the end', `${await x('near')} ${await x('far')}`, '0 0');
    } },
  'depth: stack': { page: () => doc(`<div style="height:300px"></div><ul class="stack" style="margin:0">${[0, 1, 2].map((i) => `<li class="sheet" style="--i:${i};background:#eee"><b>Kat ${i}</b></li>`).join('')}</ul><div style="height:900px"></div>`, '', code('depth', '4. Sheets', 'css')[0]),
    run: async ({ b, is }) => { const tops = () => b.run('[...document.querySelectorAll(".sheet")].map((s) => Math.round(s.getBoundingClientRect().top)).join(" ")'); await b.run('scrollTo(0, document.querySelector(".stack").offsetTop + document.querySelector(".stack").offsetHeight - innerHeight * 1.24)'); await sleep(150); is('every name stays visible in its strip', await tops(), '0 56 112'); } },
  'depth: passage': { page: () => doc(`<div style="height:500px"></div><section class="long" id="long"><div class="pin"><div class="strip"><div class="track" id="track" style="display:flex;--x:1">${Array.from({ length: 8 }, (_, i) => `<a href="#" id="v${i}" style="flex:0 0 400px;height:200px">Vagon ${i}</a>`).join('')}</div></div></div></section><div style="height:900px"></div>`, `document.documentElement.classList.add('js');\n${code('depth', '5. Walking')[0]}`, `body{margin:0!important}:root{--track:3200px}.strip{overflow-x:auto}.pin{overflow:clip}${code('depth', '5. Walking', 'css')[0]}`), wide: true,
    run: async ({ b, is }) => {
      const left = (id) => b.run(`Math.round(document.getElementById('${id}').getBoundingClientRect().left)`); await b.run('scrollTo(0, long.offsetTop)'); await sleep(200); is('starts at the first', await left('v0'), 0); await b.run('scrollBy(0, 800)'); await sleep(200); is('one pixel down is one across', await left('v2'), 0);
      await b.run('v6.focus({ preventScroll: true })'); await sleep(300); is('Tab brings the focused one on screen', await b.run('(() => { const r = v6.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; })()'), true);
    } },
  'depth: steps': { page: () => doc(`<div style="height:600px"></div><div class="tour"><div class="fig"><svg width="300" height="400" viewBox="0 0 300 400"><circle class="me" r="9"/></svg></div><ol style="list-style:none;margin:0;padding:0">${[1, 2, 3, 4].map((i) => `<li id="s${i}" style="--name:--s${i};height:${500 + i * 130}px">Adım ${i}</li>`).join('')}</ol></div><div style="height:900px"></div>`, '', code('depth', '7. Each step', 'css')[0]),
    run: async ({ b, is }) => { const at = async (id) => { await b.run(`document.getElementById('${id}').scrollIntoView()`); await sleep(200); return b.run('Math.round(parseFloat(getComputedStyle(document.querySelector(".me")).offsetDistance))'); }; is('each link lands on its own part of the route', [await at('s1'), await at('s2'), await at('s3'), await at('s4')].join(' '), '0 35 65 100'); } },
  'motion-engine.md: reveal': { page: () => doc(`${Array.from({ length: 6 }, (_, i) => `<div class="reveal" style="height:400px">Blok ${i}</div>`).join('')}<p class="reveal" id="son">Son satır</p>`, '', code('motion-engine', '5. CSS', 'css')[0]),
    run: async ({ b, is }) => {
      is('below the screen it waits', await b.run('+getComputedStyle(son).opacity < .1'), true); await b.run('scrollTo(0, 99999)'); await sleep(150); is('the very last line arrives fully', await b.run('getComputedStyle(son).opacity'), '1');
      await b.run('scrollTo(0, 0)'); await b.send('Emulation.setEmulatedMedia', { media: 'print' }); await sleep(120); is('on paper everything is there', await b.run('getComputedStyle(son).opacity'), '1'); await b.send('Emulation.setEmulatedMedia', { media: '', features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); await sleep(120); is('and with reduced motion', await b.run('getComputedStyle(son).opacity'), '1');
    } },
  'guide: pinned story': { page: () => doc(`<div style="height:500px"></div>${code('motion-catalog', 'Scroll-pinned', 'html')[0].replaceAll('…', 'Metin')}<div style="height:900px"></div>`, `${code('motion-catalog', 'Scroll-pinned')[0]}\nstory(document.querySelector('.story'));`, code('motion-catalog', 'Scroll-pinned', 'css')[0]),
    run: async ({ b, is }) => {
      const at = async (p) => { await b.run(`(() => { const s = document.querySelector('.story'); scrollTo({ top: s.offsetTop + ${p} * (s.offsetHeight - innerHeight), behavior: 'instant' }); })()`); await sleep(700); return b.run(`(() => { const i = [...document.querySelectorAll('.steps li')].findIndex((l) => l.hasAttribute('aria-current')), w = document.querySelector('.window').getBoundingClientRect(), s = document.querySelectorAll('.screens > div')[i]?.getBoundingClientRect(); return i + ' ' + Math.round((s?.left ?? 999) - w.left); })()`); };
      is('start, middle, and the very end each show a screen', [await at(0), await at(.5), await at(1)].join(' | '), '0 0 | 1 0 | 2 0'); is('the bars are full at the end', await b.run('[...document.querySelectorAll(".steps i")].every((x) => +x.style.getPropertyValue("--p") > .99)'), true);
      await b.run('document.querySelectorAll(".steps button")[1].click()'); await sleep(1200); is('a step can be pressed', await b.run('[...document.querySelectorAll(".steps li")].findIndex((l) => l.hasAttribute("aria-current"))'), 1);
    } },
  'guide: buy bar': { page: () => doc(`<form id="mainForm" onsubmit="window.added=(window.added||0)+1;return false"><b id="mainPrice">₺400</b><button id="mainBtn">Sepete ekle</button></form><div style="height:1500px"></div><p><a href="#" id="son">Son bağlantı</a></p><div class="buybar"><span id="barPrice"></span><button id="barBtn" type="button">Sepete ekle</button></div><nav class="tabbar">Sekmeler</nav>`, `document.documentElement.classList.add('has-buybar');\n${code('mobile', '4. Thumb')[0]}`, `body{margin:0!important}.buybar{background:#fff}${code('mobile', '4. Thumb', 'css')[0]}`),
    run: async ({ b, is }) => {
      is('shows the same price', await b.run('barPrice.textContent'), '₺400'); await b.run('mainPrice.textContent = "₺950"; mainBtn.disabled = true'); await sleep(60); is('follows a change, sold out included', await b.run('barPrice.textContent + barBtn.disabled'), '₺950true');
      await b.run('mainBtn.disabled = false'); await sleep(60); await b.run('barBtn.click()'); is('adds once', await b.run('added'), 1); is('one bottom layer', await b.run('getComputedStyle(document.querySelector(".tabbar")).display'), 'none');
      await b.run('son.focus()'); await sleep(200); is('the last link is not under the bar', await b.run('son.getBoundingClientRect().bottom <= document.querySelector(".buybar").getBoundingClientRect().top'), true);
    } },
  'guide: background clips': { page: () => { const h = code('art-direction', '5. Many videos', 'html')[0]; return doc(`${h}<div style="height:2500px"></div>${h.replace('<video', '<video id="alt"')}`, `HTMLMediaElement.prototype.play = function () { this.dataset.on = 1; return Promise.reject(new Error('x')); }; HTMLMediaElement.prototype.pause = function () { this.dataset.on = 0; };\n${code('art-direction', '5. Many videos')[0]}`); },
    run: async ({ b, is }) => { const state = () => b.run('[...document.querySelectorAll("video")].map((v) => (v.hasAttribute("src") ? "indi" : "bekliyor") + (v.dataset.on ?? "")).join(" ")'); await sleep(150); is('only the clip in view is downloaded', await state(), 'indi1 bekliyor0'); await b.run('scrollTo({ top: 99999, behavior: "instant" })'); await sleep(300); is('scrolled past: one stops, the other starts', await state(), 'indi0 indi1'); } },
  'approval.js': { page: () => doc('', `${asset('approval.js').replaceAll('export ', '')}\n${readFileSync(new URL('./approval-cases.js', import.meta.url), 'utf8')}`),
    run: async ({ b, is }) => { const t = await b.run('T'); is('every case ran', t?.length > 17, true); t?.forEach(([what, got]) => is(what, got, 'ok')); } },
  'guide: empty date': { page: () => { const h = code('component-craft', 'Choosing the control', 'html').find((c) => /class="date"/.test(c)); return doc(`<form>${h}<button type="reset">x</button></form>`, code('component-craft', 'Choosing the control').find((c) => /data-empty/.test(c)), code('component-craft', 'Choosing the control', 'css').find((c) => /data-empty/.test(c))); },
    run: async ({ b, is }) => { const look = () => b.run('[document.querySelector(".date").hasAttribute("data-empty"), getComputedStyle(document.querySelector(".date"), "::after").content].join()'); is('empty: says so', await look(), 'true,"Gün seçin"'); await b.run('(() => { const i = document.querySelector("input"); i.value = "2027-01-14"; i.dispatchEvent(new Event("input", { bubbles: true })); })()'); is('chosen: the date alone', await look(), 'false,none'); await b.run('document.forms[0].reset()'); await sleep(40); is('and after a reset', await look(), 'true,"Gün seçin"'); } },
  'guide: photo slot': { page: () => { const px = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='15'/%3E", h = code('art-direction', '3. No photos', 'html')[0]; return doc(`${h.replace('/foto/usta.jpg', 'yok.jpg')}${h.replace('/foto/usta.jpg', px)}`, code('art-direction', '3. No photos').at(-1), `[hidden]{display:none!important}${code('art-direction', '3. No photos', 'css')[0]}`); },
    run: async ({ b, is }) => { await sleep(250); is('no photo: the drawing; photo there: the photo', await b.run('[...document.querySelectorAll(".slot")].map((s) => [...s.children].filter((c) => c.getBoundingClientRect().width > 0).map((c) => c.tagName.toLowerCase()).join("+")).join(" ")'), 'svg img'); is('same frame either way', await b.run('(() => { const [a, z] = [...document.querySelectorAll(".slot")].map((s) => s.getBoundingClientRect()); return a.height === z.height && Math.abs(a.width / a.height - .8) < .01; })()'), true); } },
  'recipe: business data': { page: () => doc('', `${recipe('A new site people can find').js}\nwindow.businessData = businessData;`),
    run: async ({ b, is }) => {
      const d = await b.run(`(() => { const t = businessData({ type: 'Bakery', name: 'Un </script> Tuz', phone: '+905550000000', city: 'İzmir', hours: { 1: ['09:00', '18:30'], 2: ['09:00', '18:30'], 6: ['18:00', '02:00'] }, closed: ['2027-01-01'] }); const x = document.createElement('div'); x.innerHTML = t; return [x.children.length, JSON.parse(x.firstChild.textContent)]; })()`), h = d[1].openingHoursSpecification;
      is('a name with a tag in it cannot break out', `${d[0]} ${d[1].name}`, '1 Un </script> Tuz'); is('same hours together, past midnight in one', h.map((x) => `${(x.dayOfWeek || [x.validFrom]).join('+')} ${x.opens}-${x.closes}`).join(' | '), 'Monday+Tuesday 09:00-18:30 | Saturday 18:00-02:00 | 2027-01-01 00:00-00:00');
    } },
  'panel-patterns.md: wall': { page: () => { const g = readFileSync(join(root, 'references', 'panel-patterns.md'), 'utf8'), p = g.slice(g.indexOf('## 15c.')); return doc('<p id="durum"></p>', `{ const now = Date.now; let add = 0; Date.now = () => now() + add; window.later = () => { add = 180e3; }; const every = setInterval; window.setInterval = (f) => every(f, 30); }\n${p.match(/```js\n([\s\S]*?)```/)[1]}`); },
    run: async ({ b, is }) => { is('32 mm capitals at 5 m', await b.run("Math.round(parseFloat(getComputedStyle(document.documentElement).fontSize) * .7 * 43 * 25.4 * .8716 / innerWidth)"), 32); is('quiet while fresh', await b.run('durum.textContent'), ''); await b.run('later()'); await sleep(120); is('says that it is old', await b.run('/^Bağlantı yok\\. \\d\\d:\\d\\d hali$/.test(durum.textContent) && document.body.hasAttribute("data-old")'), true); } },
  'drawing.md: catalogue': { page: () => { const g = readFileSync(join(root, 'references', 'drawing.md'), 'utf8'), p = g.slice(g.indexOf('## 3b.')); return doc('', `${p.match(/```js\n([\s\S]*?)```/)[1]}\nwindow.draw = draw;`); },
    run: async ({ b, is }) => { is('drawn from the numbers', await b.run("(() => { const box = (x) => { document.body.innerHTML = draw(x); return Math.round(+document.querySelector('circle').getAttribute('r')); }; return [box({ kind: 'bearing', inner: 25, outer: 52 }), box({ kind: 'bearing', inner: 35, outer: 72 }), box({ kind: 'wheel', d: 50 }), /NaN|undefined/.test(document.body.innerHTML)].join(' '); })()"), '52 72 70 false'); } },
  'recipe: does it fit': { page: () => doc('', `${recipe('Does it fit mine?').js}\nwindow.fits = fits;`),
    run: async ({ b, is }) => { is('five answers', await b.run("(() => { const p = { slot: 'pompa', spec: 'p8' }, m = { slots: { pompa: [[1726, 'p3'], [null, 'p8']], kapi: 'k1' } }; return [fits(p), fits(p, m), fits(p, m, 1700), fits(p, m, 1801), fits({ slot: 'kapi', spec: 'k2' }, m), fits({ slot: 'yok', spec: 'x' }, m)].join(' '); })()"), 'sor bagli uymaz uyar uymaz uymaz'); } },
  'recipe: course': { page: () => { const radio = (n, v, x) => `<label><input type="radio" name="${n}" value="${v}" ${x}> ${v}</label>`;
      return doc(recipe('A course or a tour').html.replace('1 yer</label> </fieldset>', `1 yer</label>${radio('tarih', 'c', 'data-bos="6"')}</fieldset>`).replace('> 1</label> </fieldset>', `> 1</label>${radio('kisi', 2, '')}${radio('kisi', 3, '')}</fieldset>`)); },
    run: async ({ b, is }) => {
      const pick = (n, v) => b.run(`document.querySelector('[name=${n}][value="${v}"]').click()`), now = () => b.run('kurs.elements.kisi.value + " " + toplam.textContent + " " + yer.textContent');
      await pick('tarih', 'c'); await pick('kisi', 3); is('three people', await now(), '3 ₺12.600 '); await pick('tarih', '2027-01-09'); is('fewer places: said, not silent', await now(), '1 ₺4.200 Bu tarihte 1 yer var, kişi sayısını 1 yaptık.');
    } },
  'combobox.js: codes': { page: () => doc('<form><label for="m">Model</label><select id="m" name="m" data-search="kod"><option value=""></option><option value="1">NV 7120</option><option value="2">TR 610 S</option></select></form>', asset('combobox.js')),
    run: async ({ b, type, is }) => { const top = () => b.run('document.querySelector(".cb li")?.textContent || ""'); await b.run('m.focus()'); await type('nv712O'); is('O for 0, no space', await top(), 'NV 7120'); await b.run('m.select()'); await type('TR-610'); is('a dash for a space', await top(), 'TR 610 S'); } },
  'filter.js: several values': { page: () => doc('<form id="flt"><fieldset><label><input type="checkbox" name="model" value="a"> A <span></span></label><label><input type="checkbox" name="model" value="b"> B <span></span></label></fieldset><button>Uygula</button></form><p id="sum" role="status"></p><ul id="list"><li data-model="a b">1</li><li data-model="b">2</li></ul>', asset('filter.js')),
    run: async ({ b, is }) => { await b.run('document.querySelector("[value=a]").click()'); is('one part fits several models', await b.run('[...document.querySelectorAll("#list li")].filter((l) => !l.hidden).map((l) => l.textContent).join()'), '1'); is('counted in both', await b.run('document.querySelector("[value=b]").parentElement.querySelector("span").textContent'), '2'); } },
  'filter.js': { page: () => doc(`<form id="flt"><fieldset>${['masa', 'sandalye'].map((v) => `<label><input type="checkbox" name="tur" value="${v}"> ${v} <span></span></label>`).join('')}</fieldset><fieldset>${['mese', 'ceviz'].map((v) => `<label><input type="checkbox" name="agac" value="${v}"> ${v} <span></span></label>`).join('')}</fieldset><button>Uygula</button></form><p id="sum" role="status"></p><ul id="list"><li data-tur="masa" data-agac="mese">1</li><li data-tur="sandalye" data-agac="mese">2</li><li data-tur="sandalye" data-agac="ceviz">3</li></ul>`, asset('filter.js')),
    run: async ({ b, is }) => {
      const seen = () => b.run('[...document.querySelectorAll("#list li")].filter((l) => !l.hidden).map((l) => l.textContent).join("")'), box = (v) => b.run(`document.querySelector('[value=${v}]').click()`);
      await box('masa'); is('one filter', await seen(), '1'); is('counts respect the other group', await b.run('document.querySelector("[value=ceviz]").parentElement.querySelector("span").textContent'), '0');
      await box('ceviz'); is('empty result offers a way out', await b.run('!!document.querySelector("#sum button")'), true); await b.run('document.querySelector("#sum button").click()'); is('way out works', await seen(), '3');
      await b.run('history.back()'); await sleep(150); await b.run('history.back()'); await sleep(150); is('Back undoes', await seen(), '1');
    } },
  'upload.js': { page: () => doc('<form><div id="up"><label for="foto">Foto</label><input id="foto" name="foto[]" type="file" multiple><ul id="kare"></ul><p id="durum" role="status"></p></div></form>', asset('upload.js')),
    run: async ({ b, files, is }) => {
      const sent = () => b.run('new FormData(document.forms[0]).getAll("foto[]").map((f) => f.name).join(",")');
      await files('#foto', 'a.png', 'b.png'); await files('#foto', 'c.HEIC', 'not.txt'); is('a second pick adds, a text file is refused', await sent(), 'a.png,b.png,c.HEIC');
      is('refusal is named', /not\.txt/.test(await b.run('document.getElementById("durum").textContent')), true); await b.run('document.querySelectorAll("#kare button")[1].click()'); is('remove', await sent(), 'a.png,c.HEIC');
    } },
  'before-after.html': { page: () => doc(asset('before-after.html').replace(/src="[^"]+"/g, 'src="data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'1200\' height=\'800\'/%3E"')),
    run: async ({ b, mouse, is }) => {
      const v = () => b.run('+document.querySelector(".ba input").value'); await mouse('mousePressed', 60, 100); await mouse('mouseReleased', 60, 100); is('a tap on the picture changes nothing', await v(), 50);
      const at = await b.run('(() => { const r = document.querySelector(".ba .kat").getBoundingClientRect(); return [r.left + r.width / 2, r.left + r.width * 0.8]; })()'); await mouse('mousePressed', at[0], 100); await mouse('mouseMoved', at[1], 100); await mouse('mouseReleased', at[1], 100); is('the line follows the pointer', Math.abs(await v() - 80) <= 1, true);
    } },
  'chart.js': { page: () => doc('<div id="g"></div>', `${asset('chart.js')}\nwindow.T = [ticks(0, 47), ticks(0, 1)]; chart(document.getElementById('g'), { title: 'Cuma yoğun', type: 'bar', unit: '₺', labels: ['Per', 'Cum', 'Cmt'], values: [1000, 2500, null], name: 'Bu hafta' });`),
    run: async ({ b, key, is }) => {
      is('round axis', JSON.stringify(await b.run('T')), '[[0,20,40,60],[0,0.25,0.5,0.75,1]]'); is('bars match the data', await b.run('(() => { const h = [...document.querySelectorAll("#g svg > rect")].map((r) => +r.getAttribute("height")); return (h[1] / h[0]).toFixed(2); })()'), '2.50'); is('bars stand on an axis that starts at 0', await b.run('document.querySelector("#g svg text").textContent'), '0'); is('a missing value has no bar', await b.run('document.querySelectorAll("#g svg > rect").length'), 2);
      await b.run('document.querySelector(".cizim").focus()'); await key('Home'); await key('ArrowRight'); is('arrow keys read values', await b.run('document.querySelector(".oku").textContent'), 'Cum: ₺2.500');
    } },
  'table.js': { page: () => doc(`<div data-bulk hidden><span></span></div><table data-table data-total="1240"><thead><tr><th><input type="checkbox" aria-label="Tümü"></th><th data-sort="text">Ad</th><th data-sort="number">Tutar</th></tr></thead><tbody>${[['1', 'Şule', 30], ['2', 'Çağla', 1200], ['3', 'Ilgın', ''], ['4', 'İpek', 200], ['5', 'Cem', 30]].map(([i, n, v]) => `<tr data-id="${i}"><td><input type="checkbox" aria-label="${n}"></td><th scope="row">${n}</th><td data-value="${v}">${v || '-'}</td></tr>`).join('')}</tbody></table>`, asset('table.js')),
    run: async ({ b, is }) => {
      const order = () => b.run('[...document.querySelectorAll("tbody tr")].map((r) => r.dataset.id).join("")'), bar = () => b.run('document.querySelector("[data-bulk]").hidden ? "" : document.querySelector("[data-bulk] span").textContent');
      const head = (n) => b.run(`document.querySelectorAll(".sirala")[${n}].click()`), tick = (id, shift) => b.run(`document.querySelector('[data-id="${id}"] input').dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, shiftKey: ${!!shift} }))`);
      await head(0); is('names in Turkish order (Cem, Çağla, Ilgın, İpek, Şule)', await order(), '52341'); await head(1); is('biggest first, ties keep their order, empty last', await order(), '24513'); await head(1); is('reversed, empty still last', await order(), '51423'); is('aria-sort', await b.run('document.querySelector("[aria-sort]").getAttribute("aria-sort")'), 'ascending');
      await tick('5'); await tick('4', true); is('Shift takes the range as shown', await bar(), '3 kayıt seçili'); is('header box is half', await b.run('document.querySelector("thead input").indeterminate'), true); await head(0); is('selection survives sorting', await b.run('[...document.querySelectorAll("tr[data-chosen]")].map((r) => r.dataset.id).sort().join("")'), '145');
      await b.run('document.querySelector("thead input").click()'); is('offers all matching rows', await b.run('document.querySelector("[data-more]").textContent'), 'Süzgece uyan 1.240 kaydın tümünü seç'); await b.run('document.querySelector("[data-more]").click()'); is('takes them', await bar(), '1.240 kayıt seçili'); await tick('5'); is('unticking one leaves this page only', await bar(), '4 kayıt seçili');
    } },
  'save-bar.js': { page: () => doc(`<form data-save action="about:blank"><label for="ad">Mağaza adı</label><input id="ad" name="ad" value="Kuzey"><label for="kdv">KDV</label><select id="kdv" name="kdv"><option disabled>Seç<option>10<option>20</select><fieldset><legend>Kargo</legend><label><input type="radio" name="k" value="a" checked>Alıcı</label><label><input type="radio" name="k" value="b">Biz</label></fieldset><label for="eski">Vergi no</label><input id="eski" value="12" data-stored="1234567890"><div data-bar><p role="status"></p><button type="reset">Vazgeç</button><button>Kaydet</button></div></form>`, `${asset('save-bar.js')}\nwindow.bar = saveBar(document.forms[0]); document.forms[0].addEventListener('submit', (e) => { if (!window.post) e.preventDefault(); });`, asset('pieces.css')),
    run: async ({ b, key, type, is }) => {
      const bar = () => b.run('[document.querySelector("[data-bar]").dataset.state, document.querySelector("[data-bar] p").textContent].join("|")'), press = (t) => b.run(`[...document.querySelectorAll('[data-bar] button')].find((x) => x.textContent === '${t}').click()`);
      const asks = () => b.run('!dispatchEvent(new Event("beforeunload", { cancelable: true }))');
      is('a value the server refused is still unsaved', await bar(), 'dirty|1 değişiklik: Vergi no'); await press('Vazgeç'); await sleep(60); is('discard brings the stored value back', await b.run('eski.value'), '1234567890'); is('and can be undone', await bar(), 'dropped|1 değişiklikten vazgeçildi'); is('nothing to lose, no question on leaving', await asks(), false);
      await b.run('ad.focus()'); await key('End'); await type('x'); is('first change', await bar(), 'dirty|1 değişiklik: Mağaza adı'); is('asks before leaving', await asks(), true);
      await b.run('ad.value = "Kuzey"; ad.dispatchEvent(new Event("input", { bubbles: true }))'); is('typed back to the original: clean', await bar(), 'clean|');
      await b.run('ad.value = "Güney"; kdv.value = "20"; document.querySelector("[value=b]").click()'); is('a radio group is one change', await bar(), 'dirty|3 değişiklik: Mağaza adı, KDV ve 1 alan daha');
      await b.run('document.querySelector("[type=reset]").focus()'); await press('Vazgeç'); await sleep(60); is('focus stays in the bar', await b.run('document.activeElement === document.querySelector("[data-bar] p")'), true); await press('Geri getir'); is('three values return', await b.run('[ad.value, kdv.value, document.forms[0].k.value].join()'), 'Güney,20,b');
      await press('Kaydet'); await b.run('ad.value += "!"; bar.saved()'); is('typed while saving stays unsaved', await bar(), 'dirty|1 değişiklik: Mağaza adı'); await press('Vazgeç'); await sleep(60); is('discard goes back to what was saved, not to the first page', await b.run('[ad.value, kdv.value, document.forms[0].k.value].join()'), 'Güney,20,b');
      await b.run('ad.value = "Batı"; bar.check()'); await press('Kaydet'); await b.run('bar.saved(new Date(2026, 0, 5, 14, 2))'); is('says when', await bar(), 'saved|Kaydedildi · 14:02'); is('saved: no question', await asks(), false);
      await b.run('ad.value = "Doğu"; bar.check(); window.post = true; addEventListener("submit", (e) => { window.q = !dispatchEvent(new Event("beforeunload", { cancelable: true })); e.preventDefault(); })'); await press('Kaydet'); is('a normal post is not asked about', await b.run('q'), false);
    } },
  'tr-fields.js': { page: () => doc('<form><label for="t">Telefon</label><input id="t" data-tr="phone"><label for="i">IBAN</label><input id="i" data-tr="iban"></form>', `${asset('tr-fields.js')}\nwindow.parse = parse;`),
    run: async ({ b, key, type, is }) => {
      const p = (k, s) => b.run(`JSON.stringify(parse.${k}(${JSON.stringify(s)}).value ?? null)`);
      for (const [k, s, want] of [['phone', '0090 232 123 4567', '"+902321234567"'], ['iban', '33 0006 1005 1978 6457 8413 26', '"TR330006100519786457841326"'], ['iban', 'TR330006100519786457841327', 'null'], ['tckn', '10000000146', '"10000000146"'], ['tckn', '10000000147', 'null'], ['vkn', '1234567890', '"1234567890"'], ['vkn', '1234567891', 'null'], ['date', '1/2/26', '"2026-02-01"'], ['date', '29.02.2026', 'null'], ['money', '1.249', '1249'], ['money', '1,249.90', '1249.9'], ['money', '12.50', '12.5']]) is(`${k} ${s}`, await p(k, s), want);
      await b.run('t.focus()'); await type('555 12'); is('nothing moves while typing', await b.run('t.value'), '555 12'); await type('34567'); await key('Tab'); is('tidied on leaving', await b.run('t.value + "|" + t.validity.valid'), '0555 123 45 67|true');
      await type('TR33'); is('the message says what is missing', await b.run('i.validationMessage'), 'IBAN 26 karakter olmalı, 4 yazdınız.');
    } },
  'date-range.js': { page: () => doc('<h1>Oda</h1><form><fieldset data-range data-nights data-min="2" data-full="2027-01-14,2027-01-15"><legend>Tarih</legend><label>Giriş <input type="date" name="giris" min="2027-01-05" max="2027-03-31"></label><label>Çıkış <input type="date" name="cikis"></label></fieldset></form>', asset('date-range.js'), '.gun{min-height:44px;border:0;background:#fff;font:inherit;color:inherit}.gun:disabled{color:#767676;text-decoration:line-through}.gun[data-in]{background:#dcefec}.gun[data-end]{background:#0b6e63;color:#fff}fieldset{border:0;padding:0;margin:0;min-width:0}'),
    run: async ({ b, key, is }) => {
      const d = (x) => b.run(`document.querySelector('[data-d="2027-${x}"]').click()`), sent = () => b.run('[...new FormData(document.forms[0]).values()].join(" ")'), say = () => b.run('document.querySelector(".takvim + p").textContent');
      const off = (x) => b.run(`document.querySelector('[data-d="2027-${x}"]').disabled`);
      is('taken and past days are off', [await off('01-14'), await off('01-04'), await off('01-13')].join(), 'true,true,false');
      await d('01-12'); is('a taken night can be the morning of leaving', [await off('01-14'), await off('01-15')].join(), 'false,true'); await d('01-13'); is('shortest stay is explained', await say(), 'En az 2 gece.'); await d('01-17'); is('no range over a taken night', await say(), '14 Oca dolu, aralık onu geçemez.');
      await d('01-14'); is('two nights', `${await say()}|${await sent()}`, '12 Oca – 14 Oca, 2 gece|2027-01-12 2027-01-14'); await d('01-28'); await d('01-26'); is('a day before the first starts again', await sent(), '2027-01-26 ');
      await b.run('document.querySelector(\'[aria-label="Sonraki ay"]\').click()'); await d('02-03'); is('across months', await say(), '26 Oca – 3 Şub, 8 gece');
      await b.run('document.querySelector(\'[aria-label="Önceki ay"]\').click()'); await d('01-12'); await key('ArrowRight'); await key('ArrowRight'); await key('ArrowDown'); is('arrows skip what cannot be chosen', await b.run('document.activeElement.dataset.d'), '2027-01-21'); is('one Tab stop', await b.run('document.querySelectorAll(".gun[tabindex=\\"0\\"]").length'), 1);
      is('weekday column', await b.run('(() => { const g = document.querySelector(\'[data-d="2027-01-12"]\').getBoundingClientRect(), t = [...document.querySelectorAll(".ay span")][1].getBoundingClientRect(); return Math.abs(g.left - t.left) < 2; })()'), true);
      const r = await b.run(`eval(${JSON.stringify(verify)})`); is('verify.js finds no fail', Object.entries(r.checks).filter(([, c]) => c.status === 'fail').map(([k, c]) => k + c.items[0]).join(), '');
      if (process.env.SHOT) writeFileSync(process.env.SHOT, await b.shot());
    } },
  'back-closes.js': { page: () => doc('<button id="ac" onclick="menu.showModal()">Menü</button><dialog id="menu"><button id="kapat" onclick="menu.close()">Kapat</button><a href="#dersler">Dersler</a></dialog><div style="height:1500px"></div><h2 id="dersler">Dersler</h2><div style="height:900px"></div>', `${asset('back-closes.js')}\nbackCloses(document.getElementById('menu'));`),
    run: async ({ b, key, is }) => {
      const at = () => b.run('[menu.open ? "açık" : "kapalı", location.hash, history.state?.dialog || "-"].join(" ")'), open = async () => { await b.run('ac.click()'); await sleep(80); }, back = async () => { await b.run('history.back()'); await sleep(150); };
      const start = await b.run('history.length'); await open(); is('open', await at(), 'açık  menu'); await back(); is('Back closes it, the page stays', await at(), 'kapalı  -');
      await open(); await key('Escape'); await sleep(150); is('Escape leaves no entry behind', await at(), 'kapalı  -'); await open(); await b.run('kapat.click()'); await sleep(150); is('nor does the button', await at(), 'kapalı  -'); is('history did not grow', await b.run('history.length') - start <= 1, true);
      await open(); await b.run('document.querySelector("dialog a").click()'); await sleep(200); is('a link closes and goes there', await at(), 'kapalı #dersler -'); is('and scrolls', await b.run('scrollY > 500'), true); await back(); is('Back from there: the page, menu closed', await at(), 'kapalı  -');
    } },
  'recipe: tabs': { page: () => doc(recipe('Tabs').html.replace('<div class="body"></div></section>', '<div class="body">Kışın kapalı</div></section>').replace(/(id="yaz"[^>]*><div class="body">)/, '$1Yazın açık')),
    run: async ({ b, key, is }) => {
      const now = () => b.run('[...document.querySelectorAll("[role=tab]")].map((t) => t.getAttribute("aria-selected") + t.tabIndex).join(" ") + " " + [...document.querySelectorAll("[role=tabpanel]")].map((p) => p.getAttribute("hidden") ?? "açık").join(" ")');
      is('first tab open, the other can be found', await now(), 'true0 false-1 açık until-found'); await b.run('document.querySelector("[role=tab]").focus()'); await key('ArrowRight'); is('arrow key opens the next', await now(), 'false-1 true0 until-found açık');
      await b.run('document.getElementById("kis").dispatchEvent(new Event("beforematch", { bubbles: true }))'); is('find in page opens its tab', await now(), 'true0 false-1 açık until-found');
    } },
  'recipe: toast': { page: () => doc(`<dialog id="d"><button>Kapat</button></dialog>${recipe('Toast').html}`),
    run: async ({ b, mouse, is }) => {
      await b.run('window.back = 0; d.showModal(); toast("Silindi", { action: "Geri al", onAction: () => back++ })'); await sleep(80); const at = await b.run('(() => { const r = document.querySelector(".toast button").getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()');
      await mouse('mousePressed', ...at); await mouse('mouseReleased', ...at); is('undo can be pressed over an open dialog', await b.run('back + " " + document.querySelectorAll(".toast").length'), '1 0'); await b.run('d.close(); toast("Eski", { action: "Geri al" }); d.showModal()'); await sleep(80); is('a toast from before the dialog comes along', await b.run('(() => { const x = document.querySelector(".toast button"), r = x.getBoundingClientRect(); return document.elementFromPoint(r.left + 5, r.top + 5) === x; })()'), true); await b.run('d.close(); [1, 2, 3, 4].forEach((n) => toast("Not " + n))'); is('three at most', await b.run('document.querySelectorAll(".toast").length'), 3);
    } },
  'recipe: consent': { page: () => doc(`<script type="text/plain" data-cerez-izni>window.counted = (window.counted || 0) + 1</script>${recipe('Consent').html}`),
    run: async ({ b, is }) => {
      const now = () => b.run('[cerez.hidden ? "gizli" : "soruyor", window.counted || 0].join(" ")'); is('nothing counted before the answer', await now(), 'soruyor 0'); await b.run('document.querySelector("[data-cerez=hayir]").click()'); is('no means no', await now(), 'gizli 0');
      await b.run('location.reload()').catch(() => {}); await sleep(400); is('and it is remembered', await now(), 'gizli 0'); await b.run('localStorage.clear(); location.reload()').catch(() => {}); await sleep(400); await b.run('document.querySelector("[data-cerez=evet]").click()'); is('yes counts once', await now(), 'gizli 1');
    } },
  'recipe: gallery': { page: () => { const px = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='30' height='20'/%3E", h = recipe('Photo gallery').html, li = h.match(/<li>.*?<\/li>/)[0].replace(/(href|src)="[^"]+"/g, `$1="${px}"`); return doc(h.replace(/<ul class="gallery">.*?<\/ul>/, `<ul class="gallery">${li.replace(/alt="[^"]*"/, 'alt="Bir"')}${li.replace(/alt="[^"]*"/, 'alt="İki"')}</ul>`)); },
    run: async ({ b, key, is }) => {
      await b.run('document.querySelector(".gallery a").click()'); await key('ArrowRight'); is('arrow key: next photo', await b.run('document.querySelector(".viewer p").textContent + document.querySelector(".viewer span").textContent'), 'İki2 / 2'); await key('ArrowRight'); is('and round again', await b.run('document.querySelector(".viewer p").textContent'), 'Bir');
      await key('ArrowLeft'); await key('Escape'); is('focus returns to the photo last seen', await b.run('document.querySelector(".viewer").open + document.activeElement.querySelector("img")?.alt'), 'falseİki');
    } },
  'recipe: contact': { page: () => doc('', `${recipe('Contact').js}\nconst h = { 1: ['09:00', '18:30'], 2: ['09:00', '18:30'], 5: ['09:00', '18:30'], 6: ['09:00', '12:30'] }; window.T = ['2026-12-28T07:00Z', '2026-12-28T15:30Z', '2026-12-26T10:00Z', '2026-12-28T05:59Z'].map((d) => openText(h, ['2026-12-29'], new Date(d)));`),
    run: async ({ b, is }) => { const t = await b.run('T'); is('open: says until when', t[0], 'Şu an açık, 18:30 kapanış'); is('closing minute counts as closed, a holiday is skipped', t[1], 'Şu an kapalı. Cuma 09:00 açılış'); is('Saturday afternoon', t[2], 'Şu an kapalı. Pazartesi 09:00 açılış'); is('before opening', t[3], 'Şu an kapalı. Bugün 09:00 açılış'); } },
  'recipe: not found': { page: () => doc('', `${recipe('Page not found').js}\nconst p = [{ url: '/urunler/mese-masa', title: 'Meşe masa' }, { url: '/iletisim', title: 'İletişim' }, { url: '/kargo-iade', title: 'Kargo ve iade' }]; window.T = ['/meşe-masa-6', '/iletişm', '/iadeler', '/makine', '/%E0%A4%A'].map((a) => nearest(a, p).map((x) => x.url).join() || '-').join(' ');`),
    run: async ({ b, is }) => is('nearest pages', await b.run('T'), '/urunler/mese-masa /iletisim /kargo-iade - -') },
  'section-nav.js (recipe: menu)': { page: () => doc(recipe('Menu and price list').html.replace('</section>', `<div style="height:700px"></div></section>${['izgara', 'tatli'].map((id) => `<section id="${id}"><h2>${id}</h2><div style="height:${id === 'tatli' ? 200 : 700}px"></div></section>`).join('')}`), asset('section-nav.js'), '.cat a{padding:0 60px!important}'),
    run: async ({ b, is }) => {
      const now = () => b.run('document.querySelector(".cat [aria-current]").textContent + document.querySelectorAll(".cat [aria-current]").length'), to = async (y) => { await b.run(`scrollTo({ top: ${y}, behavior: 'instant' })`); await sleep(120); };
      is('starts at the first', await now(), 'Çorbalar1'); await to(1000); is('follows the page', await now(), 'Izgaralar1'); is('its name is in view', await b.run('(() => { const a = document.querySelector(".cat [aria-current]").getBoundingClientRect(); return a.left >= 0 && a.right <= innerWidth; })()'), true); await to(9999); is('a short last section counts at the end', await now(), 'Tatlılar1');
      await b.run('document.querySelector(".cat a").click()'); await sleep(200); is('a tap lands below the bar', await b.run('document.querySelector("#corba h2").getBoundingClientRect().top >= document.querySelector(".cat").getBoundingClientRect().bottom - 1'), true); is('no sideways overflow', await b.run('document.documentElement.scrollWidth <= innerWidth'), true);
      if (process.env.SHOT) writeFileSync(process.env.SHOT, await b.shot());
    } },
  'palette.js': { page: () => doc('<button id="ara">Ara</button><h1>Panel</h1>', `${asset('palette.js')}\nwindow.did = []; window.wait = 0; const run = (n) => () => did.push(n);
      palette({ button: ara, items: ['Gönderiler', 'Müşteriler', 'Şubeler', 'Yeni gönderi ekle'].map((t) => ({ text: t, href: location.pathname + '#' + t })).concat({ text: 'Temayı değiştir', run: run('tema') }), search: async (q, signal) => { await new Promise((ok) => setTimeout(ok, q === 'kay' ? 400 : 50)); if (q === 'hata') throw new Error('x'); return [{ text: 'Kaya Ltd ' + q, group: 'Müşteri', run: run(q) }]; } });`),
    run: async ({ b, key, type, is }) => {
      const list = () => b.run('[...document.querySelectorAll(".palet li")].map((l) => (l.getAttribute("aria-selected") === "true" ? "*" : "") + l.firstChild.textContent).join("|")'), k = async () => { for (const t of ['rawKeyDown', 'keyUp']) await b.send('Input.dispatchKeyEvent', { type: t, key: 'k', code: 'KeyK', windowsVirtualKeyCode: 75, modifiers: 2 }); await sleep(80); }, clear = () => b.run('(() => { const i = document.querySelector(".palet input"); i.value = ""; i.dispatchEvent(new Event("input")); })()');
      await b.run('ara.focus()'); await k(); is('Ctrl K opens', await b.run('document.querySelector(".palet").open'), true); await type('ekle gon'); is('words in any order, without Turkish marks', (await list()).split('|')[0], '*Yeni gönderi ekle'); await clear(); await type('sub'); is('finds Şubeler', (await list()).split('|')[0], '*Şubeler');
      await clear(); await type('kay'); await sleep(230); await type('a'); await sleep(700); is('a late answer to old text is dropped', await list(), '*Kaya Ltd kaya'); await clear(); await type('hata'); await sleep(450); is('a failed search says so', /ulaşılamadı/.test(await b.run('document.querySelector(".palet p").textContent')), true);
      await clear(); await type('tema'); await key('Enter'); is('Enter runs an action and closes', await b.run('did.join() + document.querySelector(".palet").open'), 'temafalse'); is('focus goes back', await b.run('document.activeElement.id'), 'ara');
      await k(); await type('musteriler'); await key('Enter'); await sleep(100); await k(); is('recent first next time', (await list()).split('|')[0], '*Müşteriler'); await key('Escape'); is('Escape closes', await b.run('document.querySelector(".palet").open'), false);
    } },
  'recipe: booking': { page: () => doc(`<form>${recipe('Booking').html.replace('<label><input type="radio" name="saat"', '<label><input type="radio" name="saat" value="09:00"><span>09:00</span></label><label><input type="radio" name="saat"')}</form>`),
    run: async ({ b, key, is }) => {
      const sent = () => b.run('[...new FormData(document.forms[0]).values()].join(" ")'); await b.run('document.querySelector("[name=gun]").focus()'); await b.run('document.querySelector("[name=gun]").click()'); await key('ArrowRight'); is('arrows skip a full day', await sent(), '2026-12-30');
      await b.run('document.querySelector("[name=saat]").click(); document.querySelector("[name=saat]").focus()'); await key('ArrowRight'); is('arrows choose the hour', await sent(), '2026-12-30 14:30'); is('the chosen one looks chosen', await b.run('(() => { const c = [...document.querySelectorAll("[name=saat] + span")].map((x) => getComputedStyle(x).backgroundColor); return c[0] !== c[1]; })()'), true);
    } },
  'recipe: accordion': { page: () => { const h = recipe('Accordion').html, d = h.match(/<details[\s\S]*?<\/details>/)[0]; return doc(h.replace(d, d + d)); },
    run: async ({ b, is }) => { const now = () => b.run('[...document.querySelectorAll("details")].map((d) => +d.open).join("")'), press = (n) => b.run(`document.querySelectorAll("summary")[${n}].click()`); await press(0); is('opens', await now(), '10'); await press(1); await sleep(50); is('one at a time', await now(), '01'); is('a full-size target', await b.run('document.querySelector("summary").offsetHeight >= 44'), true); } },
  'recipe: chat': { page: () => doc(recipe('Chat window').html, '', 'body{margin:0!important}'),
    run: async ({ b, is }) => {
      const say = (n, text = 'Mesaj') => b.run(`for (let i = 0; i < ${n}; i++) document.querySelector('.log').append(Object.assign(document.createElement('div'), { textContent: '${text} ' + i, style: 'min-height:60px' }))`), end = () => b.run('(() => { const l = document.querySelector(".log"); return l.scrollHeight - l.scrollTop - l.clientHeight < 2; })()'), btn = () => b.run('document.querySelector(".down").hidden');
      await say(2); await sleep(80); is('two messages sit by the field', await b.run('document.querySelector(".log > :last-child").getBoundingClientRect().bottom > innerHeight * .7'), true); await say(20); await sleep(80); is('follows new messages', await end(), true);
      await b.run('document.querySelector(".log").scrollTop = 100'); await sleep(80); await say(1, 'Yeni'); await sleep(80); is('stays where the reader is, and says so', [await b.run('document.querySelector(".log").scrollTop'), await btn()].join(), '100,false'); await b.run('document.querySelector(".down").click()'); await sleep(80); is('the button goes to the end', [await end(), await btn()].join(), 'true,true');
    } },
  'recipe: pricing': { page: () => doc(`<table class="plans" role="table"><thead><tr role="row"><th></th><th>Tek ₺400</th><th>Ekip ₺900</th><th>Büyük ₺2.400</th></tr></thead><tbody>${Array.from({ length: 40 }, (_, i) => `<tr role="row"><th role="rowheader">Özellik ${i}</th><td>1</td><td>5</td><td>Sınırsız</td></tr>`).join('')}</tbody></table>`, '', recipe('Pricing').css + 'thead th:first-child{display:none}'),
    run: async ({ b, is }) => { is('three plans side by side on a phone', await b.run('new Set([...document.querySelectorAll("tbody tr:first-child td")].map((x) => x.getBoundingClientRect().top)).size + " " + (document.documentElement.scrollWidth <= innerWidth)'), '1 true'); await b.run('scrollTo({ top: 300, behavior: "instant" })'); await sleep(80); is('names and prices stay on top', await b.run('scrollY + " " + Math.round(document.querySelector("thead").getBoundingClientRect().top)'), '300 0'); } },
  'recipe: reading page': { page: () => doc(`<main class="read"><header><h1>Başlık</h1></header><p>${'Uzun bir cümle. '.repeat(30)}</p><p class="note">Not</p><figure class="full" style="margin:0">Resim</figure></main>`, '', `${recipe('Reading page').css}body{margin:0!important}`),
    run: async ({ b, is }) => {
      const left = () => b.run('[".read > p", ".note", ".full"].map((q) => { const r = document.querySelector(q).getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right)]; })'); let [p, note, full] = await left(); is('phone: 20 px at the sides, the note below in the same column', [p[0], note[0], full[0], full[1]].join(), '20,20,0,375');
      await b.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false }); await sleep(150); [p, note] = await left(); is('desktop: about 65 letters wide, the note beside it', [p[1] - p[0] > 480 && p[1] - p[0] < 760, note[0] >= p[1]].join(), 'true,true');
    } },
  'recipe: sign in': { page: () => { const x = recipe('Sign in'); return doc(x.html, x.js, x.css); },
    run: async ({ b, key, is }) => {
      await b.run('document.forms[0].addEventListener("submit", (e) => { e.preventDefault(); window.sent = pw.type; }); mail.value = "a@b.co"; pw.value = "x"; see.click()'); is('show', await b.run('pw.type + " " + see.textContent'), 'text Şifreyi gizle');
      await b.run('document.forms[0].requestSubmit()'); is('sent as a password', await b.run('sent'), 'password');
    } },
  'recipe: from Excel': { page: () => doc('', `${recipe('Bring a list in from Excel').js}\nObject.assign(window, { rows, amount, day });`),
    run: async ({ b, is }) => {
      const read = (t) => b.run(`JSON.stringify(rows(${JSON.stringify(t)}).map((r) => [r.row, ...r.cells]))`), all = (f, list) => b.run(`${JSON.stringify(list)}.map((x) => String(${f}(x))).join(' ')`);
      is('pasted cells, empty row keeps the count', await read('Ad\tFiyat\r\nMasa, meşe\t1.250,50\r\n\r\nSandalye\t400\r\n'), '[[1,"Ad","Fiyat"],[2,"Masa, meşe","1.250,50"],[4,"Sandalye","400"]]');
      is('Turkish CSV with BOM, quotes, a line break', await read('\uFEFFAd;Not\n"Boru 5"" ";"üst kat\nsol; kapı"\nVida;'), '[[1,"Ad","Not"],[2,"Boru 5\\"","üst kat\\nsol; kapı"],[3,"Vida",""]]');
      is('a title above the headings', await read('Fiyat listesi, Ocak\nAd;Fiyat\nMasa, meşe;1.250,50'), '[[1,"Fiyat listesi, Ocak"],[2,"Ad","Fiyat"],[3,"Masa, meşe","1.250,50"]]');
      is('one column with a comma in it', await read('Ali Kaya\nAyşe, Demir\nCan'), '[[1,"Ali Kaya"],[2,"Ayşe, Demir"],[3,"Can"]]');
      is('comma CSV', await read('ad,adet\nvida,3'), '[[1,"ad","adet"],[2,"vida","3"]]');
      is('amounts', await all('amount', ['1.250,50', '₺1.250', '1250.5', '1,250.50', '0.125', '12,5 TL', '-40', '1.250.000', '']), '1250.5 1250 1250.5 1250.5 0.125 12.5 -40 1250000 null');
      is('amounts it will not guess', await all('amount', ['1,250,00', '5,32E+09', 'sorunuz', '12-15']), 'NaN NaN NaN NaN');
      is('dates', await all('day', ['3.1.2026', '29/02/2028', '31.02.2026', '03.01.26', '46025', '', '3.1.2026 14:30', '2026-01-03']), '2026-01-03 2028-02-29 NaN NaN NaN null 2026-01-03 2026-01-03');
    } },
  'recipe: after sending': { page: () => { const x = recipe('After sending'); return doc(x.html, `${x.js}\nwindow.ics = ics;`); },
    run: async ({ b, is }) => {
      const t = await b.run(`ics({ id: '7f3a@x', title: 'Fren bakımı, ön', start: new Date('2026-12-30T14:30+03:00'), end: new Date('2026-12-30T15:30+03:00'), place: 'Blok 4; No 12', note: 'Ruhsatı getirin.\\n' + 'ğüşıöç '.repeat(30) })`), lines = t.split('\r\n');
      is('Turkish time to UTC', lines.filter((l) => /^DT(START|END)/.test(l)).join(' '), 'DTSTART:20261230T113000Z DTEND:20261230T123000Z');
      is('no line over 75 bytes', lines.every((l) => Buffer.byteLength(l) <= 75), true); const flat = t.replace(/\r\n /g, '');
      is('commas, semicolons, line breaks escaped', ['SUMMARY:Fren bakımı\\, ön', 'LOCATION:Blok 4\\; No 12', 'DESCRIPTION:Ruhsatı getirin.\\n' + 'ğüşıöç '.repeat(30)].every((x) => flat.includes(x + '\r\n')), true);
      is('ends with a line break', t.endsWith('END:VCALENDAR\r\n'), true);
    } },
  'recipe: failed save': { page: () => { const x = recipe("When a save doesn't go through"); return doc(x.html, x.js, x.css); },
    run: async ({ b, is }) => {
      const go = async (answer, online = true) => { await b.run(`Object.defineProperty(navigator, 'onLine', { value: ${online}, configurable: true }); window.sent = 0; window.fetch = async (u, o) => { sent++; window.opt = o; ${answer} }; document.getElementById('not').value = 'Kapıcıya bırakın'; kayit.requestSubmit(); kayit.requestSubmit()`); await sleep(60); return b.run('olmadi.textContent + "|" + sent + "|" + document.getElementById("not").value + "|" + kayit.querySelector("button").textContent'); };
      const has = async (what, answer, words, online) => { const t = await go(answer, online); is(what, t.includes(words) && t.endsWith('|1|Kapıcıya bırakın|Kaydet'), true); };
      await has('offline, sent once', 'throw new TypeError()', 'Bağlantı yok', false);
      await b.run('window.fetch = async () => { sent++; return { ok: true }; }; dispatchEvent(new Event("online"))'); await sleep(60); is('goes out when the line is back', await b.run('sent + olmadi.textContent'), '2');
      await b.run('dispatchEvent(new Event("online"))'); await sleep(60); is('and only once', await b.run('sent'), 2);
      await has('no answer', 'throw new DOMException("", "TimeoutError")', 'yanıt gelmedi'); await has('session gone', 'return { status: 419 }', 'Oturumunuz kapanmış'); await has('sent to the sign-in page', 'return { status: 0, type: "opaqueredirect" }', 'Oturumunuz kapanmış');
      is('sign-in opens beside the form', await b.run('olmadi.querySelector("a").target + opt.redirect'), '_blankmanual'); await has('changed by somebody else', 'return { status: 409 }', 'değişmiş'); await has('server fault', 'return { status: 500 }', 'sorun bizde');
      await go('return { ok: true }'); is('a good save clears the message', await b.run('olmadi.textContent'), '');
    } },
  // Not an asset, but the promise that a redesign loses nothing hangs on it.
  'verify.js: outOfReach': { page: () => doc(`<nav id="s">${['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'].map((g) => `<a href="#">${g}</a>`).join('')}</nav><div id="o"><div>${'<p>Satır</p>'.repeat(20)}</div></div>`, '', '#s{display:flex;overflow-x:auto}#s a{flex:none;padding:12px 16px}#o{position:fixed;inset:0;display:flex;flex-direction:column;overflow:auto}'),
    run: async ({ b, is }) => {
      const found = async (strip, overlay) => { await b.run(`s.style.justifyContent = '${strip}'; o.style.justifyContent = '${overlay}'`); return b.run(`eval(${JSON.stringify(readFileSync(join(root, 'scripts', 'verify.js'), 'utf8'))}).checks.outOfReach.count`); };
      is('starts at the edge: nothing lost', await found('', ''), 0); is('centred strip loses its first tab', await found('center', ''), 1); is('centred dialog loses its top', await found('', 'center'), 1); is('safe center keeps both', await found('safe center', 'safe center'), 0);
    } },
  'inventory.js': { page: () => doc('<nav><a href="#">Gönderiler</a><a href="#">Kuryeler</a><a href="/rapor">Rapor</a></nav><h1>Genel</h1><p>Ortalama 1,8 gün</p><button>Yeni gönderi</button><table><tbody><tr><td>RK-2046</td><td>Zeynep</td></tr></tbody></table>'),
    run: async ({ b, is }) => {
      const src = readFileSync(join(root, 'scripts', 'inventory.js'), 'utf8'), before = await b.run(src), html = await b.run('document.body.innerHTML');
      const after = async (js) => { await b.run(`document.body.innerHTML = ${JSON.stringify(html)}; ${js}`); return b.run(`window.__PUI_BEFORE = ${JSON.stringify(before)}; ${src}`); };
      let r = await after(''); is('nothing changed', `${r.status} ${r.kept.links} ${r.kept.buttons}`, 'pass 3/3 1/1');
      r = await after('document.querySelectorAll("a")[1].remove()'); is('one of two links on "#" is missed', `${r.status} ${r.lost.fail.links}`, 'fail "Kuryeler" → #');
      r = await after('document.querySelector("button").remove()'); is('a lost button', r.status, 'fail'); r = await after('document.querySelector("button").textContent = "Gönderi ekle"'); is('a renamed button only warns', r.status, 'warn');
      r = await after('document.querySelector("table").remove()'); is('lost cells are named', r.lost.warn.facts.join(), 'RK-2046,Zeynep'); r = await after('document.querySelector("table").outerHTML = "<p>RK-2046, Zeynep</p>"'); is('a cell may become a sentence', r.status, 'pass');
    } },
  'ink.mjs': { page: () => doc('<canvas id="c" width="80" height="40"></canvas>', `${asset('ink.mjs')}\nconst x = c.getContext('2d'); weave(x, { cols: 4, rows: 2, cell: 20, color: (i) => (i === 3 ? null : '#a62c24') }); window.P = [x.getImageData(6, 6, 1, 1).data[3], x.getImageData(72, 10, 1, 1).data[3], engraveSolid({ cx: 100, cy: 200, profile: (t) => [50, 100 * t], tone: () => 0.5, rings: 10 }).length > 100];`),
    run: async ({ b, is }) => is('knots drawn, gap left empty, engraving returns a path', JSON.stringify(await b.run('P')), '[255,0,true]') },
  // The scene of references/webgl.md §2, read from the guide itself, with three.js from a CDN: skipped without a connection.
  'stage.js': { needs: THREE_URL, page: () => {
    const all = readFileSync(join(root, 'references', 'webgl.md'), 'utf8'), guide = all.slice(all.indexOf('\n## 2. ')), block = (l) => guide.match(new RegExp('```' + l + '\\n([\\s\\S]*?)```'))[1], url = (js) => 'data:text/javascript;base64,' + Buffer.from(js).toString('base64');
    return `<!doctype html><html lang="tr"><meta charset="utf-8"><title>Test</title><style>body{margin:0;background:#c3cbb2}${block('css')}</style><script type="importmap">${JSON.stringify({ imports: { three: THREE_URL, './stage-boot.js': url(asset('stage-boot.js')), './stage.js': url(asset('stage.js')), './scene.js': url(block('js')) } })}</script>${block('html').replace('tugla.webp', '')}<div style="height:200vh"></div>`;
  }, run: async ({ b, is }) => {
    await b.run('{ const w = console.warn; console.warn = (...a) => { window.why = a.join(" "); w(...a); }; }'); for (let i = 0; i < 40 && !(await b.run('!!window.api?.stats.samples && api.stats.sleeping')); i++) await sleep(300);
    is('the scene settles', await b.run('window.api ? api.stats.samples : "no scene: " + window.why'), 128); is('and then stops drawing', await b.run('new Promise((ok) => { const f = api.stats.frames; setTimeout(() => ok(api.stats.frames - f), 700); })'), 0);
    is('the number in the headline comes from the scene', await b.run('document.getElementById("n").textContent'), '24'); is('it shoots its own still', await b.run('api.snapshot(300, .35, "#c3cbb2", 8).startsWith("data:image/webp")'), true);
    await b.run('api.renderer.forceContextLoss()'); await sleep(300); is('a lost context brings the still back', await b.run('document.getElementById("stage").classList.contains("live")'), false);
  } },
  'email.html': { page: () => asset('email.html').replace(/<style>[\s\S]*?<\/style>/, ''), run: async ({ b, is }) => { is('reads at 375 px without its style block', await b.run('document.documentElement.scrollWidth <= innerWidth'), true); is('no scripts', await b.run('document.scripts.length'), 0); } },
  'proposal-board.html': { page: () => asset('proposal-board.html'), audit: true }, 'component-board.html': { page: () => asset('component-board.html'), audit: true },
};

let bad = 0; const verify = readFileSync(join(root, 'scripts', 'verify.js'), 'utf8'), list = Object.entries(tests).filter(([n]) => n.includes(only));
for (const n of ['a.png', 'b.png', 'c.HEIC', 'not.txt']) writeFileSync(join(dir, n), n);
const lanes = Math.max(2, Math.min(5, Math.floor(cpus().length / 2))), queue = [...list]; // each lane takes the next one, so none waits for the slowest
await Promise.all(Array.from({ length: lanes }, async () => {
  while (queue.length) {
    const [name, t] = queue.shift();
    if (t.needs && process.env.ENGINE === 'webkit') { console.log(`${name}\n  skipped: WebKit loads no modules from data: addresses; open a real page with webkit.mjs`); continue; }
    if (t.needs && !(await fetch(t.needs, { method: 'HEAD', signal: AbortSignal.timeout(6000) }).then((r) => r.ok, () => false))) { console.log(`${name}\n  skipped: ${new URL(t.needs).host} not reachable`); continue; }
    const b = await browser(...(t.wide ? [1280, 800] : [375, 640])), out = [], is = (what, got, want) => { const ok = got === want; if (!ok) bad++; out.push(`  ${ok ? 'ok  ' : 'FAIL'} ${what}${ok ? '' : `: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`}`); };
    try {
      const file = join(dir, `${name}.page.html`); writeFileSync(file, t.page()); await b.go(`file://${file}`, 300);
      const key = async (k) => { for (const type of ['keyDown', 'keyUp']) await b.send('Input.dispatchKeyEvent', { type, key: k, code: k, windowsVirtualKeyCode: KEYS[k] }); await sleep(60); };
      const type = async (s) => { for (const text of s) await b.send('Input.insertText', { text }); await sleep(60); };
      const mouse = (type, x, y) => b.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: 1, clickCount: 1 });
      const files = async (sel, ...names) => { const { result } = await b.send('Runtime.evaluate', { expression: `document.querySelector('${sel}')` }); await b.send('DOM.setFileInputFiles', { files: names.map((n) => join(dir, n)), objectId: result.objectId }); await sleep(120); };
      await t.run?.({ b, key, type, mouse, files, is });
      if (t.audit) { const r = await b.run(`eval(${JSON.stringify(verify)})`); is('verify.js finds no fail', Object.entries(r?.checks || { missing: { status: 'fail' } }).filter(([, c]) => c.status === 'fail').map(([k]) => k).join(), ''); }
    } catch (e) { if (/^not possible in webkit/.test(e.message)) out.push('  --   the rest needs real keys or pointer: by hand'); else is('ran to the end', String(e.message || e), ''); } finally { b.close(); }
    console.log(`${name}\n${out.join('\n')}`);
  }
}));
console.log(bad ? `\n${bad} failed` : '\nall passed'); process.exitCode = bad ? 1 : 0;
