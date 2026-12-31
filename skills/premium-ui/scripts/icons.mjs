#!/usr/bin/env node
// The site's icon everywhere it is shown: browser tab, bookmark, phone home screen. One drawing in, all files and tags out.
//   node icons.mjs mark.svg|logo.png --ground "#f2c14e" [--ink "#3b1f0b"] [--name "Taş Fırın"] [--out icons]     --ink fills in for currentColor
// Writes favicon.ico (16, 32, 48), icon.svg, apple-touch-icon.png (180), icon-192.png, icon-512.png, icon-maskable.png, site.webmanifest,
// and look.png: the tab as it is, light and dark, and 16 px enlarged. Look at that one; a mark that is fine at 200 px is often mud at 16.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { browser, outDir } from './cdp.mjs';

const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf(`--${n}`); return i < 0 ? d : args.splice(i, 2)[1]; };
const ground = opt('ground', '#ffffff'), ink = opt('ink', '#111111'), name = opt('name', ''), out = opt('out', 'icons');
if (!args[0] || /^--?h/.test(args[0])) { console.error('node icons.mjs mark.svg --ground "#f2c14e" [--ink "#3b1f0b"] [--name "Taş Fırın"] [--out icons]'); process.exit(args[0] ? 0 : 2); }
const raw = readFileSync(args[0]), photo = raw.subarray(0, 4).toString('hex') === '89504e47' ? 'png' : raw[0] === 0xff && raw[1] === 0xd8 ? 'jpeg' : null; // a client's logo is often a picture
const jpegSize = () => { for (let i = 2; i < raw.length;) { const m = raw[i + 1]; if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [raw.readUInt16BE(i + 7), raw.readUInt16BE(i + 5)]; i += 2 + raw.readUInt16BE(i + 2); } return [0, 0]; };
const [rw, rh] = photo === 'png' ? [raw.readUInt32BE(16), raw.readUInt32BE(20)] : photo ? jpegSize() : [];
let mark = photo ? `<svg viewBox="0 0 ${rw} ${rh}"><image width="${rw}" height="${rh}" href="data:image/${photo};base64,${raw.toString('base64')}"/></svg>` : raw.toString('utf8').replace(/<\?xml[^>]*\?>|<!DOCTYPE[^>]*>|<!--[\s\S]*?-->/g, '').trim();
const box = mark.match(/viewBox="([^"]+)"/)?.[1]?.split(/[\s,]+/).map(Number);
if (!mark.startsWith('<svg') || !box) { console.error(`${args[0]}: an <svg> with a viewBox is needed`); process.exit(2); }
mark = mark.replace(/currentColor/g, ink); if (!/xmlns=/.test(mark)) mark = mark.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
const inner = (x, y, w) => mark.replace(/<svg([^>]*)>/, (_, a) => `<svg${a.replace(/\s(width|height|x|y)="[^"]*"/g, '')} x="${x}" y="${y}" width="${w}" height="${w}">`);
const tile = (part, corner) => { const w = 100 * part, at = (100 - w) / 2; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="${corner}" fill="${ground}"/>${inner(at, at, w)}</svg>`; };
let tab, phone, masked; // a phone rounds the corners itself; Android may cut a circle: the mark stays in the middle 80 %

outDir(out); const b = await browser(760, 300);
try {
  await b.go('data:text/html,<meta charset=utf-8><body>', 100);
  const draw = async (svg, px) => { const u = await b.run(`(async () => { const i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(${JSON.stringify(svg.replace('<svg ', '<svg width="PX" height="PX" ')).replaceAll('PX', px)}); await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: ${px}, height: ${px} }); c.getContext('2d').drawImage(i, 0, 0, ${px}, ${px}); return c.toDataURL('image/png'); })()`); if (!u) throw new Error('the drawing could not be read as a picture: is it valid XML, with nothing loaded from outside?'); return Buffer.from(u.split(',')[1], 'base64'); };
  // Empty room around the drawing is cut off, a mark must fill its tile: find the painted box, make it square.
  const painted = await b.run(`(async () => { const i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(${JSON.stringify(mark.replace(/<svg([^>]*)>/, (_, a) => `<svg${a.replace(/\s(width|height)="[^"]*"/g, '')} width="400" height="${Math.round(400 * box[3] / box[2])}">`))}); await i.decode(); const w = i.width, h = i.height, g = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d'); g.drawImage(i, 0, 0); const d = g.getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = -1, y1 = -1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 20) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); } return x1 < 0 ? null : [x0 / w, y0 / h, (x1 - x0) / w, (y1 - y0) / h]; })()`);
  if (!painted) throw new Error('the drawing is empty, or no valid picture: is it valid XML, with nothing loaded from outside?');
  const [bx, by, bw, bh] = [box[0] + painted[0] * box[2], box[1] + painted[1] * box[3], painted[2] * box[2], painted[3] * box[3]], side = Math.max(bw, bh); mark = mark.replace(/viewBox="[^"]+"/, `viewBox="${[bx - (side - bw) / 2, by - (side - bh) / 2, side, side].map((n) => +n.toFixed(2)).join(' ')}"`);
  tab = tile(.74, 18); phone = tile(.62, 0); masked = tile(.52, 0);
  const small = await Promise.all([16, 32, 48].map((px) => draw(tab, px)));
  const head = Buffer.alloc(6 + 16 * small.length); head.writeUInt16LE(1, 2); head.writeUInt16LE(small.length, 4); let at = head.length;
  small.forEach((p, i) => { const o = 6 + 16 * i; head[o] = head[o + 1] = [16, 32, 48][i]; head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6); head.writeUInt32LE(p.length, o + 8); head.writeUInt32LE(at, o + 12); at += p.length; });
  writeFileSync(join(out, 'favicon.ico'), Buffer.concat([head, ...small])); if (!photo) writeFileSync(join(out, 'icon.svg'), tab);
  for (const [file, svg, px] of [['apple-touch-icon.png', phone, 180], ['icon-192.png', tab, 192], ['icon-512.png', tab, 512], ['icon-maskable.png', masked, 512]]) writeFileSync(join(out, file), await draw(svg, px));
  writeFileSync(join(out, 'site.webmanifest'), JSON.stringify({ name: name || 'ADI', short_name: (name || 'ADI').slice(0, 12), icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }], background_color: ground, theme_color: ground, display: 'browser' }, null, 2));
  // What is left of it at 16 px: how many of its pixels are clearly mark or clearly ground, and whether the two can be told apart.
  const seen = await b.run(`(async () => { const i = new Image(); i.src = 'data:image/png;base64,${small[0].toString('base64')}'; await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: 16, height: 16 }), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0); const d = g.getImageData(3, 3, 10, 10).data;
    const rgb = (s) => { g.fillStyle = s; g.fillRect(0, 0, 1, 1); return [...g.getImageData(0, 0, 1, 1).data].slice(0, 3); }, G = rgb(${JSON.stringify(ground)}), far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); const px = Array.from({ length: 100 }, (_, k) => [...d.slice(k * 4, k * 4 + 3)]);
    const J = new Image(); J.src = 'data:image/png;base64,${(await draw(tab, 256)).toString('base64')}'; await J.decode(); const q = Object.assign(document.createElement('canvas'), { width: 256, height: 256 }).getContext('2d'); q.drawImage(J, 0, 0); const D = q.getImageData(33, 33, 190, 190).data; let most = 1; for (let k = 0; k < D.length; k += 4) most = Math.max(most, far([D[k], D[k + 1], D[k + 2]], G)); // the mark's own colour, from the large drawing: thin lines are an even grey at 16 px
    const L = (c) => c.map((v) => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((t, v, k) => t + v * [.2126, .7152, .0722][k], 0), top = px.reduce((a, p) => far(p, G) > far(a, G) ? p : a), [hi, lo] = [L(top), L(G)].sort((a, b) => b - a); return { mark: px.filter((p) => far(p, G) > most * .75).length, mud: px.filter((p) => far(p, G) > most * .25 && far(p, G) <= most * .75).length, contrast: (hi + .05) / (lo + .05) }; })()`);
  const pic = `data:image/png;base64,${small[0].toString('base64')}`, bar = (bg, fg) => `<div style="background:${bg};color:${fg};padding:14px;display:flex;gap:9px;align-items:center;font:13px system-ui;border-radius:8px"><img src="${pic}" width="16" height="16">${(name || 'Sayfanın adı').replace(/[<&]/g, '')}</div>`;
  await b.run(`document.body.style.cssText = 'margin:20px;display:grid;grid-template-columns:200px 150px 200px;gap:16px;background:#fff;align-items:center'; document.body.innerHTML = ${JSON.stringify(`<div style="display:grid;gap:10px">${bar('#fff;outline:1px solid #ccc', '#222')}${bar('#202124', '#eee')}</div><img src="${pic}" style="width:144px;image-rendering:pixelated"><img src="data:image/svg+xml,${encodeURIComponent(phone)}" style="width:144px;border-radius:32px">`)}`);
  await new Promise((r) => setTimeout(r, 300)); writeFileSync(join(out, 'look.png'), await b.shot());
  const notes = [];
  if (photo && Math.max(rw, rh) < 512) notes.push(`the picture is ${rw} × ${rh}: at 512 px it is blurred. Ask for the logo as SVG or larger`);
  if (!seen.mark && !seen.mud) notes.push('nothing of the mark is left at 16 px'); else if (seen.mud > seen.mark * 1.5) notes.push(`at 16 px it is mud: ${seen.mud} of 100 pixels are half mark, half ground, ${seen.mark} clearly mark. Fewer and thicker shapes, or one letter`);
  if (seen.contrast < 3) notes.push(`mark and ground are too close at 16 px (${seen.contrast.toFixed(1)}:1, 3 at least)`);
  if (!name) notes.push('--name is missing: site.webmanifest says "ADI"');
  // The page that will use them: an index.html up to three folders above. None found: the site's root.
  let base = '/'; for (let d = resolve(out), n = 0; n < 4; n++, d = dirname(d)) if (existsSync(join(d, 'index.html'))) { const r = relative(d, resolve(out)); base = r ? `${r.split(sep).join('/')}/` : ''; break; }
  console.log(`${out}/  look at look.png. The paths below fit ${base === '/' ? 'the site\'s root: put the files there, or change them' : 'the page beside this folder'}. Old icons and their <link> tags in the project go, or browsers keep the old one\n\n<link rel="icon" href="${base}favicon.ico" sizes="32x32">${photo ? `\n<link rel="icon" href="${base}icon-192.png" sizes="192x192">` : `\n<link rel="icon" href="${base}icon.svg" type="image/svg+xml">`}\n<link rel="apple-touch-icon" href="${base}apple-touch-icon.png">\n<link rel="manifest" href="${base}site.webmanifest">${notes.length ? `\n\n${notes.map((n) => `! ${n}`).join('\n')}` : ''}`);
} catch (e) { console.error(e.message); process.exitCode = 1; } finally { b.close(); }
