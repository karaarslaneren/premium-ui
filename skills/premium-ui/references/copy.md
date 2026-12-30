# Words as design: headlines and page copy

On top-tier sites the words are part of the composition: short, concrete,
set big. Weak copy ("Geleceği birlikte kuralım", "Dijital dönüşümün
öncüsü") makes a strong layout look like a template. §1–5 are headlines and
scene text, §6–8 the interface: buttons, errors, empty states, Turkish.

## 1. Find the words in the product

Before writing, collect 10–15 phrases the product and its users already
use: README, UI labels, config names, support texts, the founder's own
description, competitor gaps. Headlines come from these, not from a
slogan generator.

Then write ten headlines for the first scene, one per phrase, in the
patterns below. Strike those a competitor could use, that need the sub-text
to make sense, or that you wouldn't say aloud to a customer. Set the last two
in the real face at 375 and 1440 px: line breaks decide as much as words.

## 2. Headline patterns that work

| Pattern | Example |
| --- | --- |
| The result, with the real number | "Kargo kodu 15 dakikada müşterinde." |
| The visitor's question, answered | "Siparişin nerede? Artık sen de biliyorsun." |
| Before → after | "Üç panel yerine tek liste." |
| The object of the product | "Her paket, bir satır." |
| A plain claim + one twist word | "Stok eşit. **Her** pazaryerinde." |
| A plain label | "Elimizde kalanlar" |
| The question customers phone with | "Dolapta donar mı?" |
| The odd fact | "1.180 litre çıktı bu yıl" |

Rules:

- 2–7 words for display headlines, one idea, no comma chains. Mix the rows above:
  a page where every heading is a short sentence with a full stop reads as
  machine-made (`human-look.md`).
- One emphasis device per headline (the direction's `--em-*`), on the
  word that carries the meaning, not on a filler word.
- Turkish word order is a tool: the important word goes last for
  emphasis ("Gecikmeyi ilk sen gör.").
- Verbs over nouns ("bağla", "gör", "öde"), concrete nouns over abstract
  ones ("paket", "masa", "fatura" over "çözüm", "deneyim", "değer").
- Numbers only from the project (config, DB, user).

## 3. Banned (unless the product literally is it)

"geleceği", "dijital dönüşüm", "yenilikçi çözümler", "tek platformda her
şey", "sınırları zorla", "fark yarat", "bir adım önde", "kusursuz deneyim",
"güçlü", "akıllı", "yeni nesil", "inovatif", "seamless", "next-level",
"unlock", "elevate", emoji in headlines, three adjectives in a row. Also those found on real
Turkish trade sites in Dec 2026: "… buluşma noktası", "en unutulmaz …", "sektörün lideri",
"çözüm ortağınız", "en iyi seçiminiz", "zamansız zarafet".

"X değil, Y" ("Bir yazılım değil, bir ekip arkadaşı") at most once per page: it
spends half the sentence on what the product isn't. Say Y with its proof.
`verify.js` `aiCopyMoulds` counts it, the words above and word triplets.

Microcopy tells: "Oops"/"Hay aksi", exclamation marks in success messages
("Kaydedildi!"), Title Case In Turkish Headings (use sentence case),
quotes longer than three lines, cute-but-vague lines that name no object.

## 3b. Regulated or qualified claims

When a claim needs a legal qualifier (banking, health, finance: "X bir
banka değildir", "sonuçlar kişiden kişiye değişir"), keep the headline
clean and put a superscript footnote number on the word. The note goes in
small type above the footer. Don't hedge the headline itself
("…olabilir*").

## 4. The scene text stack

Each scene has at most: eyebrow (2–3 words; on at most a third of scenes,
numbered only for a real sequence — `visual-critique.md` §2b),
headline, one sentence of body (≤ 25 words, one longer explanation per page), one action. More text goes to
a detail page or an expandable list, not the scene.

## 5. Check

Read the page's headlines alone, top to bottom, as a list. They should
tell the product's story without the rest of the page, and none of them
could sit on a competitor's site unchanged (the swap test).

Then list the button labels alone: each must be clear without its surroundings.

## 6. Interface text

**Buttons** name the result: verb + object ("Faturayı indir", "Send
invoice"). The dialog's title, its button and the toast after it use the same
verb: "3 sipariş silinsin mi?" → "3 siparişi sil" → "3 sipariş silindi".
Never "Evet/Hayır" or "Tamam" for a decision.

**"İptal" trap:** in a dialog that cancels an order, "İptal" and "İptal et"
look the same. Use "Siparişi iptal et" / "Vazgeç", and "Vazgeç" as the way out
of every dialog.

**Errors:** what happened + what to do now, no blame, no code first.

| Instead of | Write |
| --- | --- |
| "Geçersiz giriş" / "Invalid input" | "IBAN 26 karakter olmalı, 24 girdin." / "IBAN needs 26 characters; you entered 24." |
| "Bir hata oluştu" | "Bağlantı koptu, değişiklikler kaydedilmedi. Tekrar dene." |
| "Error 403" | "Bu sayfayı yalnızca yöneticiler görebilir. Yöneticinden erişim iste." |

Say what was kept or lost ("Yazdıkların duruyor"). A support code goes last, small.

**Empty states:** what will be here + the one action that fills it: "Henüz
sipariş yok. Mağazanı bağlayınca burada görünür."

**English:** sentence case, contractions, no "please" or "successfully",
"Delete 3 orders?" rather than "Are you sure?".

## 7. Turkish grammar in templates

- **Register:** choose sen or siz once and note it in the brief.
  Healthcare, law, banking and public services usually expect siz. It shows in
  every ending: "Mağazanı bağla, siparişlerin gelsin" / "Mağazanızı bağlayın,
  siparişleriniz gelsin". Short button labels stay in the bare form in both
  ("Kaydet", "Sil"); possessives in them still follow the register.
- **After a number the noun is singular:** "3 sipariş", never "3
  siparişler". Zero gets its own sentence ("Sipariş yok").
- **Suffix after a variable:** the ending depends on the last *spoken*
  sound (Ayşe'nin, Mehmet'in, Uğur'un; Charles defeats any rule). Don't
  concatenate `{name}'nin`. Move the variable out of the inflected position:
  "Ayşe · 12 sipariş", "Müşteri: Ayşe".
- **Suffix after a number** follows how it is read: 3'te, 5'te, 6'da, 9'da,
  10'da, 40'ta, 60'ta, 70'te, 100'de; "%20'si" (sign first, no space), "14:30'da". A template can't write one ending for all:
  use a form without a suffix ("Kalan: 3 gün", "Saat 14:30"), or let the number choose:

  ```js
  // ek(14, 'de') → "14'te" · ek('10:40', 'de') → "10:40'ta" · ek('07:00', 'den') → "07:00'den" · ek(1250, 'e') → "1250'ye"
  // ek('₺48.600', 'e') → "₺48.600'ya" · ek('15 Ocak', 'e') → "15 Ocak'a" · ek('Terzi Sokağı', 'de', true) → "Terzi Sokağı'nda"
  const SOZ = ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'], ON = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
  const son = (n) => (n === 0 ? 'sıfır' : n % 10 ? SOZ[n % 10] : n % 100 ? ON[(n % 100) / 10] : n % 1000 ? 'yüz' : n % 1e6 ? 'bin' : n % 1e9 ? 'milyon' : 'milyar'); // the last word said aloud
  // Units are read out in full (cm: santimetre), TL letter by letter, ₺ as lira
  const OKU = { '₺': 'lira', TL: 'tele', m: 'metre', cm: 'santimetre', mm: 'milimetre', km: 'kilometre', 'm²': 'metrekare', 'm³': 'metreküp', kg: 'kilogram', g: 'gram', lt: 'litre', L: 'litre', dk: 'dakika', sn: 'saniye', kW: 'kilovat', kWh: 'kilovatsaat', GB: 'gigabayt', MB: 'megabayt', '°C': 'derece' };
  const TAKVIM = /(^|\s)(Ocak|Şubat|Mart|Nisan|Mayıs|Haziran|Temmuz|Ağustos|Eylül|Ekim|Kasım|Aralık|Pazartesi|Salı|Çarşamba|Perşembe|Cuma|Cumartesi|Pazar)$/;
  function ek(value, hal, yer = false) { // hal: de, den, e, i, in. yer: true for a street, district or city, never for a person. What it can't read comes back without an ending
    const s = String(value).trim(), t = s.match(/^(\d{1,2})[:.](\d{2})$/), unit = s.startsWith('₺') ? '₺' : s.match(/^[\d.,\s–-]+\s?(\D+)$/)?.[1], n = s.replace(/^[%\-−]+|[.\s]/g, '').split(','); // 1,5: the part after the comma is said last
    let w = OKU[unit]; if (!w && (yer || TAKVIM.test(s))) w = s.toLocaleLowerCase('tr').split(/\s/).at(-1);
    if (!w) { if (!t && n.some((x) => !/^\d+$/.test(x))) return s; w = son(t ? +t[2] || +t[1] : +n.at(-1)); }
    const v = [...w].filter((c) => 'aeıioöuü'.includes(c)).at(-1); if (!v) return s;
    const open = 'aıou'.includes(v) ? 'a' : 'e', close = { a: 'ı', ı: 'ı', o: 'u', u: 'u', e: 'i', i: 'i', ö: 'ü', ü: 'ü' }[v];
    const its = yer && /(oğlu|adası|hisarı|kapısı|caddesi|sokağı|bulvarı|mahallesi|meydanı|çarşısı|sitesi|yolu)$/.test(w); // Çınar Caddesi'nde, Beyoğlu'na: "of" names take an n
    const vowel = 'aeıioöuü'.includes(w.at(-1)), d = its ? 'nd' : 'çfhkpsşt'.includes(w.at(-1)) ? 't' : 'd', y = its ? 'n' : vowel ? 'y' : '';
    return `${s}${/[²³]$/.test(s) ? '' : "'"}${{ de: d + open, den: d + open + 'n', e: y + open, i: y + close, in: (vowel ? 'n' : '') + close + 'n' }[hal]}`; // m²den: no apostrophe after a raised figure (TDK)
  }
  ```

- **Durations** from `Intl.DurationFormat` (Chrome 129, Safari 16.4, Firefox 136): `long` "2 saat 15 dakika", `short` "2 sa. 15 dk." for tables.
  Never `narrow` in Turkish: there "2h" is two *weeks*, "2s" two hours in one browser and "2sa" in the other. Nothing at all comes back for zero: write "hemen" yourself. Some browsers put a no-break
  space inside: don't compare the text, compare the minutes.
- **Apostrophe** separates endings from proper names and numbers
  ("Trendyol'a", "2026'da"), never from common nouns ("mağazaya"). One kind
  of apostrophe everywhere.

## 8. Phrases that sound translated

| Translated | Natural |
| --- | --- |
| "Başarıyla kaydedildi" | "Kaydedildi" |
| "Lütfen e-posta adresinizi giriniz" | label "E-posta", no sentence |
| "Bir mağaza ekle" ("a" is not needed) | "Mağaza ekle" |
| "Ödeme işlemini gerçekleştir" | "Öde" |
| "Emin misiniz?" | "Fatura silinsin mi?" |
| "Daha fazla öğren" | "Nasıl çalıştığını gör" |
| "Siparişleriniz tarafımızca hazırlanmaktadır" | "Siparişini hazırlıyoruz" (or "Siparişinizi", by register) |
| "Size geri döneceğiz" | "Yarın 18:00'e kadar yazarız" (only if true) |

Search for "-maktadır / -mektedir", "gerçekleştir", "tarafından",
"başarıyla" and rewrite with a plain verb and a named subject. The test: would
you say it across a counter?
