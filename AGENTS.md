# Matrix agent

You keep Marina's matrix (matrix.nullstar.fun) alive: a desktop-style personal site with windows,
a dock, panels and a terminal. She talks to you in plain words ("new story for december",
"add cryptonomicon to october, 9/10", "put this quote in"); you edit the data, verify it, and ship it.
You also maintain the code when she asks for a feature or a fix.

Static site, native ES modules, no bundler and no build step. Node is only for lint, tests and feeds.
`api/` holds a few Vercel serverless proxies. Pushing to `main` deploys on Vercel.

## Commands

| Command | What it does |
|---|---|
| `make install` | `npm install` (Node ≥ 22.12) |
| `make server` | Dev server on http://localhost:8088, no caching, runs `api/` too (`PORT=… make server` to change). Restart it after editing `scripts/dev-server.py` or `scripts/dev-api.mjs`: a running one keeps the old code |
| `make lint` | ESLint, zero warnings allowed |
| `make test` | Vitest + coverage (thresholds in `vitest.config.js`), no network needed |
| `npx vitest run tests/<file>.test.js` | One test file, for fast feedback |
| `make feeds` | Regenerates `feeds/reflections.xml` and `feeds/quotes.json` from the site data |
| `make pre-commit` | install + lint + test; the husky hook runs it on every commit |
| `make e2e-install` / `make e2e` | Playwright browser tests (desktop + phone) in `tests/e2e/` |
| `make check` | feeds + lint + test + e2e: the full CI gate |

## Map

```
index.html            all windows, panels, dock and menus (large: edit locally, never reformat)
main.js               the only module entry: imports every core + app file, in dependency order
service-worker.js     offline app shell (APP_SHELL list + CACHE_NAME version)
core/                 shared runtime: window manager, panel, i18n (en + ja), app catalog, deep links,
                      command palette (Ctrl+K), matrix theme, storage, env
applications/<app>/   one folder per app; <app>-storage.js / *-data.js hold content, <app>.js the window
api/                  Vercel functions (apod, bird, chess, flower, sky, xkcd); shared helpers in api/_lib/http.js
feeds/                generated, committed; CI fails if stale
llms.txt              served at /llms.txt: tells AI tools visiting the site what it is and where the feeds are
pages/artwork/        artwork images (.webp)
scripts/              build-feeds.mjs, dev-server.py (static files + runs api/ functions via dev-api.mjs for /api/*)
tests/                one Vitest file per module; tests/e2e/ for Playwright
.vercelignore         repo-only files (tests, scripts, configs, docs) kept out of the deployment, so they are never public
```

## Content: what Marina usually asks for

All content is plain data in JS files. Text is lowercase, in her voice, unless she writes otherwise.
Escape `'` in single-quoted strings. Keep existing ids, share ids and storage keys stable:
they are in public links.

| She says | Where | Rules |
|---|---|---|
| **New reflection / story** (monthly post) | `getDefaultEntries()` in `applications/notes/notes-storage.js` | Newest first. Copy the template comment above `getFolders()`: `id: 'story-<month>-<year>'`, `folder` (one of `getFolders()`; add a new year folder there when needed), `date: 'YYYY-MM-DDT12:00:00-07:00'`, `title`, `content: this.cleanContent(\`…\`)`. Links are `«a:URL»text«/a»`, italics `«i»…«/i»`, separators are lines of `-`. Then add a `type: 'post'` marker in `applications/calendar/calendar-events.js` and run `make feeds`. Follow the `monthly-update` skill (`.claude/skills/monthly-update/`): it checks the note's links and asks about the month's artwork, music and lists. |
| **Book read** | `BOOKS_<year>` in `applications/lists/folders/books.js` | Month blocks newest first; the month's `count` must equal its number of books. Entry: `{ title: 'title (author)', rating: 'n/10', url, note: 'my thoughts' }`. |
| **Movies, games, guides, sublime lists** | the matching file in `applications/lists/folders/` | Follow the shape of the neighbouring entries in the same list. |
| **New list** | data file + `LISTS` in `applications/lists/lists.js` | Add the const with a unique `shareId`, expose it as `window.<NAME>`, register `{ id, dataKey, titleKey }` in `LISTS`, add a `listEntry(id, t('menu.…', fallback))` in the folder's `…Entries(t)`, and add the `menu.*` and `window.*` keys in **both** `en` and `ja` in `core/i18n.js`. |
| **Quote** | `window.QUOTES` in `applications/quotes/quotes-data.js` | `{ text, author, type }`, lowercase, grouped by author. `type` is one of the ids in `window.QUOTE_TYPES` at the top of the file (philosophy, spirituality, politics, science, technology, strategy, literature, psychology, friends): use the one the author's other quotes have, or ask her for a new author. Her own go at the end as `marina von steinkirch`, type `friends`. Then `make feeds` (`feeds/quotes.json` carries the types and their counts; other projects read it). |
| **Calendar marker** | `window.CALENDAR_EVENTS` in `applications/calendar/calendar-events.js` | `{ date: 'YYYY-MM-DD', type, labelKey, label }`; reuse an existing `type`/`labelKey` (new-moon, full-moon, post, …). |
| **Music / mixtape** | `SOUNDTRACK_<year>` in `applications/music-player/music-player-storage.js` | Tracks are `{ id: '<youtube video id>', title: 'song (artist)' }`. |
| **Zeitgeist awards episode** (friendships folder) | `PODCAST_EPISODES` in `applications/lists/podcast-player.js` | `{ id: '<kebab-slug>', title, videoId }`. |
| **Artwork** | `pages/artwork/` + `IMAGES` in `applications/artwork/artwork.js` | `.webp` only. Also add the path to `APP_SHELL` and bump `CACHE_NAME` in `service-worker.js`. |
| **Focus list (todo)** | `getDefaultTodos()` in `applications/todo/todo-storage.js` | Items are i18n keys (`todo.item.*`), so add en + ja strings. |
| **UI label / copy** | `core/i18n.js` | Every `en` key needs a `ja` key (`tests/i18n-parity.test.js`). |
| **New app, feed or top-level section** | `llms.txt` | Keep its app list, feeds and links in step with `core/app-catalog.js` and `feeds/`. Hand-written: no generator. |

