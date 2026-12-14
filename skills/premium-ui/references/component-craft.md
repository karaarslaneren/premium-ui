# Component scope: when the user wants one kind of element

"Sadece inputları güzelleştir", "butonlar premium olsun", "tablo tasarımı",
"form alanlarını yenile": the task is one component family, everywhere it
appears. Do exactly that, at the same level a full redesign would get.

## Rules of scope

- Touch only the requested family and what it needs (its tokens, its
  wrapper, its label/hint/error parts). No new sections, no hero, no footer,
  no page reorganisation. Suggest those separately in one line at most.
- Find every place the component appears (grep the component, the library
  import, raw `<input>`/`<button>` tags) and list them before changing
  anything. Change it **centrally**: the component file, the library's
  theme, or one shared class. Editing 30 pages one by one is the wrong
  layer. Which central layer: the override ladder below.
- Keep the project's existing direction: its colours, radius, fonts. If
  there is no direction, take tokens from what exists and say so. Ask only
  if the project has two conflicting styles.
- Skip the full proposal board. Instead show a **component board**
  (`assets/component-board.html`): 2–3 variants of this component side by
  side, each with its complete state matrix, in the project's tokens. Ask
  which variant, then apply it.
- Then run the usual checks on the real pages that use it (`verify.js`,
  visual critique, keyboard), at desktop and mobile, light and dark.

## Where a change lives: the override ladder

Every change to a library component has a right level. Too low, and
the same fix is copied across 30 pages. Too high, and the project owns a
fork that breaks on every upgrade. Start at the first rung that can
express the change, and climb only when it can't:

| Rung | Reach | Examples |
| --- | --- | --- |
| 1. Theme settings | every component | the library's own theme options: accent, radius, font, density, motion durations. shadcn `--primary` / `--radius`; Nuxt UI `app.config` `ui.colors`; PrimeVue `definePreset`; Vuetify `createVuetify({ theme })`; Flux `--color-accent` |
| 2. Raw tokens | every component that reads that variable | the neutral scale, surface, border and ring variables, light and dark (`stacks/*.md` §1) |
| 3. Component variant | one component, all its uses | a new or changed variant: shadcn `cva` variants in `button.tsx`; Nuxt UI `ui.button` slots/variants; PrimeVue preset `components.button`; Vuetify `defaults.VBtn`; Flux selectors on its stable `data-flux-*` attributes |
| 4. One instance | one usage | a class or prop on a single element, for a real one-off |
| 5. Project wrapper | where the wrapper is used | `AppButton` composes the library component with the project's defaults; the library stays untouched |
| 6. Eject | the copied component | copy the source into the project (`php artisan flux:publish`, copying a Vue/Nuxt UI component, rewriting a shadcn file beyond its variants). Last resort: the project now maintains it through upgrades |

- Read the component's documented props, slots and variants before
  writing anything; a prop that already exists beats any override.
  Never invent a prop or data attribute the library doesn't document.
- The same rung-4 override on three or more elements is a missing
  variant: move it up to rung 3.
- A rung-6 ejection needs the user's yes and a one-line reason in the
  report ("Flux select has no slot for the trailing icon").
- No `!important` and no selectors on generated class names: they break
  on the next library release. Target the stable attributes rung 3 names.
