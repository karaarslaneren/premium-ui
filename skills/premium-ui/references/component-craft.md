# Component scope: when the user wants one kind of element

"Sadece inputları güzelleştir", "butonlar premium olsun", "tablo tasarımı",
"form alanlarını yenile": the task is one component family, everywhere it
appears. Do exactly that, at the same level a full redesign would get.

## Rules of scope

- Touch only the requested family and what it needs (its tokens, wrapper,
  label/hint/error parts). No new sections or page reorganisation; suggest
  those in one line at most.
- Find every place the component appears (grep the component, the library
  import, raw `<input>`/`<button>` tags) and list them before changing
  anything. Change it **centrally**, at the right rung of the ladder below.
- Keep the project's existing colours, radius and fonts. Ask only if it has
  two conflicting styles.
- Instead of the proposal board show a **component board**
  (`assets/component-board.html`): 2–3 variants side by side, each with its
  complete state matrix, in the project's tokens. Ask which, then apply it.
- Then check the real pages that use it (`verify.js`, visual critique,
  keyboard), at desktop and mobile, light and dark.

## Where a change lives: the override ladder

Too low, and the same fix is copied across 30 pages. Too high, and the
project owns a fork that breaks on every upgrade. Start at the first rung
that can express the change, and climb only when it can't:

| Rung | Reach | Examples (more in `stacks/*.md` §1) |
| --- | --- | --- |
| 1. Theme settings | every component | shadcn `--primary` / `--radius`; PrimeVue `definePreset`; Flux `--color-accent` |
| 2. Raw tokens | whatever reads the variable | neutral scale, surface, border, ring, light and dark |
| 3. Component variant | one component, all its uses | shadcn `cva` in `button.tsx`; Nuxt UI `ui.button`; Vuetify `defaults.VBtn`; Flux `data-flux-*` selectors |
| 4. One instance | one usage | a class or prop, for a real one-off |
| 5. Project wrapper | where it is used | `AppButton` composes the library component; the library stays untouched |
| 6. Eject | the copied component | `php artisan flux:publish`, rewriting a shadcn file beyond its variants. Last resort: the project now maintains it |

- Read the component's documented props, slots and variants before
  writing anything; a prop that already exists beats any override.
  Never invent a prop or data attribute the library doesn't document.
- The same rung-4 override on three or more elements is a missing
  variant: move it up to rung 3.
- A rung-6 ejection needs the user's yes and a one-line reason.
- No `!important` and no selectors on generated class names: they break
  on the next library release. Target the stable attributes rung 3 names.
- Report which rung each change used.

Dense data goes in rows (table, list), not a grid of cards; cards are for
separate objects (widgets, plans). Status is a dot or a quiet text token.

## The state matrix (every variant shows all of them)

default · hover · focus-visible · active/pressed · filled/selected ·
disabled · read-only · invalid + message · valid/success (when the product
confirms values) · loading/pending · with leading/trailing adornment ·
small / default / large · dark mode · forced colors · longest real
Turkish label.

## Variants differ in kind

Three colour swaps of one input are one variant. Vary on these axes:

- **Container:** outlined · filled (tinted surface) · underline only ·
  inset (sunken) · borderless in a grouped card.
- **Label:** above (default, most usable) · floating inside · inline left
  (dense settings forms) · hidden label + visible placeholder only for
  search (still `aria-label`).
- **Focus:** ring with offset · border colour + soft glow · underline that
  draws from the left · surface lightens.
- **Density:** 48 px comfortable · 44 default · 36–40 compact (tables and
  toolbars only).

## Text input recipe

- Horizontal padding 12–16 px; 16 px font on mobile (smaller zooms iOS). Border in `--control` (3:1), not
  the divider colour (`craft-baseline.md` §1).
- The placeholder is text: 4.5:1 on the field, in `--muted`, `opacity: 1`.
  Paler reads as empty but hides the hint; the value differs by being darker.
- **Label** always visible, above, 13–14 px medium, 6–8 px from the field and
  ≥ 20 px from the previous one, so it clearly belongs. Mark the rarer kind:
  "(isteğe bağlı)" when most fields are required.
- **Width is a hint:** size the field to its answer (posta kodu
  ≈ 8ch, CVC ≈ 6ch, il/ilçe half, e-mail full).
- **Hint** below, muted. Keep it when an error appears if it states the
  format; the error goes under it. `aria-describedby="x-hint x-err"`.
- **Error:** border + icon + message, never colour alone.
- Placeholder is an example ("ornek@firma.com"), never the label or a rule
  the user must remember, at 4.5:1 (it is text).
- **Adornments:** unit (₺, %, +90) or icon inside the field; clear, reveal
  password ("Şifreyi göster"), spinner while checking; each ≥ 24 px with a label.
  Focus style goes on the wrapper with `:focus-within`.
- **Keyboard and autofill:** correct `type`, `inputmode`, `name` and
  `autocomplete` (`email`, `tel`, `name`, `street-address`, `address-level1`
  = il, `address-level2` = ilçe, `postal-code`, `one-time-code`,
  `current-password`, `new-password`, `cc-number`, `cc-exp`, `cc-csc`).
  Style `:autofill`, or the browser's tint breaks the palette.
