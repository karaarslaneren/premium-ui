#!/usr/bin/env python3
"""Print only the guide sections a job needs.

    python3 guide.py landing | panel | shop | redesign    what to read before the first line of code, in one go (~10-30 KB)
    python3 guide.py panel-patterns                       that guide's sections with their sizes
    python3 guide.py panel-patterns 8b 12                 two sections of it
    python3 guide.py recipes "Sign in"                    a section by the words in its heading
    python3 guide.py find iptal randevu                   which sections speak of it, in the brief's own words
"""
import os
import zlib
import re
import sys
from pathlib import Path

GUIDES = Path(__file__).resolve().parent.parent / "references"
SETS = {
    "landing": (["direction-finding 1 2 2a 4 5", "high-end 1 1b", "copy 2 3", "mobile 1 3", "human-look 1",
                 'type-library "How to choose"', "visual-critique 2b"],
                "board: proposal-board · the font files, before the first CSS: type-library Wiring · colours and scales: craft-baseline 1 · no photos: drawing 1 2 3 · something to operate: interaction 1 2 · a small thing, at its real size: interaction 7 · its layers: depth 8 · a catalogue: drawing 3b · hard to find: 3c · seasons: 3d · clothes: 3e · wood: 3f · ceramics: 3g · single pieces: 3h · bakery: 3i · hair: 3j · no logo: 3k · receipt, ticket, tag: 3l · rugs: 3m · fruit, eggs: 3n · "
                'questions before the price: interaction 8 · the answer changes with the day or hour: interaction 6 · booking, contact: recipes Booking Contact WhatsApp "After sending", component-craft "Form flow" · '
                "call or buy bar: mobile 4 · questions, who we are, jobs done, the van's days: recipes Accordion \"Who are you\" \"Jobs done\" \"the van\" · sixty more: `guide.py recipes` lists them · footer: high-end \"The footer\" · before showing: human-look 2, visual-critique 1 2, high-end \"Level check\", mobile \"Level check\""),
    "panel": (["panel-patterns 1 2 3 4 6 10", "panel-shapes 1", "direction-finding 1", "craft-baseline 1",
               'type-library "How to choose"', "copy 6"],
              "the font files, before the first CSS: type-library Wiring · the phone, first of all: mobile 4 · names and numbers in sentences (Ali'ye, 5'i): copy 7 · figures that add up: panel-patterns 3b · dates, sorting, CSV: 5 · charts: 7 · the month: 7b · due dates on one line: 7c · tables: 8 · schedule: 8b · free on some days: 8c · bulk prices: 8d · stock count: 8e · map: 8f · approvals: 8g · sync, import, backup: 8h · a customer twice: 8i · on the road: 8j · closing the till: 8k · days off: 8l · who owes us: 8m · what to order: 8n · attendance: 8o · orders by phone: 8p · our bottles: 8q · which van: 8r · repeating jobs: 8s · tables in a room: 8t · a visit in two taps: 8u · one piece, two events: 8v · finding: 9 · handing over a shift: 10b · settings: 11 · saving, undo, live: 12 · notifications: 12b · one message to many: 12c · roles: 13 · permissions: 13b · dark: 14 · first day: 15a · print: 15b · wall screen: 15c · shelf labels: 15d · keys: 16 · Excel, history, photos: recipes \"Bring a list\" \"Who changed\" \"The owner adds\" · forms: component-craft \"Form flow\" \"Choosing the control\", mobile 5 · phone menus, sheets, tables: mobile 6 · before showing: panel-patterns 15 \"Level check\""),
    "redesign": (["redesign 1 2 3 3b 4"], "a rebuild also needs the set of its kind: landing, panel or shop"),
}
SETS["shop"] = (SETS["landing"][0], SETS["landing"][1] + ' · list and filters: recipes "Filtered list" · size and fit: recipes "Does it fit" · product page: high-end "Lessons" (Shops) · basket, code, saved, gift, day, returns: recipes Basket "discount code" "Put aside" "a present" "will it arrive" "Sending something back" · checkout: component-craft "Form flow" · after the order: recipes "After sending"')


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
SAME = dict(p.split(":") for p in ("durumunuz:which.of.these hangisi.siz:which.of.these gelinlik:one.dress abiye:one.dress tadilat:one.dress kapora:renting.something akordeon:accordion adet:how.many.pieces toptan:how.many.pieces klise:how.many.pieces kalip:how.many.pieces kademe:how.many.pieces paylas:ask.at.home linki.kopya:ask.at.home arkadas:ask.at.home eldiven:two.taps hasta:two.taps dosyasi:two.taps prova:which.day.will cevrimdisi:go.through ogle.aras:contact asi.takib:one.time.axis "
    "iki.sekme:two.tabs masa.plan:arranging.a.room salon.plan:arranging.a.room oturma.plan:arranging.a.room stant:arranging.a.room yerlesim:arranging.a.room portfo:jobs.done yanlislikla:closed.by.mistake kapandi:closed.by.mistake vade:one.time.axis son.gun:one.time.axis tedarik:what.to.order stok.bit:what.to.order siparis.et:what.to.order siparis.ver:what.to.order fis:edge.says tente:edge.says etiket.gibi:edge.says yirtma:edge.says cumle.gibi:one.sentence cumleyle:one.sentence onarim:something.is.broken yenile:something.is.broken sira.var:which.day dakika.yaz:turkish.grammar sure.yaz:turkish.grammar dikis:sewn yorgan:sewn ismarlama:which.day hece:long.turkish tasan.kelime:long.turkish sube:which.branch bayi:which.branch en.yakin:which.branch hakkimizda:who.are.you tarihce:who.are.you kimiz:who.are.you hikaye:who.are.you logo:nobody.else.has amblem:nobody.else.has desen:nobody.else.has susleme:nobody.else.has altbilgi:footer.is.not ice.aktar:from.excel rezerv:booking istatistik:charts.answer gosterge:charts.answer sirala:tables.are sayfala:tables.are yukleniyor:states animasyon:motion|animations gecis.efekt:state.transitions buton:buttons dugme:buttons kisayol:keyboard yan.menu:theme.and.shell mutfak.ekran:on.the.wall karanlik:dark.mode paylas:link.is.shared referans:jobs.done silme:undo popup:overlays|a.notice slider:carousel blog:reading.page fatura:who.owes uye.ol:sign.in dosya.yukle:photo.upload musteri.kart:list.{1,4}detail puan:tenth.coffee damga:tenth.coffee sadakat:tenth.coffee hali.desen:a.rug kilim:a.rug hangi.gun.gel:van.come evden.al:van.come kapidan.al:van.come servis.gun:van.come arac.gun:van.come bolge:van.come|which.branch favori:put.aside begen:put.aside istek.liste:put.aside telefonla.siparis:phone.rings siparis.gir:phone.rings siparis.al:phone.rings arayan:phone.rings her.zamanki:phone.rings bos.damacana:ours,.but emanet:ours,.but iade.kap:ours,.but bos.kap:ours,.but bos.sise:ours,.but dagit:which.van sevk:which.van araclara:which.van hangi.kurye:which.van gorev:sheet.on.the.wall gorev.list:sheet.on.the.wall kontrol.listesi:sheet.on.the.wall temizlik.cizelge:sheet.on.the.wall acilis:sheet.on.the.wall hijyen:sheet.on.the.wall yedek.liste:waiting.list sira.bekle:waiting.list havale:after.sending|instalment telafi:course.or.a.tour manav:crate meyve:crate sebze:crate yumurta:crate bulten:letter.now abone.ol:letter.now kampanya.izni:letter.now ticari.ileti:letter.now iys:letter.now havalede:discount.code kutuya.sig:basket ses.cal:vibration.and.sound sesli:vibration.and.sound zil.sesi:vibration.and.sound siparis.sesi:on.the.wall uyari.sesi:on.the.wall kupon:discount.code indirim.kod:discount.code promosyon:discount.code soru:accordion sss:accordion hasat:what.is.there aidat:who.owes ogrenci:who.is.here yoklama:who.is.here devamsiz:who.is.here puantaj:who.is.here memnuniyet:one.question anket:one.question sikayet:one.question geri.bildirim:one.question sertifika:certificate diploma:certificate belge.dogru:certificate belge.sorg:certificate boya.ne:how.long ne.kadar:how.long|how.much sac:how.long ne.kadar.surer:how.long kirala:renting kiralik:renting depozito:renting|ours,.but sefer:timetable tarife:timetable vapur:timetable taksit:instalment etkinlik:event.page konser:event.page bilet:event.page abonelik:subscription abone:subscription spam:junk captcha:junk robot:junk ekstre:who.owes borc:who.owes alacak:who.owes veresiye:who.owes tahsilat:who.owes izin:day.off tatil.iste:day.off bakim:device garanti:device karne:device bulanik:photo.upload fotograf.gonder:photo.upload kasa:till kapanis:till gun.sonu:till ekmek:bread firin:bread sakin:quiet yogun:quiet kalabalik:quiet toplu:one.message sms:one.message duyuru.gonder:one.message raf:shelf.is tek.parca:shelf.is etiket:labels barkod:labels seramik:pots comlek:pots fincan:pots vazo:pots ahsap:wood mobilya:wood parke:wood dolap:wood kumas:sewn giysi:sewn gomlek:sewn perde:sewn teslim:which.day gelir:which.day rota:on.the.road saha:on.the.road kurye:on.the.road ziyaret:on.the.road hediye:present mevsim:season sezon:season vardiya:handing.over devir:handing.over devret:handing.over nobet:handing.over neden:inside.this maliyet:inside.this pahali:inside.this ariza:something.is servis:something.is bozul:something.is tamir:something.is varyant:colour.and renk.sec:colour.and secenek:colour.and beden:which.size numara:which.size odak:redrawing mukerrer:twice birlestir:twice cift:twice miktar:how.much litre:how.much metraj:how.much hesap:how.much|calculator bekle:waiting dolu:waiting kontenjan:waiting stokta:waiting yol:way.there harita:map rapor:the.month ozet:the.month ciro:the.month katman:taken.apart kesit:taken.apart kiyas:side.by karsilastir:side.by boyut:real.size boy:real.size olcu:real.size kurulum:.*first.day bos:states kapali:takes tatil:takes usta:opening kasiyer:permission personel:permission cizili:higher gri:accessib okun:accessib kontrast:accessib tablet:counting|tablet "
    "eski:higher degisim:back kargo:basket|siparisim teklif:quote arama:search onay:approv stok:stock yazdir:print koyu:dark indirim:price fiyat:pric tablo:table grafik:chart "
    "form:form takvim:schedule randevu:booking ayar:setting bildirim:notif yorum:say hata:save sekme:tabs filtre:filter urun:shop eposta:e-mail mail:e-mail "
    "iletisim:contact adres:contact saat:open galeri:gallery video:video font:type renk:colour hareket:motion telefon:phone mobil:mobile kurs:course "
    "yayin:launch canli:launch google:find 404:found sifre:sign giris:sign rol:roles yetki:permission sayim:counting liste:list klavye:keyboard sohbet:chat").split())


