# Stack: Laravel + Blade / Livewire / Flux (Tailwind v4)

Read this only when the project is Laravel. Generic rules live in
`SKILL.md`, `panel-patterns.md` and `pitfalls.md`.

Detect: `artisan`, `composer.json` with `laravel/framework`; Livewire if
`livewire/livewire`, Flux if `livewire/flux`; Tailwind v4 if `resources/css/app.css`
contains `@import "tailwindcss"` / `@theme`.

## 1. Theming Flux centrally

Flux paints almost everything with the `zinc` scale, so override that scale
instead of restyling pages. The values below are from one past project and
only show *where* things go — write your direction's own values:

```css
@theme {
  --font-sans: '[UI face]', ui-sans-serif, system-ui, sans-serif;
  --font-display: '[emphasis face, if the direction has one]', ui-sans-serif, sans-serif;
  /* load these with latin-ext and every weight used: type-library.md "Wiring the faces" */
  /* the direction's neutral scale, light end to dark end */
  --color-zinc-50: #f7f6f2; --color-zinc-100: #f1efea; --color-zinc-200: #e6e3dc;
  --color-zinc-300: #d3cfc7; --color-zinc-400: #a3a09a; --color-zinc-500: #73726e;
  --color-zinc-600: #55565a; --color-zinc-700: #393b40; --color-zinc-800: #202328;
  --color-zinc-900: #14171c; --color-zinc-950: #0b0d10;
  --color-paper: #f4f2ec; --color-ink: #0e1013; --color-brand: #0f766e;
  --color-accent: var(--color-ink);            /* primary buttons */
  --color-accent-content: var(--color-brand);  /* links, current nav item */
  --color-accent-foreground: #fff;
}
@layer theme { .dark { --color-accent: #14b8a6; --color-accent-content: #5eead4; --color-accent-foreground: #0b0d10; } }
```

Global shape overrides via Flux data attributes (unlayered, so they beat
inline utility radii). The radius tokens come from the direction's shape
language; pill buttons and very round cards are one choice, not the default:

```css
[data-flux-button]:not([data-flux-button-group] *) { border-radius: var(--r-control); }
input[data-flux-control], textarea[data-flux-control], [data-flux-select-button] { border-radius: var(--r-control); }
[data-flux-callout], [data-flux-card], [data-flux-modal] > dialog { border-radius: var(--r-surface); }
[data-flux-heading] { letter-spacing: -.02em; }
[data-flux-main] [data-flux-heading].text-2xl { font-size: 2.125rem; font-weight: 600; letter-spacing: -.03em; }
```

Page enter, if any: `[data-flux-main] > * { animation: page 160ms var(--ease) both }`
with `from { opacity: 0 }`. It replays on every `wire:navigate`, so on screens
opened all day keep it this short or leave it out. Disable under reduced motion.

Inspect a rendered element (`outerHTML`) first: Flux attribute names change
between versions.

## 2. Livewire specifics

- **Calculators / plan finders**: compute the answer server-side with
  `wire:model.live` and echo slider values client-side (`x-text="$wire.field"`)
  so dragging feels instant.
- **Dashboard polling**: `wire:poll.30s` only on the parts whose data moves.
- **Scripts after `wire:navigate`**: page scripts do not re-run on SPA
  navigation. Hook reveals/animations to `document.addEventListener('livewire:navigated', init)`
  and make `init` idempotent (skip already-armed elements).
- **Morphing removes classes JS added.** Inside a component, gate entrance
  motion on a class on `<html>`, or put static scenes in `wire:ignore`;
  otherwise the first update blanks the form. Put `wire:ignore` on a wrapper
  and Alpine directives on its child: `x-intersect` may not fire on the
  element that carries `wire:ignore`.
- **Alpine without a component**: Livewire injects its assets only on pages
  that render a component. A layout using Alpine for menus or dialogs needs
  `@livewireStyles` / `@livewireScripts` explicitly.
- **Method names**: never name a component method like a `Livewire\Component`
  method (`pull`, `reset`, `only`, `fill`, `validate`…): it fatals with a
  white screen. Use specific names (`pullCatalogue`).
