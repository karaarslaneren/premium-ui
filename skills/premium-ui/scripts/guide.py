#!/usr/bin/env python3
"""Print only the guide sections a job needs.

    python3 guide.py landing | panel | shop | redesign    what to read before the first line of code, in one go (~10-30 KB)
    python3 guide.py panel-patterns                       that guide's sections with their sizes
    python3 guide.py panel-patterns 8b 12                 two sections of it
    python3 guide.py recipes "Sign in"                    a section by the words in its heading
    python3 guide.py find iptal randevu                   which sections speak of it, in the brief's own words
"""
import re
import sys
from pathlib import Path

GUIDES = Path(__file__).resolve().parent.parent / "references"
SETS = {
    "landing": (["direction-finding 1 2 2a 4 5", "high-end 1 1b", "copy 2 3", "mobile 1 3", "human-look 1",
                 'type-library "How to choose" "Wiring"', "visual-critique 2b"],
                "board: proposal-board · colours and scales: craft-baseline 1 · no photos: drawing 1 2 3 · something to operate: interaction 1 2 · a small thing for sale, at its real size: interaction 7 · bought for its inside, layers: depth 8 · hard to find: drawing 3c · seasons: drawing 3d · clothes and curtains: drawing 3e · furniture, floors: drawing 3f · ceramics: drawing 3g · single pieces for sale: drawing 3h · bakery: drawing 3i · "
                'the answer changes with the day or hour: interaction 6 · booking, contact: recipes Booking Contact WhatsApp "After sending", component-craft "Form flow" · '
                "call or buy bar: mobile 4 · other pieces: recipes · before showing: human-look 2, visual-critique 1 2, high-end \"Level check\", mobile \"Level check\""),
    "panel": (["panel-patterns 1 2 3 4 6 10", "panel-shapes 1", "direction-finding 1", "craft-baseline 1",
               'type-library "How to choose" "Wiring"', "copy 6"],
              "the phone, before its first line: mobile 4 · sentences with a name or a number in them (Ali'ye, 5'i): copy 7 · saving, undo, live numbers: panel-patterns 12 · tables: panel-patterns 8 · schedule: 8b · map: 8f · charts: 7 · the owner's month in one page: 7b · due dates of many rows on one line: 7c · finding: 9 · settings: 11 · approvals: 8g · sync, import, backup: 8h · the same customer twice: 8i · people on the road: 8j · closing the till: 8k · days off: 8l · who owes us: 8m · roles: 13 · giving permissions: 13b · shifts that hand over: 10b · one message to many: 12c · a new customer's first day: 15a · shelf labels: 15d · any form: component-craft \"Form flow\" \"Choosing the control\", mobile 5 · phone menus, sheets, tables: mobile 6 · before showing: panel-patterns 15 and its \"Level check\" (a section of its own)"),
    "redesign": (["redesign 1 2 3 3b 4"], "a rebuild also needs the set of its kind: landing, panel or shop"),
}
SETS["shop"] = (SETS["landing"][0], SETS["landing"][1] + ' · list and filters: recipes "Filtered list" · size and fit: recipes "Does it fit" · product page: high-end "Lessons" (Shops), mobile 4 · basket: recipes Basket · checkout: component-craft "Form flow" · after the order: recipes "After sending"')


def sections(name):
    path = next((p for p in (GUIDES / f"{name}.md", GUIDES / "sectors" / f"{name}.md", GUIDES / "stacks" / f"{name}.md") if p.exists()), None)
    if not path:
        sys.exit(f"no guide {name}. There are: {', '.join(sorted(p.stem for p in GUIDES.rglob('*.md')))}; sets: {', '.join(SETS)}")
    parts, code = [["(top)", ""]], False
    for line in path.read_text(encoding="utf-8").splitlines(keepends=True):
        code ^= line.lstrip().startswith("```")
        if line.startswith("## ") and not code:
            parts.append([line[3:].strip(), ""])
        parts[-1][1] += line
    return parts