- `type="number"` only for small quantities. Card, TCKN, codes and money use
  `type="text"` + `inputmode="numeric"` / `"decimal"`: number fields drop
  leading zeros and mishandle "1.249,90".
- **Accept, then tidy:** take any spacing, `0555…` or `+90 555…`; format on
  blur (`+90 5xx xxx xx xx`, IBAN `TR` + groups of four, `GG.AA.YYYY`).
  Never block paste. Live masks break the caret and autofill.
- Show a count when there is a limit (`32/160`). Textareas grow: `field-sizing: content; min-height: 3lh; max-height: 12lh`
  (all engines since June 2026).

## Form flow

- Ask only for what someone uses. One column; pair only true pairs
  (il/ilçe, tarih/CVC). Easy fields first.
- **Validate late, forgive early:** first check when the user *leaves* a
  filled field, then on every keystroke until it is fixed.
- **Submit stays enabled.** A grey button can't say what is missing. On
  submit check everything, show every error, move focus to the first invalid
  field; if the form is longer than a screen, focus a summary on top
  instead ("2 alan eksik", each a link to its field). Over four, list the
  sections ("Teslimat adresi: 4"), or on a phone the list is all they see.

```js
form.noValidate = true;                        // our messages, same rules (required, pattern, type)
const check = (el) => {
  if (!el.willValidate) return true;
  const ok = el.validity.valid, err = document.getElementById(`${el.id}-err`);
  el.setAttribute('aria-invalid', String(!ok));
  if (err) err.textContent = ok ? '' : messageFor(el);
  return ok;
};
form.addEventListener('focusout', (e) => { if (e.target.value) check(e.target); });
form.addEventListener('input', (e) => { if (e.target.getAttribute('aria-invalid') === 'true') check(e.target); });
form.addEventListener('submit', (e) => {
  const bad = [...form.querySelectorAll('input, select, textarea')].filter((el) => !check(el));
  if (bad.length) { e.preventDefault(); bad[0].focus(); }
});
```

- **While sending:** spinner + "Kaydediliyor…", second press ignored with
  `aria-disabled` (native `disabled` can drop focus). On failure keep every value, passwords included, and put the
  message by the button. Server errors go to their field.
- **After:** say what happens next, not only "gönderildi"; settings show
  "Kaydedildi · 14:02". Warn before leaving with unsaved changes.