# The client's trade → where to look. "no sector guide" is said on purpose: then direction-finding 1 starts from the business itself.
TRADES = {
    "gelinlik abiye smokin kostum.kira": 'no sector guide · panel-patterns 8v 8m · recipes "Renting something out" "Booking" "Put aside" · drawing 3e',
    "veteriner": 'no sector guide · panel-patterns 8p 8u 7c 10 · recipes "Booking" "Contact" "Something is broken"',
    "lokanta restoran kafe kahveci pastane meyhane donerci pideci": 'restaurants · recipes "Menu and price list"',
    "firin ekmek": 'restaurants · drawing 3i',
    "otel pansiyon bungalov tatil.ev": 'boutique-hotels · recipes "Booking" "Changing or cancelling"',
    "insaat konut muteahhit": "housing-projects",
    "emlak gayrimenkul": 'housing-projects 2 · recipes "Filtered list" "Two or three side by side"',
    "fabrika uretici imalat sanayi toptan ambalaj promosyon.urun": 'manufacturers · recipes "How many pieces, how much?" "A quote"',
    "doktor hekim klinik kadin.dogum muayenehane dis.hekim disci psikolog fizyoterap diyetisyen": 'womens-health 4 · recipes "Booking" "Changing or cancelling"',
    "(?<!oto.)kuafor berber guzellik masaj tirnak dovme": 'no sector guide · drawing 3j · recipes "How long, how much" "Menu and price list" "Booking" "Changing or cancelling"',
    "tesisat elektrikci anahtarci saat.tamir telefon.tamir kombi klima beyaz.esya oto.servis oto.tamir asansor cilingir": 'no sector guide · recipes "Something is broken" "What is inside this price?" "The device\'s own page" "Jobs done" · panel-patterns 8j',
    "nakliyat temizlik boyaci badana bahcivan": 'no sector guide · recipes "What is inside this price?" "How much do I need?" "Jobs done" · panel-patterns 8j',
    "hali.yika kuru.temizleme damacana su.bayi sutcu tupcu": 'no sector guide · panel-patterns 8p 8q 8r 8j 8k · recipes "Which day does the van come?" "What is inside this price?" "Hand over to WhatsApp"',
    "manav meyve sebze pazarci yumurta": 'no sector guide · drawing 3n 3d · recipes "Menu and price list" "Which day does the van come?" "Hand over to WhatsApp"',
    "hali(?!\\w|.saha) halici halilar kilim": 'no sector guide · drawing 3m · interaction 2 · recipes "What is inside this price?" "Which day will it arrive?"',
    "hali.saha tenis.kort bilardo": 'no sector guide · recipes "Booking" "Full: the waiting list" "Changing or cancelling" "When is it quiet?"',
    "oto.kuafor oto.yikama": 'no sector guide · recipes "What is inside this price?" "Menu and price list" "When is it quiet?" "The tenth coffee"',
    "matbaa tabela.ci kartvizit davetiye": 'no sector guide · drawing 1 3k 3l · interaction 2 7 · recipes "How many pieces, how much?" "A quote" "Photo upload" "Which day will it arrive?"',
    "balikci kasap sarkuteri aktar baharat tursu": 'no sector guide · drawing 3h 3n · recipes "Menu and price list" "Basket" "Which day will it arrive?" "A notice that takes itself down"',
    "kirtasiye sahaf kitapci oyuncakci nalbur": 'no sector guide · drawing 3h · recipes "Filtered list" "Search on the site" "Put aside" "Basket"',
    "optik gozlukcu": 'no sector guide · interaction 7 · recipes "Which size?" "Colour and size" "Booking"',
    "muze tiyatro sergi(?!le) sinema kutuphane": 'no sector guide · interaction 6 · recipes "An event page" "Contact" "Must it be accessible" "More than one language"',
    "cay.bahce nargile bufe": 'restaurants · recipes "Menu and price list" "Contact" · drawing 3d',
    "apartman(?!.daire) site.yonetim muhtar koy.dernek hemseri": 'no sector guide · recipes "A notice that takes itself down" "Contact" · panel-patterns 8m 8g 12c',
    "piyano akort enstruman saz.yapim luthier": 'no sector guide · interaction 1 2 5 8 · recipes "Which day does the van come?" "Jobs done" "Contact"',
    "ayakkabi.tamir topuk pence fermuar canta.tamir lostra": 'no sector guide · drawing 1 3 · interaction 8 · recipes "Something is broken" "What is inside this price?" "Contact"',
    "marangoz mobilya dograma parke": 'no sector guide · drawing 3f · interaction 7 · recipes "What is inside this price?"',
    "terzi giyim butik(?!.otel) ayakkabi(?!.tamir) perde yorganci dosemeci": 'no sector guide · drawing 3e · recipes "Which size?" "Colour and size"',
    "bakirci demirci kunduraci sarac saatci ciltci hattat cinici": 'no sector guide · recipes "Jobs done" "Who are you?" "Which day will it arrive?" · art-direction 3',
    "arici bal.ure zeytin ciftlik peynir recel gida": 'no sector guide · drawing 3d 3h · recipes "Menu and price list" "Basket" "Which day will it arrive?"',
    "seramik comlek": "no sector guide · drawing 3g 3h",
    "cicek(?!li) taki kuyumcu hediyelik": 'no sector guide · recipes "It is a present" "Which day will it arrive?"',
    "kurs okul egitim.merkez sertifika.program surekli.egitim dershane akademi": 'courses · recipes "A course or a tour" "Is this certificate real?" "Paying in instalments"',
    "atolye yoga pilates spor.salon dans kres": 'no sector guide · recipes "A course or a tour" "An event page" "When is it quiet?"',
    "dugun nisan.salon kir.bahce organizasyon konser festival": 'no sector guide · recipes "An event page" "Booking"',
    "mimar peyzaj fotografci grafiker": 'no sector guide · recipes "Jobs done" "Photo gallery" "Contact"',
    "avukat hukuk.buro muhasebe musavir smmm": 'professions · interaction 9 · recipes "Contact"',
    "danisman sigorta dernek belediye eczane": 'no sector guide · recipes "Contact" "After sending"',
    "magaza e-ticaret eticaret online.satis": "guide.py shop",
}


