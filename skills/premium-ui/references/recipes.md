# Recipes: page pieces that are easy to get wrong

Native-first code for pieces most sites need, each tested with a keyboard, on a
phone width and without extra libraries. Take the behaviour; the look comes from
the direction's tokens (`--surface`, `--control`, `--line`, `--muted`, `--accent`,
`--ring`, `--ease`). Read only the section you need.

More tested code lives beside its topic: select, form validation, row menu and
dialog in `component-craft.md`; full-screen phone menu and sticky buy bar in
`mobile.md`; draggable sheet, popover motion and line reveal in
`motion-catalog.md`; sticky table in `panel-patterns.md` §8.

## Booking: a day, then a time

Two radio groups, not a calendar with everything greyed out. Arrow keys, form
submit and "Saat, 14:30, radio" for screen readers come free.

```html
<fieldset class="days"><legend>Gün</legend>
  <label><input type="radio" name="gun" value="2026-12-30"><span>Çarşamba<b>30 Ara</b><small>4 boş saat</small></span></label>
  <label><input type="radio" name="gun" value="2026-12-31" disabled><span>Perşembe<b>31 Ara</b><small>Dolu</small></span></label> …
</fieldset>
<fieldset class="slots"><legend>Saat</legend><label><input type="radio" name="saat" value="14:30"><span>14:30</span></label> …</fieldset>
<style>
  .days { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(92px, 1fr); gap: 8px; overflow-x: auto; padding: 4px; margin-inline: -4px; } /* room for the focus ring */
  .slots { display: grid; grid-template-columns: repeat(auto-fill, minmax(88px, 1fr)); gap: 8px; }
  .days legend, .slots legend, .slots p { grid-column: 1 / -1; }
  .days label, .slots label { position: relative; }
  .days input, .slots input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; }
  .days span, .slots span { display: grid; place-items: center; min-height: 48px; padding: 8px; border: 1px solid var(--control); border-radius: 6px; }
  input:checked + span { background: var(--accent); color: var(--on-accent); }
  input:focus-visible + span { outline: 2px solid var(--ring); outline-offset: 2px; }
  input:disabled + span { border: 1px dashed var(--line); color: var(--muted); }
</style>
```

- Each day says how many times are free, and full days stay visible: "Dolu" tells
  more than a missing day. Open on the first day that has room.
- Group times with a `<p>` (Sabah, Öğleden sonra). None left: offer the next free day as a
  button, and the phone number.
- The button repeats the choice: "30 Aralık 14:30'a al". If someone took the slot
  meanwhile, keep the form and show the nearest free times.
- Far dates: a "Başka gün" field (`type="date"` with `min` / `max`) after the strip.

## Accordion (SSS, details)

Use it for answers people pick from, never to hide what everyone needs (price,
delivery, refund). Native: opens without JavaScript, state is announced, and a
search-result link to a phrase opens the answer it is in.

```html
<details name="kargo"><summary>İade nasıl yapılır?</summary><div class="body">…</div></details>
<style>
  summary { display: flex; justify-content: space-between; align-items: center; gap: 16px; min-height: 48px; cursor: pointer; list-style: none; }
  summary::-webkit-details-marker { display: none; }
  @media (prefers-reduced-motion: no-preference) { details[open] > .body { animation: answer 220ms var(--ease); } }
  @keyframes answer { from { opacity: 0; transform: translateY(-6px); } }
</style>
```

- A shared `name` keeps one open (Chrome 120, Safari 17.2, Firefox 130). Leave
  it out when readers compare answers, or when closing a long one above moves
  the question they just tapped.
- The box opens at once and only the content moves; never animate the height.
- Headings: `<summary><h3>…</h3></summary>`. The whole row is the target.

## Pricing

Three equal cards plus a comparison table say everything twice, and on a phone
the table shows one plan at a time. Make the table the page (1.890 px of phone
page became 963 in a test):

- **One variable** (seats, orders): one control and one price; name the plan it
  lands on. **Several:** plans as columns, with who it is for, price and
  button in the header.
- What every plan has goes in one sentence above; rows hold only differences,
  "Var / Yok" in words, and what happens at the limit ("SMS bitince").
- Highlight a plan by the reader's case ("2–6 koltuk"). "En popüler" only from
  real sales data.
- Beside the price: period, KDV (consumers see the price with KDV included),
  the yearly total if it is billed yearly, how to leave.
- Up to three columns fit a phone when the row's name sits above its values:

```css
@media (max-width: 760px) { /* keep role="table|row|rowheader|cell": display drops them in some browsers */
  .plans, .plans thead, .plans tbody { display: block; }
  .plans tr { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .plans tbody th { grid-column: 1 / -1; font-size: 14px; color: var(--muted); }
  .plans thead { position: sticky; top: 0; z-index: 1; background: var(--bg); } /* names and prices stay */
}
```

## Toast with undo

`toast('Sipariş #4821 arşivlendi', { action: 'Geri al', onAction: restore })`.
It never takes focus. When to use one: `craft-baseline.md` §5.

```html
<div id="toasts" role="status" popover="manual"></div>
<style>
  #toasts { inset: auto 0 calc(var(--bar, 0px) + env(safe-area-inset-bottom, 0px)); width: auto; margin: 0; border: 0; padding: 16px; background: none; overflow: visible;
    display: grid; justify-items: center; gap: 8px; pointer-events: none; }
  .toast { display: flex; gap: 12px; max-width: min(100%, 440px); pointer-events: auto; } /* + ground, ink, a 36px button */
</style>
<script>
  const toasts = document.getElementById('toasts');
  const settle = () => { // behind an open modal everything is inert, "Geri al" too: move inside it
    const home = [...document.querySelectorAll('dialog:modal')].at(-1) ?? document.body;
    if (toasts.parentNode !== home) home.append(toasts);
    if (!toasts.matches(':popover-open')) toasts.showPopover(); // top layer, no z-index
  };
  settle(); document.addEventListener('close', settle, true);
  function toast(text, { action, onAction, ms = action ? 10000 : 5000 } = {}) {
    const el = Object.assign(document.createElement('div'), { className: 'toast' });
    el.append(Object.assign(document.createElement('span'), { textContent: text }));
    if (action) el.append(Object.assign(document.createElement('button'), { type: 'button', textContent: action, onclick: () => { onAction(); el.remove(); } }));
    settle(); toasts.append(el);
    if (toasts.children.length > 3) toasts.firstElementChild.remove();
    let left = ms, since, timer;
    const run = () => { since = performance.now(); clearTimeout(timer); timer = setTimeout(() => el.remove(), left); };
    const hold = () => { clearTimeout(timer); left = Math.max(1500, left - (performance.now() - since)); };
    el.addEventListener('pointerenter', hold); el.addEventListener('focusin', hold);
    el.addEventListener('pointerleave', run); el.addEventListener('focusout', run); run();
  }
</script>
```