- **Steps** only for distinct topics or > 8 fields: named ("Adres · Kargo ·
  Ödeme"), validated one by one, Back keeps answers, review before paying.
- **Checkout:** guest purchase first; full total before payment; "Fatura
  adresim aynı" ticked; "Kurumsal fatura" reveals VKN and vergi dairesi; the
  pay button carries the amount ("₺1.249,90 öde"); consents never pre-ticked.
  The order summary sits beside the form; on a phone it folds into one row
  above it (`<details>`: "Sipariş özeti, 2 ürün" and the total), so the first
  field stays on the first screen.

## Choosing the control

| Question | Control |
| --- | --- |
| On/off, applies at once | Switch |
| On/off, applies on save; consent | Checkbox |
| One of 2–5, worth comparing | Radio, or radio cards when each needs a sentence |
| One of 2–5 short views or modes | Segmented control |
| One of ~6–15 known values | Native `<select>` |
| One of many, or searchable | Combobox (type to filter) |
| Several of many | Checkbox list with search; chosen ones as removable chips |
| Approximate value | Slider + a number field for the exact one |
| A known date (birth) / a near date (booking) | Typed `GG.AA.YYYY` / calendar plus typed |

- **Select / combobox:** a native `<select>` styled like the input is the safe
  base (OS picker, keyboard for free). The second block also styles its open menu
  (Chrome 135, Safari 27; Firefox keeps the system one). Arrow keys, typing "ü"
  for Üsküdar and Enter keep working:

  ```css
  select { appearance: none; width: 100%; padding: 0 40px 0 14px; font: inherit; color: inherit; border: 1px solid var(--control);
    background: var(--surface) no-repeat right 14px center / 12px url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8' fill='none' stroke='%23808a8f' stroke-width='1.75'%3E%3Cpath d='m1 1.5 5 5 5-5'/%3E%3C/svg%3E"); }
  @supports (appearance: base-select) and selector(::picker(select)) {
    select, ::picker(select) { appearance: base-select; }
    select { align-items: center; }
    select::picker-icon { display: none; }              /* the arrow above stays */
    ::picker(select) { box-sizing: border-box; width: anchor-size(width); max-height: min(360px, 60dvh); margin-block: 6px;
      padding: 4px; border: 1px solid var(--line); border-radius: 8px; background: var(--overlay); color: var(--ink); }
    option { min-height: 40px; padding: 6px 10px; white-space: normal; align-items: center; }
    option:hover, option:focus-visible { background: var(--sunk); outline: none; }
    option::checkmark { order: 1; margin-inline-start: auto; }
  }
  ```

  Without `anchor-size(width)` and `white-space: normal` one long option pushes
  the menu and its ticks off a phone screen. A custom combobox comes from the project's
  library (arrows, Enter, Esc, type-ahead), never by hand. Fold Turkish when filtering,
  so "ISTANBUL" and "sisli" find İstanbul and Şişli:
  `s.toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ı', 'i')`.
- **Checkbox / radio / switch:** draw on the native input (`appearance:
  none`), label and box one target ≥ 24 px, groups in `<fieldset><legend>`,
  check draws in ≤ 200 ms. A switch has one fixed label for its "on" state.
- **OTP:** one input with `autocomplete="one-time-code"` drawn as boxes beats
  six inputs: paste, autofill and Backspace just work.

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

## Overlays: native first

| Need | Element |
| --- | --- |
| Name of an icon button | Tooltip: on hover *and* focus, text only, never the only source |
| Actions on an object, a few controls | `popover` with plain buttons; `role="menu"` only with full arrow-key support |
| Decision that blocks the page | `<dialog>` + `showModal()` |
| Long task or detail beside a list | Side sheet (a `<dialog>`), or its own page if it needs a URL |
| Result of an action | Toast |

```html
<button popovertarget="row-menu">İşlemler</button>
<div id="row-menu" popover>…</div>
<style>
  @supports (position-area: block-end) {
    #row-menu { position-anchor: auto; position-area: block-end span-inline-end; width: max-content;
                position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline; margin-block: 6px; }
  }
</style>
```

- The button is the anchor automatically. `popover` works in all engines
  since Jan 2025; `position-area` needs Chrome 129, Safari 26, Firefox 147.
  `width: max-content` matters at the screen edge, where row menus live: without
  it the menu squeezes and wraps instead of flipping to the other side.
  Without `position-area` the popover opens centred: usable, or use the project's
  floating library.
- `<button commandfor="id" command="show-modal">` opens a dialog without a
  script, `request-close` closes it (Chrome 139, Firefox 144, Safari 26.2).
- `showModal()` gives the focus trap, inert page, Esc and top layer. You add:
  a title tied with `aria-labelledby`, `autofocus` on the first useful control
  (the safe button if destructive), a visible close button, scroll lock
  (`html:has(dialog:modal) { overflow: hidden }`, `scrollbar-gutter: stable` on `html`),
  `overscroll-behavior: contain`, `max-height: 85dvh` with only the body
  scrolling, scrim 40–60 %. Check that focus returns to the trigger.
- `closedby="any"` (outside click closes; all engines only since Dec 2026) is
  for harmless dialogs; with typed input, ask before closing. No dialog
  on top of a dialog.
- **Toasts:** a `role="status"` container present from load; 5 s, ≥ 10 s with
  an action, paused on hover/focus. Errors that need a fix stay inline instead. While a modal is open
  the page behind it is inert, so show the message inside the dialog.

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

## Buttons, tables, cards (same method, short)

- **Buttons:** primary / secondary / ghost / destructive / icon-only, told
  apart by weight (fill, ring, text) before colour; height matches inputs;
  pressed = `scale(.98)`; ghost buttons use the surface's ink (pitfalls).
  `<a>` goes somewhere, `<button>` does something. Loading without a width
  jump: label and spinner share one grid cell, label at `opacity: 0`.
- **Tables:** sticky header, row hover, zebra or dividers (not both),
  numeric columns right-aligned tabular with the header aligned the same way,
  key fact first, row actions on hover *and* focus *and* a menu for touch,
  empty/loading/error rows. More in `panel-patterns.md`.
- **Cards:** one job per card. Whole card clickable: one real link whose
  `::after { position: absolute; inset: 0 }` covers it (other buttons get
  `position: relative; z-index: 1`), ring on the card via
  `:has(a:focus-visible)`; hover lifts 2–4 px with the next elevation.

## Report

List what was changed and where (`components/ui/input.tsx` + the theme
token), how many usages it covers, and anything left out (e.g. "3 eski
form `<input>` doğrudan stilli, ortak bileşene taşınmadı").

## Material option: nested enclosure

Only when the direction calls for machined depth (hardware, precision
tools), on one component family per page: the card or media frame sits in an
outer shell with 6 px padding, `--ink` at 4 % and `--ring-1`; radii are
concentric (28 → 22), and the core gets a 1 px inner top highlight.

## Material option: lit dark surfaces

For dark directions. On a near-black page, drop shadows disappear; edges
come from light instead:

```css
.surface { background: #111; box-shadow: inset 0 1px 0 rgb(255 255 255 / .06), inset 0 0 0 1px rgb(255 255 255 / .04); }
.btn-lit { background: #1d1d1d; border-radius: 999px;
           box-shadow: inset 0 1px 1px rgb(255 255 255 / .16), inset 0 -14px 24px -16px rgb(255 255 255 / .16); }
```

Build the page from several near-black steps (page < section < card <
control: the dark ladder in `craft-baseline.md` §1), not one black and one
grey. Check muted text on every step (`verify.js`).
