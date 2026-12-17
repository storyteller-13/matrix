/**
 * Today's humor panel – closed on load, opening and closing, the daily cache, the popup,
 * escaping of upstream text, and matrix mode.
 */
import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import '../core/timed-cache.js';
import { easternDateString } from '../core/date.js';
import { APPS, openApp } from '../core/app-catalog.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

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

const humorDom = () => `
    <button type="button" class="tray-button" id="humor-icon-tray" data-action="openHumorWindow">humor</button>
    <div class="humor-box" id="humor-box" style="display: none;">
        <div class="humor-box-header">
            <button type="button" class="humor-box-close" id="humor-box-close"></button>
            <span class="humor-box-title" id="humor-box-title">today's humor</span>
        </div>
        <div class="humor-box-image-container" id="humor-box-image-container" role="button" tabindex="0"></div>
        <div class="humor-box-caption" id="humor-box-caption"></div>
    </div>
    <div class="humor-popup" id="humor-popup" style="display: none;">
        <span id="humor-num"></span>
        <span id="humor-title"></span>
        <button type="button" id="humor-close"></button>
        <img id="humor-popup-image" alt="">
        <div id="humor-alt-block"><p id="humor-alt"></p></div>
        <div id="humor-date"></div>
        <a id="humor-link" href="https://xkcd.com/" target="_blank" rel="noopener noreferrer"></a>
    </div>
`;

const comic = {
    num: 1053,
    title: 'Ten Thousand',
    safe_title: 'Ten Thousand',
    alt: "Saying 'what kind of an idiot doesn't know about the Yellowstone supervolcano' is boring.",
    img: 'https://imgs.xkcd.com/comics/ten_thousand.png',
    date: '2012-04-25',
    url: 'https://xkcd.com/1053/',
};

