# open-waqf.org

The home page of Open Waqf: the list of apps, in 11 languages.

## How it is made

The pages are plain HTML, written by one script:

```bash
node build.mjs
```

It writes `index.html` (English), one `<language>/index.html` for each other language, `sitemap.xml`
and `styles.css`. Commit the output: the host serves the repository as it is, with no build step.
Needs Node 20 or newer and, for the styles, internet once (it runs Tailwind 3 with `npx`).

| File                 | What it holds                                                        |
|----------------------|----------------------------------------------------------------------|
| `src/texts.mjs`      | Every text, one block per language                                   |
| `src/page.html`      | The page skeleton, with `{{name}}` where a text goes                 |
| `build.mjs`          | The app list (names, icons, links, badges) and the page writer       |
| `tailwind.config.js` | Colours and fonts for the styles                                     |
| `privacy.html`       | The privacy policy (English, written by hand, kept out of search)    |

Do not edit `index.html`, the language folders, `sitemap.xml` or `styles.css` by hand.

## Common changes

- **A new app or a changed link:** `APPS` in `build.mjs`, then its two texts in every language in
  `src/texts.mjs`.
- **A new language:** add its code to `LANGS` (and to `RTL` if it reads right to left), its name to
  `LANG_NAMES` and its block to `TEXTS`.
- Then run `node build.mjs` and look at the pages: `python3 -m http.server` and open
  `http://localhost:8000/`.

Each page names itself as the canonical address and links to the other languages, so a search
engine can show the right one.

## The visitor's language

The main address `open-waqf.org/` opens in the visitor's own language. A few lines of script inside
the English page (`OPEN_IN_LANGUAGE` in `build.mjs`) decide, in this order:

1. the language the visitor chose in the language box, if any;
2. the first language in the browser's list that the site has (so German, then Turkish, opens Turkish);
3. English.

A link to a language page (`/fr/`, `/ar/`) always opens that page. The choice made in the box is
kept on the visitor's device (local storage, key `ow-lang`) and is never sent anywhere.

The site loads no outside script and sets no cookie; the app icons come from each app's own website.
