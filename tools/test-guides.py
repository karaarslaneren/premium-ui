#!/usr/bin/env python3
"""Checks the guides themselves: every js and css block parses, every file and section they point to exists.

    python3 tools/test-guides.py        needs Node for the js blocks; exit code 1 when something is broken
"""
import re
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKILL = ROOT / "skills" / "premium-ui"
GUIDES = sorted(SKILL.rglob("*.md")) + [ROOT / "README.md"]
MADE_LATER = {"story.html", "lessons.md", "waivers.json"}  # written by the scripts, not shipped
TEXT = {p: p.read_text(encoding="utf-8") for p in GUIDES}
HEADS = {p.name: set(re.findall(r"^#{2,3} (\d+[a-z]?)\.?\s", t, re.M)) for p, t in TEXT.items()}
FILES = {p.name for p in ROOT.rglob("*") if p.is_file() and ".git" not in p.parts}

UNTESTED = {  # code in a guide without a case of its own in test-assets.mjs, and why
    # run there from the file itself, not through code() or recipe()
    ("copy", "7."): "tested", ("drawing", "3b."): "tested", ("panel-patterns", "15c."): "tested", ("webgl", "2."): "tested",
    ("interaction", "6."): "is itself a helper for tests", ("craft-baseline", "4."): "words, not code",
    # needs a library or a framework
    ("motion-engine", "3."): "GSAP", ("motion-engine", "4."): "Lenis", ("motion-engine", "8."): "Motion", ("laravel-livewire", "2."): "Livewire",
    ("motion-engine", "7."): "prints slow frames to the console"}
