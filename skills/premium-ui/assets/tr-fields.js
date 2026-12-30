// Turkish form fields: take what people type, tidy it on leaving the field, say exactly what is wrong.
//   <input data-tr="phone" type="text" inputmode="tel" autocomplete="tel">    phone · iban · tckn · vkn · date · money
// While typing nothing moves (masks break the caret, paste and autofill). The message goes into setCustomValidity, so the form
// code in references/component-craft.md ("Form flow") shows it. Each parser also runs on the server or in a test:
//   parse.money('1.249,9') → { value: 1249.9, text: '1.249,90' }   ·   parse.iban('TR12…') → { error: '…' }
// The checksums catch typing mistakes, they don't prove that a person, company or account exists. Ask for a T.C. kimlik no only
// when the law or the job needs it.
// Needs <script type="module"> (it exports); on a page opened by double-click browsers block module files: paste it into the tag.
const digits = (s) => s.replace(/\D/g, ''), sum = (a) => a.reduce((x, y) => x + y, 0);
const count = (n, need, what) => (n < need ? `${what} ${need} rakam olmalı, ${need - n} rakam eksik.` : `${what} ${need} rakam olmalı, ${n - need} rakam fazla.`);
export const parse = {
  phone(s) {
    if (/^\s*(\+|00)(?!\s*90)/.test(s)) { const d = digits(s).replace(/^00/, ''); return d.length > 7 && d.length < 16 ? { value: `+${d}`, text: s.trim().replace(/^00/, '+') } : { error: 'Ülke koduyla birlikte tam numarayı yazın.' }; }
    let d = digits(s); if (/^\s*(\+|00)/.test(s) || d.length === 12) d = d.replace(/^(00)?90/, ''); d = d.replace(/^0/, '');
    if (/^444\d{4}$/.test(d)) return { value: d, text: `444 ${d[3]} ${d.slice(4)}` }; // no area code, not dialled from abroad
    if (d.length !== 10) return { error: count(d.length, 10, 'Numara başındaki 0 olmadan') };
    if (!/^[2-58]/.test(d)) return { error: `Türkiye'de ${d.slice(0, 3)} ile başlayan numara yok.` };
    return { value: `+90${d}`, text: `0${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6, 8)} ${d.slice(8)}` };
  },
  iban(s) {
    const v = s.toUpperCase().replace(/İ/g, 'I').replace(/[^A-Z0-9]/g, ''), t = /^\d/.test(v) ? `TR${v}` : v;
    if (t.startsWith('TR') && t.length !== 26) return { error: `IBAN 26 karakter olmalı, ${t.length} yazdınız.` };
    if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(t)) return { error: 'IBAN iki harfle başlar, sonra rakamlar gelir.' };
    let r = 0; for (const c of t.slice(4) + t.slice(0, 4)) r = Number(`${r}${parseInt(c, 36)}`) % 97;
    return r === 1 ? { value: t, text: t.replace(/(.{4})(?=.)/g, '$1 ') } : { error: 'Bu IBAN tutmuyor, bir rakam yanlış olabilir.' };
  },
  tckn(s) {
    const v = digits(s), d = [...v].map(Number); if (d.length !== 11) return { error: count(d.length, 11, 'T.C. kimlik no') };
    const odd = d[0] + d[2] + d[4] + d[6] + d[8], even = d[1] + d[3] + d[5] + d[7];
    return d[0] && (((odd * 7 - even) % 10) + 10) % 10 === d[9] && sum(d.slice(0, 10)) % 10 === d[10] ? { value: v, text: v } : { error: 'Bu numara tutmuyor, bir rakam yanlış olabilir.' };
  },
  vkn(s) {
    const v = digits(s), d = [...v].map(Number); if (d.length !== 10) return { error: count(d.length, 10, 'Vergi no') };
    const t = sum(d.slice(0, 9).map((x, i) => { const k = (x + 9 - i) % 10; return k ? (k * 2 ** (9 - i)) % 9 || 9 : 0; }));
    return (10 - (t % 10)) % 10 === d[9] ? { value: v, text: v } : { error: 'Bu vergi no tutmuyor, bir rakam yanlış olabilir.' };
  },
  date(s) { // 28.12.2026, 28/12/26, 28 12 2026, 28122026 → value 2026-12-28
    const m = s.trim().match(/^(\d{1,2})[.\/\s-]+(\d{1,2})[.\/\s-]+(\d{4}|\d{2})$/) || s.trim().match(/^(\d{2})(\d{2})(\d{4})$/); if (!m) return { error: 'Gün, ay ve yıl yazın: 28.12.2026' };
    const [g, a] = [+m[1], +m[2]], now = new Date().getFullYear() % 100, y = m[3].length === 4 ? +m[3] : +m[3] + (+m[3] > now + 10 ? 1900 : 2000), p = (n) => String(n).padStart(2, '0');
    if (a < 1 || a > 12) return { error: `${a}. ay yok. Önce gün, sonra ay yazın.` };
    const last = new Date(Date.UTC(y, a, 0)).getUTCDate(); if (g < 1 || g > last) return { error: `${new Intl.DateTimeFormat('tr', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y, a - 1, 1)))} ${last} gün.` };
    return { value: `${y}-${p(a)}-${p(g)}`, text: `${p(g)}.${p(a)}.${y}` };
  },
  money(s) { // 1.249,90 · 1249.90 · 1,249.90 · 1.249 (thousands) → 1249.9
    let v = s.replace(/[₺\s]|TL|TRY/gi, ''); const c = v.lastIndexOf(','), n = v.lastIndexOf('.');
    if (c > -1 && n > -1) v = c > n ? v.replace(/\./g, '').replace(',', '.') : v.replace(/,/g, ''); // the later one is the decimal mark
    else if (c > -1) v = v.replace(',', '.'); else if (/^-?[1-9]\d{0,2}(\.\d{3})+$/.test(v)) v = v.replace(/\./g, '');
    if (!/^-?\d+(\.\d+)?$/.test(v)) return { error: 'Tutarı rakamla yazın: 1.249,90' };
    const value = Math.round(+v * 100) / 100; return { value, text: value.toLocaleString('tr', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) };
  },
};
export function setup(input) {
  const check = (tidy) => { const s = input.value; if (!s.trim()) { delete input.dataset.value; return input.setCustomValidity(''); } const r = parse[input.dataset.tr](s); input.setCustomValidity(r.error || ''); if (tidy && !r.error) { const same = input.value === input.defaultValue; input.value = r.text; if (same) input.defaultValue = r.text; } if (!r.error) input.dataset.value = r.value; else delete input.dataset.value; };
  input.addEventListener('change', () => check(true)); input.addEventListener('input', () => check(false)); input.form?.addEventListener('reset', () => setTimeout(check)); check(true);
}
if (typeof document !== 'undefined') document.querySelectorAll('input[data-tr]').forEach(setup);
