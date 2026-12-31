// Does verify.js still see what it should, and stay quiet where it should? One small page per case.
//   ENGINE=webkit node tools/test-verify.mjs     the same in Safari's engine, on a Mac
//   node tools/test-verify.mjs [word]      a few seconds; exit code 1 when a case changes
// Every false alarm or missed fault that was fixed gets a case here: [check, what, html, text one item must contain, or null for silence].
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { crc32, deflateSync } from 'node:zlib';
import { sleep } from '../skills/premium-ui/scripts/cdp.mjs';
// Safari's engine picks the unreadable address and shows no picture; and it reports a link on a clamped line at another place.
// Its window keeps one width here, so the phone cases run in Chrome only.
// Its test window never counts as focused, so :focus matches nothing there and no ring is drawn.
const otherwise = new Set(['a broken srcset does not stop the audit', 'a link after the cut', 'ring: cut by its own clip-path', 'ring: cut by a tight parent', 'ring: a box-shadow ring cut by a tight parent', 'rows turned into tall cards on a phone', 'two lines a row on a phone']);
const safari = process.env.ENGINE === 'webkit', { browser } = await import(safari ? '../skills/premium-ui/scripts/webkit.mjs' : '../skills/premium-ui/scripts/cdp.mjs');

const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'skills', 'premium-ui', 'scripts', 'verify.js'), 'utf8'), only = process.argv[2] || '';
const dark = '<style>section{position:relative;padding:40px}.on{position:absolute;inset:0;background:#112;pointer-events:none}p{position:relative}</style>';
const cut = '<style>.c{width:140px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.l{width:140px;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}</style>';
const options = [1, 2, 3, 4, 5].map((n) => `<option>${n}</option>`).join('');
const png = (w, h) => { const c = Buffer.alloc(13); c.writeUInt32BE(w); c.writeUInt32BE(h, 4); c[8] = 8; const part = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), n = Buffer.alloc(4), k = Buffer.alloc(4); n.writeUInt32BE(d.length); k.writeUInt32BE(crc32(b)); return Buffer.concat([n, b, k]); }; return `data:image/png;base64,${Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), part('IHDR', c), part('IDAT', deflateSync(Buffer.alloc((w + 1) * h, 128))), part('IEND', Buffer.alloc(0))]).toString('base64')}`; };
// Four screens of landing page: as a model writes it, or as an owner would.
const wholePage = (made) => { const heads = made ? ['Ağaçtan şişeye altı saat.', 'Az üretiyoruz, iyi üretiyoruz.', 'Üç yağ, üç ayrı sofra.', 'Hemen başla, ilk adım.'] : ['1.180 litre çıktı bu yıl', 'Elimizde kalanlar', 'Dolapta donar mı?', 'Küçükköy yolu, 09:00 ile 18:00 arası açığız'];
  const text = made ? 'Elle topluyoruz biz zeytini. Aynı gün sıkıyoruz yağı. Soğuk sıkım yapıyoruz hep.' : 'Erken toplanan zeytinin yağı ilk aylarda acıdır ve genzi yakar, çünkü içindeki polifenol henüz azalmamıştır; mart gibi yumuşar ve salataya o zaman yakışır. Bitti.';
  return `<style>section{min-height:820px}h1,h2{font-size:40px}</style>${heads.map((h, i) => `<section><h${i ? 2 : 1}>${h}</h${i ? 2 : 1}><p>${text}</p><p>${text}</p>${Array.from({ length: made ? 1 : 5 }, (_, k) => `<a href="${made ? '#' : `/s${i}${k}`}">Bağlantı</a> `).join('')}</section>`).join('')}`; };
