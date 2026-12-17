/**
 * Deep links: parsing ?open= and ?item=, and opening the right window.
 */
import { describe, it, expect, vi } from 'vitest';
import { parseDeepLink, openFromLocation } from '../core/deep-link.js';

describe('deep links', () => {
    it('parses an app and an optional item, and rejects unknown apps and odd item ids', () => {
        expect(parseDeepLink('?open=quotes')).toEqual({ app: 'quotes', item: undefined });
        expect(parseDeepLink('?open=list&item=books-2026')).toEqual({ app: 'list', item: 'books-2026' });
        expect(parseDeepLink('?open=books&item=books-2026')).toEqual({ app: 'list', item: 'books-2026' });
        expect(parseDeepLink('?open=nope')).toBeNull();
        expect(parseDeepLink('?open=list&item=../etc')).toEqual({ app: 'list', item: undefined });
        expect(parseDeepLink('')).toBeNull();
    });

    it('opens the app from the current location, leaving ?folder= to the lists app', () => {
        const win = {
            location: { search: '?open=list&item=books-2026' },
            openListWindow: vi.fn(),
        };
        expect(openFromLocation(win)).toBe(true);
        expect(win.openListWindow).toHaveBeenCalledWith('books-2026');

        const folder = { location: { search: '?open=lists&folder=movies' }, openListsFolderWindow: vi.fn() };
        expect(openFromLocation(folder)).toBe(false);
        expect(folder.openListsFolderWindow).not.toHaveBeenCalled();

        const terminal = {
            location: { search: '?open=terminal&folder=movies' },
            openTerminalWindow: vi.fn(),
        };
        expect(openFromLocation(terminal)).toBe(true);
        expect(terminal.openTerminalWindow).toHaveBeenCalledOnce();
    });
});

describe('deep link openers', () => {
    it('does not toggle an app that is already showing', () => {
        document.body.innerHTML = '<div id="quotes-box" style="display: block;"></div>';
        const win = { getComputedStyle: window.getComputedStyle.bind(window), openQuotesWindow: vi.fn() };
        return import('../core/app-catalog.js').then(({ openApp: open }) => {
            expect(open('quotes', undefined, { win, doc: document })).toBe(true);
            expect(win.openQuotesWindow).not.toHaveBeenCalled();
            document.getElementById('quotes-box').style.display = 'none';
            expect(open('quotes', undefined, { win, doc: document })).toBe(true);
            expect(win.openQuotesWindow).toHaveBeenCalledTimes(1);
            expect(open('nope', undefined, { win, doc: document })).toBe(false);
        });
    });

    it('opens a panel again when it is still fading out (data-closing or is-closing)', async () => {
        const { openApp: open } = await import('../core/app-catalog.js');
        document.body.innerHTML = '<div id="quotes-box" style="display: block;" data-closing="true"></div><div id="sky-chart-box" class="is-closing" style="display: block;"></div>';
        const win = { getComputedStyle: window.getComputedStyle.bind(window), openQuotesWindow: vi.fn(), openSkyWindow: vi.fn() };
        open('quotes', undefined, { win, doc: document });
        open('sky', undefined, { win, doc: document });
        expect(win.openQuotesWindow).toHaveBeenCalledOnce();
        expect(win.openSkyWindow).toHaveBeenCalledOnce();
    });

    it('does not close a daily panel that opened on load (?open=bird, ?open=chess, …)', async () => {
        const { APPS, openApp: open } = await import('../core/app-catalog.js');
        const panels = { apod: 'apod-box', bird: 'bird-box', flower: 'flower-box', chess: 'chess-box', sky: 'sky-chart-box', calendar: 'calendar-box' };
        for (const [id, boxId] of Object.entries(panels)) {
            const app = APPS.find((entry) => entry.id === id);
            expect(app.shown).toBe(boxId);
            document.body.innerHTML = `<div id="${boxId}" style="display: block;"></div>`;
            const win = { getComputedStyle: window.getComputedStyle.bind(window), [app.fn]: vi.fn() };
            expect(open(id, undefined, { win, doc: document })).toBe(true);
            expect(win[app.fn]).not.toHaveBeenCalled();
        }
    });

    it('passes an item to an already-open item-taking app', () => {
        document.body.innerHTML = '<div id="lists-folder-window" style="display: block;"></div>';
        const win = {
            location: { search: '?open=lists&item=books-2026' },
            getComputedStyle: window.getComputedStyle.bind(window),
            openListsFolderWindow: vi.fn(),
        };

        expect(openFromLocation(win)).toBe(true);
        expect(win.openListsFolderWindow).toHaveBeenCalledWith('books-2026');
    });
});
