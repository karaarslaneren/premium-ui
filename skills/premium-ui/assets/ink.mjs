// premium-ui ink: drawing blocks for pictures made from the product (references/drawing.md).
// Pure functions, no dependencies: SVG strings in Node (prerender them) or in the browser. Copy what you need.
export const rng = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);   // same seed = same drawing
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const bump = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));

// 1. RIBBON: a line whose width carries the tone. pts = [[x, y, width], …]. Below `min` the line stops (tapered ends).
// Output is a filled outline in integer units (use a viewBox ×10), relative commands: about half the bytes of absolute decimals.
export function ribbon(pts, min = 0.25, k = 10) {
  let out = '', run = [];
  const flush = () => {
    if (run.length > 2) {
      const L = [], R = [];
      run.forEach(([x, y, w], i) => {
        const a = run[Math.max(0, i - 1)], b = run[Math.min(run.length - 1, i + 1)];
        const dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, h = (i === 0 || i === run.length - 1 ? 0 : w) / 2;
        L.push([x - (dy / m) * h, y + (dx / m) * h]); R.unshift([x + (dy / m) * h, y - (dx / m) * h]);
      });
      let px = 0, py = 0;
      [...L, ...R].forEach(([x, y], i) => { const X = Math.round(x * k), Y = Math.round(y * k); if (i && X === px && Y === py) return;
        out += i ? `${i === 1 ? 'l' : X - px < 0 ? '' : ' '}${X - px}${Y - py < 0 ? '' : ' '}${Y - py}` : `M${X} ${Y}`; px = X; py = Y; });
      out += 'z';
    }
    run = [];
  };
  for (const p of pts) p[2] > min ? run.push(p) : flush();
  flush(); return out;
}

// 2. ENGRAVED SOLID OF REVOLUTION: rings follow the form, tone sets their width.
// profile(t) → [radius, height] for t 0…1 (bottom → top); tone(nx, ny, nz, theta, h) → 0…1 = INK amount.
export function engraveSolid({ cx, cy, profile, tone, rings = 90, steps = 90, tilt = 0.24, pitch, gain = 0.92, min }) {
  const c = Math.sqrt(1 - tilt * tilt); let d = '';
  for (let i = 0; i <= rings; i++) {
    const t = i / rings, [r, h] = profile(t), [r2, h2] = profile(Math.min(1, t + 0.004)), [r1, h1] = profile(Math.max(0, t - 0.004));
    const dr = r2 - r1, dh = h2 - h1, m = Math.hypot(dr, dh) || 1, out = dh / m, up = -dr / m, p = pitch ?? ((profile(1)[1] - profile(0)[1]) * c) / rings, pts = [];
    for (let j = 0; j <= steps; j++) { const th = Math.PI * (j / steps), nx = -Math.cos(th) * out, nz = Math.sin(th) * out;
      pts.push([cx - r * Math.cos(th), cy - h * c + r * Math.sin(th) * tilt, p * gain * clamp(tone(nx, up, nz, th, h))]); }
    d += ribbon(pts, min ?? p * 0.1);
  }
  return d;
}

// Polished, hammered metal: a sharp highlight strip, a dark band next to it, a rim light. Returns LIGHT 0…1.
export function metal(nx, ny, nz, th, h, { hammer = 0.16, cell = 17, r = 150 } = {}) {
  const row = Math.round(h / (cell * 0.86)), a = (th * r) / cell + (row % 2) / 2, dx = a - Math.round(a), dy = h / (cell * 0.86) - row;
  const u = (Math.atan2(nx, nz) / Math.PI) * 2 + hammer * dx * (1 - 1.6 * dy * dy), v = ny - hammer * 0.9 * dy;
  return clamp(0.2 + 0.42 * clamp(-u * 0.7 + 0.35) + 0.95 * bump(u, -0.42, 0.13) - 0.3 * bump(u, -0.12, 0.14) + 0.45 * bump(u, 0.8, 0.1) + v * 0.5 - 0.25 * bump(u, 0.45, 0.25));
}