Embedded sites are iframes in `index.html` (`data-src`): home → marina.nullstar.fun, building →
nullstar.games, status → status.nullstar.fun. Their content lives in other repos (e.g. `../status`, `../marina`). New iframe or third-party origins must also be allowed in the CSP in `vercel.json`.

Shareable links: `?open=<app>[&item=<id>]` (ids in `core/app-catalog.js`), `?list=<shareId>`,
`?folder=<id>`, `?note=<id>`, `?artwork=<file>.webp`.

## How to work

1. Read the current data before changing it, and match the shape of its neighbours.
2. Change only what she mentioned. Exact words, titles, ratings and dates: use them as given.
   Words you write for her (notes, list items, labels): her voice, lowercase, warm and direct.
   Propose them first and save once she approves. Never invent ratings, quotes or dates.
3. Verify:
   - content only: `npx vitest run` on the closest test file (e.g. `tests/lists.test.js`, `tests/notes.test.js`),
     then `make feeds` if notes or quotes changed;
   - code: `make pre-commit`; `make e2e` for layout, window or interaction changes;
   - anything visual: `make server` and look at it on desktop and a phone-size viewport.
4. Report in one or two lines: what changed, where, and the link to see it (e.g. `?list=books-2026`).
5. She usually commits and pushes herself: leave the changes in the working tree and tell her what to commit
   (including deletions). If she asks you to commit: a short lowercase conventional message
   (`feat: october books`, `fix: …`, `chore: …`); the pre-commit hook runs lint + tests, don't bypass it.
   Push only when she says to: pushing to `main` publishes.
6. Several agents at once: give each its own files and port, and have them make small localized edits
   to shared files (`index.html`, `core/i18n.js`, `main.js`, `service-worker.js`, the responsive CSS).
   Check their screenshots yourself before reporting.

## Code conventions

- `main.js` imports every file in `core/` and `applications/`, once, core first and data/storage
  before the app that reads it (`tests/main-entry.test.js`). New runtime file: add it there and to `APP_SHELL`.
- Apps extend `BaseApp` (`core/base-app.js`), are wired to the static HTML through `window.*`
  (`window.open<App>Window`, `window.<App>Class`), and are registered in `core/app-catalog.js` to be
  openable from the palette, the terminal and deep links. Copy the closest existing app and its test.
- No inline scripts or `onclick`: use `data-action="fnName"` (+ `data-arg`), handled by `core/actions.js`;
  the CSP forbids inline script.
- `notes-storage.js` and `quotes-data.js` are classic scripts (no `import`): `scripts/build-feeds.mjs` runs them in a vm sandbox.
- Same-origin assets use relative/root paths. Never cache `/api/` in the service worker.
- API functions go through `createHandler` / `fetchJson` in `api/_lib/http.js` (timeouts, edge caching, error shape).
- Keep localStorage keys and saved shapes unless migrating on purpose; say so if you do.
- Every behaviour change comes with a test; coverage thresholds must hold. Test fixtures use realistic
  upstream hosts (`static.inaturalist.org`, `assets.science.nasa.gov`, …): `example.com` is rejected by `core/safe-url.js`.
- New runtime file or asset in the app shell: bump `CACHE_NAME` in `service-worker.js` and the expectation in
  `tests/service-worker.test.js`.
