// A discount code: what it takes off, from which line, and if it doesn't work, the reason in words (recipes.md "A discount code").
// Whole kuruş. The server runs the same arithmetic; the page only shows it.
// c = { code: 'BAHAR10', percent: 10 | off: 5000, upTo?, min?, from?: Date, until?: Date, only?: ['cat'], onlyName?: 'nevresimler', notSale?: true }
// lines = [{ id, price, qty, cat?, sale?, gone? }] as in "Basket"

// "indirim10", "İNDİRİM10", " ındırım 10 ": one code. Phones write İ or ı where the code has I
export const plain = (s) => s.normalize('NFC').replace(/[\s-]/g, '').replace(/[İIı]/g, 'i').toLowerCase().replace(/[ğüşöç]/g, (x) => ({ ğ: 'g', ü: 'u', ş: 's', ö: 'o', ç: 'c' })[x]);

const lira = (k) => '₺' + (k / 100).toLocaleString('tr', { minimumFractionDigits: k % 100 ? 2 : 0 });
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