const ok = (body) => ({ ok: true, status: 200, json: async () => body });
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('HumorPanel', () => {
    let validComic;

    beforeAll(async () => {
        vi.stubGlobal('localStorage', makeFakeStorage());
        global.fetch = vi.fn().mockResolvedValue({ ok: false, status: 404 });
        document.body.innerHTML = humorDom();
        await import('../core/env.js');
        ({ validComic } = await import('../applications/humor/humor.js'));
    });

    beforeEach(() => {
        document.body.innerHTML = humorDom();
        document.body.style.overflow = '';
        localStorage.clear();
        window.I18n = undefined;
        window.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {} });
        global.fetch = vi.fn().mockResolvedValue(ok(comic));
        window.requestAnimationFrame = (cb) => { cb(); return 0; };
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it('stays closed on load and does not fetch until opened, even where other panels auto-open', () => {
        vi.spyOn(window.Env, 'shouldAutoOpenDesktopPanels').mockReturnValue(true);
        global.fetch.mockClear();
        new window.HumorPanelClass();
        expect(document.getElementById('humor-box').style.display).toBe('none');
        expect(global.fetch).not.toHaveBeenCalled();
    });

    it('is in the app catalog, so the palette, the terminal and ?open=humor can open it', () => {
        const entry = APPS.find((app) => app.id === 'humor');
        expect(entry).toMatchObject({ fn: 'openHumorWindow', labelKey: 'app.humor', shown: 'humor-box' });
        window.HumorPanel = new window.HumorPanelClass();
        expect(openApp('humor')).toBe(true);
        expect(document.getElementById('humor-box').style.display).toBe('block');
        // Already showing: opening it again from a link or the palette leaves it open.
        expect(openApp('humor')).toBe(true);
        expect(document.getElementById('humor-box').style.display).toBe('block');
    });

    it('opens from the tray (window.openHumorWindow), loads and shows today\'s comic', async () => {
        window.HumorPanel = new window.HumorPanelClass();
        window.openHumorWindow();
        await flush();

        const box = document.getElementById('humor-box');
        expect(box.style.display).toBe('block');
        expect(box.style.opacity).toBe('1');
        expect(global.fetch).toHaveBeenCalledTimes(1);
        expect(global.fetch.mock.calls[0][0]).toBe('/api/xkcd');

        const img = document.querySelector('#humor-box-image-container img');
        expect(img.src).toBe(comic.img);
        expect(img.alt).toBe('Ten Thousand');
        expect(img.title).toBe(comic.alt);
        expect(document.getElementById('humor-box-caption').textContent).toBe('#1053 · Ten Thousand');
        expect(document.getElementById('humor-box-image-container').getAttribute('aria-label'))
            .toBe('open the full comic: Ten Thousand');
        const container = document.getElementById('humor-box-image-container');
        Object.defineProperty(img, 'naturalWidth', { value: 300, configurable: true });
        Object.defineProperty(img, 'naturalHeight', { value: 1200, configurable: true });
        img.onload();
        expect(container.classList.contains('is-tall')).toBe(true);
        Object.defineProperty(img, 'naturalHeight', { value: 200, configurable: true });
        img.onload();
        expect(container.classList.contains('is-tall')).toBe(false);
        expect(document.getElementById('humor-title').textContent).toBe('Ten Thousand');
        expect(document.getElementById('humor-num').textContent).toBe('#1053');
        expect(document.getElementById('humor-alt').textContent).toBe(comic.alt);
        expect(document.getElementById('humor-popup-image').src).toBe(comic.img);
        expect(document.getElementById('humor-date').textContent).toMatch(/2012/);
        const link = document.getElementById('humor-link');
        expect(link.href).toBe('https://xkcd.com/1053/');
        expect(link.target).toBe('_blank');
        expect(link.rel).toBe('noopener noreferrer');
    });

    it('closes from its close button and with Escape (popup first, then the panel)', async () => {
        vi.useFakeTimers();
        const panel = new window.HumorPanelClass();
        panel.showBox();
        await vi.advanceTimersByTimeAsync(0);
        const box = document.getElementById('humor-box');

        document.getElementById('humor-box-close').click();
        expect(box.style.opacity).toBe('0');
        vi.advanceTimersByTime(400);
        expect(box.style.display).toBe('none');

        panel.showBox();
        await vi.advanceTimersByTimeAsync(0);
        panel.showPopup();
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
        expect(document.getElementById('humor-popup').style.display).toBe('none');
        expect(box.style.display).toBe('block');
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
        expect(box.style.display).toBe('block');
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
        vi.advanceTimersByTime(400);
        expect(box.style.display).toBe('none');
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
        expect(box.style.display).toBe('none');
    });

    it('toggles, and reopening before the close finishes keeps it open', () => {
        vi.useFakeTimers();
        const panel = new window.HumorPanelClass();
        panel.toggleVisibility();
        const box = document.getElementById('humor-box');
        expect(box.style.display).toBe('block');
        panel.toggleVisibility();
        panel.toggleVisibility(); // clicked again during the fade: reopens
        vi.advanceTimersByTime(400);
        expect(box.style.display).toBe('block');
    });

    it('centres itself on phones and tablets', () => {
        const panel = new window.HumorPanelClass();
        vi.spyOn(panel, 'isMobile').mockReturnValue(true);
        panel.showBox({ reload: false });
        expect(document.getElementById('humor-box').style.transform).toContain('translate(-50%, -50%)');
        panel.hideBox();
        expect(document.getElementById('humor-box').style.transform).toContain('translate(-50%, -50%)');
    });

    it('opens the popup from the comic (click, Enter or Space) and closes it from the button or the backdrop', async () => {
        const panel = new window.HumorPanelClass();
        const popup = document.getElementById('humor-popup');
        const container = document.getElementById('humor-box-image-container');

        // Nothing to show yet: no popup.
        container.click();
        expect(popup.style.display).toBe('none');

        await panel.loadComic();
        container.click();
        expect(popup.style.display).toBe('flex');
        expect(document.body.style.overflow).toBe('hidden');
        expect(document.activeElement.id).toBe('humor-close');

        document.getElementById('humor-close').click();
        expect(popup.style.display).toBe('none');
        expect(document.body.style.overflow).toBe('');

        container.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        expect(popup.style.display).toBe('flex');
        popup.querySelector('#humor-title').click();
        expect(popup.style.display).toBe('flex');
        popup.click();
        expect(popup.style.display).toBe('none');

        container.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
        expect(popup.style.display).toBe('flex');
        panel.hidePopup();
        container.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }));
        expect(popup.style.display).toBe('none');
    });

    it('never renders upstream text as HTML', async () => {
        global.fetch = vi.fn().mockResolvedValue(ok({
            ...comic,
            title: '<img src=x onerror="window.pwned=1">',
            safe_title: '<img src=x onerror="window.pwned=1">',
            alt: '<script>window.pwned = 1</script><b>bold</b>',
        }));
        const panel = new window.HumorPanelClass();
        await panel.loadComic();

        expect(document.querySelectorAll('#humor-box script, #humor-popup script, #humor-popup b').length).toBe(0);
        expect(document.querySelectorAll('#humor-box img').length).toBe(1);
        expect(document.getElementById('humor-title').textContent).toBe('<img src=x onerror="window.pwned=1">');
        expect(document.getElementById('humor-alt').textContent).toBe('<script>window.pwned = 1</script><b>bold</b>');
        expect(document.getElementById('humor-box-caption').textContent).toContain('<img src=x');
        expect(window.pwned).toBeUndefined();
    });

    it('validates payloads: only https images on imgs.xkcd.com and xkcd.com comic links', () => {
        expect(validComic(comic)).toEqual({
            num: 1053, title: 'Ten Thousand', alt: comic.alt, img: comic.img, date: '2012-04-25', url: 'https://xkcd.com/1053/',
        });
        expect(validComic({ ...comic, img: 'javascript:alert(1)' })).toBeNull();
        expect(validComic({ ...comic, img: 'http://imgs.xkcd.com/comics/a.png' })).toBeNull();
        expect(validComic({ ...comic, img: 'https://imgs.xkcd.com.evil.com/a.png' })).toBeNull();
        expect(validComic({ ...comic, img: 'https://imgs.xkcd.com/a.png" onerror="x' })).toBeNull();
        expect(validComic({ ...comic, num: 0 })).toBeNull();
        expect(validComic({ ...comic, num: '1053' })).toBeNull();
        expect(validComic(null)).toBeNull();
        expect(validComic('comic')).toBeNull();
        expect(validComic({ ...comic, url: 'javascript:alert(1)' }).url).toBe('https://xkcd.com/1053/');
        expect(validComic({ ...comic, url: 'https://evil.com/1053/' }).url).toBe('https://xkcd.com/1053/');
        expect(validComic({ ...comic, date: '25 april' }).date).toBeNull();
        expect(validComic({ ...comic, safe_title: '', title: 'From Title', alt: 5 })).toMatchObject({ title: 'From Title', alt: '' });
    });

    it('rejects an unsafe payload from the proxy and shows the error state', async () => {
        global.fetch = vi.fn().mockResolvedValue(ok({ ...comic, img: 'https://evil.example.com/x.png' }));
        const panel = new window.HumorPanelClass();
        await panel.loadComic();
        expect(document.querySelector('#humor-box-image-container img')).toBeNull();
        expect(document.querySelector('.humor-error').textContent).toBe("(unable to load today's comic)");
        expect(document.getElementById('humor-box-caption').textContent).toBe('');
    });

    it('caches the latest comic, shows it at once next time and still checks for a newer one', async () => {
        const panel = new window.HumorPanelClass();
        await panel.loadComic();
        expect(panel.getCachedEntry()).toEqual({ day: easternDateString(), comic: validComic(comic) });

        // Same comic upstream: the cached one stays on screen and is not redrawn.
        global.fetch.mockClear();
        const again = new window.HumorPanelClass();
        const display = vi.spyOn(again, 'displayComic');
        await again.loadComic();
        expect(global.fetch).toHaveBeenCalledWith('/api/xkcd', expect.anything());
        expect(display).toHaveBeenCalledTimes(1);
        expect(document.getElementById('humor-title').textContent).toBe('Ten Thousand');

        // xkcd posted a new comic: it replaces the cached one.
        global.fetch = vi.fn().mockResolvedValue(ok({ ...comic, num: 1054, safe_title: 'Newer', title: 'Newer' }));
        const later = new window.HumorPanelClass();
        await later.loadComic();
        expect(document.getElementById('humor-num').textContent).toBe('#1054');
        expect(later.getCachedEntry().comic.num).toBe(1054);
    });

    it('keeps the cached comic on screen when the refresh fails', async () => {
        window.TimedCache.write('humor_cache', { day: easternDateString(), comic: { ...comic, num: 9 } });
        global.fetch = vi.fn().mockResolvedValue({ ok: false, status: 500 });
        const panel = new window.HumorPanelClass();
        await panel.loadComic();
        expect(document.getElementById('humor-num').textContent).toBe('#9');
        expect(document.querySelector('.humor-error')).toBeNull();
    });

    it('fetches a new comic when the cached one is from another day', async () => {
        window.TimedCache.write('humor_cache', { day: '2001-01-01', comic: { ...comic, num: 1, title: 'Old' } });
        const panel = new window.HumorPanelClass();
        await panel.loadComic();
        expect(global.fetch).toHaveBeenCalledTimes(1);
        expect(document.getElementById('humor-num').textContent).toBe('#1053');
    });

    it('falls back to a stale cached comic when the proxy fails, else shows an error', async () => {
        global.fetch = vi.fn().mockResolvedValue({ ok: false, status: 500 });
        window.TimedCache.write('humor_cache', { day: '2001-01-01', comic: { ...comic, num: 7 } });
        const panel = new window.HumorPanelClass();
        await panel.loadComic();
        expect(document.getElementById('humor-num').textContent).toBe('#7');

        localStorage.clear();
        global.fetch = vi.fn().mockRejectedValue(new Error('offline'));
        const offline = new window.HumorPanelClass();
        await offline.loadComic();
        expect(document.querySelector('.humor-error')).not.toBeNull();

        // A tampered cache entry is ignored.
        window.TimedCache.write('humor_cache', { day: easternDateString(), comic: { ...comic, img: 'javascript:x' } });
        expect(offline.getCachedEntry(true)).toBeNull();
    });

    it('shows loading while it fetches, and shares one request between quick opens', async () => {
        let resolve;
        global.fetch = vi.fn(() => new Promise((r) => { resolve = r; }));
        const panel = new window.HumorPanelClass();
        const first = panel.loadComic();
        const second = panel.loadComic();
        expect(second).toBe(first);
        expect(document.querySelector('.humor-loading').textContent).toBe('loading...');
        resolve(ok(comic));
        await first;
        expect(global.fetch).toHaveBeenCalledTimes(1);
        expect(document.querySelector('#humor-box-image-container img')).not.toBeNull();
    });

    it('shows the error state when the comic image fails to load', async () => {
        const panel = new window.HumorPanelClass();
        await panel.loadComic();
        document.querySelector('#humor-box-image-container img').onerror();
        expect(document.querySelector('.humor-error')).not.toBeNull();
        panel.showPopup();
        expect(document.getElementById('humor-popup').style.display).toBe('none');
    });

    it('hides the joke block when a comic has no title-text, and falls back to a generic label', async () => {
        global.fetch = vi.fn().mockResolvedValue(ok({ ...comic, alt: '', title: '', safe_title: '', date: null }));
        const panel = new window.HumorPanelClass();
        await panel.loadComic();
        expect(document.getElementById('humor-alt-block').style.display).toBe('none');
        expect(document.querySelector('#humor-box-image-container img').alt).toBe("today's xkcd comic");
        expect(document.getElementById('humor-box-caption').textContent).toBe('#1053');
        expect(document.getElementById('humor-date').textContent).toBe('');
    });

    it('re-renders in the new language and uses i18n strings', async () => {
        const strings = { 'humor.openFull': 'まんがをおおきくみる', 'alt.humorComic': 'きょうのxkcdまんが' };
        window.I18n = { locale: 'ja', t: (key) => strings[key] ?? key };
        const panel = new window.HumorPanelClass();
        await panel.loadComic();
        expect(document.getElementById('humor-date').textContent).toMatch(/2012年/);
        expect(document.getElementById('humor-box-image-container').getAttribute('aria-label')).toContain('まんがをおおきくみる');

        const spy = vi.spyOn(panel, 'displayComic');
        document.dispatchEvent(new Event('localechange'));
        expect(spy).toHaveBeenCalledWith(panel.lastComic);
    });

    it('is safe without its markup', async () => {
        document.body.innerHTML = '';
        const panel = new window.HumorPanelClass();
        panel.showBox();
        panel.hideBox();
        panel.toggleVisibility();
        panel.showPopup();
        panel.hidePopup();
        panel.showMessage('x');
        panel.displayComic(validComic(comic));
        await panel.loadComic();
        expect(panel.isBoxOpen()).toBe(false);
        expect(panel.isPopupOpen()).toBe(false);
    });

    it('matrix mode: hidden until its tray or menu entry opens it, and its close button hides it again', async () => {
        const { setMatrixTheme } = await import('../core/matrix-theme.js');
        const css = readFileSync(join(root, 'styles/matrix-theme.css'), 'utf8');
        expect(css).toMatch(/:is\([^)]*\.humor-box[^)]*\):not\(\.matrix-open\)/);

        window.HumorPanel = new window.HumorPanelClass();
        setMatrixTheme(true, { win: { ...window, matchMedia: () => ({ matches: true }), addEventListener() {}, removeEventListener() {} } });
        const box = document.getElementById('humor-box');
        document.getElementById('humor-icon-tray').dispatchEvent(new MouseEvent('click', { bubbles: true }));
        expect(box.classList.contains('matrix-open')).toBe(true);

        document.getElementById('humor-box-close').dispatchEvent(new MouseEvent('click', { bubbles: true }));
        expect(box.classList.contains('matrix-open')).toBe(false);
        setMatrixTheme(false);
    });
});

describe('humor wiring', () => {
    const read = (file) => readFileSync(join(root, file), 'utf8');

    it('has a tray button, a menu entry, the panel and the popup in index.html', () => {
        const html = read('index.html');
        expect(html).toMatch(/id="humor-icon-tray"[^>]*data-action="openHumorWindow"/);
        expect(html).toMatch(/class="menu-item" data-action="openHumorWindow"/);
        expect(html).toMatch(/<div class="humor-box is-boot-hidden" id="humor-box"/);
        expect(html).toMatch(/<a href="https:\/\/xkcd\.com\/"[^>]*rel="noopener noreferrer"[^>]*id="humor-link"/);
        expect(html).toContain('href="styles/humor.css"');
    });

    it('is listed for the terminal, the service worker and llms.txt', () => {
        expect(read('applications/terminal/terminal-core.js')).toContain("'humor'");
        expect(read('service-worker.js')).toContain("'/applications/humor/humor.js'");
        expect(read('service-worker.js')).toContain("'/styles/humor.css'");
        expect(read('llms.txt')).toMatch(/apps: [^)]*\bhumor\b/);
    });
});
