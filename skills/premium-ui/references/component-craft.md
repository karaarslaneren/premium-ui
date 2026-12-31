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

**States combine.** An invalid field gets focus the moment the form fails, and a
read-only one is still in the Tab order. If error and focus both paint the same
edge, the later rule hides the other: keep the error on the border and focus as
an outline outside it.

## Variants differ in kind

Three colour swaps of one input are one variant. Vary on these axes:

- **Container:** outlined · filled (tinted surface) · underline only ·
  inset (sunken) · borderless in a grouped card.
- **Label:** above (default, most usable) · floating inside · inline left
  (dense settings forms) · hidden label + visible placeholder only for
  search (still `aria-label`).
- **Focus:** ring with offset · border colour + soft glow · underline that
  draws from the left · surface lightens.
- **Density:** 48 px comfortable · 44 default · 36–40 compact (mouse only, `@media (pointer: fine)`; tables and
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
- **Not a word? Tell the keyboard.** Codes, plates, serial and tracking numbers, user names, IBAN, and a search over people's names:
  `autocorrect="off" spellcheck="false"` (every engine since Sep 2026; on the `<form>` it counts for all its fields). `autocapitalize="characters"` for a
  plate or code; a Turkish keyboard then writes İ, so compare codes folded (`plain()` in `assets/coupon.js`). Leave it on where sentences are written.
- **The filled-in look:** Chrome paints fields it filled pale blue with black text, `!important`, so
  `background` and `color` lose; without `color-scheme: dark` that is a row of white boxes on a dark
  form. Cover it from inside:

  ```css
  :is(input, select, textarea):is(:autofill, :-webkit-autofill) {
    --fill: inset 0 0 0 100vmax var(--surface); box-shadow: var(--fill);
    -webkit-text-fill-color: var(--ink); caret-color: var(--ink);
  }
  /* only if focus is a shadow: the rule above wipes it, so repeat it (an outline survives) */
  :is(input, select, textarea):is(:autofill, :-webkit-autofill):focus-visible { box-shadow: var(--fill), 0 0 0 3px var(--accent); }
  ```

  A filled field's `input` event has no `inputType`, so code that reads it must allow for that.
  Look once with a saved address in Chrome, light and dark.
- `type="number"` only for small quantities. Card, TCKN, codes and money use
  `type="text"` + `inputmode="numeric"` / `"decimal"`: number fields drop
  leading zeros and mishandle "1.249,90".
- **Accept, then tidy:** take any spacing, `0555…` or `+90 555…`; format on
  blur (`+90 5xx xxx xx xx`, IBAN `TR` + groups of four, `GG.AA.YYYY`).
  Never block paste. Live masks break the caret and autofill. For Turkish forms
  `assets/tr-fields.js` does it: phone, IBAN, T.C. kimlik, vergi no, date and money, with
  checksums and messages that name the mistake. E-mail (`data-tr="email"`): a quote sent to "gmial.com" is lost and nobody
  hears of it, so it asks "Şunu mu demek istediniz: ayse@gmail.com" and never corrects by itself: ymail.com is real.
- Show a count when there is a limit (`32/160`). Textareas grow: `field-sizing: content; min-height: 3lh; max-height: 12lh`
  (all engines since June 2026).

## Form flow

- Ask only for what someone uses. One column; pair only true pairs
  (il/ilçe, tarih/CVC). Easy fields first.
- **Validate late, forgive early:** first check when the user *leaves* a
  filled field, then on every keystroke until it is fixed.
  Colour it with `:is([aria-invalid=true], :user-invalid)`, never `:invalid`: that one paints every
  required field red before anyone has typed. `:user-invalid` keeps this same timing without a script
  (all engines since late 2023; tried in Chrome and Safari's engine), but stays silent on a wrong
  value the server sent back: print `aria-invalid="true"` and the message there yourself.
- **Submit stays enabled.** A grey button can't say what is missing. On
  submit check everything, show every error, move focus to the first invalid
  field; if the form is longer than a screen, focus a summary on top
  instead ("2 alan eksik", each a link to its field). Over four, list the
  sections ("Teslimat adresi: 4"), or on a phone the list is all they see.

```js
form.noValidate = true;                        // our messages, same rules (required, pattern, type)
const messageFor = (el) => {                   // what to do, not what is wrong; data-err="…" on a field wins
  const v = el.validity, n = (x) => (+x).toLocaleString('tr');
  if (el.dataset.err) return el.dataset.err; if (v.customError) return el.validationMessage; // tr-fields.js, your own rules
  if (v.valueMissing) return el.type === 'checkbox' ? 'Devam etmek için işaretleyin' : el.type === 'radio' || el.tagName === 'SELECT' ? 'Birini seçin' : 'Burası boş kaldı';
  if (v.typeMismatch) return el.type === 'email' ? 'ad@ornek.com gibi yazın' : 'https:// ile başlayan adresi yazın';
  if (v.tooShort) return `En az ${el.minLength} karakter, şu an ${el.value.length}`; if (v.badInput) return 'Yalnızca rakam yazın';
  if (v.rangeUnderflow) return /date|time|month/.test(el.type) ? 'Daha ileri bir tarih seçin' : `En az ${n(el.min)}`;
  if (v.rangeOverflow) return /date|time|month/.test(el.type) ? 'Daha önceki bir tarih seçin' : `En çok ${n(el.max)}`;
  return el.title || 'Örnekteki gibi yazın';   // pattern: put the example in title and beside the field
};
const check = (el) => {
  if (!el.willValidate) return true;
  const ok = el.validity.valid, err = document.getElementById(`${el.id}-err`);
  el.setAttribute('aria-invalid', String(!ok));
  if (err) err.textContent = ok ? '' : messageFor(el);
  return ok;
};
let held = false;                              // is a finger or the mouse button down?
for (const t of ['pointerdown', 'pointerup', 'pointercancel']) addEventListener(t, () => { held = t === 'pointerdown'; }, true);
form.addEventListener('focusout', ({ target: el }) => {
  const late = () => setTimeout(() => el.value && check(el));
  if (held) addEventListener('pointerup', late, { once: true }); else late();
});
form.addEventListener('input', (e) => { if (e.target.getAttribute('aria-invalid') === 'true') check(e.target); });
form.addEventListener('submit', (e) => {
  const bad = [...form.querySelectorAll('input, select, textarea')].filter((el) => !check(el));
  if (bad.length) { e.preventDefault(); bad[0].focus(); }
});
```

- **A message must not eat the press.** Leaving a field starts with pressing something else. If the
  error appears at once, it pushes that button or checkbox from under the finger and the click never
  happens. Hence the wait above. Check: type a wrong e-mail, then press the checkbox below it once.

- **While sending:** spinner + "Kaydediliyor…", second press ignored with
  `aria-disabled` (native `disabled` can drop focus). On failure keep every value, passwords included, and put the
  message by the button. Server errors go to their field.
- **Coming back:** Back usually shows the page as it was frozen on leaving, no reload: the button
  still says "Gönderiliyor…" and ignores presses, the cart count is old. Undo on `pagehide`,
  refresh on return:

  ```js
  // on submit: b.dataset.sending = b.textContent, then aria-disabled + the new label
  addEventListener('pagehide', () => {
    document.documentElement.classList.remove('leaving'); // an exit animation's class, if any
    document.querySelectorAll('[data-sending]').forEach((b) => { b.removeAttribute('aria-disabled'); b.textContent = b.dataset.sending; delete b.dataset.sending; });
  });
  addEventListener('pageshow', (e) => { if (e.persisted) refresh(); }); // cart, stock, session: ask the server
  ```

  The button works again, so the server must refuse the same order twice (one key per form).
  Check with a real click, then Back; a reload hides the fault. Never listen to `unload`: in some
  browsers it turns this instant return off.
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
  library (arrows, Enter, Esc, type-ahead). Without one: `assets/combobox.js`
  turns a `<select data-search>` into a tested type-to-find field; the select keeps the value,
  so the form and the page without JavaScript work as before. Fold Turkish when filtering,
  so "ISTANBUL" and "sisli" find İstanbul and Şişli:
  `s.toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ı', 'i')`.
- **Checkbox / radio / switch:** draw on the native input (`appearance:
  none`), label and box one target ≥ 24 px, groups in `<fieldset><legend>`,
  check draws in ≤ 200 ms. A switch has one fixed label for its "on" state.
- **OTP:** one input with `autocomplete="one-time-code"` drawn as boxes beats
  six inputs: paste, autofill and Backspace just work.

**An empty date looks filled in Safari:** it shows today's date in grey, and people move on. Say that
nothing is chosen yet:

```html
<label class="date">Teslim günü<br><input type="date" name="teslim"></label>
```
```css
.date { position: relative; display: block; }
@supports selector(::-webkit-datetime-edit) {  /* Chrome, Safari. Firefox keeps its own gg.aa.yyyy, which can't be hidden */
  .date[data-empty]:not(:focus-within) input::-webkit-datetime-edit { opacity: 0; }
  .date[data-empty]:not(:focus-within)::after { content: "Gün seçin"; position: absolute; left: 15px; bottom: 11px; color: var(--muted); pointer-events: none; }
}
```
```js
document.querySelectorAll('.date').forEach((label) => {
  const el = label.querySelector('input'), look = () => label.toggleAttribute('data-empty', !el.value && !el.validity.badInput);
  for (const e of ['input', 'change', 'blur']) el.addEventListener(e, look); el.form?.addEventListener('reset', () => setTimeout(look)); look();
});
```

`type="month"` and `type="week"` are plain text boxes in Safari: use two selects (month, year).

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
  for harmless dialogs; with typed input, ask before closing. On a phone, Firefox and
  Chrome before 154 pass that tap on to the button underneath: over a list with "Sil" or
  "Öde", close from a `click` whose target is the dialog itself (no padding on it). No dialog
  on top of a dialog.
- **Toasts:** a `role="status"` container present from load; 5 s, ≥ 10 s with
  an action, paused on hover/focus. Errors that need a fix stay inline instead.
  Behind an open modal the page is inert, so the toast has to live inside it
  (`recipes.md`, "Toast with undo").

**Tooltip.** `title` never shows on keyboard focus. Mark the icon button `data-tip`; the text is its `aria-label`:

```js
const tip = document.createElement('div'), open = () => tip.matches(':popover-open');
tip.className = 'tip'; tip.popover = 'hint'; tip.ariaHidden = 'true';
let on, timer, shut = -1e4;
const hide = () => { clearTimeout(timer); if (open()) { shut = performance.now(); tip.hidePopover(); } on = null; };
const show = (b) => { hide(); if (!b.isConnected) return; on = b; tip.textContent = b.ariaLabel;
  (b.closest('dialog') ?? document.body).append(tip); tip.showPopover({ source: b }); }; // inert outside an open dialog
if (CSS.supports('position-area', 'block-end')) {
  document.addEventListener('pointerover', (e) => {
    if (e.pointerType === 'touch') return;
    clearTimeout(timer); if (tip.contains(e.target)) return;
    const b = e.target.closest('[data-tip]');
    if (b && b !== on) timer = setTimeout(show, open() || performance.now() - shut < 300 ? 0 : 400, b);
    else if (!b) timer = setTimeout(hide, 150);
  });
  document.documentElement.addEventListener('pointerleave', hide);
  document.addEventListener('focusin', (e) => { if (e.target.matches('[data-tip]:focus-visible')) show(e.target); });
  document.addEventListener('focusout', hide); document.addEventListener('pointerdown', hide);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && tip.popover !== 'hint' && open()) { e.preventDefault(); hide(); } }); // first the tip, then the dialog
}
```
```css
.tip { inset: auto; margin: 6px; border: 0; padding: 4px 8px; width: max-content; max-width: 28ch; font-size: 13px;
  background: var(--ink); color: var(--surface); position-area: block-start; position-try-fallbacks: flip-block; }
[data-tip] > * { pointer-events: none; }
```

- `hint` leaves an open menu open, and Esc takes the tip before the dialog under it. Chrome 151, Firefox 153,
  Safari 27.3; older ones treat it as `manual`; the last line of the script gives Esc the same order there.
- Touch has no hover: on a phone the word stands by the icon. A `disabled` button gets no focus:
  write the reason next to it.

## Buttons, tables, cards (same method, short)

- **Buttons:** primary / secondary / ghost / destructive / icon-only, told
  apart by weight (fill, ring, text) before colour; height matches inputs;
  pressed = `scale(.98)`; ghost buttons use the surface's ink (pitfalls).
  `<a>` goes somewhere, `<button>` does something; never one inside the
  other: Tab stops twice, and Enter on a link in a button does both. Loading without a width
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

## Redrawing a list without losing the place

A list written anew with `innerHTML` after every "+" throws the focus back to the top of the page: with a mouse nobody
notices, by keyboard or screen reader every press starts over. The audit walks with Tab and doesn't press, so it can't see this.

```js
function redraw(box, html) { // give what can be focused an id or a data-key that stays the same between two drawings
  const el = document.activeElement, key = box.contains(el) && (el.id ? `#${CSS.escape(el.id)}` : el.dataset.key ? `[data-key="${CSS.escape(el.dataset.key)}"]` : ''), from = key && el.selectionStart, to = key && el.selectionEnd;
  const scrolled = box.scrollTop; box.innerHTML = html; box.scrollTop = scrolled;
  let now = key && box.querySelector(key); if (!now) return;
  if (now.disabled) now = [...now.parentElement.querySelectorAll('button, input, select, a[href]')].find((x) => !x.disabled) ?? now; // "−" at zero: on to its "+"
  now.focus({ preventScroll: true }); if (typeof from === 'number') now.setSelectionRange(from, to);
}
```

- Better still, change only what changed (the number, the total) and leave the buttons alone. React, Vue and Livewire do it when every
  row has its key (`key`, `wire:key`); an index as key gives the focus to the neighbour after a deletion.
- The row that was removed held the focus: send it to the next row, or to the list's heading (`tabindex="-1"`) when none is left.
- Check: Tab to a "+", press Space three times. Three more, and still on it.