FINDS = {"durumunuz": "Which of these is you", "hangisi sizsiniz": "Which of these is you", "gelinlik": "One dress, two weddings", "tadilat": "One dress, two weddings", "kapora": "Renting something out", "akordeon": "Accordion", "kaç adet": "How many pieces", "toptan fiyat": "How many pieces", "klişe": "How many pieces", "paylaş": "Ask at home", "linki kopyala": "Ask at home", "arkadaşına gönder": "Ask at home", "eldiven": "two taps", "hasta dosyası": "two taps", "prova": "Which day", "çevrimdışı": "go through", "öğle arası": "Contact", "aşı takibi": "one time axis", "iki sekme": "two tabs", "portfolyo": "Jobs done", "iptal": "Changing or cancelling", "randevu": "Booking", "yorum": "What customers say", "eski fiyat": "price that was higher", "yetki": "permissions", "sepet": "Basket", "teklif": "A quote",
         "arama": "Search on the site", "onay": "Approvals", "stok sayımı": "Counting stock", "yazdır": "Print", "koyu tema": "Dark mode", "ŞİFRE": "Sign in", "kargo nerede": "Siparişim nerede", "grafik": "Charts",
         "eleman": "job opening", "bayram": "takes itself down", "KARGO UCRETI": "Basket", "whatsapp": "WhatsApp", "excel": "Excel", "harita": "Map", "fotoğraf yükleme": "Photo upload", "cancel": "cancelling", "iade": "Sending something back",
         "sayım": "Counting stock", "kapalıyız": "takes itself down", "usta": "job opening", "kasiyer": "permissions", "çizili": "price that was higher", "okunmuyor": "Accessibility", "gri": "Accessibility", "tablet": "Counting stock", "form yanlışlıkla kapandı": "closed by mistake", "vadesi gelenler": "one time axis", "gün sonu raporu": "Closing the till", "tatil isteği": "A day off", "stok bitiyor": "What to order today", "tedarikçi siparişi": "What to order today", "ne sipariş etmeliyim": "What to order today", "memnuniyet anketi": "one question after", "şikayet": "one question after", "fiş gibi": "The edge says", "cümleyle form": "one sentence", "dikiş": "Sewn things", "yorgan": "Sewn things", "onarım": "Something is broken", "süre yazımı": "Turkish grammar", "heceleme": "Long Turkish", "şube": "Which branch", "en yakın bayi": "Which branch", "hakkımızda": "Who are you", "tarihçemiz": "Who are you", "logomuz yok": "nobody else has", "içe aktarma": "Bring a list in from Excel", "rezervasyon": "Booking", "istatistik": "Charts answer", "gösterge paneli": "Charts answer", "sıralama": "Tables are the product", "sayfalama": "Tables are the product", "yükleniyor": "States", "animasyon": "otion", "geçiş efekti": "state transitions", "buton": "Buttons", "düğme": "Buttons", "kısayol": "Keyboard", "yan menü": "Theme and shell", "mutfak ekranı": "A screen on the wall", "karanlık mod": "Dark mode", "paylaş": "When the link is shared", "referanslar": "Jobs done", "silme": "undo", "popup": "Overlays", "slider": "carousel", "blog": "Reading page", "fatura takibi": "Who owes us", "üye ol": "Sign in", "dosya yükleme": "Photo upload", "müşteri kartı": "List → detail", "puan kartı": "The tenth coffee", "sadakat": "The tenth coffee", "halı deseni": "A rug", "kapıdan alma": "Which day does the van", "servis günleri": "Which day does the van", "favori": "Put aside", "beğendiklerim": "Put aside", "telefonla sipariş": "The phone rings", "arayan müşteri": "The phone rings", "boş damacana": "Ours, but", "depozito": "Ours, but", "dağıtım": "Which van", "sevkiyat": "Which van", "görev listesi": "The sheet on the wall", "temizlik çizelgesi": "The sheet on the wall", "yedek liste": "the waiting list", "manav tezgâhı": "The crate", "bülten": "A letter now", "İYS": "A letter now", "ses çalma": "Vibration and sound", "sipariş sesi": "A screen on the wall", "kupon": "A discount code", "indirim kodu": "A discount code", "altbilgi": "The footer is not a signature", "sık sorulan sorular": "Accordion", "hasat": "What is there now", "aidat takibi": "Who owes", "öğrenci": "Who is here", "yoklama": "Who is here", "devamsızlık": "Who is here", "sertifika": "certificate real", "belge sorgulama": "certificate real", "boya ne kadar": "How long, how much", "saç boyası": "How long, how much", "saç rengi": "a lock per colour", "kiralama": "Renting something out", "kiralık araç": "Renting something out", "sefer saatleri": "Timetable", "vapur": "Timetable", "taksit": "Paying in instalments", "etkinlik": "An event page", "konser": "An event page", "abonelik": "Subscription", "spam": "Junk through", "captcha": "Junk through", "ekstre": "Who owes", "veresiye": "Who owes", "alacak takibi": "Who owes", "izin isteği": "A day off", "garanti": "device's own page", "bakım": "device's own page", "bulanık fotoğraf": "Photo upload", "kasa kapanışı": "Closing the till", "ekmek": "Bread", "yoğunluk": "quiet", "toplu mesaj": "One message", "sms": "One message", "raf": "shelf is the stock", "raf etiketi": "Shelf labels", "seramik": "Pots", "ahşap dolap": "Wood", "kumaş çizimi": "Sewn things", "teslim günü": "Which day", "saha ekibi": "on the road", "hediye notu": "a present", "mevsim": "season strip", "vardiya devri": "Handing over", "neden pahalı": "inside this price", "arıza": "Something is broken", "varyant": "Colour and size", "ürün seçenekleri": "Colour and size", "beden tablosu": "Which size", "odak kayboluyor": "Redrawing", "müşteri birleştirme": "same customer twice", "kaç litre": "How much do I need", "metraj": "How much do I need", "bekleme listesi": "waiting list", "kroki": "way there", "yol tarifi": "way there", "ay sonu raporu": "The month", "katman": "Taken apart", "sekme": "Tabs whose", "kurs": "course", "galeri": "gallery", "karşılaştırma": "side by side", "gerçek boyut": "real size", "kurulum": "first day", "boş ekran": "States"}


def line(text, pos):
    return text.count("\n", 0, pos) + 1


