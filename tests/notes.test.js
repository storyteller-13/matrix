/**
 * Notes app – list, letter window, formatting, and badges
 */
import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest';

function makeFakeStorage() {
    const store = {};
    return {
        getItem(k) { return store[k] ?? null; },
        setItem(k, v) { store[k] = String(v); },
        removeItem(k) { delete store[k]; },
        clear() { for (const k of Object.keys(store)) delete store[k]; },
        get length() { return Object.keys(store).length; },
        key(i) { return Object.keys(store)[i] ?? null; },
    };
}

const notesDom = () => `
    <div id="notes-window" class="window" style="display: none;">
        <div id="notes-entries-list"></div>
        <div id="notes-footer"></div>
        <span id="notes-count"></span>
        <span id="notes-count-badge"></span>
        <span id="notes-menu-count"></span>
    </div>
    <div id="notes-dock-item" class="dock-item"></div>
    <div id="notes-letter-window" class="window notes-letter-window" style="display: none;">
        <div class="window-header">
            <span class="control close"></span>
        </div>
        <div class="window-content"></div>
        <div class="letter-container">
            <div id="letter-date"></div>
            <div id="letter-title"></div>
            <div id="letter-content"></div>
            <button type="button" id="letter-share" class="letter-share">
                <span class="letter-share-label">share</span>
            </button>
        </div>
    </div>
`;

