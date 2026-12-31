"""
Checks the home page. Exit code 1 if anything fails.

  figures   the kibsu verdict, counted from the findings on the kibsu page. The line that
            tools/home_figures.py copies is not read here
  typed     no digit on a paper that is not one of those figures
  years     the years in IT: the same word in the three description tags and in the paragraph
  files     nothing loaded from another site; every file, link target and font licence exists
  drafts    fails while a line on the page is still marked as draft (data-draft), and names them

Run:  python tools/test_home.py
"""

import html
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
page = (ROOT / "index.html").read_text(encoding="utf-8")
css = (ROOT / "home.css").read_text(encoding="utf-8")
failed = 0


def report(name, problems):
    global failed
    failed += bool(problems)
    print(("FAIL  " if problems else "ok    ") + name)
    for p in problems:
        print("        " + p)


def expected():
    """The verdict from its parts: one finding a line, + for ready, x for not, ? for could not check."""
    kibsu = (ROOT / "kibsu/index.html").read_text(encoding="utf-8")
    marks = re.findall(r'<span class="ln">  ([+x?])  ', kibsu)
    ready, unchecked = marks.count("+"), marks.count("?")
    return {"kibsu.verdict": f"{ready} of {len(marks)} ready.  {unchecked} could NOT be checked - that is not a pass."}


# figures
want = expected()
slots = re.findall(r'data-fig="([^"]+)"[^>]*>([^<]*)<', page)
seen = {name: html.unescape(value) for name, value in slots}
bad = [f"{k}: page {seen.get(k)!r}, computed {v!r}" for k, v in want.items() if seen.get(k) != v]
bad += [f"{k}: on the page, not in this test" for k in seen if k not in want]
report(f"figures recomputed: {len(slots)}", bad)

# typed
bad = []
for paper in re.findall(r'<div class="sheet".*?\n  </div>|<span class="proof".*?</span></dd>', page, re.S):
    rest = re.sub(r'(data-fig="[^"]+"[^>]*>)[^<]*', r"\1", paper)
    words = html.unescape(re.sub(r"<[^>]+>", " ", rest))
    bad += [f"digit typed by hand near: {words[max(0, m.start() - 20):m.end() + 10].strip()!r}" for m in re.finditer(r"\d+", words)]
report("no figure typed by hand on a paper", bad)

# years
places = {tag: rf'<meta (?:name|property)="{tag}" content="[^"]*?([\w-]+) years\b' for tag in ("description", "og:description", "twitter:description")}
places["paragraph"] = r"<p>([\w-]+) years in IT\."
found = {place: re.findall(pattern, page) for place, pattern in places.items()}
bad = [f"{place}: found {len(words)} times, expected once" for place, words in found.items() if len(words) != 1]
if len({word for words in found.values() for word in words}) > 1:
    bad += [f"{place}: {word} years" for place, words in found.items() for word in words]
report("the years in IT, the same word in four places", bad)

# files
bad = []
for url in re.findall(r'\ssrc="([^"]+)"', page) + re.findall(r'<link rel="(?!canonical)[^>]*href="([^"]+)"', page) + re.findall(r'url\("([^"]+)"\)', css):
    if re.match(r"(https?:)?//", url):
        bad.append("loads from another site: " + url)
    elif not (ROOT / url.lstrip("/")).is_file():
        bad.append("missing file: " + url)
for url in re.findall(r'<a\b[^>]*href="([^"]+)"', page):
    if url.startswith("#") and f'id="{url[1:]}"' not in page:
        bad.append("link to nowhere: " + url)
    if url.startswith("/") and not (ROOT / url.strip("/") / "index.html").is_file():
        bad.append("missing page: " + url)
for font, licence in {"young-serif": "OFL-YoungSerif.txt", "instrument-sans": "OFL-InstrumentSans.txt", "sheet-mono": "OFL-IBMPlexMono.txt"}.items():
    if font in css and not (ROOT / "fonts" / licence).is_file():
        bad.append("font without its licence: " + font)
image = re.search(r'og:image" content="https://mbajalan.com/([^"]+)"', page)[1]
if not (ROOT / image).is_file():
    bad.append("missing share card: " + image)
report("files, links and licences", bad)

# drafts
names = re.findall(r'data-draft="([^"]+)"', page)
report("no line marked as draft", [f"{n} ({names.count(n)})" if names.count(n) > 1 else n for n in dict.fromkeys(names)])

print(f"\n{failed} failed" if failed else "\nall passed")
sys.exit(1 if failed else 0)
