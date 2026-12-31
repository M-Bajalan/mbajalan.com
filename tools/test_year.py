"""
Checks that the year in the foot is the reader's own. Exit code 1 if anything fails.

  later      with the clock on 15 June 2031 both pages say 2031
  new year   one moment, two readers: the page says the new year where it has begun, and not before
  behind     a clock that is behind the page does not turn its year back
  no script  without JavaScript the year typed on the page stands there

Needs:  Playwright for Python and Edge or Chrome, as og/build_card.py does.
Run:    python tools/test_year.py
"""

import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "og"))
sys.dont_write_bytecode = True          # leaves no __pycache__ behind in og/
from build_card import launch, serve, sync_playwright  # noqa: E402

PAGES = {"/": ("index.html", ".year"), "/kibsu/": ("kibsu/index.html", ".foot-year")}
TYPED = {url: re.search(rf'<p class="{spot[1:]}">(\d{{4}})</p>', (ROOT / name).read_text(encoding="utf-8"))[1]
         for url, (name, spot) in PAGES.items()}

NEW_YEAR = "2030-12-31T12:00:00Z"       # 1 January, 01:00 in Auckland and 31 December, 04:00 in Los Angeles
CASES = [                               # name, clock, time zone, the year to see (None: the one typed on the page)
    ("clock on 15 June 2031", "2031-06-15T12:00:00Z", "UTC", "2031"),
    ("new year, a reader in Auckland", NEW_YEAR, "Pacific/Auckland", "2031"),
    ("the same moment, a reader in Los Angeles", NEW_YEAR, "America/Los_Angeles", "2030"),
    ("clock behind the page, on 1 January 1970", "1970-01-01T12:00:00Z", "UTC", None),
    ("without JavaScript", None, "UTC", None),
]
failed = 0

server, base = serve()
with sync_playwright() as pw:
    browser = launch(pw)
    for name, clock, zone, want in CASES:
        context = browser.new_context(timezone_id=zone, java_script_enabled=clock is not None)
        lines, wrong = [], False
        for url, (_, spot) in PAGES.items():
            page = context.new_page()
            if clock:
                page.clock.set_fixed_time(clock)
            page.goto(base + url, wait_until="load")
            said, right = page.inner_text(spot), want or TYPED[url]
            wrong |= said != right
            lines.append(f"        {url:<9}{spot:<12}{said}" + ("" if said == right else f"   should be {right}"))
        failed += wrong
        print(("FAIL  " if wrong else "ok    ") + name, *lines, sep="\n")
        context.close()
    browser.close()
server.shutdown()

print(f"\n{failed} failed" if failed else "\nall passed")
sys.exit(1 if failed else 0)
