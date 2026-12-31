# mbajalan.com

Source for my personal site. Hand-written HTML and CSS, no build step, no dependencies, no
framework, and no third-party network requests — self-hosted typefaces (all SIL Open Font License, in `fonts/`), no CDN, no analytics.

## Pages

| Path | What it is |
|---|---|
| `/` | The porch — who I am and what I build |
| `/kibsu/` | [kibsu](https://github.com/M-Bajalan/kibsu), my open-source tool |

## Layout

```
home.css                the home page, on its own: colours, type, layout
pull.js                 the home page's first screen: the pictures that pull back as you scroll
tokens.css              the inner pages' tokens — colour, type, spacing, motion
styles.css              the inner pages' frame, and the kibsu page's text
404.html                carries its own styles, so it stands if a stylesheet fails
site.js                 theme toggle, and the year in the foot
fonts/                  self-hosted and cut to what the site uses, each with its licence: Young Serif,
                        Instrument Sans and Sheet Mono (a cut of IBM Plex Mono, renamed as its licence
                        asks, on the home page's papers only)
tools/home_figures.py   fills in the kibsu result on the home page from the kibsu page
tools/test_home.py      works the same result out a second way, and checks links and files, and that
                        the years in IT are the same word in the three description tags and the text
tools/test_inner.py     the inner pages: files, links, licences, typefaces, share cards
tools/test_year.py      the year in the foot, with the clock set to other dates
favicon.svg, favicon.ico, apple-touch-icon.png   the "b", drawn from Newsreader, the typeface
                        the site used before and no longer serves
og/build_card.py        builds the inner pages' link-preview cards from the pages themselves
og/build_home_card.py   builds the home page's card from the line on the page
```

## Themes

Every colour token is declared as `light-dark(<light>, <dark>)`, so a colour's two values sit on
one line and cannot drift apart. Which half is used is decided by `color-scheme`:

- no `data-theme` attribute → follows the operating system
- `data-theme="light"` / `data-theme="dark"` → pinned by the reader

The toggle only ever adds, changes or removes that one attribute. A one-line blocking snippet in
each page's `<head>` applies a stored choice before first paint, so nobody gets a white flash.
The button ships `hidden` and is revealed by JavaScript, so with JavaScript off there is no dead
control and the OS preference still works.

Contrast, sRGB gamut and colour-vision-deficiency separation were measured rather than estimated
before the palette was written.

## The figures on the home page

The numbers in the pictures at the top are invented, and so is the line about 62 numbers. The
kibsu result further down is real. It is not typed by hand, it is quoted from the kibsu page:

```
python tools/home_figures.py     write it into index.html
python tools/test_home.py        check it, the links and the files
```

## Link-preview cards

Each page's preview card is cut from the page itself by a browser: the words on the left, a piece
of the real page on the right. Rebuilding needs Playwright for Python and Edge or Chrome (the site
itself still needs nothing):

```
python og/build_card.py
python og/build_home_card.py
```

## Preview locally

```
python -m http.server 8790
```

Then open <http://localhost:8790>.

## Deployment

GitHub Pages, from `main`. The custom domain is set by the `CNAME` file, so don't remove or
rename it.