# Words of a Turkish brief whose section speaks English: brief word → word in the heading (a pattern).
SAME = dict(p.split(":") for p in ("yanlislikla:closed.by.mistake kapandi:closed.by.mistake vade:one.time.axis son.gun:one.time.axis kirala:renting kiralik:renting depozito:renting sefer:timetable tarife:timetable vapur:timetable taksit:instalment etkinlik:event.page konser:event.page bilet:event.page abonelik:subscription abone:subscription spam:junk captcha:junk robot:junk ekstre:who.owes borc:who.owes alacak:who.owes veresiye:who.owes tahsilat:who.owes izin:day.off tatil.iste:day.off bakim:device garanti:device karne:device bulanik:photo.upload fotograf.gonder:photo.upload kasa:till kapanis:till gun.sonu:till ekmek:bread firin:bread sakin:quiet yogun:quiet kalabalik:quiet toplu:one.message sms:one.message duyuru.gonder:one.message raf:shelf.is tek.parca:shelf.is etiket:labels barkod:labels seramik:pots comlek:pots fincan:pots vazo:pots ahsap:wood mobilya:wood parke:wood dolap:wood kumas:sewn giysi:sewn gomlek:sewn perde:sewn teslim:which.day gelir:which.day rota:on.the.road saha:on.the.road kurye:on.the.road ziyaret:on.the.road hediye:present mevsim:season sezon:season vardiya:handing.over devir:handing.over devret:handing.over nobet:handing.over neden:inside.this maliyet:inside.this pahali:inside.this ariza:something.is servis:something.is bozul:something.is tamir:something.is varyant:colour.and renk.sec:colour.and secenek:colour.and beden:which.size numara:which.size odak:redrawing mukerrer:twice birlestir:twice cift:twice miktar:how.much litre:how.much metraj:how.much hesap:how.much|calculator bekle:waiting dolu:waiting kontenjan:waiting stokta:waiting yol:way.there harita:map rapor:the.month ozet:the.month ciro:the.month katman:taken.apart kesit:taken.apart kiyas:side.by karsilastir:side.by boyut:real.size boy:real.size olcu:real.size kurulum:.*first.day bos:states kapali:takes tatil:takes usta:opening kasiyer:permission personel:permission cizili:higher gri:accessib okun:accessib kontrast:accessib tablet:counting|tablet "
    "eski:higher degisim:back kargo:basket|siparisim teklif:quote arama:search onay:approv stok:stock yazdir:print koyu:dark indirim:price fiyat:pric tablo:table grafik:chart "
    "form:form takvim:schedule randevu:booking ayar:setting bildirim:notif yorum:say hata:save sekme:tabs filtre:filter urun:shop eposta:e-mail mail:e-mail "
    "iletisim:contact adres:contact saat:open galeri:gallery video:video font:type renk:colour hareket:motion telefon:phone mobil:mobile kurs:course "
    "yayin:launch canli:launch google:find 404:found sifre:sign giris:sign rol:roles yetki:permission sayim:counting liste:list klavye:keyboard sohbet:chat").split())


def fold(s):  # "İptal", "IPTAL" and "iptal" are one word, and so are "kargo ücreti" and "kargo ucreti"
    return s.translate(str.maketrans("İIıŞşĞğÜüÖöÇç", "iiissgguuoocc")).lower()


def find(words, limit=6):
    """Sections by the words of the brief: heading and quoted copy count most, then how many of the words, then how often."""
    want = []
    for w in map(fold, " ".join(words).split()):
        if len(w) > 1:
            want.append((re.compile(r"(?<!\w)" + re.escape(w)), next((re.compile(rf"(?<!\w)(?:{en})") for tr, en in SAME.items() if w.startswith(tr)), None)))
    found = []
    for path in GUIDES.rglob("*.md"):
        if path.stem == "learning":  # how to extend the skill, not how to design
            continue
        for head, text in sections(path.stem)[1:]:
            title, lines = fold(head), text.splitlines()
            body = fold(text)
            hits, named = [len(w.findall(body)) for w, _ in want], [bool(w.search(title) or en and en.search(title)) for w, en in want]
            if not any(hits) and not any(named):
                continue
            quoted = fold(" ".join(re.findall(r'"([^"\n]+)"', text)))
            score = sum((12 if t else 0) + (3 if w.search(quoted) else 0) + (4 if n else 0) + min(n, 5) for (w, _), n, t in zip(want, hits, named))
            line = next((l.strip() for l in lines[1:] if any(w.search(fold(l)) for w, _ in want)), next((l.strip() for l in lines[1:] if l.strip()), ""))
            found.append((score, path.stem, head, len(text.encode()), line[:110]))
    return sorted(found, key=lambda f: (-f[0], f[3]))[:limit]


def pick(name, wanted):
    parts, out = sections(name), []
    for w in wanted:
        by_number = re.fullmatch(r"§?(\d+[a-z]?)\.?", w)
        hit = [p for p in parts if (p[0].startswith(by_number[1] + ".") if by_number else w.lower() in p[0].lower())]
        if not hit:
            near = "".join(f'\n  {g} "{h}"' for _, g, h, _, _ in find([w], 4))
            sys.exit((f"{name} has no section {w}. The word stands in:{near}\n" if near else f"{name} has no section {w}. ") + f"{name} has: {' | '.join(h for h, _ in parts[1:])}")
        out += [p for p in hit if p not in out]
    return "".join(f"<!-- {name}.md -->\n{text.rstrip()}\n\n" for _, text in out)


def main(argv):
    if not argv or argv[0] in ("-h", "--help"):
        print(__doc__)
    elif argv[0] == "find" and argv[1:]:
        rows = find(argv[1:])
        print("\n".join(f'{g} "{h}"  {n} B\n    {line}' for _, g, h, n, line in rows) or "nothing: try another word, Turkish or English")
    elif argv[0] in SETS and len(argv) == 1:
        jobs, later = SETS[argv[0]]
        split = [re.findall(r'"[^"]+"|\S+', j) for j in jobs]
        # The list stands first: a tool that cuts long output cuts the end. Each set stays under 29,000 characters for the same reason (test-guides.py).
        print(f"Read this now. Later, when its step comes (guide.py <guide> <section>): {later}\n\n" + "".join(pick(name, [w.strip('"') for w in rest]) for name, *rest in split).rstrip())
    elif len(argv) == 1:
        print("\n".join(f"{len(t.encode()):6d}  {h}" for h, t in sections(argv[0].removesuffix(".md"))))
    else:
        print(pick(argv[0].removesuffix(".md"), argv[1:]))


if __name__ == "__main__":
    main(sys.argv[1:])