- Report which rung each change used ("radius: rung 1; filled input
  variant: rung 3; pricing toggle: rung 4, one place").

Composition rules from the same source:

- Dense data goes in rows (table, list), not a grid of cards. Cards are
  for separate objects: widgets, a gallery, plans.
- Status is a dot or a quiet text token, not a decorative badge.

## The state matrix (every variant shows all of them)

default · hover · focus-visible · active/pressed · filled/selected ·
disabled · read-only · invalid + message · valid/success (when the product
confirms values) · loading/pending · with leading/trailing adornment ·
small / default / large · dark mode.

A component is premium when its *least* seen state is designed. Defaults
are where it falls apart.

## Variants differ in kind

Three colour swaps of one input are one variant. Vary on these axes:

- **Container:** outlined · filled (tinted surface) · underline only ·
  inset (sunken) · borderless in a grouped card.
- **Label:** above (default, most usable) · floating inside · inline left
  (dense settings forms) · hidden label + visible placeholder only for
  search (still `aria-label`).
- **Focus:** ring with offset · border colour + soft glow · underline that
  draws from the left · surface lightens.
- **Density:** comfortable (48 px) · default (44 px) · compact (36–40 px,
  tables and toolbars only).

## Text input recipe

- Height 44 px default (40 compact, 48 large); horizontal padding 12–16 px;
  16 px font on mobile (smaller zooms iOS).
- Label above, 13–14 px, medium weight; optional marker "(isteğe bağlı)"
  instead of red asterisks everywhere.
- Hint below in muted text, replaced by the error message on error; both
  tied with `aria-describedby`; `aria-invalid="true"` on error.
- Error: border + message + icon, never colour alone; message says how to
  fix ("E-posta adresinde @ eksik"), appears on blur or submit, not on the
  first keystroke.
- Focus: visible at 3:1 against the surface, 2 px, with offset or inner
  glow; transition 120–160 ms on border/box-shadow only.
- Placeholder is an example, not a label ("ornek@firma.com"), at 4.5:1 if it
  carries meaning, otherwise ≥ 3:1.
- Adornments: leading icon or unit (₺, %, +90), trailing clear button,
  password reveal, spinner while validating; each ≥ 24 px hit area with a
  label.
- Right `type`, `inputmode`, `autocomplete` (`email`, `tel`, `one-time-code`,
  `postal-code`, `cc-number`…). Numbers right-aligned with tabular figures
  in tables.
- Turkish formats: phone `+90 5xx xxx xx xx`, IBAN `TR` + groups of four,
  money with `,` decimals and `.` thousands, date `GG.AA.YYYY`. Mask while
  typing without moving the caret.
- Character count when there is a limit (`32/160`), turning warning at 90 %.
- Textareas grow with content up to a max height.

## Related controls

- **Select / combobox:** looks like the input; chevron rotates when open;
  menu matches the input's radius and width; keyboard (arrows, Enter, Esc,
  type-ahead); search inside when > 10 options; selected item marked with a
  check, not only colour.
- **Checkbox / radio / switch:** custom drawing, native input underneath;
  ≥ 24 px target incl. the label; check draws with stroke animation
  (≤ 200 ms); switch thumb slides with `transform`; indeterminate state.
- **Search:** leading icon, `⌘K`/`Ctrl K` hint chip when a shortcut exists,
  clear button, results count.
- **OTP / code:** separate boxes, paste fills all, auto-advance, `inputmode=numeric`.
- **Date / range:** typed input that accepts `GG.AA.YYYY` plus a calendar,
  never calendar-only.
- **Form layout:** one column; related short fields side by side (il/ilçe);
  group headings; primary action bottom-left aligned with the fields;
  inline save state ("Kaydedildi · 14:02").

## Buttons, tables, cards (same method, short)

- **Buttons:** primary / secondary / ghost / destructive / icon-only;
  height matches inputs; pressed = `scale(.98)`; loading keeps width and
  shows a spinner + verb ("Kaydediliyor"); ghost buttons use the surface's
  ink colour (pitfalls).
- **Tables:** sticky header, row hover, zebra or dividers (not both),
  numeric columns right-aligned tabular, row actions on hover *and* a menu
  for touch, empty/loading/error rows, column with the key fact first.
- **Cards:** one job per card, whole card clickable with one real link,
  hover lifts 2–4 px with shadow change, focus ring on the card.

## Report

List what was changed and where (`components/ui/input.tsx` + the theme
token), how many usages it covers, and anything left out (e.g. "3 eski
form `<input>` doğrudan stilli, ortak bileşene taşınmadı").


## Material option: nested enclosure ("machined" depth)

One possible material when the direction calls for depth (hardware,
fintech, precision tools) — never a default. A card or media frame sits in
a thin outer shell, like a part in a housing:

```css
.shell { padding: 6px; border-radius: 28px; background: color-mix(in oklab, var(--ink) 4%, transparent);
         box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--ink) 6%, transparent); }
.core  { border-radius: calc(28px - 6px); background: var(--surface);
         box-shadow: inset 0 1px 1px rgb(255 255 255 / .15), 0 1px 2px hsl(var(--shadow-hue) 30% 20% / .06); }
```

The inner radius is always outer radius − padding. The matching button:
the trailing arrow lives in its own small circle inside the button and
nudges `translate(3px, -1px)` on hover, so the button has a moving part.
Use it on one component family per page, not on everything.


## Material option: lit dark surfaces

For dark directions. On a near-black page, drop shadows disappear; edges
come from light instead:

```css
.surface { background: #111; box-shadow: inset 0 1px 0 rgb(255 255 255 / .06), inset 0 0 0 1px rgb(255 255 255 / .04); }
.btn-lit { background: #1d1d1d; border-radius: 999px;
           box-shadow: inset 0 1px 1px rgb(255 255 255 / .16), inset 0 -14px 24px -16px rgb(255 255 255 / .16); }
```

Build the page from several near-black steps (page < section < card <
control, each ≈ 3–6 % lighter), not one black and one grey. Check muted
text contrast on every step (`verify.js`).
