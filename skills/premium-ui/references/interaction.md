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
  drawing. Without it the edge drifts off the pointer. An answer beside the slider gets a fixed width: longer words
  shorten an `auto` track mid-drag, and the thumb slides away from the finger (it did in a test).
  The lower edge (a rug, a table top): the same with `writing-mode: vertical-lr`, height + 44 px. On a phone `touch-action: pan-y` on the
  side handle, `none` on the lower one, and that one short (76 px): along the whole edge it would swallow the scroll.
- **The owner's smallest job belongs to the tool:** "En az 600 TL'lik iş alıyoruz, 60 TL eksik" beside the total. Don't open on a size
  that falls under it: 2 × 3 m at 90 TL is 540.

## 3. The consequence appears during the drag

Dragging a delivery stop recalculates every arrival and names the late ones *while it is held*.

- The held object follows the hand 1:1; springs move only what the rule moves.
- Reserve space for the longest result sentence, or the list shifts under the finger.
- Check: read the result before `pointerup`. It must already differ.

**Reordering needs three routes** (tested code: `assets/reorder.js`; its `reorder:move` event is where
the consequence is recalculated): drag on a handle, arrow keys on that handle, a "Sıra" select in
each row (also the route without JavaScript: when two rows claim "1", the changed one wins). `Esc`
and `pointercancel` restore the order. `touch-action: none` on the handle only. While a row is held, move
its neighbours around it, never the row: a node taken out of the document, even by `insertBefore`, loses its
pointer capture and its focus. Check: drag two places, slide sideways off the list, let go there; the row must land.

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
- Sound is off by default, starts after an action, has a visible switch; what it says is also seen (a tuner's beat as a wave), for those with the sound off. Notes without a file: `assets/sound.js` (`tone`); a second press stops it.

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

## 7. The thing at its real size

For what is worn, held or laid: earrings, cups, tiles, fabric, screws, a phone case. "24 × 38 mm" is hard to
picture. A bank card has the same width everywhere, so two lines moved to its edges tell how large a millimetre is here.

```html
<section class="true-size" style="--mm: 6px">
  <div class="sizes">
    <figure><svg data-mm="24 38" viewBox="0 0 24 38" role="img" aria-label="Damla küpe, 24'e 38 milimetre">…</svg><figcaption>Damla, 24 × 38 mm</figcaption></figure>
    <figure><svg data-mm="26.15 26.15" viewBox="0 0 26.15 26.15" role="img" aria-label="Yanında 1 lira">…</svg><figcaption>1 lira</figcaption></figure></div>
  <p class="state" role="status">Yaklaşık boyda.</p>
  <details><summary>Gerçek boyunda görün</summary>
    <form><p id="kart-not">Banka kartınızı ya da kimliğinizi dik tutup ekrana dayayın, iki çizgi kartın kenarlarına gelene kadar kaydırın. Sayfa kartı görmez.</p>
      <div class="card" aria-hidden="true"></div>
      <input type="range" min="2.5" max="9" step="0.02" aria-label="İki çizginin arası" aria-describedby="kart-not"> <button>Kart tam oturdu</button></form></details>
</section>
```
```css
.true-size [data-mm] { display: block; } .true-size .sizes { display: flex; flex-wrap: wrap; gap: 28px; align-items: end; }
.true-size .card { box-sizing: border-box; width: calc(53.98 * var(--mm)); height: 120px; margin-inline: auto; border: solid; border-width: 0 2px; } /* only the width counts: a whole card would push the button off the phone */
```
```js
// Bank and identity cards are 53.98 mm wide everywhere (ISO/IEC 7810, ID-1). A CSS "mm" is not a millimetre on a screen.
document.querySelectorAll('.true-size').forEach((box) => {
  const tool = box.querySelector('details'), range = box.querySelector('input'), state = box.querySelector('.state'), guess = Math.min(innerWidth < 600 ? parseFloat(box.style.getPropertyValue('--mm')) : 4, box.clientWidth / 55); // a millimetre is about 6 px on a phone, 4 on a desk; // the two lines fit a narrow window too
  const here = () => [...[screen.width, screen.height].sort((a, b) => a - b), devicePixelRatio].join('x'); // another screen or another zoom: the old answer is wrong
  const draw = (perMm) => box.style.setProperty('--mm', `${perMm}px`);
  box.querySelectorAll('[data-mm]').forEach((el) => { const [w, h] = el.dataset.mm.split(' '); el.style.width = `calc(${w} * var(--mm))`; el.style.height = `calc(${h} * var(--mm))`; });
  const read = () => { try { const s = JSON.parse(localStorage.getItem('gercek-boy')); return s?.on === here() ? s.perMm : null; } catch { return null; } };
  const show = () => { const known = read(); draw(known ?? guess); range.value = known ?? guess; state.textContent = known ? 'Ekranınızda gerçek boyunda.' : 'Yaklaşık boyda.'; };
  range.oninput = () => { draw(+range.value); state.textContent = 'Ayarlanıyor…'; };
  box.querySelector('form').onsubmit = (e) => { e.preventDefault(); try { localStorage.setItem('gercek-boy', JSON.stringify({ perMm: +range.value, on: here() })); } catch {} show(); tool.open = false; box.scrollIntoView({ block: 'nearest' }); };
  let was = here(); addEventListener('resize', () => { if (here() !== was) { was = here(); show(); } });
  show();
});
```

- **The product comes first, the tool second.** Unmatched it stands beside something from every pocket (a coin, measured
  with a caliper) and says "Yaklaşık boyda". A page that asks for a card before showing anything is closed.
- The picture is cut to the product's edges, or the size is a lie: 24 mm of earring plus white border shows 18.
- Larger than the screen: don't shrink it silently. Show a real-size corner of it, and the whole beside a person or a door.
- It doesn't say how a thing looks when worn; a photo on an ear does. The two belong together.
- Check: match it, then hold a ruler to the glass. Zoom the page: it must say "Yaklaşık boyda" again.

## 8. The page is one sentence, and the visitor finishes it

For a trade with two or three questions before the price: painter, movers, translator, tailor. The headline is the form, already filled with the most usual case, so there is an answer before the first tap.

```html
<form class="cumle" action="/teklif" method="get">
  <p><label><select name="yer" aria-label="Neresi"><option value="salon">Salonumu</option><option value="ev">Bütün evi</option><option value="dis">Dış cepheyi</option></select></label>
    <label><select name="zaman" aria-label="Ne zaman"><option value="ocak">ocakta</option><option value="subat">şubatta</option><option value="bahar">baharda</option></select></label> boyatmak istiyorum.
    Yaklaşık <label><input name="m2" inputmode="numeric" pattern="[0-9]{1,4}" value="30" aria-label="Kaç metrekare" size="2"></label> metrekare.</p>
  <output for="yer zaman m2"></output>
  <button>Keşfe gelin</button>
</form>
```
```css
.cumle > p:first-child { margin: 0; font-size: clamp(1.75rem, 7.4vw, 4rem); line-height: 1.32; letter-spacing: -.02em; text-wrap: pretty; }
.cumle select, .cumle input { appearance: none; font: inherit; letter-spacing: inherit; color: var(--accent); background: none; border: 0; border-bottom: 3px solid; border-radius: 0; padding: 0 .1em; margin: 0; cursor: pointer; max-width: 100%; field-sizing: content; }
.cumle select { padding-right: .62em; background: linear-gradient(45deg, #0000 50%, currentColor 0) right .2em top .72em / .17em .17em no-repeat, linear-gradient(-45deg, #0000 50%, currentColor 0) right .03em top .72em / .17em .17em no-repeat; }
.cumle :is(select, input):focus-visible { outline: 3px solid var(--ring); outline-offset: 4px; } .cumle input { cursor: text; min-width: 1.2em; text-align: center; font-variant-numeric: tabular-nums; }
.cumle option { font-size: 1rem; letter-spacing: 0; color: #000; background: #fff; }
.cumle output { display: block; margin: 1.2em 0 1em; font-size: 1.125rem; line-height: 1.45; }
```
```js
const form = document.querySelector('.cumle'), out = form.querySelector('output');
const answer = ({ yer, zaman, m2 }) => ''; // yours: "İki gün sürer, ₺14.000 ile ₺18.000 arası. Ocakta 12'sinden sonra boşuz."
const say = () => { const m = form.elements.m2; m.value = m.value.replace(/\D/g, '').slice(0, 4); out.textContent = +m.value ? answer(Object.fromEntries(new FormData(form))) : 'Kaç metrekare?'; };
form.addEventListener('input', say); say();
```

- **Turkish: the choices carry their endings.** "Salonumu", "ocakta", never "Salon" with the ending outside the gap; read every combination aloud once. When a choice changes the rest of the sentence, that word is part of the choice.
- Three gaps at most, and real `<select>` and `<input>`: the phone brings its own wheel and keyboard, the arrow keys work, it posts without a script. The rest (name, phone, stairs) comes after the button.
- Choices up to 20 letters ("yorganımı yeniletmek"): measured, that fits at 320 px. A `<select>` doesn't wrap.
- **The answer is a sentence as well,** and says something at every combination, also "Dış cepheyi kışın boyamıyoruz, martta arayalım".
- The gaps look different from the text by more than colour: a line under them, an arrow at the ones that open.
- `field-sizing: content` makes a gap as wide as its word. An older browser shows the width of the longest choice: a wide gap, nothing broken.

## 9. Which of these is you?

For a trade whose customers arrive with one of three sentences: an accountant ("Vergi dairesinden yazı geldi."), a vet, a locksmith, a lawyer. No slogan
could answer all three, so the first screen **is** the three, in the customer's own words, and the choice goes on with them.

```html
<div class="haller">
  <details class="hal" name="hal" id="kur"><summary><h2>İş kuracağım.</h2></summary><p>Önce ne satacağınızı konuşuruz.</p></details>…
  <details class="hal" name="hal" id="yazi" open><summary><h2>Vergi dairesinden yazı geldi.</h2></summary><p>Bütün sayfaların fotoğrafını gönderin.</p></details>
</div>
```
```css
.haller { display: flex; min-height: 70svh; } .hal { flex: 1; min-width: 0; padding: 20px; } .hal[open] { flex: 1.5; }
.hal summary { list-style: none; cursor: pointer; } .hal summary::-webkit-details-marker { display: none; }
.hal h2 { margin: 0; font-size: clamp(1.5rem, 2.6vw, 2.75rem); line-height: 1.15; hyphens: manual; }
@media (max-width: 700px) { .haller { display: block; min-height: 0; } }
```
```js
const tell = () => { const id = document.querySelector('.hal[open]')?.id; if (id) for (const a of document.querySelectorAll('a[data-hal]')) { const [path, q] = a.getAttribute('href').split('?'), s = new URLSearchParams(q); s.set('hal', id); a.setAttribute('href', `${path}?${s}`); } };
document.querySelectorAll('.hal').forEach((d) => { d.addEventListener('toggle', tell); d.querySelector('summary').addEventListener('click', (e) => { if (d.open) e.preventDefault(); }); }); tell(); // one is always open
```

- **Open on arrival: the most worried one.** On a phone put it last, or it pushes the others off the screen.
- Behind each the same three lines: what you do, what we do, what we don't. Then the one button, and the form or message already names the case.
- Each has its colour, and the colour stays with it down to the form. Four at most; the fifth is "Başka bir şey" with the phone number.
