# mbajalan.com

Source for my personal site. Hand-written HTML and CSS, no build step, no dependencies, no
framework, and no third-party network requests — one self-hosted typeface (Newsreader, SIL Open Font License, in `fonts/`), no CDN, no analytics.

## Pages

| Path | What it is |
|---|---|
| `/` | The porch — who I am and what I build |
| `/kibsu/` | [kibsu](https://github.com/M-Bajalan/kibsu), my open-source tool |
| `/demo/sales/` | A sales-and-distribution dashboard built on entirely synthetic data |
| `/demo/margin/` | A what-if on the same invented numbers: push volume, read the verdict on gross profit |

## Layout

```
tokens.css              design tokens — colour, type, spacing, motion
styles.css              the porch
site.js                 theme toggle
fonts/                  Newsreader, self-hosted, cut to what the site uses, with its licence
favicon.svg, favicon.ico, apple-touch-icon.png   the "b", drawn from the typeface
demo/dashboard.css      dashboard-only styles, loaded only under /demo/
demo/views.css, views.js    the executive / analyst / phone views
demo/motion.css, motion.js  the entrance, off under reduced motion
demo/terminal.css       the third theme, demo pages only
demo/charts.js          the sales page: hand-rolled SVG charts, no library
demo/margin.css, margin.js  the margin page
demo/build_sales_data.py  generates demo/sales-data.js and demo/margin-data.js
demo/*-data.js          GENERATED — do not hand-edit
og/build_card.py        builds the link-preview cards from the pages themselves
```

## Themes

Every colour token is declared as `light-dark(<light>, <dark>)`, so a colour's two values sit on
one line and cannot drift apart. Which half is used is decided by `color-scheme`:

- no `data-theme` attribute → follows the operating system
- `data-theme="light"` / `data-theme="dark"` → pinned by the reader
- `data-theme="terminal"` → a third set of tokens, offered only on the demo pages

The toggle only ever adds, changes or removes that one attribute. A one-line blocking snippet in
each page's `<head>` applies a stored choice before first paint, so nobody gets a white flash.
The button ships `hidden` and is revealed by JavaScript, so with JavaScript off there is no dead
control and the OS preference still works.

Contrast, sRGB gamut and colour-vision-deficiency separation were measured rather than estimated
before the palette was written. Status is never encoded by colour alone — every one is a word, a
dot shape and a colour.

## The demo dashboards

**All of their data is synthetic.** The products, trading companies and regions are invented and the
figures are generated. Nothing in it comes from any employer, customer or distributor.

The KPI tiles, the chart, the movers list and the coverage table are all views of one generated
set of facts, and the generator refuses to write the data file unless the totals reconcile
against it. To regenerate:

```
python demo/build_sales_data.py
```

It is seeded, so the output is byte-identical every run and the committed files do not churn.

## Link-preview cards

Each page's preview card is cut from the page itself by a browser: the words on the left, a piece
of the real page on the right. Rebuilding needs Playwright for Python and Edge or Chrome (the site
itself still needs nothing):

```
python og/build_card.py
```

## Preview locally

```
python -m http.server 8790
```

Then open <http://localhost:8790>.

## Deployment

GitHub Pages, from `main`. The custom domain is set by the `CNAME` file, so don't remove or
rename it.