// 3. HALFTONE PLATE on Canvas 2D: one ink, one screen angle. tone(x, y) → 0…1 in CSS px.
export function halftone(ctx, { x0 = 0, y0 = 0, x1, y1, cell = 7, angle = 45, tone }) {
  const a = (angle * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), mx = (x0 + x1) / 2, my = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2 + cell, n = Math.ceil(R / cell);
  ctx.beginPath(); let dots = 0;
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
    const x = mx + (i * c - j * s) * cell, y = my + (i * s + j * c) * cell;
    if (x < x0 - cell || x > x1 + cell || y < y0 - cell || y > y1 + cell) continue;
    const t = clamp(tone(x, y)); if (t < 0.02) continue;
    const r = cell * (t < 0.785 ? Math.sqrt(t / Math.PI) : 0.5 + (t - 0.785) * 0.97);        // over 78 % the dots join
    ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, 6.2832);
    if (++dots % 400 === 0) { ctx.fill(); ctx.beginPath(); }                                   // short paths: one path with 20 000 arcs is many times slower
  }
  ctx.fill(); return dots;
}

// 4. SECTION HATCH: 45° lines clipped to a polygon by geometry (no clipPath, survives export/laser/print).
export function hatch(poly, gap = 3, deg = 45) {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), P = poly.map(([x, y]) => [x * c + y * s, -x * s + y * c]);
  const lo = Math.min(...P.map((p) => p[1])), hi = Math.max(...P.map((p) => p[1])); let d = '';
  for (let v = Math.ceil(lo / gap) * gap; v < hi; v += gap) { const xs = [];
    P.forEach(([x1, y1], i) => { const [x2, y2] = P[(i + 1) % P.length]; if (y1 <= v !== y2 <= v) xs.push(x1 + ((v - y1) / (y2 - y1)) * (x2 - x1)); });
    xs.sort((p, q) => p - q);
    for (let i = 0; i + 1 < xs.length; i += 2) d += `M${(xs[i] * c - v * s).toFixed(2)} ${(xs[i] * s + v * c).toFixed(2)}L${(xs[i + 1] * c - v * s).toFixed(2)} ${(xs[i + 1] * s + v * c).toFixed(2)}`;
  }
  return d;
}

// 5. DIMENSION (ISO 129): extension lines with a gap, 3:1 filled arrows, text above the line. dir 'h' | 'v'; from/to on the object, at = line position.
export function dim({ dir = 'h', a, b, from, fromB = from, at, text, fs = 5, cls = '' }) {
  const s = Math.sign(at - from) || 1, g = fs * 0.25, o = fs * 0.4, A = fs * 0.7, w = A / 6, out = b - a < A * 3.2, m = (a + b) / 2;
  const P = (u, v) => (dir === 'h' ? `${+u.toFixed(2)} ${+v.toFixed(2)}` : `${+v.toFixed(2)} ${+u.toFixed(2)}`), k = out ? -1 : 1;
  const arrow = (u, q) => `M${P(u, at)}L${P(u + q * A, at - w)}L${P(u + q * A, at + w)}z`;
  const tw = text.length * fs * 0.5, tx = out ? b + A * 1.6 + tw / 2 : m;
  const line = out ? `M${P(a - A * 2, at)}L${P(b + A * 1.6 + tw, at)}` : `M${P(a, at)}L${P(b, at)}`;
  const t = dir === 'h' ? `x="${tx.toFixed(2)}" y="${(at - fs * 0.32).toFixed(2)}"` : `transform="translate(${(at - fs * 0.32).toFixed(2)} ${tx.toFixed(2)}) rotate(-90)"`;
  return `<g class="dim ${cls}"><path class="thin" d="M${P(a, from + s * g)}L${P(a, at + s * o)}M${P(b, fromB + s * g)}L${P(b, at + s * o)}${line}"/><path class="fill" d="${arrow(a, k)}${arrow(b, -k)}"/><text ${t} font-size="${fs}" text-anchor="middle">${text}</text></g>`;
}