def trade(text):  # the trades named in a brief, as [(word, where)]
    t = fold(text)
    return [(m[0], where) for words, where in TRADES.items() if (m := re.search(r"(?<!\w)(?:" + words.replace(" ", "|") + ")", t))]


def fold(s):  # "İptal", "IPTAL" and "iptal" are one word, and so are "kargo ücreti" and "kargo ucreti"
    return s.translate(str.maketrans("İIıŞşĞğÜüÖöÇç", "iiissgguuoocc")).lower()


def find(words, limit=6):
    """Sections by the words of the brief: heading and quoted copy count most, then how many of the words, then how often."""
    want = []
    for w in map(fold, " ".join(words).split()):
        if len(w) > 1:
            want.append((re.compile(r"(?<!\w)" + re.escape(w)), next((re.compile(rf"(?<!\w)(?:{en})") for tr, en in SAME.items() if w.startswith(tr)), None)))
    phrase = fold(" ".join(words))  # "gun.sonu": two words that mean something only together
    want += [(re.compile(r"(?!)"), re.compile(rf"(?<!\w)(?:{en})")) for tr, en in SAME.items() if "." in tr and re.search(r"(?<!\w)" + tr, phrase)] * 2  # and more than either word alone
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


def turned(text):
    """The tables of faces, started at another row in every project folder: whoever reads a list takes its first line."""
    def turn(m):
        rows = m[2].splitlines(keepends=True)
        k = zlib.crc32(os.getcwd().encode()) % len(rows)
        return m[1] + "".join(rows[k:] + rows[:k])
    return re.sub(r"(\| Face \|[^\n]*\n\| ---[^\n]*\n)((?:\|[^\n]*\n)+)", turn, text)