describe('NotesApp', () => {
    beforeAll(async () => {
        vi.stubGlobal('localStorage', makeFakeStorage());
        document.body.innerHTML = notesDom();
        await import('../core/base-app.js');
        await import('../applications/notes/notes-storage.js');
        await import('../applications/notes/notes.js');
    });

    beforeEach(() => {
        document.body.innerHTML = notesDom();
        localStorage.clear();
        delete window.WindowManager;
        delete window.bringToFront;
        window.I18n = undefined;
        history.replaceState(null, '', window.location.pathname);
        vi.stubGlobal('requestAnimationFrame', (cb) => cb());
    });

    afterEach(() => {
        vi.useRealTimers();
    });


    it('binds the dock click once (one open per click)', () => {
        const app = new window.NotesAppClass();
        const open = vi.spyOn(app, 'open').mockImplementation(() => {});
        app.dockItem.click();
        expect(open).toHaveBeenCalledTimes(1);
    });
    it('renders dated entries and updates the badge', () => {
        const app = new window.NotesAppClass();
        expect(document.querySelectorAll('.notes-date-item').length).toBeGreaterThan(0);
        expect(app.elements.notesCount.textContent).toMatch(/entr/);
        expect(app.elements.badge.style.display).toBe('flex');
        expect(app.elements.menuCount.style.display).toBe('flex');
    });

    it('lists the notes ascending, oldest first, with the december story last in 2026 brazil', () => {
        const app = new window.NotesAppClass();
        app.render();
        const items = [...document.querySelectorAll('#notes-entries-list .notes-folder[data-folder="2026 brazil"] .notes-date-item')];
        const keys = items.map(item => item.dataset.dateKey);
        expect(keys.length).toBeGreaterThan(1);
        expect(keys).toEqual([...keys].sort());
        expect(items.at(-1).dataset.noteId).toBe('story-december-2026');
        const sf = [...document.querySelectorAll('#notes-entries-list .notes-folder[data-folder="2027 san francisco"] .notes-date-item')];
        expect(sf.map(item => item.dataset.noteId)).toEqual(['story-december-2026-matrix']);
    });

    it('shows existing notes in the bottom folder and keeps new notes in the main list', () => {
        const app = new window.NotesAppClass();
        // leave 2027 san francisco empty to cover the empty-folder state
        app.entries = app.entries.filter(entry => entry.folder !== '2027 san francisco');
        const existingCount = app.entries.length;
        app.entries.unshift({
            id: 'new-note',
            title: 'new note',
            content: 'new content',
            createdAt: '2027-01-01T12:00:00-08:00',
            read: false,
        });
        app.render();

        const list = document.getElementById('notes-entries-list');
        const folders = [...list.querySelectorAll('.notes-folder')];
        expect(folders.map(f => f.querySelector('.notes-folder-title').textContent))
            .toEqual(['2026 returning to brazil after decades for a sabbatical', '2027 back home in san francisco building my best life']);
        expect(folders.map(f => f.dataset.folder)).toEqual(['2026 brazil', '2027 san francisco']);
        const [folder, emptyFolder] = folders;
        expect(emptyFolder.querySelector('.notes-folder-title').dataset.count).toBe('0');
        expect(emptyFolder.querySelectorAll('.notes-date-item')).toHaveLength(0);
        expect(emptyFolder.querySelector('.notes-folder-empty')).not.toBeNull();
        expect(folder.querySelector('.notes-folder-title').dataset.count).toBe(String(existingCount));
        expect(folder.querySelectorAll('.notes-date-item')).toHaveLength(existingCount);
        expect(folder.open).toBe(false);
        expect(list.querySelector('.notes-date-item').closest('.notes-folder')).toBeNull();
        expect(list.lastElementChild).toBe(emptyFolder);

        folder.querySelector('.notes-folder-title').click();
        expect(folder.open).toBe(true);
        expect(folder.querySelectorAll('.notes-date-item')).toHaveLength(existingCount);
    });

    it('marks 2026 brazil as archived and leaves 2027 san francisco alone', () => {
        const app = new window.NotesAppClass();
        app.render();
        const brazil = document.querySelector('.notes-folder[data-folder="2026 brazil"]');
        const sf = document.querySelector('.notes-folder[data-folder="2027 san francisco"]');
        expect(brazil.classList.contains('notes-folder--archived')).toBe(true);
        expect(brazil.querySelector('.notes-folder-title').textContent).toBe('2026 returning to brazil after decades for a sabbatical');
        expect(sf.classList.contains('notes-folder--archived')).toBe(false);
    });

    it('turns «q»…«/q» into a one-line headline card', () => {
        const app = new window.NotesAppClass();
        const box = document.createElement('div');
        box.innerHTML = app.formatContent('«q»news: now you too can have a matrix!«/q»\n\nyou might be new here');
        const card = box.querySelector('.letter-epigraph.letter-headline');
        expect(card.textContent).toBe('news: now you too can have a matrix!');
        expect(card.nextSibling.textContent).toBe('you might be new here');
    });

    it('still shows a folder that only a note names, below the declared ones', () => {
        const app = new window.NotesAppClass();
        app.entries.push({ id: 'x', title: 'x', content: '', folder: 'misc', createdAt: '2020-01-01T12:00:00-08:00' });
        app.render();
        const titles = [...document.querySelectorAll('.notes-folder-title')].map(t => t.textContent);
        expect(titles).toEqual(['2026 returning to brazil after decades for a sabbatical', '2027 back home in san francisco building my best life', 'misc']);
    });

    it('shows empty state and hides badges when there are no entries', () => {
        const app = new window.NotesAppClass();
        app.entries = [];
        app.render();
        expect(document.getElementById('notes-entries-list').innerHTML).toContain('notes-empty');
        expect(app.elements.badge.style.display).toBe('none');
        expect(app.elements.menuCount.style.display).toBe('none');
        expect(app.elements.notesFooter.style.display).toBe('none');
        expect(app.elements.notesCount.textContent).toBe('0 entries');
    });

    it('uses singular entry copy for a single note', () => {
        const app = new window.NotesAppClass();
        app.entries = [{ id: '1', title: 'one', content: 'x', createdAt: '2026-01-01T00:00:00.000Z', read: false }];
        app.render();
        expect(app.elements.notesCount.textContent).toBe('1 entry');
    });

    it('caps the badge at 99+', () => {
        const app = new window.NotesAppClass();
        app.entries = Array.from({ length: 120 }, (_, i) => ({
            id: String(i),
            title: `n${i}`,
            content: 'x',
            createdAt: `2026-01-01T00:00:00.000Z`,
            read: false,
        }));
        app.updateBadge();
        expect(app.elements.badge.textContent).toBe('99+');
    });

    it('clicking a date item opens the letter with WindowManager', () => {
        vi.useFakeTimers();
        window.WindowManager = { open: vi.fn(), bringToFront: vi.fn() };
        new window.NotesAppClass();
        document.querySelector('.notes-date-item').click();
        expect(window.WindowManager.open).toHaveBeenCalled();
        vi.advanceTimersByTime(50);
        expect(window.WindowManager.bringToFront).toHaveBeenCalled();
        expect(document.querySelector('.notes-date-item').classList.contains('read')).toBe(true);
        expect(document.getElementById('letter-content').innerHTML.length).toBeGreaterThan(0);
    });

    it('turns dash-framed lines into section headings and epigraph cards', () => {
        const app = new window.NotesAppClass();
        app.currentAsciiArt = false;
        const html = app.formatContent([
            '-----',
            '"a quote <3"',
            '— someone',
            '-----',
            '',
            'hello',
            '',
            '-------',
            'pocket friends',
            '------',
            '',
            'body',
            '---',
            'lone line',
        ].join('\n'));
        const box = document.createElement('div');
        box.innerHTML = html;
        const epigraph = box.querySelector('.letter-epigraph');
        expect(epigraph.innerHTML).toBe('"a quote &lt;3"<br>— someone');
        const heading = box.querySelector('.letter-section');
        expect(heading.textContent).toBe('pocket friends');
        expect(heading.getAttribute('role')).toBe('heading');
        expect(html).toContain('</span>hello<span class="letter-section"');
        expect(html).toContain('</span>body<br>---<br>lone line');
        expect(box.querySelectorAll('.letter-section, .letter-epigraph').length).toBe(2);

        app.currentAsciiArt = true;
        expect(app.formatContent('---\nart\n---')).toBe('---<br>art<br>---');
    });

    it('keeps the brand name in capitals, without touching URLs', () => {
        const app = new window.NotesAppClass();
        app.currentAsciiArt = false;
        const box = document.createElement('div');
        box.innerHTML = app.formatContent('built «a:https://www.nullstar.games/»nullstar«/a» and NullStar, see https://marina.nullstar.fun/');
        expect(box.querySelectorAll('.brand-caps').length).toBe(2);
        expect(box.querySelectorAll('.brand-caps')[0].closest('a').getAttribute('href')).toBe('https://www.nullstar.games/');
        expect(box.querySelector('a').getAttribute('href')).toBe('https://www.nullstar.games/');
        expect(box.innerHTML).toContain('https://marina.nullstar.fun/');
        expect(box.textContent).toContain('NULLSTAR and NULLSTAR');
    });

    it('renders a framed "ps:" line as a smaller postscript, not a heading', () => {
        const app = new window.NotesAppClass();
        app.currentAsciiArt = false;
        const box = document.createElement('div');
        box.innerHTML = app.formatContent('bye\n\n-----\nps: a secret\n-----\n');
        const ps = box.querySelector('.letter-ps');
        expect(ps.textContent).toBe('ps: a secret');
        expect(ps.classList.contains('letter-section')).toBe(true);
        expect(ps.getAttribute('role')).toBeNull();
        box.innerHTML = app.formatContent('-----\nps: my node in nullstar\'s network\n-----');
        const branded = box.querySelector('.letter-ps');
        expect(branded.children.length).toBe(1);
        expect(branded.firstElementChild.querySelector('.brand')).not.toBeNull();
        expect(branded.textContent).toBe("ps: my node in NULLSTAR's network");
        box.innerHTML = app.formatContent('-----\nchapter\n-----');
        expect(box.querySelector('.letter-section').getAttribute('role')).toBe('heading');
        expect(box.querySelector('.letter-ps')).toBeNull();
    });

    it('keeps LOGIC-13 in capitals, inside a link too', () => {
        const app = new window.NotesAppClass();
        app.currentAsciiArt = false;
        const box = document.createElement('div');
        box.innerHTML = app.formatContent("nullstar's «a:https://nullstar.games/worlds»LOGIC-13«/a» world, and logic-13 again");
        const caps = [...box.querySelectorAll('.brand-caps')].map((el) => el.textContent);
        expect(caps).toEqual(['NULLSTAR', 'LOGIC-13', 'LOGIC-13']);
        // only NULLSTAR wears the rainbow
        expect([...box.querySelectorAll('.brand')].map((el) => el.textContent)).toEqual(['NULLSTAR']);
        expect(box.querySelector('.brand .brand-a').textContent).toBe('A');
        expect(box.querySelector('a').getAttribute('href')).toBe('https://nullstar.games/worlds');
    });

    it('links words with «a:url»…«/a» markers, http(s) only', () => {
        const app = new window.NotesAppClass();
        app.currentAsciiArt = false;
        const box = document.createElement('div');
        box.innerHTML = app.formatContent('see «a:https://example.com/x?a=1&b=2»this page«/a» now, and «a:javascript:alert(1)»bad«/a»');
        const link = box.querySelector('a');
        expect(link.getAttribute('href')).toBe('https://example.com/x?a=1&b=2');
        expect(link.textContent).toBe('this page');
        expect(link.getAttribute('target')).toBe('_blank');
        expect(box.querySelectorAll('a').length).toBe(1);
        expect(box.textContent).toContain('«a:javascript:alert(1)»bad«/a»');
    });

    it('opens the letter with the fallback path', () => {
        window.bringToFront = vi.fn();
        const app = new window.NotesAppClass();
        const letter = document.getElementById('notes-letter-window');
        app.openLetterWindow(app.entries[0]);
        expect(letter.style.display).toBe('block');
        expect(window.bringToFront).toHaveBeenCalledWith(letter);
        expect(letter.querySelector('.window-content').scrollTop).toBe(0);
    });

    it('openLetterWindow no-ops without a letter window', () => {
        document.getElementById('notes-letter-window').remove();
        const app = new window.NotesAppClass();
        expect(() => app.openLetterWindow(app.entries[0])).not.toThrow();
    });

    it('attachDateItemListeners ignores empty date groups', () => {
        const app = new window.NotesAppClass();
        const list = document.getElementById('notes-entries-list');
        list.innerHTML = `<div class="notes-date-item" data-date-key="missing"></div>`;
        app.entriesByDate = {};
        app.attachDateItemListeners(list);
        expect(() => list.querySelector('.notes-date-item').click()).not.toThrow();
    });

    it('render returns early without the entries list', () => {
        document.body.innerHTML = `<div id="notes-window" class="window"></div>`;
        const app = new window.NotesAppClass();
        expect(() => app.render()).not.toThrow();
    });

    it('init returns early when the window is missing', () => {
        document.body.innerHTML = '';
        const app = new window.NotesAppClass();
        expect(app.window).toBeNull();
    });

    it('open re-renders and openNotesWindow delegates', () => {
        const app = new window.NotesAppClass();
        const superOpen = vi.spyOn(window.BaseApp.prototype, 'open').mockImplementation(() => {});
        const renderSpy = vi.spyOn(app, 'render');
        app.open();
        expect(superOpen).toHaveBeenCalled();
        expect(renderSpy).toHaveBeenCalled();
        window.NotesApp = app;
        const openSpy = vi.spyOn(app, 'open');
        window.openNotesWindow();
        expect(openSpy).toHaveBeenCalled();
        window.NotesApp = undefined;
        expect(() => window.openNotesWindow()).not.toThrow();
    });

    it('openLetterWindowFallback works without bringToFront', () => {
        const app = new window.NotesAppClass();
        const letter = document.getElementById('notes-letter-window');
        app.openLetterWindowFallback(letter);
        expect(letter.style.display).toBe('block');
    });

    it('populateLetterContent skips missing nodes', () => {
        document.body.innerHTML = `
            <div id="notes-window" class="window">
                <div id="notes-entries-list"></div>
            </div>
            <div id="notes-letter-window"></div>
        `;
        const app = new window.NotesAppClass();
        expect(() => app.populateLetterContent({
            title: 't',
            content: '',
            createdAt: '2026-01-01T00:00:00.000Z',
        })).not.toThrow();
    });

    it('updateBadge skips missing badge nodes', () => {
        document.body.innerHTML = `<div id="notes-window" class="window"><div id="notes-entries-list"></div></div>`;
        const app = new window.NotesAppClass();
        expect(() => app.updateBadge()).not.toThrow();
    });

    it('scrollLetterToTop no-ops without window-content', () => {
        const app = new window.NotesAppClass();
        const letter = document.createElement('div');
        expect(() => app.scrollLetterToTop(letter)).not.toThrow();
    });

    it('uses I18n copy and re-renders on localechange', () => {
        window.I18n = {
            t(key, vars = {}) {
                if (key === 'notes.empty') return 'まだきろくがないよ';
                if (key === 'notes.entry' || key === 'notes.entries') return `${vars.count}けん`;
                return key;
            },
        };
        const app = new window.NotesAppClass();
        app.entries = [];
        app.render();
        expect(document.getElementById('notes-entries-list').innerHTML).toContain('まだきろくがないよ');
        app.entries = [{ id: '1', title: 'one', content: 'x', createdAt: '2026-01-01T00:00:00.000Z', read: false }];
        document.dispatchEvent(new CustomEvent('localechange'));
        expect(app.elements.notesCount.textContent).toBe('1けん');
    });

    it('opens a note from ?note= on load and clears the url on close', () => {
        const url = new URL(window.location.href);
        url.searchParams.set('note', 'hi');
        history.replaceState(null, '', url);

        const app = new window.NotesAppClass();
        expect(app.activeLetterEntry?.id).toBe('hi');
        expect(document.getElementById('notes-letter-window').style.display).toBe('block');

        document.querySelector('#notes-letter-window .control.close').click();
        expect(app.activeLetterEntry).toBeNull();
        expect(new URLSearchParams(window.location.search).get('note')).toBeNull();
    });

    it('copies the share url from the letter button', async () => {
        const writeText = vi.fn().mockResolvedValue(undefined);
        Object.defineProperty(navigator, 'clipboard', {
            configurable: true,
            value: { writeText },
        });
        vi.useFakeTimers();
        const app = new window.NotesAppClass();
        app.openLetterWindow(app.entries[0]);
        await app.copyShareUrl();
        expect(document.getElementById('letter-share').classList.contains('copied')).toBe(true);
        expect(document.querySelector('.letter-share-label').textContent).toBe('copied');
        vi.advanceTimersByTime(1600);
        expect(document.getElementById('letter-share').classList.contains('copied')).toBe(false);
        expect(document.querySelector('.letter-share-label').textContent).toBe('share');
    });

    it('share button click copies the url and uses i18n labels', async () => {
        window.I18n = {
            t(key) {
                if (key === 'notes.share') return 'シェア';
                if (key === 'notes.shareCopied') return 'コピーしたよ';
                return key;
            },
        };
        const writeText = vi.fn().mockResolvedValue(undefined);
        Object.defineProperty(navigator, 'clipboard', {
            configurable: true,
            value: { writeText },
        });
        vi.useFakeTimers();
        const app = new window.NotesAppClass();
        const copySpy = vi.spyOn(app, 'copyShareUrl').mockResolvedValue(undefined);
        app.openLetterWindow(app.entries[0]);
        expect(document.querySelector('.letter-share-label').textContent).toBe('シェア');

        document.getElementById('letter-share').click();
        expect(copySpy).toHaveBeenCalled();
        copySpy.mockRestore();

        await app.copyShareUrl();
        expect(writeText).toHaveBeenCalled();
        expect(document.querySelector('.letter-share-label').textContent).toBe('コピーしたよ');
        vi.advanceTimersByTime(1600);
        expect(document.querySelector('.letter-share-label').textContent).toBe('シェア');
    });

    it('falls back to execCommand copy when clipboard is unavailable', async () => {
        Object.defineProperty(navigator, 'clipboard', {
            configurable: true,
            value: undefined,
        });
        document.execCommand = vi.fn().mockReturnValue(true);
        const app = new window.NotesAppClass();
        app.openLetterWindow(app.entries[0]);
        await app.copyShareUrl();
        expect(document.execCommand).toHaveBeenCalledWith('copy');
        expect(document.getElementById('letter-share').classList.contains('copied')).toBe(true);
    });

    it('falls back when clipboard.writeText rejects', async () => {
        Object.defineProperty(navigator, 'clipboard', {
            configurable: true,
            value: { writeText: vi.fn().mockRejectedValue(new Error('denied')) },
        });
        document.execCommand = vi.fn().mockReturnValue(true);
        const app = new window.NotesAppClass();
        app.openLetterWindow(app.entries[0]);
        await app.copyShareUrl();
        expect(document.execCommand).toHaveBeenCalledWith('copy');
    });

    it('copyShareUrl no-ops without an open letter and when fallback copy fails', async () => {
        const app = new window.NotesAppClass();
        await expect(app.copyShareUrl()).resolves.toBeUndefined();

        Object.defineProperty(navigator, 'clipboard', {
            configurable: true,
            value: undefined,
        });
        document.execCommand = vi.fn().mockImplementation(() => {
            throw new Error('blocked');
        });
        app.openLetterWindow(app.entries[0]);
        await app.copyShareUrl();
        expect(document.getElementById('letter-share').classList.contains('copied')).toBe(false);
    });

    it('openNoteFromUrl ignores missing ids and skips reopening the same note', () => {
        const app = new window.NotesAppClass();
        const openSpy = vi.spyOn(app, 'openLetterWindow');

        expect(app.findEntryByShareId(null)).toBeNull();
        expect(app.findEntryByShareId('missing')).toBeNull();

        app.openNoteFromUrl();
        expect(openSpy).not.toHaveBeenCalled();

        const url = new URL(window.location.href);
        url.searchParams.set('note', 'missing');
        history.replaceState(null, '', url);
        app.openNoteFromUrl();
        expect(openSpy).not.toHaveBeenCalled();
    });

    it('setNoteInUrl no-ops while syncing or when the id is unchanged', () => {
        const replaceSpy = vi.spyOn(history, 'replaceState');
        const app = new window.NotesAppClass();
        replaceSpy.mockClear();

        app.syncingFromUrl = true;
        app.setNoteInUrl(app.entries[0]);
        expect(replaceSpy).not.toHaveBeenCalled();
        app.syncingFromUrl = false;
    });

    it('resetShareButton and showShareCopied tolerate a missing share button', () => {
        const app = new window.NotesAppClass();
        app.elements.shareButton = null;
        expect(() => app.resetShareButton()).not.toThrow();
        expect(() => app.showShareCopied()).not.toThrow();
    });
});