// 6. TURKISH CAPITALS LIKE WOOD TYPE (browser only).
// Set a block of Turkish capitals like wood type: every line fills the measure (width axis first, size second),
// and the lines sit as close as their real ink allows, so only marks that would collide (Ş Ç Ğ over İ Ö Ü Ğ) push a line down.
const cv = globalThis.document?.createElement('canvas').getContext('2d');
export function fitBlock(box, { min = 62, max = 125, gap = 0.05 } = {}) {
  const lines = [...box.children], W = box.clientWidth, cs = getComputedStyle(box); let prev = null, y = 0;
  const width = (el) => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect().width; };
  const rows = lines.map((el) => {
    el.style.cssText = 'display:block;width:max-content;position:absolute;left:0;white-space:nowrap;font-size:100px;line-height:1';
    let lo = min, hi = max; const at = (w) => { el.style.fontStretch = w + '%'; return width(el); };
    const target = box.dataset.size ? (W / box.dataset.size) * 100 : null;                    // wished size → wished width at 100 px
    for (let i = 0; i < 9; i++) { const mid = (lo + hi) / 2; at(mid) < (target ?? W) ? (lo = mid) : (hi = mid); }
    const fs = (100 * W) / at(+((lo + hi) / 2).toFixed(1)); el.style.fontSize = fs + 'px';
    return { el, fs, st: el.style.fontStretch };
  });
  for (const r of rows) {                                                                    // ink box of every letter, from the live layout
    cv.font = `${cs.fontWeight} ${r.fs}px ${cs.fontFamily}`; const node = r.el.firstChild, t = node.data; const L = r.el.getBoundingClientRect().left; r.ink = [];
    r.cap = cv.measureText('H').actualBoundingBoxAscent;
    for (let i = 0; i < t.length; i++) { const g = document.createRange(); g.setStart(node, i); g.setEnd(node, i + 1); const q = g.getBoundingClientRect(), m = cv.measureText(t[i]); r.ink.push({ x0: q.left - L, x1: q.right - L, up: m.actualBoundingBoxAscent, down: Math.max(0, m.actualBoundingBoxDescent) }); }
    const m = cv.measureText('H'), base = (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent + r.fs) / 2;      // baseline inside a line-height:1 box
    let b = Math.max(...r.ink.map((k) => k.up));
    if (prev) { b = 0; for (const p of prev.ink) for (const k of r.ink) if (p.x1 > k.x0 && k.x1 > p.x0) b = Math.max(b, p.down + k.up); b = prev.b + b + gap * r.fs; }
    r.b = b; r.el.style.top = b - base + 'px'; prev = r; y = b + Math.max(...r.ink.map((k) => k.down));
  }
  box.style.height = y + 'px'; return rows.map((r) => [r.el.textContent, r.st, Math.round(r.fs)]);
}

