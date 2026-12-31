// A discount code: what it takes off, from which line, and if it doesn't work, the reason in words (recipes.md "A discount code").
// Whole kuruş. The server runs the same arithmetic; the page only shows it.
// c = { code: 'BAHAR10', percent: 10 | off: 5000, upTo?, min?, from?: Date, until?: Date, only?: ['cat'], onlyName?: 'nevresimler', notSale?: true }
// lines = [{ id, price, qty, cat?, sale?, gone? }] as in "Basket"

// "indirim10", "İNDİRİM10", " ındırım 10 ": one code. Phones write İ or ı where the code has I
export const plain = (s) => s.normalize('NFC').replace(/[\s-]/g, '').replace(/[İIı]/g, 'i').toLowerCase().replace(/[ğüşöç]/g, (x) => ({ ğ: 'g', ü: 'u', ş: 's', ö: 'o', ç: 'c' })[x]);

// The one place money is written: a face without ₺ gets  say.money = (k) => … + ' TL'
export const say = { money: (k) => '₺' + (k / 100).toLocaleString('tr', { minimumFractionDigits: k % 100 ? 2 : 0 }) };
const lira = (k) => say.money(k);
const day = (d) => new Intl.DateTimeFormat('tr', { day: 'numeric', month: 'long', weekday: 'long', timeZone: 'Europe/Istanbul' }).format(d);

export function discount(c, lines, now = new Date()) { // → { off, why, more, shares: { id: kuruş } }
  const no = (why, more = 0) => ({ off: 0, why, more, shares: {} }), here = lines.filter((l) => !l.gone), of = (ls) => ls.reduce((t, l) => t + l.price * l.qty, 0);
  if (c.from && now < c.from) return no(`Bu kod ${day(c.from)} günü başlıyor.`);
  if (c.until && now > c.until) return no(`Bu kodun son günü geçti: ${day(c.until)}.`);
  const fits = here.filter((l) => !c.only || c.only.includes(l.cat)), counts = fits.filter((l) => !(c.notSale && l.sale)), base = of(counts);
  if (here.length && !fits.length) return no(`Bu kod yalnızca ${c.onlyName} için, sepetinizde yok.`);
  if (fits.length && !counts.length) return no('Sepetinizdekiler zaten indirimde, bu kod üstüne eklenmiyor.');
  if (base < (c.min ?? 0)) return no(`${base < of(here) ? 'Kodun geçtiği ürünlerden ' : ''}${lira(c.min - base)} daha eklerseniz bu kod geçerli olur.`, c.min - base);
  const off = Math.min(c.percent ? Math.round(base * c.percent / 100) : c.off, c.upTo ?? Infinity, base);
  // Each line's share, for the day one of them comes back. Rounded along the running total, so the shares add up to the kuruş
  let run = 0, given = 0; const shares = {};
  for (const l of counts) { run += l.price * l.qty; const upTo = Math.round(off * run / base); shares[l.id] = upTo - given; given = upTo; }
  return { off, why: '', more: 0, shares };
}

// Code, delivery and "havalede yüzde 3" in one order, the same in the basket, the mail and on the server.
// shop = { ship: 8900, freeOver: 90000, freeOn: 'goods' | 'after' (is the limit looked at before or after the code?), payOn: 'goods' | 'all' (does the payment discount take from the delivery too?) }: the owner's three answers
// pay = { name: 'Havale indirimi', percent: 3 } or nothing
export function total(lines, shop, { code, pay, now } = {}) { // → { rows: [[what, kuruş]], total, toFree, why, paid: { id: kuruş really paid for the line } }
  const here = lines.filter((l) => !l.gone), goods = here.reduce((t, l) => t + l.price * l.qty, 0), d = code ? discount(code, lines, now) : { off: 0, why: '', shares: {} }, after = goods - d.off;
  const looked = shop.freeOn === 'after' ? after : goods, over = shop.freeOver ?? Infinity, ship = goods && looked < over ? shop.ship ?? 0 : 0;
  const onGoods = pay ? Math.round(after * pay.percent / 100) : 0, off = pay ? (shop.payOn === 'all' ? Math.round((after + ship) * pay.percent / 100) : onGoods) : 0;
  let run = 0, given = 0; const paid = {}; for (const l of here) { const left = l.price * l.qty - (d.shares[l.id] ?? 0); run += left; const upTo = after ? Math.round(onGoods * run / after) : 0; paid[l.id] = left - (upTo - given); given = upTo; }
  return { rows: [['Ürünler', goods], ...(d.off ? [[code.code, -d.off]] : []), ...(off ? [[pay.name, -off]] : []), ['Kargo', ship]], total: after - off + ship, toFree: ship && over < Infinity ? over - looked : 0, why: d.why, paid };
}

// Into boxes. room: how much a box takes; takes: { id: how much one of them needs } (six small or three large jars: room 6, large 2)
export function boxes(lines, room, takes = {}) { // → [{ items: { id: n }, free }], the last one tells what still fits
  const all = lines.filter((l) => !l.gone).flatMap((l) => Array(l.qty).fill(l.id)).sort((a, b) => (takes[b] ?? 1) - (takes[a] ?? 1)), out = [];
  for (const id of all) { const need = takes[id] ?? 1; if (need > room) throw new Error(`${id} fits into no box`); let b = out.find((x) => x.free >= need); if (!b) out.push(b = { items: {}, free: room }); b.items[id] = (b.items[id] ?? 0) + 1; b.free -= need; }
  return out;
}