- **Tests**: Pest/PHPUnit with `Livewire::test(...)`; assert tenant scoping
  (`actingAs($userA)` never sees `$userB`'s rows). Before the first run in
  an older app, point phpunit at a separate database: `RefreshDatabase`
  wipes the default one.
- **Looking at login-only screens without an account**: an env-gated feature
  test that seeds fake data and writes the rendered HTML, served statically.
  Test responses may lack Livewire's script and `wire:loading` CSS; add both
  or every spinner shows. Dump again after each build (asset hashes change).

- **The ready-made pieces in `assets/`** add their own markup, which a Livewire update removes. Measured
  with a simulated update: `filter`, `upload`, `section-nav`, `reorder`, `tr-fields` and `save-bar` go on
  working; `table`, `combobox` and `date-range` come back when started again (below); `chart` goes in `wire:ignore`. The `<select>` keeps its `wire:model`
  (its `change` event still fires); for `reorder` call `$wire.sirala(e.detail.ids)`. In plain Blade
  they work as they are.

  With `wire:navigate` the next page arrives without a load, so nothing starts by itself. Start them again
  from `app.js`; a second start on the same element does nothing:

  ```js
  import { combobox } from './ui/combobox.js'; import { enhance } from './ui/table.js'; import { filterList } from './ui/filter.js';
  const all = (q, f) => document.querySelectorAll(q).forEach((el) => f(el));
  document.addEventListener('livewire:navigated', () => { all('select[data-search]', combobox); all('[data-table]', enhance); filterList(); });
  // and after an update of a component: Livewire.hook('morphed', () => { …the same calls… });
  // the same way: all('[data-reorder]', reorder), all('[data-range]', dateRange), all('form[data-save]', saveBar), all('[data-tr]', setup), sectionNav(), photoUpload()
  ```

  (Tested by swapping and patching the page's HTML, not in a running Livewire app.)

## 3. Language (non-English UI)

- `APP_LOCALE` (and `APP_FALLBACK_LOCALE`) in `.env` / `config/app.php`.
- `lang/<locale>.json` for `__()` strings; `lang/<locale>/{auth,passwords,validation,pagination}.php`
  (`php artisan lang:publish` if `lang/` doesn't exist).
- Attribute titles like Livewire `#[Title('...')]` are NOT passed through
  `__()` — set the title in `render()` with `->title(__('...'))` instead.
- Starter-kit settings pages (profile, password, appearance) ship English copy.
- Dates: `Carbon::setLocale()` / `->translatedFormat()`, and convert to the
  user's timezone for display (app timezone is usually UTC).
- Update tests that assert English copy; tell the user the production `.env`
  needs the locale change too.

## 4. Pitfalls seen in Laravel projects

(Livewire method names and `wire:navigate`: §2. Language and time zone: §3.)

| Symptom | Cause | Fix |
| --- | --- | --- |
| 500 `Slot::getName` undefined (Livewire 4) | A `#[Computed]` property named `slots` | Rename it |
| Component styles flash or `.dark` rules fail (Livewire 4 single-file) | `<style>` is extracted into a scoped file loaded later | Put the styles in the Vite CSS |
| Cart count adds twice | The listening component is mounted twice (header + mobile tab bar) | Mount once; mirror the number in the second place |
| New page shows the CMS page or 404 | An earlier `/{slug}` catch-all takes it | Register new paths before the catch-all. A repeated *same* URI is the reverse: the last one wins |
| ParseError "unexpected end of file" in Blade | Inline `@php(...)` and a later `@php … @endphp` block in one file | Use one style per file |
| New Tailwind classes do nothing on Herd/Valet | No Vite dev server; the old build is served | `npm run build` before judging. Check dependencies first: a failed build can leave `public/build` empty |
| Gaps missing in a nav built from Livewire items | `space-x-*` can't act through `display: contents` wrappers | `gap` on the flex parent |
| Menu links 404 for visitors | CMS menu points to draft pages | Filter unpublished slugs for guests, keep them for editors |