// 7. WOVEN GRID on Canvas 2D: one cell = one knot, stitch or tile. color(i, j) → '#rrggbb', or null for a gap (missing knot).
// shape: 'knot' (back of a rug, two lobes) · 'knit' (V stitch) · 'tile' (glazed, with grout). Give cell in device pixels.
// Two things keep it from looking like pixel art: `batch`, rows from slightly different dye lots, and `uneven`, each cell a shade off.
export function weave(ctx, { x = 0, y = 0, cols, rows, cell, color, shape = 'knot', batch = 1, uneven = 1, seed = 1 }) {
  const w = Math.ceil(cell), sprites = new Map(), hash = (i, j) => { let h = Math.imul(i + 911, 374761393) ^ Math.imul(j + 577, 668265263) ^ Math.imul(seed, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const mix = (hex, k) => `rgb(${[1, 3, 5].map((p) => { const v = parseInt(hex.slice(p, p + 2), 16); return Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k); }).join()})`;
  const sprite = (hex, lv) => {
    const key = hex + lv; if (sprites.has(key)) return sprites.get(key);
    const c = Object.assign(document.createElement('canvas'), { width: w, height: w }), g = c.getContext('2d'), d = (lv - 3) * 0.03;
    const fill = (top, mid, low) => { const gr = g.createLinearGradient(0, 0, 0, w); gr.addColorStop(0, mix(hex, top + d)); gr.addColorStop(0.45, mix(hex, mid + d)); gr.addColorStop(1, mix(hex, low + d)); return gr; };
    g.fillStyle = shape === 'tile' ? '#d9d4c7' : mix(hex, -0.42); g.fillRect(0, 0, w, w); // the shade between threads, or grout
    if (shape === 'tile') { g.fillStyle = fill(0.1, 0, -0.08); g.beginPath(); g.roundRect(w * 0.04, w * 0.04, w * 0.92, w * 0.92, w * 0.06); g.fill(); g.fillStyle = 'rgb(255 255 255 / .22)'; g.fillRect(w * 0.12, w * 0.1, w * 0.5, Math.max(1, w * 0.05)); }
    else for (const s of [0, 1]) {
      g.save(); g.fillStyle = fill(0.16, 0, -0.24);
      if (shape === 'knit') { g.translate(w * (s ? 0.73 : 0.27), w / 2); g.rotate(s ? 0.42 : -0.42); g.beginPath(); g.ellipse(0, 0, w * 0.2, w * 0.56, 0, 0, 7); g.fill(); }
      else { g.beginPath(); g.roundRect(w * (0.04 + s * 0.48), w * 0.05, w * 0.44, w * 0.86, w * 0.2); g.fill(); }
      g.restore();
    }
    sprites.set(key, c); return c;
  };
  for (let j = 0; j < rows; j++) {
    const lot = batch * (1.3 * Math.sin(j * 0.53 + seed) + 1.1 * Math.sin(j * 0.19 + 2));
    for (let i = 0; i < cols; i++) {
      const hex = color(i, j); if (!hex) continue;
      const lv = Math.max(0, Math.min(6, Math.round(3 + lot + (hash(i, j) - 0.5) * 2.4 * uneven)));
      ctx.drawImage(sprite(hex, lv), x + i * cell, y + j * cell, cell + 0.5, cell + 0.5); // the half pixel closes seams
    }
  }
}

// 8. RUG: w × h knots (both even), as an SVG string: one corner is worked out, the rest mirrored, as on a loom. ink: ground, dark, light, gold, green.
// A long rug repeats its medallion, it never stretches it. at(x, y, colour) → another colour or nothing: your own knots on top (a year, a price)
export function rug(w, h, { k = 8, ink = ['#a61e2e', '#1c2a57', '#eee4cc', '#d8992b', '#2c7a5f'], at = () => {}, id = 'rug', label = '' } = {}) {
  const [ground, dark, light, gold, green] = ink, W = w - 26, H = h - 26, nx = Math.max(1, Math.round(W / H / 1.3)), ny = Math.max(1, Math.round(H / W / 1.3)), two = (n) => Math.floor(n / 2) * 2;
  const knot = (x, y) => {
    const a = Math.min(x, w - 1 - x), b = Math.min(y, h - 1 - y), e = Math.min(a, b);
    if (e < 2 || e === 12) return e === 1 ? light : dark;
    if (e < 12) { const len = a < b ? h : w, n = Math.max(1, Math.round((len - 13) / 13)), p = (len - 13) / n, on = (a < b ? b : a) - 6, c = Math.min(Math.round(on / p), n) * p, d = Math.ceil(Math.abs(on - c) - .5) + Math.abs(e - 6); return d < 2 ? gold : d < 4 ? ground : d < 5 ? light : dark; } // stars from corner to corner
    const s = two(Math.abs((a - 13) % (W / nx) - W / nx / 2 + .5)) / (W / nx / 2 - 1) + two(Math.abs((b - 13) % (H / ny) - H / ny / 2 + .5)) / (H / ny / 2 - 1); // a slant is a staircase, two knots a step
    if (Math.min(W / nx, H / ny) < 30) return s < .4 ? gold : s < .7 ? dark : s < 1 ? light : ground; // few knots: fewer colours
    return s < .16 ? gold : s < .32 ? dark : s < .42 ? light : s < .64 ? green : s < .72 ? light : s < .96 ? ground : s < 1.04 ? gold : s < 1.1 ? dark : (a + b) % 8 || (a - b) % 8 ? ground : gold;
  };
  const runs = {}, row = Array(w); for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) { const c = knot(x, y); row[x] = at(x, y, c) || c; } for (let x = 0, s = 0; x < w; x++) if (row[x + 1] !== row[x] || x === w - 1) { (runs[row[x]] ??= []).push(`M${s * k} ${y * k}h${(x + 1 - s) * k}v${k}H${s * k}z`); s = x + 1; } }
  const dye = Array.from({ length: h }, (_, y) => [y, Math.sin(y * 1.7) + Math.sin(y * .37 + 2)]).filter(([, v]) => Math.abs(v) > .7).map(([y, v]) => `<path d="M0 ${y * k}h${w * k}v${k}H0z" fill="${v > 0 ? '#fff' : '#000'}" opacity="${(Math.abs(v) * .045).toFixed(3)}"/>`).join(''); // no two rows took the dye alike
  const tall = h > w, fringe = Array.from({ length: Math.floor(Math.min(w, h) * 1.5) }, (_, i) => { const u = ((i + .5) * k / 1.5).toFixed(1), d = (Math.sin(i * 2.3) * k * .4).toFixed(1); return tall ? `M${u} 0q${d} ${-k} 0 ${-k * 2}M${u} ${h * k}q${d} ${k} 0 ${k * 2}` : `M0 ${u}q${-k} ${d} ${-k * 2} 0M${w * k} ${u}q${k} ${d} ${k * 2} 0`; }).join(''); // the warp's ends: on the short sides
  return `<svg viewBox="${tall ? `0 ${-k * 2.2} ${w * k} ${k * (h + 4.4)}` : `${-k * 2.2} 0 ${k * (w + 4.4)} ${h * k}`}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><defs><pattern id="${id}" width="${k}" height="${k}" patternUnits="userSpaceOnUse"><path d="M0 ${k * .93}h${k}M${k * .93} 0v${k}" stroke="#000" stroke-opacity=".28" stroke-width="${k * .15}"/><path d="M${k * .12} ${k * .18}h${k * .62}" stroke="#fff" stroke-opacity=".16" stroke-width="${k * .18}"/></pattern></defs><path d="${fringe}" fill="none" stroke="${light}" stroke-width="${k * .25}"/>${Object.entries(runs).map(([c, d]) => `<path fill="${c}" d="${d.join('')}"/>`).join('')}${dye}<path d="M0 0h${w * k}v${h * k}H0z" fill="url(#${id})"/></svg>`;
}

