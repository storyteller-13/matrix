---
name: monthly-update
description: Marina's monthly matrix update. Use whenever she posts a new note (story / reflection) in applications/notes/notes-storage.js, says "new story for <month>", or asks to ship the month's update - check whether the month also brings new artwork, music or list items, whether the note links to her technical posts on marina.nullstar.fun and news on nullstar.games, and that everything the note links to exists.
---

# Monthly matrix update

Each month Marina posts a new story in notes. The same update usually brings other content with it
(past ones: "new song and new artwork", "add 2026 zeitgeist awards and november's story", a new sublime list).
This skill makes sure none of it is forgotten or half-wired. Content rules and file locations are in
`AGENTS.md` ("Content: what Marina usually asks for"); follow them for every change below.

## 1. Run the check

From the repo root:

```sh
node .claude/skills/monthly-update/scripts/check.mjs
```

It reads the data as text and reports, with no network:

- the newest note, whether it has a `type: 'post'` calendar marker on its date, and whether it is in the feed;
- every `matrix.nullstar.fun` link in the note (`?artwork=`, `?list=`, `?note=`, `?open=`) and whether it resolves:
  artwork must be in `pages/artwork/`, `IMAGES` and `APP_SHELL`; lists must match a `shareId`;
- every link to a technical post on marina.nullstar.fun (`/blog/<slug>.html`) and to news on nullstar.games
  (`/news/<slug>/`): the post must exist in `../marina/public/blog/posts/<slug>.md`, the news in
  `../../NULLSTAR/nullstar/blog/YYYY-MM-DD-<slug>.md` and not be a draft (`MARINA_REPO` / `NULLSTAR_REPO` override the paths);
- marina posts and nullstar news published since the previous note that the note does **not** link;
- artwork files out of step with `IMAGES` / `APP_SHELL`, or not `.webp`;
- what changed since the commit that added the previous note (committed and uncommitted):
  new or changed artwork files, songs and mixtapes added or removed, files changed under `applications/lists/`,
  and a `CACHE_NAME` that was not bumped after `APP_SHELL` changed.

It exits 1 on a broken link or artwork mismatch. A missing calendar marker is reported but does not fail it.

## 2. Ask her what else is new this month

Show her the report in a few lines, then ask, in one message, about anything not already in it:

- **artwork**: a new piece this month? (needs the image; convert to `.webp`, then `IMAGES`, `APP_SHELL`, `CACHE_NAME`)
- **music**: new songs or a new mixtape? (YouTube id + `song (artist)`; which `SOUNDTRACK_<year>` mixtape)
- **lists**: books read this month (title, author, rating, note), movies, games, guides, a new sublime list?
- **links out**: for each marina post or nullstar news item listed as "not linked", ask whether she wants to link it
  from the note, and where. Propose the sentence in her voice and add it only once she approves; never rewrite her text on your own.

Also look at the note itself: if it mentions a book, song, artwork or list ("my new artwork", "this month's mixtape")
that is not in the repo, name it in the question. Never invent titles, ratings, ids or notes: ask for them.
If she says nothing else is new, move on.

## 3. Add, fix and verify

- Add what she gives you, the way `AGENTS.md` says, and fix every problem the check reported
  (calendar marker, missing artwork wiring, broken links: ask before changing a link in her text).
- `make feeds` (the note changed), then `npx vitest run` on the closest tests
  (`tests/notes.test.js`, `tests/lists.test.js`, `tests/artwork.test.js`, `tests/service-worker.test.js`, music tests),
  or `make pre-commit` if several areas changed.
- Run the check again: it should report no problems.

## 4. Report

One short summary per area (note, artwork, music, lists), each with its link
(`?note=<id>`, `?artwork=<file>.webp`, `?list=<shareId>`, `?open=music`), and the files to commit.
Leave the changes in the working tree; commit only if she asks (then use the `marina-commit` skill).
