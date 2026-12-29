# Interaction that explains the product

Hover fades are finish. The strongest thing a page can do is let the visitor *use the
product's rule* for ten seconds: widen the shelf and see why a fourth post appears.

## 1. Explain, hand over, or trick

Touch the thing twice, differently. Compare the page's text, form values and URL afterwards.

| Result | It is | So |
| --- | --- | --- |
| nothing is left behind (tilt, magnet, glow) | a trick | at most one family per site, never the signature |
| state changes, but the same as with motion off (card → detail) | a handover: it keeps your place | ≤ 320 ms, every time the same |
| two touches, two different answers from the product's rule | an explanation | this can be the signature |

By eye: does it ever refuse, or change its mind? Would it work unchanged on another
company's page? If yes, it explains nothing.

## 2. A tool as the page

- **The answer lives in the drawing,** not beside it: a price, a drawn shelf and one sentence of
  reason ("Kavanoz yükünde tahta 75 cm'den uzun açıklıkta eğilir, bu yüzden 4 dikme").
- One module holds the rule and the drawing, used by the server and the page: without JavaScript
  the form still draws and prices. The URL carries the choice.
- **The handle is a native range lying on the object's own edge:** mouse, touch, arrow keys and a
  spoken value come free. Add a number field for exact values.

```css
.stage { position: relative; }
.stage input[type=range] { position: absolute; inset: 0 -22px; width: calc(100% + 44px); height: 100%; margin: 0; appearance: none; background: none; pointer-events: none; }
/* only the edge can be grabbed: a tap on the empty wall must not resize the product */
input[type=range]::-webkit-slider-runnable-track { height: 100%; }  /* or the thumb has no height to grab */
input[type=range]::-moz-range-track { height: 100%; }
input[type=range]::-webkit-slider-thumb { appearance: none; pointer-events: auto; width: 44px; height: 100%; background: linear-gradient(var(--ink) 0 0) center / 3px 100% no-repeat; }
input[type=range]::-moz-range-thumb { pointer-events: auto; width: 44px; height: 100%; border: 0; background: linear-gradient(var(--ink) 0 0) center / 3px 100% no-repeat; }
```

  A range's thumb stops half its width before each end: hence the input 44 px wider than the
  drawing. Without it the edge drifts off the pointer.

## 3. The consequence appears during the drag

Dragging a delivery stop recalculates every arrival and names the late ones *while it is held*.

- The held object follows the hand 1:1; springs move only what the rule moves.
- Reserve space for the longest result sentence, or the list shifts under the finger.
- Check: read the result before `pointerup`. It must already differ.

**Reordering needs three routes** (tested code: `assets/reorder.js`; its `reorder:move` event is where
the consequence is recalculated): drag on a handle, arrow keys on that handle, a "Sıra" select in
each row (also the route without JavaScript: when two rows claim "1", the changed one wins). `Esc`
and `pointercancel` restore the order. `touch-action: none` on the handle only.

## 4. The clicked thing becomes the next screen

- Reversible or draggable: a spring from the tapped picture (`motion-engine.md` §10), one close path
  for Back, `Esc`, button and flick, and a real URL. One text layer at a time: the detail's words fade
  out before the list shows. At the threshold say what letting go does ("Bırakınca listeye döner").
- List → detail across real pages: name only the row that was clicked, and again on return.

```css
@view-transition { navigation: auto; }
/* Both lines, or a fast second click is lost while it runs. The page swaps at once, only named items travel. */
:root { view-transition-name: none; } ::view-transition { pointer-events: none; }
@media (prefers-reduced-motion: reduce) { @view-transition { navigation: none; } }
```
```js
const mark = (url, on) => { const row = url && document.querySelector(`a[href="${new URL(url).pathname}"]`)?.closest('li, tr'); if (row) row.style.viewTransitionName = on ? 'record' : ''; };
addEventListener('pageswap', (e) => { const u = e.activation?.entry.url; if (!e.viewTransition) return; mark(u, true); e.viewTransition.finished.finally(() => mark(u, false)); });
addEventListener('pagereveal', (e) => { const u = globalThis.navigation?.activation?.from?.url; mark(u, false); if (!e.viewTransition) return; mark(u, true); // Back restores the page with the old name still on it
  e.viewTransition.finished.finally(() => mark(u, false)); });
```

  The detail's own title has `view-transition-name: record`. Its "listeye dön" calls
  `history.back()` when the visitor came from the list, so scroll and filters survive.
  `html { scroll-behavior: smooth }` spoils a transition to `page#step`: it starts at the top.
  Support: cross-page Chrome 126, Safari 18.2, Firefox 162; the row on return needs
  `navigation.activation` (Chrome 123, Safari 26.2, Firefox 147). Others just navigate.

## 5. Vibration and sound

- `navigator.vibrate(8)` once, on touch, only where letting go changes meaning (a threshold). Chrome
  on Android only, so never the only signal.
- Sound is off by default, starts after an action, has a visible switch.

## 6. A page that knows today

For a business whose answer changes with the day (kitchen, workshop queue, boat trips, nursery,
clinic), the first screen can *be* today's answer: what is open, ready, in season, next. A visitor
who comes back finds another page. It needs no motion and no picture.

| It may change | From |
| --- | --- |
| the headline fact: "Bugün 14 ekmek kaldı", "İlk boş gün 19 Ocak" | the stock, the calendar, the queue |
| which section comes first: in the evening tomorrow's menu, in frost the closed road | the clock in the shop's time zone, the owner's switch |
| light and colour of a drawing that shows a real place | computed sunrise and sunset there |

- **It changes an answer, not the mood.** "Günaydın" and a dark theme at night are decoration. So is
  a countdown. "3 kişi şu an bakıyor" is a lie unless it is counted.
- Say how fresh it is ("08:40'ta sayıldı") and what happens when nobody updates it: after a set time
  the page falls back to the sentence that is always true ("Ekmek 07:00'de çıkar").
- Build every state from one function, `state(now, data)`, and draw each as a still: open, closed,
  sold out, holiday, no data. The dullest one is seen most. With the text covered no two may
  look alike (an empty shelf before opening, crumbs when sold out), and each has its own next
  step: "Yol tarifi" when there is bread, "Yarına ayırt" when there isn't.
- Times and counts in a sentence change their ending: 10:40'ta, 13:20'de (`copy.md` §7, `ek`).
- The server renders it, so it is there without JavaScript; cache it no longer than the answer lasts.
- Check it at the edges: closing minute, midnight, 31 December, a visitor in another time zone.

```js
// Before the page's own scripts, in a test: the page believes it is this moment, and time goes on.
const at = new Date('2026-12-31T23:59:30+03:00').getTime(), start = Date.now(), Real = Date;
window.Date = class extends Real { constructor(...a) { a.length ? super(...a) : super(Real.now() - start + at); } static now() { return Real.now() - start + at; } };
```