// 9. CRATE of fruit from above. n: how many are really there, laid from the back; full: how many fit, so that a crate empties instead of shrinking. A kind of your own: K = { a: light, b: colour, c: shade, r: 1 (round) … .8, stem }
export const KINDS = {
  portakal: { a: '#ffb13d', b: '#ef7d11', c: '#a94a06', r: 1, dots: .5, stem: 'star' }, limon: { a: '#fff08a', b: '#f3cf1f', c: '#a8860a', r: .8, dots: .4, stem: 'tip' },
  elma: { a: '#f0705c', b: '#c4202a', c: '#6d0d18', r: 1, streak: '#f3b45a', stem: 'stalk' }, domates: { a: '#ff7a55', b: '#d92b1c', c: '#7f120d', r: 1.04, stem: 'calyx' }, incir: { a: '#8a6a9c', b: '#4b2d5e', c: '#221030', r: .92, streak: '#6f8f4f', stem: 'stalk' },
};
export function crate({ kind = 'portakal', n = 24, full = n, cols = 6, w = 480, id = 'kasa', seed = 3, label = '' } = {}) {
  const K = KINDS[kind] ?? kind, rnd = ((s) => () => (s = s * 16807 % 2147483647) / 2147483647)(seed), R = w / (cols * 2 + 1.6), rows = Math.ceil(Math.max(n, full, 1) / cols), H = R * (rows * 1.72 + 1.15), f = (x) => x.toFixed(1), out = [];
  for (let i = 0; i < n; i++) { const row = Math.floor(i / cols), odd = row % 2, x = R * 1.3 + (i % cols) * R * 2 + (odd ? R * .55 : 0) - (odd ? 0 : R * .1) + (rnd() - .5) * R * .16, y = R * 1.35 + row * R * 1.72 + (rnd() - .5) * R * .16, r = R * (.97 + rnd() * .09), turn = K.r < .95 ? (rnd() - .5) * 70 + (rnd() > .5 ? 180 : 0) : rnd() * 360, tilt = .1 + rnd() * .55, sx = x + Math.cos(turn) * r * tilt, sy = y + Math.sin(turn) * r * tilt;
    let s = `<ellipse cx="${f(x + r * .1)}" cy="${f(y + r * .22)}" rx="${f(r * 1.03)}" ry="${f(r * 1.0)}" fill="#1a0d04" opacity=".38"/><g transform="rotate(${f(turn)} ${f(x)} ${f(y)})"><ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r)}" ry="${f(r * K.r)}" fill="${K.b}"/>`;
    if (K.streak) for (let k = 0; k < 16; k++) { const a = rnd() * 6.28, l = r * (.45 + rnd() * .45); s += `<path d="M${f(x + Math.cos(a) * r * .15)} ${f(y + Math.sin(a) * r * .15 * K.r)}Q${f(x + Math.cos(a + .2) * l * .6)} ${f(y + Math.sin(a + .2) * l * .6 * K.r)} ${f(x + Math.cos(a) * l)} ${f(y + Math.sin(a) * l * K.r)}" stroke="${K.streak}" stroke-opacity="${f(.15 + rnd() * .35)}" stroke-width="${f(r * .05)}" fill="none"/>`; }
    if (K.dots) for (let k = 0; k < 26; k++) { const a = rnd() * 6.28, l = Math.sqrt(rnd()) * r * .92; s += `<circle cx="${f(x + Math.cos(a) * l)}" cy="${f(y + Math.sin(a) * l * K.r)}" r="${f(r * .022)}" fill="${K.c}" opacity="${K.dots * .6}"/>`; }
    if (K.stem === 'tip') s += `<ellipse cx="${f(x + r * 1.02)}" cy="${f(y)}" rx="${f(r * .14)}" ry="${f(r * .17)}" fill="${K.b}"/>`;
    s += `</g><ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r)}" ry="${f(r * K.r)}" fill="url(#${id})"${K.r < .95 ? ` transform="rotate(${f(turn % 180 > 90 ? turn - 180 : turn % 180)} ${f(x)} ${f(y)})"` : ''}/>`;
    if (K.stem === 'star') s += `<path d="${Array.from({ length: 5 }, (_, k) => `M${f(sx)} ${f(sy)}l${f(Math.cos(k * 1.257) * r * .11)} ${f(Math.sin(k * 1.257) * r * .11)}`).join('')}" stroke="#5f6d2a" stroke-width="${f(r * .07)}" stroke-linecap="round"/>`;
    if (K.stem === 'stalk') s += `<ellipse cx="${f(sx)}" cy="${f(sy)}" rx="${f(r * .2)}" ry="${f(r * .15)}" fill="${K.c}" opacity=".55"/><path d="M${f(sx)} ${f(sy)}q${f(r * .06)} ${f(-r * .2)} ${f(r * .2)} ${f(-r * .3)}" stroke="#4a3216" stroke-width="${f(r * .08)}" fill="none" stroke-linecap="round"/>`;
    if (K.stem === 'calyx') s += `<path d="${Array.from({ length: 6 }, (_, k) => { const a = k * 1.047 + turn, c = Math.cos(a), d = Math.sin(a); return `M${f(sx)} ${f(sy)}Q${f(sx + c * r * .25 - d * r * .09)} ${f(sy + d * r * .25 + c * r * .09)} ${f(sx + c * r * .48)} ${f(sy + d * r * .48)}Q${f(sx + c * r * .25 + d * r * .09)} ${f(sy + d * r * .25 - c * r * .09)} ${f(sx)} ${f(sy)}`; }).join('')}" fill="#3f7a2c"/>`;
    out.push(s); }
  const slat = (y, h) => `<rect x="0" y="${f(y)}" width="${w}" height="${f(h)}" fill="#c99a5b"/><path d="M0 ${f(y + h * .3)}q${w / 3} ${f(h * .16)} ${w} 0M0 ${f(y + h * .66)}q${w / 2} ${f(-h * .14)} ${w} ${f(h * .04)}" stroke="#8b5f2b" stroke-opacity=".45" fill="none"/><path d="M0 ${f(y + h)}h${w}" stroke="#5a3a15" stroke-width="2" stroke-opacity=".55"/>`;
  return `<svg viewBox="0 0 ${w} ${f(H + R * 1.1)}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><defs><radialGradient id="${id}" cx=".34" cy=".28" r=".82"><stop offset="0" stop-color="#fff" stop-opacity=".62"/><stop offset=".16" stop-color="${K.a}" stop-opacity=".55"/><stop offset=".5" stop-color="${K.b}" stop-opacity="0"/><stop offset=".82" stop-color="${K.c}" stop-opacity=".45"/><stop offset="1" stop-color="${K.c}" stop-opacity=".92"/></radialGradient></defs><rect width="${w}" height="${f(H)}" fill="#3a2410"/>${out.join('')}<path d="M0 0h${w}v${f(R * .35)}H0zM0 0h${f(R * .22)}v${f(H)}H0zM${f(w - R * .22)} 0h${f(R * .22)}v${f(H)}h${f(-R * .22)}z" fill="#a87a3f"/>${slat(H - R * .25, R * .6)}${slat(H + R * .45, R * .6)}</svg>`;
}
