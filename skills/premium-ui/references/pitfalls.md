# Pitfalls (each one happened at least once)

Stack-agnostic ones. Framework-specific pitfalls are at the end of each
`stacks/*.md` file.

| Symptom | Cause | Fix |
| --- | --- | --- |
| User says "yine çok benzer" after a redesign, or the opposite: "referansa benzemiyor" | "Like this" was never pinned down: one user wanted the level, another the layout | Ask "aynı yerleşim mi, aynı kalite mi?" (`direction-finding.md` §1b). Level → new direction, take only quality. Layout → keep the structure recognisable, add depth |
| Range slider "won't update" / drag selects page text | Input styled `height: 4px`; only the 4px line receives pointer events, the 22px thumb overflow does not | Input height = thumb height, transparent background; draw the line on `::-webkit-slider-runnable-track` / `::-moz-range-track` (+ `::-moz-range-progress`); thumb `margin-top: -(thumb - track)/2` |
| "Sayılar tutmuyor" on a recommender | Explanation showed the plan's limits (10/20) instead of why the user's numbers (3/9) needed it | Explain with the crossed limit of the plan below: "Profesyonel en fazla 6 hesap içeriyor; Kurumsal 10 mağaza ve 20 hesaba kadar yetiyor" |
| Pinned section content overflows to the right | Flex track inside a grid column; grid item `min-width: auto` grows to the track's width | `min-width: 0` on that column |
| Sticky section doesn't stick | An ancestor has `overflow: hidden` | Move overflow clipping inside the sticky element |
| Header CTA overflows on mobile | A component class with `display:inline-flex` in an unlayered `<style>` beats Tailwind's `hidden` utility | Wrap it: `<span class="hidden sm:inline"><span class="tag">…</span></span>` |
| Blank page when JS fails | Elements hidden by default for reveal | Hide only under a class JS adds (`.armed`) |
| Reduced-motion users get a CPU spike | Loop `await wait(0)` when reduced | Loop waits use a real timeout regardless |
| Screenshots look faded/blurred | Taken mid-reveal/page-enter, or the tab/pane is hidden (transitions and rAF nearly stop) | Bring the pane to the front, wait for transitions or force `.in` before judging |
| "Fixed" code not visible in browser | Navigating to the same URL with only a hash change does not reload | `location.reload()` or add a query string |
| Test passes, real drag fails | Test set `input.value` via JS | Verify interactions with real pointer events too |
| Wrong greeting ("İyi geceler" at 9:00) | Server/app timezone (UTC) used for display | Convert to the user's timezone for display |
| "Sync running" shown with nothing connected | Status pill unconditional | Show live/status claims only when the data supports them |
| Dates/English strings in a localized UI | Framework locale not set, starter-kit strings untranslated | panel-patterns §5 + the stack file |
| Counters/odometers jump from 0 on every change | count-up always starts at 0 | Start from the previous value |
| Report says "only transform/opacity" but the story section stutters | Step bodies expanded with `grid-template-rows: 0fr → 1fr` / `max-height`; progress bar or slider thumb animates `width` | Fade bodies with opacity/transform at full height; bars use `scaleX`; grep before claiming |
| Without JS only step 1 of "how it works" is readable | Inactive steps hidden by server CSS (`opacity: 0`, `hidden` on mobile), not under `.armed` | Put every JS-driven hidden state under `.armed`; no-JS shows the steps stacked |
| Animations dead after an in-app navigation | Init ran once on page load; SPA navigation swapped the DOM | Re-init on the router's navigation event, idempotently |
| Ghost / outline button invisible on a coloured hero (1.0–1.2:1) | Button text uses the hero's own brand colour (`color: var(--accent)` on an accent background) | Ghost buttons on coloured surfaces use the surface's *ink* colour; scope per-direction `.btn` colour overrides with `:not(.ghost)`; run `verify.js` on every direction, not only the light one |
| Phone / screen mock-up empty in screenshots and with reduced motion | Signature animation starts from (or its loop ends on) an empty scene | Keep a light static track under drawn strokes; start and end the loop on the finished scene; between rounds dim it to .4 or cross-fade into the next, never wipe it. `probe.mjs` lists loops that still empty (`emptyFrames`) |
| A data bar or route reads wrong when the scene is at rest ("7/24" bar shows ~7 hours, 2 of 4 routes drawn) | Bars/lines that encode facts are scrubbed with scroll and only reach their value past the scene's resting position | Data visuals finish before the scene settles (`end: 'top 30%'`, or a one-shot tween on enter); scrub only decoration. Check stills at the scene's top |
| Full-page snapshot of a scroll-driven page is blank or stretched | A 6000px-tall window makes every `100vh`/`100svh` scene that tall and never scrolls, so ScrollTrigger never fires | Use `scripts/scenes.mjs` (real-time scroll, one viewport per stop) for such pages |
| `verify.js` reports low contrast on muted text | `--muted` picked by eye on one background | Check muted text on *both* background and raised surface, light and dark |
| Revealed sections stay blank although `.is-in` is set | The hiding rule outranks the showing rule (`:not(.a .b)` takes its argument's specificity), or reveal and a component init share one "ready" flag and one skips the other | Wrap the argument in `:where()`; one flag per init; `probe.mjs` lists what never appears (`staysBlank`) |
| Entrance animation never seen on phones | It starts on load while the element sits below the fold | Start it from an IntersectionObserver on the element itself |
| "Hiç hareket yok" on a pinned scene, or "çok fazla scroll animasyonu" on the page | Everything is tied to scroll: still when the user stops, tiring when every section pins | Pin at most the one scene that needs it; elsewhere use tabs that advance slowly and react to clicks (with pause); give the pinned scene quiet time-driven life |
| `position: fixed` bar scrolls with the page | An ancestor has `transform` / `filter`, so it becomes the containing block | Move the bar outside that wrapper |
| Section shifts sideways, or `scrollWidth` grows with nothing visible | `overflow: hidden` boxes can still be scrolled by focus or script; an absolutely positioned hidden label escapes a horizontal scroller | `overflow: clip` on a separate decoration layer (so it doesn't cut content); `position: relative` on the scroller |
| First tabs of a scrolling strip can't be reached on a phone; the top of a tall dialog is cut on a short screen; old messages in a bottom-aligned chat are gone | `justify-content: center` / `flex-end` (or `align-items`) also spills past the *start* edge, and nothing scrolls there | `safe center` / `safe end` (Chrome 115, Safari 17.6, Firefox 63), or `margin: auto` on the child, which never goes negative. `verify.js` reports it as `outOfReach`; run it at 375 and 360×640, wide screens hide it |
| Utility classes lose to a plain reset (`a, button { color: inherit }`) | In Tailwind v4 utilities are layered; unlayered CSS wins at any specificity | Put resets in `@layer base` |
| Slider announced with its value as its name | `<label>Boy <output/><input></label>` labels the first labelable child, the `output` | `for` / `id`, and the `output` outside the label |
| Drawn SVG line appears in broken pieces | `vector-effect: non-scaling-stroke` measures dashes in screen pixels and defeats `pathLength` | Don't combine it with dash animation |
| Hover menu never opens with a mouse click | `mouseenter` opens it, then the click toggles it shut | Mouse clicks only open; toggle on keyboard clicks (`event.detail === 0`) |
| Answer or tab panel jumps in height | Each panel sets its own height | Stack all panels in one grid cell (`grid-area: 1/1`), toggle `visibility` + opacity |
| Header goes dead after an unrelated edit | One init throws or was deleted with a neighbouring block, and the rest never run | Isolate inits (`try/catch` each), keep shared helpers top-level; after bulk edits check that helpers still exist and CSS braces balance |
| Logo and nav unreadable over a new hero | The existing overlay header's ink was made for the old hero | Check header ink first: fit the hero's top to it or give the header a surface |
| Unreadable text pile on news or course cards | Titles laid over uploads that already contain text | Title beside or below; if the upload can't be cropped, a typed cover in the list and the full poster on the detail page |
| Wrong brand, a politician or a stranger on the client's page | Pictures taken from a mixed archive by filename | Open every picture and video; check logos, posters, people |
| "Yarın başlıyor" the day after; last month's event shown as live | Relative wording typed by hand; "ongoing" = started and not ended | Compute the phrase from the dates, expire it, and check real date ranges for spans of weeks |
| Old invented numbers survive the redesign | Fallbacks in templates (`stat ?: 54`), forms pointing at dead theme files | Grep for numeric fallbacks and form actions; use real counts or hide the block |
| An element with the `hidden` attribute is still on screen (a dialog, a filtered row, an empty state) | Any author `display: grid/flex/block` beats the browser's `[hidden] { display: none }` | `[hidden] { display: none !important; }` once in the base layer; it is the one place `!important` belongs |
| A static HTML deliverable shows fallback faces offline or in the first screenshot | Faces come from a CDN `<link>` | `python3 scripts/check-fonts.py --save fonts "Family:wght@400;700"` puts the woff2 files (`latin`, `latin-ext`) beside the page and prints the `@font-face` rules; a single file can carry them as `data:font/woff2;base64` |
| Headline unreadable on phones over a patterned picture | The desktop crop was reused, so the motif slid under the text | Its own phone crop, with a plain area where the text sits |