def js(job):
    where, code = job
    r = subprocess.run(["node", "--check", "--input-type=module"], input=code, capture_output=True, text=True)
    return f"{where}: js: {next((l for l in r.stderr.splitlines() if 'Error' in l), 'does not parse')}" if r.returncode else None


def main():
    broken, scripts = [], []
    for path, text in TEXT.items():
        for m in re.finditer(r"^( *)```(js|css)\n(.*?)^\1```", text, re.S | re.M):
            code, where = re.sub(f"^{m[1]}", "", m[3], flags=re.M), f"{path.name}:{line(text, m.start())}"
            if m[2] == "js":
                scripts.append((where, code))
            else:
                bare = re.sub(r'/\*.*?\*/|"[^"\n]*"', "", code, flags=re.S)
                broken += [f"{where}: css: {a} and {b} don't pair up" for a, b in ("{}", "()") if bare.count(a) != bare.count(b)]
        for m in re.finditer(r"`(?:[\w./-]*/)?([\w-]+\.md)`\)?,?\s*§\s*(\d+[a-z]?)(?:\s*[–-]\s*(\d+[a-z]?))?", text):
            broken += [f"{path.name}:{line(text, m.start())}: {m[1]} has no §{n}" for n in (m[2], m[3]) if n and n not in HEADS.get(m[1], ())]
        for m in re.finditer(r"`(?:references|assets|scripts|stacks|tools)/([\w./-]*?)([\w-]+\.(?:md|mjs|js|py|html))`|`([\w-]+\.md)`", text):
            name = m[2] or m[3]
            if name not in FILES and name not in MADE_LATER:
                broken.append(f"{path.name}:{line(text, m.start())}: no file {name}")
    index = TEXT[SKILL / "SKILL.md"]
    about = re.search(r"^description: (.*)$", index, re.M)[1]
    if len(about) > 1024:  # longer ones are refused when the skill is uploaded
        broken.append(f"SKILL.md: the description has {len(about)} characters, 1024 at most")
    broken += [f"SKILL.md doesn't mention {p.name}" for d in ("references", "assets", "scripts") for p in sorted((SKILL / d).iterdir()) if p.is_file() and p.name not in index]
    reader = SKILL / "scripts" / "guide.py"  # its lists name sections by number and words: a renamed heading breaks them
    for name in ("landing", "panel", "shop", "redesign"):
        r = subprocess.run([sys.executable, "-B", str(reader), name], capture_output=True, text=True)
        size = len(r.stdout)  # characters: a tool that shows a command's output cuts it near 30,000
        if r.returncode or not 5000 <= size <= 29000:
            broken.append(f"guide.py {name}: {r.stderr.strip()[:160] or f'{size} characters, meant to be 5000-29000: move a section to its list for later'}")
    sys.dont_write_bytecode = True
    sys.path.insert(0, str(reader.parent))
    import guide
    for q, want in FINDS.items():  # the words of a brief lead to the section, within the first three
        got = [h for _, _, h, _, _ in guide.find([q], 3)]
        if not any(want in h for h in got):
            broken.append(f"guide.py find {q}: no '{want}' in {got}")
    for brief, want in {"Lokantamıza site istiyoruz": "restaurants", "halı saha": "waiting list", "piyano akordu": "interaction", "ayakkabı tamiri": "Something is broken", "oto kuaför": "tenth coffee", "düğün salonu": "event page", "matbaa": "3k", "veteriner paneli": "8u", "gelinlik kiralama": "8v", "mali müşavir": "professions", "hukuk bürosu": "professions", "avukatlık": "professions", "turşucu": "3n", "çay bahçesi": "restaurants", "anahtarcı": "Something is broken", "sahaf": "Put aside", "dil kursu": "courses", "akşam okulu": "courses", "sürekli eğitim merkezi": "courses", "yoga stüdyosu": "course", "butik otel": "boutique-hotels", "KUAFÖR": "Booking", "diş hekimi": "womens-health 4", "Fırın": "3i", "klima": "Something is broken", "çiçekçi": "present", "e-ticaret sitesi": "shop", "arıcılık": "3d", "yorgancı": "drawing 3e", "bakırcı ustası": "Who are you", "mimarlık ofisi": "Jobs done", "avukat": "Contact"}.items():
        got = [w for _, w in guide.trade(brief)]
        if want and (len(got) != 1 or want not in got[0]):
            broken.append(f"guide.py find {brief}: trade {got}, want one with {want}")
    broken += [f"guide.py find: '{s}' names no trade, got {guide.trade(s)}" for s in ("çiçekli elbise", "ürünleri sergilemek", "apartman dairesi", "randevu iptal ekranı", "park yeri", "dönerken sepete ekle", "yemek odası", "stok sayımı paneli") if guide.trade(s)]
    # The first face of an alphabetical list gets picked every time: each project folder starts the list elsewhere, and none is lost.
    import tempfile
    seen = []
    for k in range(6):
        with tempfile.TemporaryDirectory(suffix=f"-proje{k}") as d:
            seen.append([x for x in subprocess.run([sys.executable, "-B", str(reader), "type-library", "3"], capture_output=True, text=True, cwd=d).stdout.splitlines() if x.startswith("| ") and not x.startswith(("| Face", "| ---"))])
    if len({s[0] for s in seen}) < 2 or len({tuple(sorted(s)) for s in seen}) != 1 or len(seen[0]) < 8:
        broken.append(f"guide.py type-library 3: the same face stands first in every project, or one is missing: {[s[0][:24] for s in seen]}")
    # and the sections it names for later, "tables: panel-patterns 8 · schedule: 8b"
    names = {q.stem for q in guide.GUIDES.rglob("*.md")}
    for kind, later in [(k, v[1]) for k, v in guide.SETS.items()] + [("trade " + k.split()[0], v) for k, v in guide.TRADES.items()]:
        current = None
        for w in re.findall(r'"[^"]+"|[\w-]+', re.sub(r"\([^)]*\)|(?:^|(?<=· ))[^:·]+:", " ", later)):
            if w in names:
                current = w
            elif current and (w[0] == '"' or re.fullmatch(r"\d+[a-z]?", w) or (current == "recipes" and w[0].isupper())):
                word = w.strip('"')
                if not any(h.startswith(word + ".") if word[0].isdigit() else word.lower() in h.lower() for h, _ in guide.sections(current)):
                    broken.append(f"guide.py {kind}, later: {current} has no {w}")
    # Every panel section and every drawing is named in its set, or nobody who starts there learns that it exists.
    for kind, name, like in (("panel", "panel-patterns", r"\d+[a-z]?"), ("landing", "drawing", r"3[a-z]")):
        now, later = guide.SETS[kind]; mine = " ".join(x for x in now if x.startswith(name)) + " " + later
        broken += [f"guide.py {kind}: {name} {n} is in neither list" for n in [h.split(".")[0] for h, _ in guide.sections(name)] if re.fullmatch(like, n) and not re.search(rf"(?<![\w.]){n}(?!\w)", mine)]
    # Code in a guide that no test runs. New code gets a case in test-assets.mjs, or stands here with the reason.
    tests = (ROOT / "tools" / "test-assets.mjs").read_text(encoding="utf-8")
    used = [("recipes", q) for _, q in re.findall(r"recipe\((['\"])(.+?)\1\)", tests)] + re.findall(r"code\('([\w-]+)', '(.*?)'", tests)
    for p in sorted(guide.GUIDES.rglob("*.md")):
        for head, text in guide.sections(p.stem)[1:]:
            size = sum(map(len, re.findall(r"```(?:js|javascript)\n(.*?)```", text, re.S)))
            if size >= 200 and not any(g == p.stem and w in head for g, w in used) and not any(k == p.stem and head.startswith(w) for k, w in UNTESTED):
                broken.append(f"{p.stem} \"{head}\": {size} characters of code and no test runs them")
    with ThreadPoolExecutor(8) as pool:
        broken += [b for b in pool.map(js, scripts) if b]
    print("\n".join(broken) or f"all good: {len(GUIDES)} guides, {len(scripts)} js blocks")
    return 1 if broken else 0


if __name__ == "__main__":
    sys.exit(main())