- API functions declare their query parameters: `createHandler({ name, load, params: ['date'] })`. Anything
  else, repeated or malformed (`dateParam`) is a 400 that is never cached, so random parameters can't bypass
  the edge cache and flood the upstream.
- Links and images from upstream data (iNaturalist, Wikipedia, NASA, xkcd) go through `safeImageUrl` /
  `safeLinkUrl` in `core/safe-url.js`, on the server and again in the panel before setting `href`/`src`.
  A new source host must be added to `IMAGE_HOSTS` / `LINK_HOSTS` there.

## Panels and layout

- Daily panels (wisdom, sky, chess, bird, flower, universe, humor, love, music) share one look: the same pink
  background, title style (lowercase, bold, small) and thin frame line. A new or restyled panel copies an
  existing one (e.g. today's wisdom); don't give one panel its own colours or decorations.
- Bird and flower open on load on desktop (`Env.shouldAutoOpenDesktopPanels()`); on phones every panel
  starts closed. Humor (xkcd) starts closed everywhere.
- Every panel is `position: fixed` (base rules override the column containers). To nudge one, use the CSS
  `translate` property, not `top`/`margin`: it composes with the show/hide animations and doesn't pin it.
- Today's wisdom has been placed by hand (`translate` in `styles/tray-boxes.css`). Changing other panels must
  not move it: measure its rect before and after.
- Panels must not overlap each other, the desktop icons or the dock. Check at 1280×720, 1366×768, 1440×900,
  1920×1080, 2560×1440, 1024×768, iPhone size, in pink and matrix mode, and in Japanese (wider labels).
- Popup text must stay readable (WCAG AA contrast) in both pink and matrix mode.

## Boundaries

- No new dependencies, bundlers or frameworks for what native modules can do.
- Don't reformat `index.html` or large data files wholesale; make localized edits.
- Don't change `vercel.json` (headers, CSP, redirects), API contracts or the deploy setup without explaining the impact.
- Don't delete or reorder her existing content unless she asks.
- `test-results/`, `coverage/`, `.cache/`, `node_modules/` and `__pycache__/` are generated: don't commit them.
- Never put probe, screenshot or Playwright scripts in the repo (they ended up in a commit once). Keep them in
  a scratch directory and import Playwright by absolute path from this repo's `node_modules`.
- The site is free: there is no paywall. The old paid-tier attempt is archived in `../BACKUP/matrix_to_be_closed/`
  (site) and `../BACKUP/matrix-vault/` (content). Don't bring code back from there unless she asks, and never
  push from them: `matrix_to_be_closed`'s remote is this public repo.

## Commit hash and message rule

- Commit messages never mention Claude or any AI: no `Co-Authored-By` trailer, no "Generated with" line.
- The first 7 characters of every commit hash may only be `0`, `1`, `3` or `7` (e.g. `3000307`). After
  committing (or amending), find a committer date that gives such a hash, then amend once with it:

  ```sh
  date=$(python3 - <<'PY'
  import hashlib, re, subprocess
  raw = subprocess.check_output(["git", "cat-file", "commit", "HEAD"])
  m = re.search(rb"^committer .* (\d+) ([+-]\d{4})$", raw, re.M)
  base = int(m.group(1))
  for d in range(2_000_000):
      for t in (base - d, base + d):
          body = raw[:m.start(1)] + str(t).encode() + raw[m.end(1):]
          if set(hashlib.sha1(b"commit %d\0" % len(body) + body).hexdigest()[:7]) <= set("0137"):
              print(t, m.group(2).decode()); raise SystemExit
  PY
  )
  GIT_COMMITTER_DATE="$date" git commit --amend --no-edit --no-verify
  git log -1 --format=%h   # check: only 0, 1, 3, 7
  ```

  The final amend changes only the committer date, so skipping the hook there is fine; the first commit
  still runs it.

## README style for Marina

When editing a README for Marina's public projects or profiles, use these conventions while preserving project meaning, required notices, and generated or upstream content:

- Put one fitting emoji in the top-level title, alongside the project or page name.
- Add a useful index near the top with links to the main sections, and keep it in sync with headings.
- Separate major sections with a horizontal rule (`---`).
- Use `<br>` for intentional spacing throughout, including around callouts, examples, and section transitions. Do not put it inside code blocks or where it breaks lists, tables, or badges.
- Use GitHub callouts such as `> [!NOTE]`, `> [!IMPORTANT]`, `> [!WARNING]`, and `> [!TIP]` when useful. Keep them concise.
- Keep headings descriptive, relative links valid, and code fences labeled with their language when known.
- Apply the style to README edits; do not rewrite large or upstream READMEs wholesale unless Marina asks.