const cases = [
  ...[
    ['a button in a link', '<a href="/kayit"><button type="button">Randevu al</button></a>', 'style the link itself'], ['a like button in a card that is one link', '<a href="/kase"><h2>Kâse</h2><span role="button" tabindex="0">Beğen</span></a>', 'side by side'],
    ['a close button in a tab', '<div role="tab" tabindex="0">Fatura <button>Kapat</button></div>', 'side by side'],
    ['a card with its link stretched over it', '<style>article{position:relative}h2 a::after{content:"";position:absolute;inset:0}button{position:relative}</style><article><h2><a href="/kase">Kâse</a></h2><button>Beğen</button></article>', null],
    ['a link in a summary', '<details><summary>Kaç gün? <a href="/x">Ayrıntı</a></summary>Bir gün.</details>', null], ['a checkbox drawn in a button, out of the Tab order', '<button>Seç <input type="checkbox" tabindex="-1" aria-label="Seç"></button>', null],
  ].map(([what, html, want]) => ['keyboardReach', `nested: ${what}`, html, want]),
  ['formFields', 'the same id on two fields', '<label for="ad">Ad</label><input id="ad" name="ad"><label for="ad">Semt</label><input id="ad" name="semt">', 'used twice'],
  ['formFields', 'a label whose for names no field', '<label for="tel">Telefon</label><input id="phone" name="tel">', 'for="tel" points at nothing'],
  ...[
    ['red on load', 'input:invalid{border-color:red}', '<label>Ad <input name="ad" required></label>', 'marked wrong'],
    ['red on load, with a transition', 'input{transition:border-color .3s}input:invalid{border-color:red}', '<label>Ad <input name="ad" required></label>', 'marked wrong'],
    ['red on load, nested CSS', 'label{input{&:invalid{border-color:red}}}', '<label>Ad <input name="ad" required></label>', 'marked wrong'],
    ['red on load through :has()', 'label:has(:invalid){color:red}', '<label>Ad <input name="ad" required></label>', 'marked wrong'],
    ['a message shown on load', 'i{display:none}input:invalid + i{display:block}', '<label>Ad <input name="ad" required><i>Yazın</i></label>', 'marked wrong'],
    ['green on load', 'input:valid{border-color:green}', '<label>Not <input name="not"></label>', 'marked right'],
    ['waits with :user-invalid', 'input:user-invalid{border-color:red}', '<label>Ad <input name="ad" required></label>', null],
    ['waits with :placeholder-shown', 'input:not(:placeholder-shown):invalid{border-color:red}', '<label>Ad <input name="ad" placeholder=" " required></label>', null],
    ['a reset that changes nothing', 'input:invalid{box-shadow:none}', '<label>Ad <input name="ad" required></label>', null],
    ['the server said it is wrong', 'input:invalid{border-color:red}', '<label>Ad <input name="ad" required aria-invalid="true"></label>', null],
  ].map(([what, css, html, want]) => ['formFields', `early: ${what}`, `<style>${css}</style>${html}`, want]),
  ['formFields', 'a label around its field', '<label>Telefon <input type="tel" autocomplete="tel" name="tel"></label>', null],
  ['contrast', 'dark text on a tint that lets clicks through', `${dark}<section><div class="on"></div><p style="color:#334">Koyu yazı</p></section>`, '→|1.'],
  ['contrast', 'white text on that tint', `${dark}<section><div class="on"></div><p style="color:#fff">Beyaz yazı</p></section>`, null],
  ['contrast', 'pale text on white', '<p style="color:#ccc">Soluk yazı</p>', 'p '],
  ['contrast', 'a hidden menu over the page is no background', '<p style="color:#222">Yazı</p><div style="position:fixed;inset:0;background:#000;opacity:0;pointer-events:none"></div>', null],
  ['focusStyles', 'ring removed with outline: 0', '<style>button:focus{outline:0}</style><button>Gönder</button>', 'Gönder'],
  ['focusStyles', 'ring drawn on ::after', '<style>button:focus{outline:0}button:focus-visible::after{content:"";border:3px solid red}</style><button>Gönder</button>', null],
  ['focusStyles', 'ring drawn on the label beside it', '<style>input:focus{outline:0}input:focus-visible + label{outline:3px solid red}</style><input type="checkbox" id="a"><label for="a">Kabul</label>', null],
  ['focusStyles', 'ring drawn on the wrapper with :has()', '<style>input:focus{outline:0}div:has(input:focus-visible){outline:3px solid red}</style><div><input aria-label="Ad"></div>', null],
  ...[
    ['cut by its own clip-path', 'button{clip-path:polygon(9px 0,100% 0,100% 100%,0 100%,0 9px)}', 'clip-path'], ['cut by a tight parent', 'div{overflow:hidden;width:max-content}button{display:block}', 'which clips'],
    ['a box-shadow ring cut by a tight parent', 'div{overflow:hidden;width:max-content}button{display:block}button:focus{outline:0;box-shadow:0 0 0 3px red}', 'which clips'],
    ['a ring drawn inwards', 'button{clip-path:polygon(9px 0,100% 0,100% 100%,0 100%,0 9px)}button:focus{outline-offset:-6px}', null], ['a parent with room for the ring', 'div{overflow:hidden;width:max-content;padding:8px}button{display:block}', null],
    ['a strip that cuts above and below only', 'div{overflow:auto;padding:0 20px}button{display:block}', null], ['a cut button that also changes colour', 'button{clip-path:inset(0)}button:focus{background:#123}', null],
    ['corner-shape leaves the ring whole', 'button{border-radius:12px;corner-shape:bevel}', null], ['an absolute control escapes a static parent', 'div{overflow:hidden;width:60px;height:22px}button{position:absolute;width:60px;height:22px}', null],
  ].map(([what, css, want]) => ['focusStyles', `ring: ${what}`, `<style>button{border:1px solid;background:#eee}button:focus{outline:3px solid red;outline-offset:2px}${css}</style><div><button>Gönder</button></div>`, want]),
  ['splitText', 'a heading cut into letters', '<h1><span>D</span><span>e</span><span>n</span><span>i</span><span>z</span></h1>', 'Deniz'],
  ['splitText', 'a numbered list', '<ol><li>3</li><li>4</li><li>5</li><li>6</li><li>7</li></ol>', null],
  ['splitText', 'a stepper', '<div><span>Yorgan</span><button>−</button><output>0</output><button>+</button><i>x</i></div>', null],
  ['splitText', 'a list of 1 to 5', `<select aria-label="Sıra">${options}</select>`, null],
  ['aiDashSeparators', 'dash as decoration', '<p>Hızlı – güvenli – kolay</p>', 'Hızlı'],
  ['aiDashSeparators', 'a range of dates, hours, prices', '<p>6 Oca – 9 Oca</p><p>09:00 – 18:00</p><p>₺400 – ₺600</p>', null],
  ['turkishEndings', "10:40'da", "<p>10:40'da saydık</p>", "10:40'ta"], ['turkishEndings', "3'de", "<p>3'de açılır</p>", "3'te"], ['turkishEndings', '1.250’e', '<p>1.250’e çıktı</p>', "1.250'ye"],
  ['turkishEndings', 'money read as a bare number', "<p>₺48.600'e bitti</p>", "₺48.600'ya"], ['turkishEndings', 'units', "<p>45 cm'a kadar, 3 kg'ye kadar</p>", "45 cm'ye"], ['turkishEndings', 'a raised figure takes no apostrophe', "<p>120 m²'den küçük</p>", '120 m²den'],
  ['turkishEndings', 'a date', "<p>15 Ocak'da açılır</p>", "15 Ocak'ta"], ['turkishEndings', 'a street', "<p>Çınar Caddesi'de, Terzi Sokağı'ya</p>", "Çınar Caddesi'nde"],
  ['turkishEndings', 'money, units, dates and streets written right', "<p>₺48.600'ya, 500 TL'ye, 1.450 ₺'dan, 45 cm'ye, 3 kg'dan, 120 m²den, 35 °C'de, 15 Ocak'a, 30 Aralık'ta, 3 Eylül'den, Çınar Caddesi'nde, Terzi Sokağı'na, Terzi Sokak'ta. 120 m² ev, 3 km ötede, 5 kg a sınıfı</p>", null],
  ['tradeRules', 'a doctor with a price', '<h1>Op. Dr. Ayşe Kurt</h1><p>Muayene 1.500 TL. Editör: a@b.c. Son güncelleme: 30.12.2026</p>', 'a price: "'], ['tradeRules', "a doctor with patients' praise", '<h1>Uzm. Dr. Ali Can</h1><h2>Hastalarımız ne diyor?</h2><p>Editör, son güncelleme 1.1.2027</p>', "patients' praise"],
  ['tradeRules', 'a doctor without date and editor', '<h1>Dt. Can</h1><script type="application/ld+json">{"@type":"Dentist"}</script><p>Muayene saatleri</p>', 'no date of the last update'],
  ...[['priced goods on the first screen are the way in', (n, t) => `<li><a href="/urun/${n}">${n}</a><p>${t}</p></li>`, null, null], ['the same list without prices is still text', (n) => `<li><p>${n}</p></li>`, 'text elements', 'no primary action']].flatMap(([name, li, hero, fold]) => {
    const page = `<style>h1{font-size:40px;margin:0}ul{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}li{height:120px}section{min-height:500px}</style><main><section><h1>Fırından yeni çıkanlar</h1><p>Her parça tek, giden geri gelmez.</p><ul>${['Tabak', 'Sürahi', 'Kupa', 'Vazo', 'Kâse', 'Fincan'].map((n, i) => li(n, `₺${i + 4}50`)).join('')}</ul></section></main>`;
    return [['aiHero', name, page, hero], ['aiFold', name, page, fold]]; }),
  ['aiFold', 'priced goods that start below the first screen', '<style>h1{font-size:40px}ul{margin-top:1500px}</style><main><section><h1>Fırından yeni çıkanlar</h1><p>Her parça tek.</p><ul><li><a href="/a">Tabak</a> ₺450</li><li><a href="/b">Kupa</a> ₺380</li><li><a href="/c">Vazo</a> ₺900</li></ul></section></main>', 'the goods start at'],
  ...[['a price table on a site with a footer', '', '<footer>Makas Sokak</footer>', null], ['a table and no footer', '', '', 'were left out'], ['a table with buttons, footer or not', '<td><button>Sil</button></td>', '<footer>v2</footer>', 'were left out']].map(([name, cell, foot, want]) => ['takenForPanel', name, `<main><h1>Fiyatlar</h1><table>${Array.from({ length: 8 }, (_, i) => `<tr><td>İş ${i}</td><td>₺${i + 1}00</td>${cell}</tr>`).join('')}</table></main>${foot}`, want]),
  ['tableNumbers', 'a timetable: hours and the minutes beside them', `<table><tbody>${['06', '07', '08', '13'].map((h, i) => `<tr><td>${h}</td><td>${'<span>10</span>'.repeat(i % 2 + 1)}</td></tr>`).join('')}</tbody></table>`, null],
  ['tableNumbers', 'two-digit quantities are still quantities', `<table><thead><tr><th>Ad</th><th>Adet</th></tr></thead><tbody>${['12', '40', '35', '18'].map((n) => `<tr><td>Ürün</td><td>${n}</td></tr>`).join('')}</tbody></table>`, 'Adet'],
  ['aiHero', 'a list under the headline, page without sections', `<main><h1>52 yıldır aynı tezgâh</h1><ol>${[1974, 1989, 1998, 1999, 2016, 2024].map((y) => `<li><b>${y}</b> Ne oldu</li>`).join('')}</ol></main>`, null],
  ['aiHero', 'crowded before the list begins', `<main><h1>Başlık</h1><p>Bir</p><p>İki</p><p>Üç</p><p>Dört</p><ul><li>a</li><li>b</li><li>c</li></ul></main>`, 'text elements'],
  ['turkishCopy', 'money written the English way', '<p>Toplam ₺1,250.00</p>', '₺1.250,00'], ['turkishCopy', 'kuruş after a dot', '<p>Çay 12.50 TL</p>', '₺12,50'], ['turkishCopy', 'month before day', '<p>Son ödeme 12/30/2026</p>', 'month before day'],
  ['turkishCopy', 'formats that are right', '<p>₺1.250,00, 1.250 TL, ₺12,50, 30/12/2026, 05/06/2026, 3,5 kg, 1,250 kişi/km², sürüm 2.10, 192.168.10.20, saat 12.30</p>', null],
  ['turkishCopy', 'an empty table in English', '<table><tr><td>No data available</td></tr></table><button>Submit</button>', 'left in English'], ['turkishCopy', 'a library\'s names for its parts', '<nav aria-label="Main navigation"><a href="/">Ana sayfa</a></nav>', 'Main navigation'], ['turkishCopy', 'the same in Turkish', '<nav aria-label="Ana menü"><a href="/" aria-label="Menü">Menü</a></nav><div aria-label="Görsel">x</div>', null], ['turkishCopy', 'a close button named in English', '<button aria-label="Close">×</button>', 'screen readers'],
  ['turkishCopy', 'names, quotes, English on purpose', '<h2>Search Engine Kursu</h2><p>"Save changes" düğmesine basın</p><p lang="en">Submit</p><code>delete</code><button aria-label="Kapat">×</button><a href="/n">Next.js</a>', null],
  ['hoverOnly', 'opens on a tap too; hidden for another reason', '<style>.pin p{visibility:hidden}.pin:hover p{visibility:visible}.pin.is-open p{visibility:visible}.gizli{display:none}button:hover{display:block}</style><div class="pin"><button>+</button><p>Pamuk saten nevresim</p></div><button class="gizli">Seçime izin ver</button>', null],
  ['hoverOnly', 'transparent until pointed at', '<style>.ad{opacity:0}.ad:hover{opacity:1}</style><p class="ad">Pamuk saten nevresim</p>', 'Pamuk'],
  ['phoneBasics', 'a barcode is not a phone number', '<p>Parfüm 100 ml 8005610481005</p>', null],
  ...(() => { const row = (w, cell = '') => `<table style="border-collapse:collapse;table-layout:fixed;width:${w * 6}px"><tr>${['Ad', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz'].map((x) => `<td style="box-sizing:border-box;width:${w}px;padding:0 8px;${cell}">${x}</td>`).join('')}</tr></table>`, box = (inner, css = '') => `<div class="kay" style="overflow-x:auto;width:300px;${css}">${inner}</div>`, phone = (what, html, want) => ['quietScroll', what, html, want, '', 375];
    return [phone('three columns exactly, three more unseen', box(row(100)), 'kay'), phone('the fourth word is cut in half', box(row(90)), null), phone('the cell is cut, its word is not', box(row(112)), 'kay'), phone('that cell has a ground', box(row(112, 'background:#eee')), null),
      phone('a faded edge', box(row(100), 'mask-image:linear-gradient(90deg,#000 80%,#0000)'), null), phone('said in words', `<div>${box(row(100))}<p>Öteki aylar için sağa kaydırın</p></div>`, null), phone('it all fits', box(row(50)), null), phone('in a closed drawer', `<div style="position:fixed;top:0;left:-320px">${box(row(100))}</div>`, null)]; })(),
  ...(() => { const dot = (c, o = '') => `<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${c}" ${o}></span>`, G = '#1a8a4a', R = '#c0261c', rows = (f) => `<table><tbody>${[[G, 'Ayşe'], [R, 'Mert'], [G, 'Selin'], [R, 'Kaan'], [G, 'Derya']].map(([c, n]) => `<tr>${f(c, n)}</tr>`).join('')}</tbody></table>`, w = (c) => c === G ? 'Ödedi' : 'Ödemedi';
    return [['a dot in its own cell', rows((c, n) => `<td>${n}</td><td>${dot(c)}</td>`), 'colours'], ['a dot beside the name', rows((c, n) => `<td>${dot(c)} ${n}</td>`), 'colours'], ['the word stands beside it', rows((c, n) => `<td>${n}</td><td>${dot(c)} ${w(c)}</td>`), null], ['named for those who listen', rows((c, n) => `<td>${n}</td><td>${dot(c, `aria-label="${w(c)}" role="img"`)}</td>`), null],
      ['another shape too', rows((c, n) => `<td>${n}</td><td>${dot(c).replace('50%', c === G ? '50%' : '0')}</td>`), null], ['a legend', `<ul>${[G, R, '#224', '#d90'].map((c, i) => `<li>${dot(c)} Dizi ${i}</li>`).join('')}</ul>`, null], ['bullets of one colour', rows((c, n) => `<td>${dot(G)} ${n}</td>`), null]].map(([a, h, x]) => ['colourOnly', a, h, x]); })(),
  ['tornUnit', 'the price ends one line, TL begins the next', '<p style="width:92px;margin:0">Kargo 120 TL ve üstü</p>', '120 TL'],
  ['tornUnit', 'held together; one line; a word that begins like a unit', '<p style="width:92px;margin:0">Kargo 120&nbsp;TL ve üstü</p><p>Kargo 120 TL</p><p style="width:92px;margin:0">Kargo 120 makas</p>', null],
  ['lockedButton', 'an empty form that cannot be sent', '<form><label>Ad <input required></label><button disabled>Gönder</button></form>', 'says why'],
  ['lockedButton', 'a size is missing, nobody says so', '<div><div><b>Kazak</b></div><div><button disabled>Sepete ekle</button></div></div>', 'Sepete ekle'],
  ['lockedButton', 'said, sold out, nothing changed, being sent, a pager', '<form><label>Ad <input required></label><button disabled>Gönder</button><p>Adınızı yazınca açılır</p></form><div><button disabled>Sepete ekle</button> <small>Önce beden seçin</small></div><hr style="margin:90px 0"><div><button disabled>Satın al: tükendi</button></div><form><label>Ad <input value="Ayşe" required></label><button disabled>Kaydet</button></form><form aria-busy="true"><input aria-label="Ad" required><button disabled>Gönder</button></form><button disabled>Önceki</button>', null],
  ['emptyTable', 'rows in a closed box', '<details><summary>Tablo</summary><table><thead><tr><th>Ad</th></tr></thead><tbody><tr><td>Ayşe</td></tr></tbody></table></details>', null],
  ['emptyTable', 'headings over nothing', '<table><thead><tr><th>Ad</th><th>Tutar</th></tr></thead><tbody></tbody></table>', 'only headings'], ['emptyTable', 'nothing, and it says so; loading; rows', '<table><thead><tr><th>Ad</th></tr></thead><tbody><tr><td>Bu hafta sipariş yok</td></tr></tbody></table><table aria-busy="true"><thead><tr><th>Ad</th></tr></thead><tbody></tbody></table><table><tbody><tr><th>Ad</th><td>Ali</td></tr></tbody></table>', null],
  ...(() => { const table = (cell, n = 9, css = '') => `<style>${css}</style><table><thead><tr><th>İş</th><th>Durum</th><th>Tarih</th></tr></thead><tbody>${Array.from({ length: n }, (_, k) => `<tr><td>Fiş ${k}</td><td>${cell(k)}</td><td>${k + 1} Mart</td></tr>`).join('')}</tbody></table>`;
    return [['sameColumn', 'one word all the way down', table(() => 'Atanmadı'), 'in all 9 rows'], ['sameColumn', 'dashes all the way down', table(() => '—'), '"Durum" is "—"'], ['sameColumn', 'one row differs', table((k) => (k === 4 ? 'Ali' : 'Atanmadı')), null],
      ['sameColumn', 'a button in each row; ticks; nothing; a short table', table(() => '<button>Öde</button>') + table(() => '✓') + table(() => '') + table(() => 'Atanmadı', 5), null],
      ['cardRows', 'rows turned into tall cards on a phone', table((k) => `Durum ${k}`, 9, 'td{display:block;height:60px}'), '9 rows of', '', 375], ['cardRows', 'two lines a row on a phone', table((k) => `Durum ${k}`, 9, 'td{display:block;height:24px}'), null, '', 375], ['cardRows', 'cards, wide', table((k) => `Durum ${k}`, 9, 'td{display:block;height:60px}'), null]]; })(),
  ['sameId', 'two rows of a loop, a label for each', '<label for="tel">Ev</label><input id="tel"><label for="tel">İş</label><input id="tel">', 'a label pointing at it'], ['sameId', 'a dialog button', '<button commandfor="p" command="show-modal">Aç</button><dialog id="p">1</dialog><dialog id="p">2</dialog>', 'a button'],
  ['sameId', 'repeated but nobody asks for it; gradients in drawings', '<p id="a">1</p><p id="a">2</p><svg><g id="b"></g></svg><svg><g id="b"></g></svg><a href="#c">c</a><h2 id="c">C</h2>', null],
  ['formFields', 'a phone number in a text field', '<label>Telefonunuz <input name="t1" autocomplete="on"></label>', 'number pad'], ['formFields', 'the same with its type, or a number pad', '<label>Telefon <input type="tel" autocomplete="tel" name="telefon"></label><label>Cep numarası <input inputmode="tel" autocomplete="tel" name="cep"></label>', null],
  ['phoneBasics', 'a number that is only text', '<p>Bizi arayın: 0232 123 45 67</p>', 'can\'t be tapped'], ['phoneBasics', 'a link, the same number again, a fax, an order number', '<a href="tel:+902321234567">0232 123 45 67</a><p>Tel: (0232) 123 45 67</p><p>Faks: 0232 123 45 68</p><p>Sipariş 02321234567890</p>', null], ['phoneBasics', 'a fax in a list of its own', '<dl><dt>Faks</dt><dd>0232 123 45 68</dd></dl>', null], ['phoneBasics', 'a customer list in a panel', '<p>Ayşe Kurt 0532 123 45 68</p>', null, 'data-app'],
  ['hoverOnly', 'a price under the mouse', '<style>.g{opacity:0}.k:hover .g{opacity:1}</style><div class="k"><b>Kesim</b> <span class="g">₺900, 45 dakika</span></div>', '₺900'], ['hoverOnly', 'by keyboard too; made for mice; a visible word that changes colour', '<style>.g{opacity:0}.k:hover .g,.k:focus-within .g{opacity:1}@media(hover:hover){.m{opacity:0}.k:hover .m{opacity:1}}.r{color:#333}.k:hover .r{color:#000;opacity:1}</style><div class="k" tabindex="0"><span class="g">₺900</span><span class="m">Büyüt</span><span class="r">Kesim</span></div>', null],
  ['autoSound', 'music by itself', '<audio autoplay src="/a.mp3"></audio>', 'with sound'], ['autoSound', 'a silent film', '<video autoplay muted src="/a.mp4"></video><audio controls src="/b.mp3"></audio>', null],
  ['document', 'a Turkish page called English', '<h1>Çarşı içinde bir dükkân</h1><p>Sabah açılır ve akşama kadar kapanmaz, çünkü işimiz bir gün için değil.</p>', 'on a Turkish page', 'lang="en"'], ['document', 'an English page that names a Turkish street', '<h1>A shop in İzmir</h1><p>Find us on Çınarlı Sokağı, near Alsancak.</p>', null, 'lang="en"'],
  ['document', 'a level left out', '<h1>Bir</h1><h2>İki</h2><h5>Beş</h5>', 'h2 is followed by h5'], ['document', 'an outline that holds, back up and down again', '<h1>Bir</h1><h2>İki</h2><h3>Üç</h3><h2>Dört</h2><h3>Beş</h3><footer><h4>Adres</h4></footer>', null],
  ['imageAlt', 'the name of the file', `<img alt="IMG_2034.jpg" src="${png(90, 60)}">`, 'says nothing'], ['imageAlt', 'what is to be seen, and a decoration', `<img alt="Nurettin usta atlas keserken" src="${png(90, 60)}"><img alt="" src="${png(90, 60)}">`, null],
  ['aiPurple', 'the template card', '<div class="k" style="background:linear-gradient(135deg,#7c3aed,#ec4899);padding:40px;width:400px">Hayalinizdeki çözüm</div>', 'indigo or violet'], ['aiPurple', 'the template hero, in oklch', '<div class="h" style="background:linear-gradient(to right,oklch(0.51 0.23 277),oklch(0.54 0.25 293));height:300px">Başlık</div>', 'indigo or violet'],
  ['aiPurple', 'plum cloth, a sunset, one flat purple, a tint, blue sea', '<div style="background:linear-gradient(#5a1038,#7a1040);height:200px">Atlas</div><div style="background:linear-gradient(#5b3a8c,#f2a65a);height:200px">Gün batımı</div><div style="background:#6d28d9;height:200px">Lavanta</div><div style="background:linear-gradient(#f3f0fa,#faf0f6);height:200px">Zemin</div><div style="background:linear-gradient(#0b4f8a,#0a7fb5);height:200px">Deniz</div>', null],
  ['aiFold', 'a wide order button', '<main><section><h1>Kestane balı var</h1><p>850 gramı 1.150 TL</p><a href="https://wa.me/905550000000" style="display:block;width:620px;padding:16px;background:#fc3;text-align:center">WhatsApp’tan sipariş yazın</a></section></main>', null],
  ['aiHero', 'an order box beside the headline', `<main><section><h1>Kestane balı var</h1><p>850 gramı 1.150 TL</p><div class="kutu"><h2>Kestane balı</h2>${['850 gr', '450 gr'].map((g) => `<p>${g}</p><button>−</button><button>+</button>`).join('')}<p>Toplam</p><p>Kargo</p></div></section></main>`, null],
  ['tradeRules', 'a doctor within the rules', '<h1>Op. Dr. Ayşe Kurt</h1><p>Kadın hastalıkları ve doğum uzmanı. Hastalar 09.00-17.00 arası kabul edilir.</p><footer>Editör: site@ornek.com. Son güncelleme: 30 Aralık 2026</footer>', null],
  ['tradeRules', 'a service charge', '<h1>Köşe Lokantası</h1><p>Mercimek 90 TL. Servis ücreti %10 eklenir.</p>', 'a charge beside the prices'], ['tradeRules', 'a restaurant that says there is none', '<h1>Köşe Lokantası, menü</h1><p>Mercimek 90 TL. Servis ücreti alınmaz.</p>', null],
  ['tradeRules', 'a restaurant known only by its food', '<h1>Köşe</h1><p>Mercimek çorbası 90 TL, günün balığı 480 TL, Kuver kişi başı 40 TL.</p>', 'a charge beside the prices'], ['tradeRules', 'the same with a service charge', '<h1>Köşe</h1><p>Çorba 90 TL, meze 120 TL. Hesaba %10 servis bedeli eklenir.</p>', 'a charge beside the prices'],
  ['tradeRules', 'the customer pays the way back', '<h1>Çınar Giyim</h1><p>Sepete ekle. İade işlemlerinde kargo ücreti alıcıya aittir.</p>', 'pay the way back'], ['tradeRules', 'the same the other way round', '<h1>Çınar Giyim</h1><p>Kargo ücreti müşteriye ait olmak üzere iade edebilirsiniz.</p>', 'pay the way back'],
  ['tradeRules', 'seven days to send back', '<h1>Çınar Giyim</h1><p>Sepet. Ürünü 7 gün içinde iade edebilirsiniz.</p>', 'fewer than 14 days'],
  ['tradeRules', 'a shop within the rules', '<h1>Çınar Giyim</h1><p>Sepete ekle. 14 gün içinde iade edebilirsiniz, iade kargosu bizden, siz ödemezsiniz. Ücretiniz 3 iş günü içinde kartınıza iade edilir. Siparişiniz 2 gün içinde kargoda.</p>', null],
  ['tradeRules', 'delivery the customer pays, returns not named', '<h1>Çınar Giyim</h1><p>Sepet. 750 TL altında kargo ücreti alıcıya aittir. İade için bizi arayın.</p>', null],
  ...["+ İade gönderimlerinde kargo bedeli müşteri tarafından karşılanır.", "+ Keyfi iadelerde kargo ücreti tarafınıza aittir.", "+ Ürünü iade ederken kargo masrafını siz ödersiniz.", "+ İade kargo bedeli, geri ödenecek tutardan düşülür.", "+ İADE KARGO ÜCRETİ ALICIYA AİTTİR.", "+ Anlaşmalı kargomuzla iade edebilirsiniz, gönderi ücreti alıcı öder.", "+ Cayma hakkı süresi 7 gündür.", "+ Teslimden sonraki 10 gün içinde ürünü geri gönderebilirsiniz.", "- Değişimde kargo ücreti size aittir, iadede bizden.", "- Ayıplı ürünlerde iade kargo ücreti firmamıza aittir.", "- İade kargo ücretini biz karşılıyoruz.", "- Para iadesi 10 gün içinde hesabınıza yapılır.", "- İade kargosu ücretsizdir, müşteriden ücret alınmaz.", "- Cayma hakkınız 14 gündür. Bedel 14 gün içinde iade edilir.", "- Siparişiniz 3 iş günü içinde kargoya verilir. İade koşulları için tıklayın.", "- 30 gün içinde iade edebilirsiniz.", "- İade onaylandıktan sonra ödemeniz 7 gün içinde iade edilir."]
    .map((s) => ['tradeRules', s, `<h1>Çınar Giyim</h1><p>Sepete ekle.</p><p>${s.slice(2)}</p>`, s[0] === '+' ? 'shop, ' : null]),
  ['tradeRules', 'a shop with prices and a discount, a plumber with a service fee', '<h1>Çınar Kombi Servisi</h1><p>Servis ücreti 600 TL, kışın indirim var. Dr. filtreli bakım.</p>', null],
  ['turkishEndings', 'decimals are read by their last part', "<p>Oran 1,5'te kaldı, 12,40'ta durdu, %20'yi geçti.</p>", null],
  ['turkishEndings', 'right endings, codes and other suffixes', "<p>10:40'ta, 13:20'de, 2026'da, 40'tan, 9'a, RK-2046'de, 5'li, A4'e, 90'lar</p>", null],
  ['turkishCopy', 'plural after a number', '<p>3 fotoğraflar</p>', 'singular'], ['turkishCopy', 'Lütfen … giriniz', '<p>Lütfen adınızı giriniz</p>', 'giriniz'], ['turkishCopy', 'a number, then a heading below it', '<p>Sokak No: 14</p><h3>Saatler</h3>', null], ['turkishCopy', 'dolar is not a plural', '<p>500 dolar, 24 saatlik destek</p>', null],
  ['aiCopyMoulds', 'a headline any hotel could use', '<h1>Konforun Buluşma Noktası</h1>', 'buluşma noktası'], ['aiCopyMoulds', 'English capitals on a Turkish page', '<h1>TIMELESS ELEGANCE</h1>', 'timeless elegance'], ['aiCopyMoulds', 'a fact', '<h1>14 ekmek kaldı</h1>', null],
  ['tableNumbers', 'quantities on the left', `<table><thead><tr><th>Ad</th><th>Tutar</th></tr></thead><tbody>${['120', '1.450', '90', '2.300', '15'].map((n) => `<tr><td>Ürün</td><td>${n}</td></tr>`).join('')}</tbody></table>`, 'Tutar'],
  ['tableNumbers', 'a column of slip numbers', `<table><thead><tr><th>Ad</th><th>No</th></tr></thead><tbody>${['120', '1.450', '90', '2.300', '15'].map((n) => `<tr><td>Ürün</td><td>${n}</td></tr>`).join('')}</tbody></table>`, null],
  ['tableNumbers', 'plain four digits may be years or codes', `<table><thead><tr><th>Ad</th><th>Model</th></tr></thead><tbody>${[1998, 2004, 2011, 2026].map((n) => `<tr><td>Ürün</td><td>${n}</td></tr>`).join('')}</tbody></table>`, null],
  ['chartNames', 'a name that says nothing', '<svg width="400" height="200" role="img" aria-label="grafik"><text x="9" y="20">1</text><text x="9" y="60">2</text><text x="9" y="90">3</text></svg>', 'svg'],
  ['contrast', 'pale placeholder', '<style>input::placeholder{color:#bbb;opacity:1}</style><input aria-label="Ad" placeholder="Adınız">', 'placeholder'],
  ['contrast', 'the ground comes from the table row', '<table><tr style="background:#123"><td style="color:#fff">Seçili</td></tr></table>', null],
  ['contrast', 'dark text on a dark row', '<table><tr style="background:#123"><td style="color:#234">Seçili</td></tr></table>', 'Seçili'],
  ['fontMatch', 'a face that prints ₺ as another currency', '<style>@font-face{font-family:"PT Sans";src:local("Arial")}</style><p style="font-family:\'PT Sans\'">₺1.250</p>', 'rouble'],
  ['fontMatch', 'the same face without a price', '<style>@font-face{font-family:"PT Sans";src:local("Arial")}</style><p style="font-family:\'PT Sans\'">Fiyat sorun</p>', null],
  ...(() => {
    const low = '<style>@font-face{font-family:"Low";src:local("Arial");size-adjust:75%}p{font:20px Arial}i{font-family:Low;font-style:normal}</style>', line = (css, word = 'gece yarısı', p = '') => `${low}<p style="${p}">Hamuru <i style="${css}">${word}</i> yoğururuz.</p>`;
    return [['a second face with low letters in a line', line(''), 'font-size-adjust: 0.52'], ['the same face, adjusted', line('font-size-adjust:.519'), null], ['the same face, matched by capitals', line('font-size-adjust:cap-height .716'), null],
      ['a second face set smaller on purpose', line('font-size:14px'), null], ['a second face with capitals and digits only', line('', 'TR-2048'), null], ['a second face on a line of its own', line('display:block'), null]].map(([what, html, want]) => ['fontMatch', what, html, want]);
  })(),
  ['turkishCaps', 'uppercase on a page that says lang="tr"', '<p style="text-transform:uppercase">iptal edildi ğ</p>', null],
  ['aiStatTiles', 'figures in a section straight under body', `<section style="display:grid;grid-template-columns:repeat(4,1fr)">${['45+ Yıl', '30+ Çeşit', '12 Usta', '7 Şube'].map((t) => `<div style="height:110px"><b style="font-size:40px;display:block">${t.split(' ')[0]}</b>${t.split(' ')[1]}</div>`).join('')}</section>`, '4 equal figure tiles'],
  ['aiNav', 'a logo row above a link row', `<header><a href="/">Logo</a><div style="height:30px"></div><nav>${['Menü', 'Yerimiz', 'Rezervasyon'].map((t) => `<a href="/${t}">${t}</a> `).join('')}</nav></header>`, null],
  ['aiNav', 'links that break onto a second line', `<header><nav style="width:460px">${['Hakkımızda', 'Çalışma alanları', 'Rezervasyon', 'İletişim'].map((t) => `<a href="/${t}" style="display:inline-block;width:150px;line-height:40px">${t}</a> `).join('')}</nav></header>`, 'second line'],
  ['sampleData', 'a sample phone', '<p>Arayın: 0555 000 00 00</p>', 'sample phone'],
  ['sampleData', 'an exchange that does not exist', '<p>0262 000 41 17</p>', 'sample phone'], ['sampleData', 'an order number', '<p>Sipariş 5120002024, 250 000 TL</p>', null],
  ['sampleData', 'a value nobody filled in', '<p>Sayın {{ musteri.ad }}</p>', 'nobody filled in'],
  ['sampleData', 'a link to the developer', '<a href="http://localhost:3000/iletisim">İletişim</a>', "can't reach"],
  ['sampleData', 'real numbers, amounts and words', '<p>0232 445 10 00, 0532 418 27 63, 1.000.000 TL, 5000 00, örnek dairemizi gezin, info@firmaadi.com.tr</p><a href="https://ornekkoy.bel.tr">x</a>', null],
  ['shareCard', 'a page whose link arrives bare', '<h1>Bir</h1>', 'no og:image'],
  ['shareCard', 'a picture by a relative address', '<meta property="og:image" content="/og.jpg">', 'not a full https address'],
  ['shareCard', 'complete', '<meta property="og:image" content="https://ornek.com/og.jpg"><meta property="og:title" content="A"><meta name="description" content="B"><link rel="icon" href="data:,">', null],
  ['shareCard', 'an app screen needs none', '<h1>Panel</h1>', null, 'data-app'],
  ['document', 'a second state of the page waits hidden', '<meta name="viewport" content="width=device-width"><h1>Bir</h1><h1 hidden>İki</h1>', null],
  ['aiWhole', 'a page with every default', wholePage(true), 'slogan'], ['aiWhole', 'short and alike: names a paragraph, not the longer hint in a form', wholePage(true).replace('</main>', '<form><p>Mesaj hazır açılır burada. Siz gönderince bize ulaşır. Numara gizli kalır hep. Kimse görmez onu asla. Cevap aynı gün gelir. Akşam da bakarız ona. Pazar günü bakmayız ama. Yazmanız yeter bize sadece.</p></form></main>'), 'in "Elle topluyoruz'], ['aiWhole', 'four sections that open alike', wholePage(true), '4 sections in a row open alike'], ['aiWhole', 'the same length, said by somebody', wholePage(false), null],
  ['imageQuality', 'a small file drawn large', `<img alt="" src="${png(300, 200)}" style="width:900px;height:600px">`, '300 px wide file drawn at 900 px'],
  ['imageQuality', 'a small file filling a banner', `<img alt="" src="${png(300, 200)}" style="width:600px;height:100px;object-fit:cover">`, 'blurry'],
  ['imageQuality', 'squashed', `<img alt="" src="${png(300, 200)}" style="width:200px;height:200px">`, 'squashed'],
  ['imageQuality', 'cropped, not squashed', `<img alt="" src="${png(300, 200)}" style="width:200px;height:200px;object-fit:cover">`, null],
  ['imageQuality', 'srcset: sizes says 100vw, the file has the pixels', `<img alt="" srcset="${png(900, 600)} 900w" sizes="300px" style="width:800px;height:auto">`, null],
  ['imageQuality', 'srcset: the only file is too small', `<img alt="" srcset="${png(300, 200)} 300w" sizes="100vw" style="width:900px;height:auto">`, '300 px wide'],
  ['imageQuality', 'srcset without a space after the comma', `<img alt="" srcset="${png(30, 20)} 30w,${png(900, 600)} 900w" sizes="300px" style="width:800px;height:auto">`, null],
  ['imageQuality', 'a broken srcset does not stop the audit', `<img alt="" src="${png(300, 200)}" srcset="http://[ 2x" style="width:900px;height:600px">`, 'blurry'],
  ['imageQuality', 'a five-pixel stand-in while the photo loads', `<img alt="" src="${png(6, 4)}" style="width:900px;height:600px">`, null],
  ['imageQuality', 'a drawing has no pixels', `<img alt="" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='30' height='20'/%3E" style="width:600px;height:400px">`, null],
  ['imageQuality', 'a small file as a background', `<div style="width:900px;height:400px;background:url(${png(300, 200)}) center/cover"></div>`, 'blurry background, 300 px'],
  ['imageQuality', 'a small background tiled at its own size', `<div style="width:900px;height:400px;background:url(${png(300, 200)})"></div>`, null],
  ['imageQuality', 'a large enough background', `<div style="width:900px;height:400px;background:url(${png(1000, 600)}) center/cover"></div>`, null],
  ...[['transform:translateY(0)', 1], ['content-visibility:auto', 1], ['will-change:translate', 1], ['transform-style:preserve-3d', 1], ['container-type:inline-size', 0], ['display:contents;transform:translateY(1px)', 0]]
    .map(([css, traps]) => ['fixedInTransform', `a bar inside ${css}`, `<div style="${css}"><p>Boya</p><nav style="position:fixed;bottom:0">Sepete ekle</nav></div>`, traps ? 'nav "Sepete ekle" inside' : null]),
  ['fixedInTransform', 'a closed popover, a closed dialog, an open modal', '<div style="transform:translateY(0)"><p>Boya</p><div popover>Menü</div><dialog style="position:fixed">Kapalı</dialog><dialog id="m">Açık</dialog></div><script>m.showModal()</script>', null],
  ['fixedInTransform', 'a dialog opened with show()', '<div style="transform:translateY(0)"><dialog open style="position:fixed">Açık</dialog></div>', 'dialog "Açık" inside'],
  ['stickyStuck', 'a bar inside overflow: hidden', '<div style="overflow:hidden"><nav style="position:sticky;top:0;height:50px">Menü</nav><div style="height:3000px"></div></div>', 'held by'],
  ['stickyStuck', 'the same with overflow: clip', '<div style="overflow:clip"><nav style="position:sticky;top:0;height:50px">Menü</nav><div style="height:3000px"></div></div>', null],
  ['stickyStuck', 'overflow on body alone goes to the window', '<style>body{overflow-x:hidden}</style><nav style="position:sticky;top:0;height:50px">Menü</nav><div style="height:3000px"></div>', null],
  ['stickyStuck', 'overflow on html and body', '<style>html,body{overflow-x:hidden}</style><nav style="position:sticky;top:0;height:50px">Menü</nav><div style="height:3000px"></div>', 'held by body'],
  ['stickyStuck', 'a box that scrolls by itself', '<div style="overflow:auto;height:1200px"><p style="position:sticky;top:0">Başlık</p><div style="height:3000px"></div></div>', null],
  ['stickyStuck', 'a side column stretched by its grid', '<div style="display:grid;grid-template-columns:200px 1fr"><aside style="position:sticky;top:0"><p>Süzgeç</p></aside><div style="height:3000px"></div></div>', 'align-self'],
  ['stickyStuck', 'the same column with align-self: start', '<div style="display:grid;grid-template-columns:200px 1fr"><aside style="position:sticky;top:0;align-self:start"><p>Süzgeç</p></aside><div style="height:3000px"></div></div>', null],
  ['stickyStuck', 'a table header in a sideways scroller', '<div style="overflow-x:auto"><table><thead><tr><th style="position:sticky;top:0">Ad</th></tr></thead><tbody><tr><td style="height:3000px">Ürün</td></tr></tbody></table></div>', 'held by'],
  ['stickyStuck', 'a first column in a sideways scroller', '<div style="overflow-x:auto"><table><tr><th style="position:sticky;left:0">Ad</th><td style="height:3000px">Ürün</td></tr></table></div>', null],
  ['cutAlike', 'two bolts, one name on screen', `${cut}<ul><li class="c">Paslanmaz çelik imbus cıvata M8 x 40 mm</li><li class="c">Paslanmaz çelik imbus cıvata M8 x 50 mm</li></ul>`, '2 different texts'],
  ['cutAlike', 'the same after two lines', `${cut}<p class="l">Paslanmaz çelik imbus cıvata, silindir başlı, M8 x 40 mm</p><p class="l">Paslanmaz çelik imbus cıvata, silindir başlı, M8 x 50 mm</p>`, '2 different texts'],
  ['cutAlike', 'the size stays in a fixed tail', `${cut}<style>li{display:flex;width:180px}.c{flex:0 1 auto;min-width:0}</style><ul>${[40, 50].map((n) => `<li><span class="c">Paslanmaz çelik imbus cıvata</span><span>&nbsp;M8 x ${n}</span></li>`).join('')}</ul>`, null],
  ['cutAlike', 'cut, but still different', `${cut}<p class="c">Ayşe Yılmaz, Bahçelievler şubesi</p><p class="c">Mehmet Kaya, Bahçelievler şubesi</p>`, null],
  ['cutAlike', 'the same record listed twice', `${cut}<p class="c">Paslanmaz çelik imbus cıvata M8</p><p class="c">Paslanmaz çelik imbus cıvata M8</p>`, null],
  ['clampBroken', 'a clamp stretched by its grid row', `${cut}<div style="display:grid;grid-template-columns:140px 140px"><p class="l">Ekşi mayalı köy ekmeği taş fırında odun ateşiyle pişer ve bir hafta bayatlamadan kalır</p><div style="height:140px"></div></div>`, 'goes on under'],
  ['clampBroken', 'padding under the clamp', `${cut}<p class="l" style="padding-bottom:20px">Ekşi mayalı köy ekmeği taş fırında odun ateşiyle pişer ve bir hafta bayatlamadan kalır</p>`, 'goes on under'],
  ['clampBroken', 'a link after the cut', `${cut}<p class="l">Ekşi mayalı köy ekmeği taş fırında odun ateşiyle pişer ve bir hafta bayatlamadan kalır <a href="/a">Alerjenler</a></p>`, 'still takes Tab'],
  ['clampBroken', 'the clamp inside the padded, stretched box, the link after it', `${cut}<div style="display:grid;grid-template-columns:140px 140px"><div style="padding:20px 0"><p class="l">Ekşi mayalı köy ekmeği taş fırında odun ateşiyle pişer ve bir hafta bayatlamadan kalır</p><a href="/a">Alerjenler</a></div><div style="height:140px"></div></div>`, null],
  ['clampBroken', 'mixed sizes and a bold word on one line', `${cut}<p class="l"><b style="font-size:20px">Köy</b> ekmeği <small>taş</small> fırında <b>odun</b> ateşiyle pişer ve bir hafta kalır</p>`, null],
  ['clampBroken', 'short text in a stretched clamp', `${cut}<div style="display:grid;grid-template-columns:140px 140px"><p class="l">Köy ekmeği</p><div style="height:140px"></div></div>`, null],
  ['tableCut', 'a price column behind a box that hides it', '<div style="overflow:hidden;width:300px"><table style="min-width:640px;"><tr><td>Jant</td><td style="width:400px">2 gün</td><td>₺1.450</td></tr></table></div>', '₺1.450'],
  ['tableCut', 'the same in a box that scrolls', '<div style="overflow-x:auto;width:300px"><table style="min-width:640px;"><tr><td>Jant</td><td style="width:400px">2 gün</td><td>₺1.450</td></tr></table></div>', null],
  ['tableCut', 'a scroller inside a rounded card that clips', '<div style="overflow:hidden;width:300px"><div style="overflow-x:auto"><table style="min-width:640px;"><tr><td>Jant</td><td style="width:400px">2 gün</td><td>₺1.450</td></tr></table></div></div>', null],
  ['tableCut', 'a table that fits, and one moved by script', '<div style="overflow:hidden;width:700px"><table style="min-width:640px;"><tr><td>Jant</td><td style="width:400px">2 gün</td><td>₺1.450</td></tr></table></div><div style="overflow:hidden;width:300px"><table style="min-width:640px;transform:translateX(-40px)"><tr><td>Jant</td><td style="width:400px">2 gün</td><td>₺1.450</td></tr></table></div>', null],
  ['stickyStuck', 'no edge to stick to', '<nav style="position:sticky;height:50px">Menü</nav><div style="height:3000px"></div>', 'no top'],
  ['tabOrder', 'buttons turned round with row-reverse', '<div style="display:flex;flex-direction:row-reverse"><a href="/a">Devam et</a><a href="/b">Geri dön</a></div>', 'Tab goes back'],
  ['tabOrder', 'the same buttons in source order', '<div style="display:flex;justify-content:flex-end"><a href="/a">Devam et</a><a href="/b">Geri dön</a></div>', null],
  ['tabOrder', 'a block lifted above another with order', '<div style="display:grid"><p><a href="/a">Fiyat</a></p><p style="order:-1"><a href="/b">Resimler</a></p></div>', 'Tab goes up'],
  ['tabOrder', 'a lifted picture with nothing to press', '<div style="display:grid"><p><a href="/a">Fiyat</a></p><p style="order:-1">Resim</p></div>', null],
  ['tabOrder', 'columns filled from top to bottom', '<div style="display:grid;grid-auto-flow:column;grid-template-rows:auto auto"><a href="/0">Bağlantı 0</a><a href="/1">Bağlantı 1</a><a href="/2">Bağlantı 2</a><a href="/3">Bağlantı 3</a></div>', null],
  ['tabOrder', 'cards that wrap, the last one short', '<div style="display:flex;flex-wrap:wrap;width:320px;align-items:center"><a href="/0" style="width:100px;height:90px">Kart 0</a><a href="/1" style="width:100px;height:40px">Kart 1</a><a href="/2" style="width:100px;height:120px">Kart 2</a><a href="/3" style="width:100px;height:60px">Kart 3</a></div>', null],
  ['tabOrder', 'right to left, in its own order', '<div dir="rtl"><div style="display:flex"><a href="/a">Devam et</a><a href="/b">Geri dön</a></div></div>', null],
  ['tabOrder', 'a closing cross in the corner', '<div style="display:flex;position:relative"><a href="/a" style="margin-left:80px">Aç</a><button style="position:absolute;left:0;top:0">Kapat</button></div>', null],
  ['textAtEdge', 'a section whose padding wiped the wrapper\'s sides', '<style>body{margin:0}.wrap{padding-inline:20px}.fiyat{padding:48px 0}</style><section class="wrap fiyat"><h2>Fiyatlar</h2><p>Boya 1.450 TL</p></section>', '0px from the left edge (in section.wrap)'],
  ['textAtEdge', 'the same with padding-block', '<style>body{margin:0}.wrap{padding-inline:20px}.fiyat{padding-block:48px}</style><section class="wrap fiyat"><h2>Fiyatlar</h2><p>Boya 1.450 TL</p></section>', null],
  ['textAtEdge', 'right-aligned amounts', '<style>body{margin:0}</style><p style="text-align:right">1.450 TL</p>', 'from the right edge'],
  ['textAtEdge', 'a moving strip and a swipe strip', `<style>body{margin:0}.s{overflow:hidden}.s div{display:flex;width:max-content}.s span{width:300px}</style>${['hidden', 'auto'].map((o) => `<div class="s" style="overflow-x:${o}"><div>${'<span>Boya ve cila</span>'.repeat(9)}</div></div>`).join('')}`, null],
  ['textAtEdge', 'a swipe strip as wide as the screen, a card resting at its end', `<style>body{margin:0}</style><div style="display:flex;overflow-x:auto">${'<div style="flex:none;width:426px;text-align:right">Boya ve cila</div>'.repeat(6)}</div>`, null],
  ['textAtEdge', 'a giant word, a skip link, a picture', `<style>body{margin:0}.a{position:absolute;width:1px;height:1px;overflow:hidden}</style><a class="a" href="#x">İçeriğe geç</a><a href="#y" style="position:absolute;top:-50px;left:0">Menüye geç</a><p style="font-size:200px;margin:0">Boya</p><img alt="Atölye" src="${png(900, 600)}">`, null],
  ['jumpLinks', 'a menu link whose section was renamed', '<a href="#iletişim">İletişim</a><section id="iletisim">Adres</section>', 'there is "iletisim"'],
  ['jumpLinks', 'a menu link to a section nobody wrote', '<a href="#yorumlar">Yorumlar</a><p>Metin</p>', 'nothing on the page has id="yorumlar"'],
  ['jumpLinks', 'screens opened by a script in a file', '<a href="#telefon">Elif</a><a href="#sabah">Kadir Usta</a><a href="#kurye=murat">Murat</a><script src="data:text/javascript,1"></script>', null],
  ['jumpLinks', 'screens opened by the address, #odeme', '<a href="#odeme">Ödeme</a><a href="#bugun">Bugün</a><script>addEventListener("hashchange", () => {})</script>', null],
  ['jumpLinks', 'back to top, a router address, a tab, another page, a named anchor', '<a href="#">Başa dön</a><a href="#top">Yukarı</a><a href="#/sepet">Sepet</a><a href="#x" role="tab">Sekme</a><a href="https://ornek.com/fiyat#x">Fiyat</a><a href="#eski">Eski</a><a name="eski">Eski yer</a>', null],
  ['jumpLinks', 'a heading that lands under the fixed bar', '<style>header{position:fixed;inset:0 0 auto;height:80px;background:#fff}section{height:900px}</style><header><a href="#fiyat">Fiyatlar</a></header><section>Giriş</section><section id="fiyat"><h2>Fiyatlar</h2></section><section>Son</section>', 'lands under header'],
  ['jumpLinks', 'the same with scroll-padding', '<style>header{position:fixed;inset:0 0 auto;height:80px;background:#fff}section{height:900px}html{scroll-padding-top:96px}</style><header><a href="#fiyat">Fiyatlar</a></header><section>Giriş</section><section id="fiyat"><h2>Fiyatlar</h2></section><section>Son</section>', null],
  ['jumpLinks', 'the same with the margin on :target', '<style>header{position:fixed;inset:0 0 auto;height:80px;background:#fff}section{height:900px}:target{scroll-margin-top:96px}</style><header><a href="#fiyat">Fiyatlar</a></header><section>Giriş</section><section id="fiyat"><h2>Fiyatlar</h2></section><section>Son</section>', null],
  ['jumpLinks', 'a section with room of its own above the heading', '<style>header{position:fixed;inset:0 0 auto;height:80px;background:#fff}section{height:900px}section{padding-top:100px}</style><header><a href="#fiyat">Fiyatlar</a></header><section>Giriş</section><section id="fiyat"><h2>Fiyatlar</h2></section><section>Son</section>', null],
  ['jumpLinks', 'a target in a closed panel', '<style>header{position:fixed;inset:0 0 auto;height:80px;background:#fff}section{height:900px}</style><header><a href="#fiyat">Fiyatlar</a></header><section>Giriş</section><section id="fiyat" hidden><h2>Fiyatlar</h2></section><section>Son</section>', null],
  ['optionValues', 'words without value', '<select name="bolge" aria-label="Bölge"><option>Güney</option><option>Kuzey</option></select>', 'bolge'],
  ['optionValues', 'values, numbers, nothing sent, not translated', '<select name="a" aria-label="A"><option value="">Seçin</option><option value="g">Güney</option></select><select name="b" aria-label="B"><option>10</option><option>20</option></select><select aria-label="C"><option>Güney</option></select><select name="d" translate="no" aria-label="D"><option>Güney</option></select>', null],
  ...(() => {
    const loop = (css, to, more = '', time = '9s linear infinite') => `<style>@property --a{syntax:"<angle>";inherits:false;initial-value:0deg}@property --m{syntax:"<angle>";inherits:true;initial-value:0deg}@property --w{syntax:"<length>";inherits:false;initial-value:0px}@keyframes k{to{${to}}}.k{height:600px;background:linear-gradient(var(--a),#edc,#bcc);${css};animation:k ${time}}</style><div class="k">${more}</div>`;
    const kids = '<i>a</i>'.repeat(400), pos = 'background-position:400% 0';
    return [
      ['endlessPaint', 'a hero whose gradient drifts for ever', loop('background-size:400% 100%', pos), 'backgroundPosition'],
      ['endlessPaint', 'a hero whose gradient turns through a custom property', loop('', '--a:360deg'), '(--a)'],
      ['endlessPaint', 'an inherited property over many elements', loop('height:40px', '--m:360deg', kids), '400 elements inherit --m'],
      ['endlessPaint', 'the same property, not inherited', loop('height:40px', '--a:360deg', kids), null],
      ['endlessPaint', 'a button with a turning edge', loop('width:200px;height:48px', '--a:360deg'), null],
      ['endlessPaint', 'the layer moved with transform', loop('', 'transform:translateX(-50%)'), null],
      ['endlessPaint', 'once, not for ever', loop('', pos, '', '9s linear'), null],
      ['endlessPaint', 'a sprite that jumps in steps', loop('', pos, '', '9s steps(4) infinite'), null],
      ['layoutAnimations', 'a custom property that only paints', loop('', '--a:360deg'), null],
      ['layoutAnimations', 'a custom property that sets a width', loop('width:var(--w)', '--w:300px'), '--w'],
      ['layoutAnimations', 'a width', loop('', 'width:300px'), 'width'],
    ];
  })(),
  ['videoCaptions', 'a film with sound and no captions', '<video controls src="/tanitim.mp4"></video>', 'tanitim.mp4'],
  ['videoCaptions', 'a chapter list is no caption', '<video controls src="/tanitim.mp4"><track kind="chapters" src="data:text/vtt,WEBVTT"></video>', 'tanitim.mp4'],
  ['videoCaptions', 'captions, a muted film, a moving picture', '<video controls src="/a.mp4"><track kind="captions" srclang="tr" src="data:text/vtt,WEBVTT"></video><video controls muted src="/b.mp4"></video><video autoplay loop muted playsinline src="/c.mp4"></video>', null],
  ...(() => {
    const hide = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)', strip = (css) => `<div style="overflow-x:auto;${css}"><div style="display:flex;width:1600px"><a href="/a" style="flex:none;width:1500px">Boya</a><a href="/b"><i style="${hide}" class="gizli">Yeni</i>Cila</a></div></div>`;
    return [
      ['a hidden label that escapes a strip', strip(''), 'gizli'], ['the same strip, positioned', strip('position:relative'), null],
      ['a word wider than the screen', '<h1 style="font-size:90px">Afyonkarahisarlılaştıramadıklarımız</h1>', 'Afyonkarahisarl'],
      ['decoration drawn on ::after', '<style>.sus{position:relative}.sus::after{content:"";position:absolute;left:0;top:0;width:1700px;height:9px;background:red}</style><p class="sus">Metin</p>', '::after'],
      ['a plain box that is too wide', '<div class="genis" style="width:1700px">Metin</div>', 'genis'],
      ['a plain box beside a parked fixed drawer', '<div style="position:fixed;top:0;left:100%;width:300px" class="cekmece">Menü</div><div class="genis" style="width:1700px">Metin</div>', 'genis'],
      ['decoration turned and moved', '<style>.sus{position:relative}.sus::before{content:"";position:absolute;right:0;top:0;width:300px;height:300px;transform:translateX(50%) rotate(45deg);background:red}</style><p class="sus">Metin</p>', '::before'],
      ['decoration cut by its section', '<style>.sus{position:relative;overflow:clip}.sus::after{content:"";position:absolute;left:0;top:0;width:1700px;height:9px;background:red}</style><p class="sus">Metin</p>', null],
    ].map(([what, html, want]) => ['horizontalOverflow', what, html, want]);
  })(),
  ['aiNumberedEyebrows', 'unit numbers on an app screen', '<p style="font-size:12px;letter-spacing:.1em;text-transform:uppercase">01 — Vinç</p><h2>Vinç</h2>', null, 'data-app'],
];
let bad = 0, n = 0, now = 1280; const b = await browser(1280, 800);
try {
  for (const [check, what, html, want, attr = '', width = 1280] of cases) {
    if (!`${check} ${what}`.includes(only) || (safari && (width !== 1280 || otherwise.has(what)))) continue; n++;
    if (width !== now) await b.send('Emulation.setDeviceMetricsOverride', { width: now = width, height: 800, deviceScaleFactor: 1, mobile: false });
    const page = `<!doctype html><html ${attr} lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Durum</title></head><body style="font:16px system-ui;background:#fff">${html}</body></html>`;
    if (safari) await b.run(`document.open(); document.write(${JSON.stringify(page)}); document.close()`); else await b.send('Page.setDocumentContent', { frameId: (await b.send('Page.getFrameTree')).frameTree.frame.id, html: page }); await sleep(30);
    const r = await b.run(`eval(${JSON.stringify(src)})`), c = r?.checks?.[check], items = c && c.status !== 'pass' ? c.items : [];
    const ok = c && (want === null ? !items.length : items.some((i) => want.split('|').some((w) => i.includes(w))));
    if (!ok) { bad++; console.log(`FAIL ${check}: ${what}\n     got ${c ? JSON.stringify(items) : r?.error || 'no such check'}, want ${want ?? 'silence'}`); }
  }
} finally { b.close(); }
console.log(bad ? `${bad} of ${n} failed` : `all ${n} cases as expected`); process.exitCode = bad ? 1 : 0;
