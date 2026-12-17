#!/usr/bin/env node
// Monthly update check for the matrix: run from the repo root.
// Reads the site data as text (no imports, no network) and reports:
//   1. the newest note and its calendar marker
//   2. every matrix link in that note and whether it resolves
//   3. artwork consistency (files, IMAGES, APP_SHELL)
//   4. links to marina's technical posts and nullstar news, and recent ones the note does not link
//   5. what changed in artwork, music and lists since the previous note landed
// Exit code 1 when a link is broken or artwork is out of step; 0 otherwise.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';

const read = (p) => readFileSync(p, 'utf8');
const git = (...args) => {
    try { return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); }
    catch { return ''; }
};
const problems = [];
const out = (s = '') => console.log(s);

// ---- data ------------------------------------------------------------------
const notesSrc = read('applications/notes/notes-storage.js');
const defaultsSrc = notesSrc.slice(notesSrc.indexOf('getDefaultEntries() {'));
const notes = [...defaultsSrc.matchAll(/id:\s*'([^']+)',[\s\S]*?date:\s*'([^']+)',[\s\S]*?title:\s*'((?:\\'|[^'])*)'/g)]
    .map((m) => ({ id: m[1], date: m[2], title: m[3].replace(/\\'/g, "'"), at: m.index }));
const noteIds = new Set([...notesSrc.matchAll(/id:\s*'(story-[^']+|[a-z0-9-]+)'/g)].map((m) => m[1]));

const artworkSrc = read('applications/artwork/artwork.js');
const images = [...(artworkSrc.match(/const IMAGES = \[([\s\S]*?)\]/)?.[1] ?? '').matchAll(/'([^']+)'/g)].map((m) => m[1]);
const swSrc = read('service-worker.js');
const shellArt = [...swSrc.matchAll(/'\/pages\/artwork\/([^']+)'/g)].map((m) => m[1]);
const artFiles = readdirSync('pages/artwork').filter((f) => !f.startsWith('.'));

const listFiles = readdirSync('applications/lists/folders').map((f) => `applications/lists/folders/${f}`);
const shareIds = new Set(listFiles.flatMap((f) => [...read(f).matchAll(/shareId:\s*'([^']+)'/g)].map((m) => m[1])));
const appIds = new Set([...read('core/app-catalog.js').matchAll(/\{\s*id:\s*'([^']+)'/g)].map((m) => m[1]));
const calSrc = read('applications/calendar/calendar-events.js');

// ---- 1. newest note --------------------------------------------------------
if (notes.length === 0) { out('no notes found in getDefaultEntries()'); process.exit(1); }
const [newest, previous] = notes;
out(`## newest note\n${newest.id}  ${newest.date.slice(0, 10)}  "${newest.title}"`);
const day = newest.date.slice(0, 10);
const hasMarker = new RegExp(`date:\\s*'${day}',\\s*type:\\s*'post'`).test(calSrc);
out(hasMarker ? `calendar: post marker on ${day} ✓` : `calendar: NO post marker on ${day}`);
if (!hasMarker) problems.push(`calendar post marker missing for ${day}`);
const feed = existsSync('feeds/reflections.xml') ? read('feeds/reflections.xml') : '';
out(feed.includes(newest.id) ? 'feeds: note is in reflections.xml ✓' : 'feeds: note not in reflections.xml yet (run make feeds)');

// ---- 2. links in the newest note -------------------------------------------
const body = defaultsSrc.slice(newest.at, previous ? previous.at : undefined);
const links = [...body.matchAll(/«a:(https?:\/\/[^»]+)»/g)].map((m) => m[1]);
out('\n## matrix links in the newest note');
let matrixLinks = 0;
for (const href of links) {
    let url;
    try { url = new URL(href); } catch { continue; }
    if (!/(^|\.)matrix\.nullstar\.fun$/.test(url.hostname)) continue;
    matrixLinks++;
    const p = url.searchParams;
    const checks = [];
    if (p.has('artwork')) {
        const a = p.get('artwork');
        const ok = artFiles.includes(a) && images.includes(a) && shellArt.includes(a);
        checks.push([ok, `artwork ${a}${ok ? '' : ` (file:${artFiles.includes(a)} IMAGES:${images.includes(a)} APP_SHELL:${shellArt.includes(a)})`}`]);
    }
    if (p.has('list')) checks.push([shareIds.has(p.get('list')), `list ${p.get('list')}`]);
    if (p.has('note')) checks.push([noteIds.has(p.get('note')), `note ${p.get('note')}`]);
    if (p.has('open')) checks.push([appIds.has(p.get('open')), `app ${p.get('open')}`]);
    if (checks.length === 0) checks.push([true, 'plain link']);
    for (const [ok, label] of checks) {
        out(`${ok ? '✓' : '✗'} ${label}   ${href}`);
        if (!ok) problems.push(`broken link: ${label}`);
    }
}
if (matrixLinks === 0) out('(none)');

// ---- 3. marina technical posts and nullstar news -----------------------------
// Sibling repos; override with MARINA_REPO / NULLSTAR_REPO.
const marinaRepo = resolve(process.env.MARINA_REPO || '../marina');
const nullstarRepo = resolve(process.env.NULLSTAR_REPO || '../../NULLSTAR/nullstar');
const sinceDay = previous ? previous.date.slice(0, 10) : '0000-00-00';

const marinaPosts = new Map(); // slug -> { date, title }
const marinaDir = `${marinaRepo}/public/blog/posts`;
if (existsSync(marinaDir)) {
    for (const f of readdirSync(marinaDir).filter((x) => x.endsWith('.md'))) {
        const fm = read(`${marinaDir}/${f}`).split('\n---')[0];
        const d = fm.match(/^date:\s*(\d{4});\s*(\d{1,2});\s*(\d{1,2})/m);
        marinaPosts.set(f.slice(0, -3), {
            date: d ? `${d[1]}-${d[2].padStart(2, '0')}-${d[3].padStart(2, '0')}` : '',
            title: fm.match(/^title:\s*(.+)$/m)?.[1] ?? '',
        });
    }
}
const nullstarNews = new Map(); // slug -> { date, title, draft }
const newsDir = `${nullstarRepo}/blog`;
if (existsSync(newsDir)) {
    for (const f of readdirSync(newsDir)) {
        const m = f.match(/^(\d{4}-\d{2}-\d{2})-(.+)\.md$/);
        if (!m) continue;
        const fm = read(`${newsDir}/${f}`).split('\n---')[0];
        nullstarNews.set(m[2], {
            date: m[1],
            title: fm.match(/^title:\s*(.+)$/m)?.[1] ?? '',
            draft: /^draft:\s*true/m.test(fm),
        });
    }
}

const linkedMarina = new Set();
const linkedNews = new Set();
out('\n## marina posts and nullstar news linked in the newest note');
let outLinks = 0;
for (const href of links) {
    let url;
    try { url = new URL(href); } catch { continue; }
    const host = url.hostname.replace(/^www\./, '');
    if (host === 'marina.nullstar.fun') {
        outLinks++;
        const slug = url.pathname.match(/^\/blog\/([^/]+)\.html$/)?.[1];
        if (!slug) { out(`· marina page   ${href}`); continue; }
        linkedMarina.add(slug);
        const post = marinaPosts.get(slug);
        if (!marinaPosts.size) out(`? marina post ${slug} (no ${marinaDir} to check against)   ${href}`);
        else if (post) out(`✓ marina post ${slug} (${post.date})   ${href}`);
        else { out(`✗ marina post ${slug} not published   ${href}`); problems.push(`marina post not found: ${slug}`); }
    } else if (host === 'nullstar.games') {
        outLinks++;
        const slug = url.pathname.match(/^\/news\/([^/]+)\/?$/)?.[1];
        if (!slug || slug === 'feed.xml') { out(`· nullstar page   ${href}`); continue; }
        linkedNews.add(slug);
        const post = nullstarNews.get(slug);
        if (!nullstarNews.size) out(`? nullstar news ${slug} (no ${newsDir} to check against)   ${href}`);
        else if (post && !post.draft) out(`✓ nullstar news ${slug} (${post.date})   ${href}`);
        else {
            out(`✗ nullstar news ${slug} ${post ? 'is still a draft' : 'not found'}   ${href}`);
            problems.push(`nullstar news ${post ? 'still a draft' : 'not found'}: ${slug}`);
        }
    }
}
if (outLinks === 0) out('(none)');

const fresh = (map, linked, skipDraft) => [...map]
    .filter(([slug, p]) => p.date >= sinceDay && !linked.has(slug) && !(skipDraft && p.draft))
    .sort((a, b) => b[1].date.localeCompare(a[1].date));
const freshMarina = fresh(marinaPosts, linkedMarina, false);
const freshNews = fresh(nullstarNews, linkedNews, true);
out(`\nnot linked, published since ${sinceDay} (the previous note):`);
for (const [slug, p] of freshMarina) out(`  marina   ${p.date}  ${p.title}   https://marina.nullstar.fun/blog/${slug}.html`);
for (const [slug, p] of freshNews) out(`  nullstar ${p.date}  ${p.title}   https://nullstar.games/news/${slug}/`);
if (!freshMarina.length && !freshNews.length) out('  nothing');
if (!marinaPosts.size) out(`  (marina repo not found at ${marinaRepo})`);
if (!nullstarNews.size) out(`  (nullstar repo not found at ${nullstarRepo})`);

// ---- 4. artwork consistency ------------------------------------------------
out('\n## artwork');
for (const f of artFiles) {
    if (!f.endsWith('.webp')) problems.push(`pages/artwork/${f} is not .webp`);
    if (!images.includes(f)) problems.push(`pages/artwork/${f} is not in IMAGES (artwork.js)`);
    if (!shellArt.includes(f)) problems.push(`pages/artwork/${f} is not in APP_SHELL (service-worker.js)`);
}
for (const f of images) if (!artFiles.includes(f)) problems.push(`IMAGES lists ${f} but pages/artwork/${f} does not exist`);
out(`${artFiles.length} files, ${images.length} in IMAGES, ${shellArt.length} in APP_SHELL`);

// ---- 5. changes since the previous note ------------------------------------
out('\n## since the previous note');
const findBase = (id) => git('log', '--format=%H', '--reverse', `-S'${id}'`, '--', 'applications/notes/notes-storage.js').split('\n')[0];
// If the newest note is already committed, compare with the commit that added the one before it;
// otherwise (the usual case: she just wrote it) the previous note's commit is the base.
const newestBase = findBase(newest.id);
const base = previous ? findBase(previous.id) : '';
if (!base) {
    out('could not find the commit that added the previous note; skipping');
} else {
    out(`base: ${git('log', '-1', '--format=%h %s', base)}  (added ${previous.id})${newestBase ? `\nnewest note already committed in ${newestBase.slice(0, 7)}` : ''}`);
    const range = [base]; // base..working tree, committed and uncommitted
    const status = (paths) => git('diff', '--name-status', ...range, '--', ...paths);
    const untracked = (paths) => git('ls-files', '--others', '--exclude-standard', '--', ...paths);

    const art = [status(['pages/artwork']), untracked(['pages/artwork']).split('\n').filter(Boolean).map((f) => `?\t${f}`).join('\n')]
        .filter(Boolean).join('\n');
    out(`\nartwork:\n${art || '  nothing new'}`);

    const musicDiff = git('diff', ...range, '--', 'applications/music-player/music-player-storage.js');
    const songs = [...musicDiff.matchAll(/^([+-])\s*\{\s*id:\s*'([^']+)',\s*title:\s*(['"])(.*?)\3/gm)].map((m) => `  ${m[1]} ${m[4]}  [${m[2]}]`);
    const mixtapes = [...musicDiff.matchAll(/^([+-])\s*name:\s*(['"])(.*?)\2/gm)].map((m) => `  ${m[1]} mixtape: ${m[3]}`);
    out(`\nmusic:\n${[...mixtapes, ...songs].join('\n') || '  nothing new'}`);

    const listsStat = git('diff', '--stat', ...range, '--', 'applications/lists');
    const listsNew = untracked(['applications/lists']);
    out(`\nlists:\n${[listsStat, listsNew].filter(Boolean).join('\n') || '  nothing new'}`);

    const shellChanged = /APP_SHELL|pages\/artwork|\.js'/.test(git('diff', ...range, '--', 'service-worker.js'));
    const cacheBumped = /^[+]const CACHE_NAME/m.test(git('diff', ...range, '--', 'service-worker.js'));
    if (shellChanged && !cacheBumped) problems.push('APP_SHELL changed since the previous note but CACHE_NAME was not bumped');
}

// ---- summary ---------------------------------------------------------------
out('\n## problems');
out(problems.length ? problems.map((p) => `- ${p}`).join('\n') : 'none');
process.exit(problems.some((p) => !p.startsWith('calendar')) ? 1 : 0);