def pick(name, wanted):
    parts, out = sections(name), []
    for w in wanted:
        by_number = re.fullmatch(r"§?(\d+[a-z]?)\.?", w)
        hit = [p for p in parts if (p[0].startswith(by_number[1] + ".") if by_number else w.lower() in p[0].lower())]
        if not hit:
            near = "".join(f'\n  {g} "{h}"' for _, g, h, _, _ in find([w], 4))
            sys.exit((f"{name} has no section {w}. The word stands in:{near}\n" if near else f"{name} has no section {w}. ") + f"{name} has: {' | '.join(h for h, _ in parts[1:])}")
        out += [p for p in hit if p not in out]
    return "".join(f"<!-- {name}.md -->\n{(turned(text) if name == 'type-library' else text).rstrip()}\n\n" for _, text in out)


def main(argv):
    if not argv or argv[0] in ("-h", "--help"):
        print(__doc__)
    elif argv[0] == "find" and argv[1:]:
        for word, where in trade(" ".join(argv[1:])):
            print(f"trade, {word}: {where}")
        rows = find(argv[1:])
        if rows or not trade(" ".join(argv[1:])):
            print("\n".join(f'{g} "{h}"  {n} B\n    {line}' for _, g, h, n, line in rows) or "nothing: try another word, Turkish or English")
    elif argv[0] in SETS and len(argv) == 1:
        jobs, later = SETS[argv[0]]
        split = [re.findall(r'"[^"]+"|\S+', j) for j in jobs]
        # The list stands first: a tool that cuts long output cuts the end. Each set stays under 29,000 characters for the same reason (test-guides.py).
        print(f"Read this now. Later, when its step comes (guide.py <guide> <section>): {later}\n\n" + "".join(pick(name, [w.strip('"') for w in rest]) for name, *rest in split).rstrip())
    elif len(argv) == 1:
        print("\n".join(f"{len(t.encode()):6d}  {h}" for h, t in sections(argv[0].removesuffix(".md"))))
    else:
        name = argv[0].removesuffix(".md")
        print(pick(name, argv[1:]) + ("(Behaviour is ready, the look is not: hairlines, 6 px corners and a dark button are only the plain state. Dress it from the direction: guide.py recipes \"One list\")" if name in ("recipes", "panel-patterns") else ""))


if __name__ == "__main__":
    main(sys.argv[1:])
