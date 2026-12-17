/**
 * Flower of the Day panel – auto-open, cache, proxy and direct fetch, popup, UI wiring.
 */
import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest';
import '../core/timed-cache.js';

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

const flowerDom = () => `
    <div id="flower-box" style="display: none;">
        <span id="flower-box-title"></span>
        <div id="flower-box-image-container"></div>
        <button id="flower-box-close"></button>
    </div>
    <div id="flower-popup" style="display: none;">
        <span id="flower-title"></span>
        <img id="flower-popup-image" />
        <div id="flower-scientific"></div>
        <div id="flower-explanation"></div>
        <div id="flower-credit"></div>
        <div id="flower-date"></div>
        <a id="flower-learn-link" href="#"></a>
        <button id="flower-close"></button>
    </div>
`;

const sampleFlower = {
    date: '2026-09-12',
    title: 'rugosa rose',
    scientific_name: 'Rosa rugosa',
    url: 'https://static.inaturalist.org/photos/1/medium.jpg',
    hdurl: 'https://static.inaturalist.org/photos/1/large.jpg',
    photo_attribution: '(c) someone (CC BY)',
    explanation: 'a species of rose native to eastern asia',
    wikipedia_url: 'https://en.wikipedia.org/wiki/Rosa_rugosa',
    inaturalist_url: 'https://www.inaturalist.org/taxa/53414',
};

const ok = (body) => ({ ok: true, status: 200, json: async () => body });

const counts = {
    results: [{
        taxon: {
            id: 53414,
            name: 'Rosa rugosa',
            preferred_common_name: 'rugosa rose',
            wikipedia_url: 'http://en.wikipedia.org/wiki/Rosa_rugosa',
            default_photo: { medium_url: 'https://static.inaturalist.org/photos/1/medium.jpg' },
        },
    }],
};

describe('FlowerPanel', () => {
    beforeAll(async () => {
        vi.stubGlobal('localStorage', makeFakeStorage());
        global.fetch = vi.fn().mockResolvedValue({ ok: false, status: 404 });
        await import('../core/env.js');
        await import('../applications/flower/flower.js');
    });

    beforeEach(() => {
        document.body.innerHTML = flowerDom();
        localStorage.clear();
        window.I18n = undefined;
        window.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {} });
        vi.spyOn(window.Env, 'shouldAutoOpenDesktopPanels').mockReturnValue(false);
        global.fetch = vi.fn().mockResolvedValue({ ok: false, status: 404 });
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it('buildApiUrl uses the proxy base when present', () => {
        const panel = new window.FlowerPanelClass();
        panel.apiBase = '/api/flower';
        expect(panel.buildApiUrl('2026-01-01')).toBe('/api/flower?date=2026-01-01');
        panel.apiBase = null;
        expect(panel.buildApiUrl('2026-01-01')).toBeNull();
    });

    it('stays closed on init where panels do not auto-open (phones, touch)', () => {
        global.fetch.mockClear();
        const panel = new window.FlowerPanelClass();
        expect(panel.shouldAutoOpen()).toBe(false);
        expect(document.getElementById('flower-box').style.display).toBe('none');
        expect(global.fetch).not.toHaveBeenCalled();
    });

    it('opens with the page and loads the flower on desktop', () => {
        window.Env.shouldAutoOpenDesktopPanels.mockReturnValue(true);
        global.fetch.mockClear();
        new window.FlowerPanelClass();
        expect(document.getElementById('flower-box').style.display).toBe('block');
        expect(global.fetch).toHaveBeenCalled();
    });

    it('shouldAutoOpen follows the shared desktop rule, or the viewport without Env', () => {
        const panel = new window.FlowerPanelClass();
        const originalEnv = window.Env;
        try {
            window.Env = { shouldAutoOpenDesktopPanels: () => true };
            expect(panel.shouldAutoOpen()).toBe(true);
            window.Env = { shouldAutoOpenDesktopPanels: () => false };
            expect(panel.shouldAutoOpen()).toBe(false);
            window.Env = undefined;
            vi.spyOn(panel, 'isMobile').mockReturnValue(false);
            expect(panel.shouldAutoOpen()).toBe(true);
            panel.isMobile.mockReturnValue(true);
            expect(panel.shouldAutoOpen()).toBe(false);
        } finally {
            window.Env = originalEnv;
        }
    });

    it('loads, displays and caches a flower from the proxy payload', async () => {
        global.fetch = vi.fn().mockResolvedValue(ok(sampleFlower));
        const panel = new window.FlowerPanelClass();
        panel.apiBase = '/api/flower';
        await panel.loadFlower();

        expect(global.fetch.mock.calls[0][0]).toMatch(/^\/api\/flower\?date=\d{4}-\d{2}-\d{2}$/);
        const img = document.querySelector('#flower-box-image-container img');
        expect(img.src).toBe(sampleFlower.url);
        expect(img.alt).toBe('rugosa rose');
        expect(document.getElementById('flower-box-title').textContent).toBe("TODAY'S FLOWER");
        expect(document.getElementById('flower-box-title').title).toBe('rugosa rose');
        expect(document.getElementById('flower-popup-image').src).toBe(sampleFlower.hdurl);
        expect(document.getElementById('flower-title').textContent).toBe('rugosa rose');
        expect(document.getElementById('flower-scientific').textContent).toBe('Rosa rugosa');
        expect(document.getElementById('flower-explanation').textContent).toContain('eastern asia');
        expect(document.getElementById('flower-credit').textContent).toBe('(c) someone (CC BY)');
        expect(document.getElementById('flower-date').textContent).toMatch(/2026/);
        expect(document.getElementById('flower-learn-link').href).toContain('Rosa_rugosa');
        expect(panel.getCachedFlower()).toEqual(sampleFlower);
    });

    it('returns stale cache on rate limits, network errors and payloads without a photo', async () => {
        const stale = { ...sampleFlower, date: '2026-09-10' };
        localStorage.setItem('flower_cache', JSON.stringify({ data: stale, timestamp: Date.now() - 48 * 3600 * 1000 }));
        const panel = new window.FlowerPanelClass();
        panel.apiBase = '/api/flower';
        expect(panel.getCachedFlower()).toBeNull();
        expect(panel.getCachedFlower(true)).toEqual(stale);

        global.fetch = vi.fn().mockResolvedValue({ ok: false, status: 429 });
        expect(await panel.fetchFlower()).toEqual(stale);
        global.fetch = vi.fn().mockRejectedValue(new Error('offline'));
        expect(await panel.fetchFlower()).toEqual(stale);
        global.fetch = vi.fn().mockResolvedValue(ok({ title: 'no photo' }));
        expect(await panel.fetchFlower()).toEqual(stale);
    });

    it('fetches iNaturalist and Wikipedia directly without a proxy', async () => {
        global.fetch = vi.fn()
            .mockResolvedValueOnce(ok(counts))
            .mockResolvedValueOnce(ok({ extract: 'a rose', content_urls: { desktop: { page: 'https://en.wikipedia.org/wiki/Rosa_rugosa' } } }));
        const panel = new window.FlowerPanelClass();
        panel.apiBase = null;
        const data = await panel.fetchFlower();
        expect(global.fetch.mock.calls[0][0]).toContain('/v1/observations/species_counts?taxon_id=47125');
        expect(data).toMatchObject({
            title: 'rugosa rose',
            url: 'https://static.inaturalist.org/photos/1/medium.jpg',
            hdurl: 'https://static.inaturalist.org/photos/1/large.jpg',
            explanation: 'a rose',
        });
    });

    it('direct fetch keeps the flower when Wikipedia fails or there is no title', async () => {
        const panel = new window.FlowerPanelClass();
        global.fetch = vi.fn().mockResolvedValueOnce(ok(counts)).mockResolvedValueOnce({ ok: false, status: 404 });
        expect((await panel.fetchFlowerDirect('2026-03-01')).explanation).toBe('');

        global.fetch = vi.fn().mockResolvedValueOnce(ok(counts)).mockRejectedValueOnce(new Error('wiki down'));
        expect((await panel.fetchFlowerDirect('2026-03-01')).title).toBe('rugosa rose');

        global.fetch = vi.fn().mockResolvedValue(ok({ results: [{ taxon: { default_photo: { url: 'https://static.inaturalist.org/a.jpg' } } }] }));
        await panel.fetchFlowerDirect('2026-03-01');
        expect(global.fetch).toHaveBeenCalledTimes(1);
    });

    it('direct fetch errors fall back to stale cache', async () => {
        const panel = new window.FlowerPanelClass();
        panel.apiBase = null;
        global.fetch = vi.fn().mockResolvedValue({ ok: false, status: 500 });
        await expect(panel.fetchFlowerDirect('2026-03-01')).rejects.toThrow(/inaturalist 500/);
        expect(await panel.fetchFlower()).toBeNull();
    });

    it('shows valid cache at once and swaps in a new flower from the background refresh', async () => {
        const cached = { ...sampleFlower, date: '2026-09-01', url: 'https://static.inaturalist.org/old.jpg' };
        const fresh = { ...sampleFlower, url: 'https://static.inaturalist.org/new.jpg' };
        localStorage.setItem('flower_cache', JSON.stringify({ data: cached, timestamp: Date.now() }));
        let resolveFetch;
        global.fetch = vi.fn().mockImplementation(() => new Promise((resolve) => {
            resolveFetch = () => resolve(ok(fresh));
        }));
        const panel = new window.FlowerPanelClass();
        panel.apiBase = '/api/flower';
        await panel.loadFlower();
        expect(document.querySelector('#flower-box-image-container img').src).toContain('old.jpg');
        resolveFetch();
        await new Promise((r) => setTimeout(r, 0));
        expect(document.querySelector('#flower-box-image-container img').src).toContain('new.jpg');
    });

    it('keeps the cached flower when the refresh is the same or fails', async () => {
        localStorage.setItem('flower_cache', JSON.stringify({ data: sampleFlower, timestamp: Date.now() }));
        const panel = new window.FlowerPanelClass();
        panel.apiBase = '/api/flower';
        const display = vi.spyOn(panel, 'displayFlower');
        global.fetch = vi.fn().mockResolvedValue(ok(sampleFlower));
        await panel.loadFlower();
        await new Promise((r) => setTimeout(r, 0));
        expect(display).toHaveBeenCalledTimes(1);

        global.fetch = vi.fn().mockRejectedValue(new Error('offline'));
        await panel.loadFlower();
        expect(document.querySelector('#flower-box-image-container img').src).toBe(sampleFlower.url);
    });

    it('drops upstream images and links that are not https on expected hosts', () => {
        const panel = new window.FlowerPanelClass();
        panel.displayFlower({ url: 'data:image/png;base64,AAAA', title: 'x' });
        expect(document.querySelector('#flower-box-image-container img')).toBeNull();
        expect(document.querySelector('#flower-box-image-container .flower-error')).toBeTruthy();

        panel.displayFlower({
            url: 'https://static.inaturalist.org/photos/1/medium.jpeg',
            hdurl: 'https://tracker.example/large.jpg',
            wikipedia_url: 'https://en.wikipedia.org.evil.example/wiki/x',
            inaturalist_url: 'javascript:alert(1)',
        });
        expect(document.getElementById('flower-popup-image').src).toBe('https://static.inaturalist.org/photos/1/medium.jpeg');
        expect(document.getElementById('flower-learn-link').href).toContain('inaturalist.org/taxa/47125');
    });

    it('falls back to stale cache, then to an error message', async () => {
        const panel = new window.FlowerPanelClass();
        panel.apiBase = '/api/flower';
        await panel.loadFlower();
        expect(document.querySelector('#flower-box-image-container .flower-error').textContent).toMatch(/loading/);

        localStorage.setItem('flower_cache', JSON.stringify({ data: sampleFlower, timestamp: Date.now() - 48 * 3600 * 1000 }));
        global.fetch = vi.fn().mockResolvedValue({ ok: false, status: 500 });
        await panel.loadFlower();
        expect(document.querySelector('#flower-box-image-container img').src).toBe(sampleFlower.url);
    });

    it('displayFlower handles sparse data, missing nodes and image errors', () => {
        const panel = new window.FlowerPanelClass();
        panel.displayFlower({ url: 'https://static.inaturalist.org/x.jpg' });
        expect(document.getElementById('flower-scientific').style.display).toBe('none');
        expect(document.getElementById('flower-credit').style.display).toBe('none');
        expect(document.getElementById('flower-popup-image').src).toBe('https://static.inaturalist.org/x.jpg');
        expect(document.getElementById('flower-date').textContent).toBe('');
        expect(document.getElementById('flower-learn-link').href).toContain('inaturalist.org/taxa/47125');
        const img = document.querySelector('#flower-box-image-container img');
        expect(img.alt).toBe("today's flower");
        img.onerror();
        expect(document.querySelector('.flower-error')).toBeTruthy();

        panel.displayFlower({ url: 'https://static.inaturalist.org/x.jpg', inaturalist_url: 'https://www.inaturalist.org/taxa/9' });
        expect(document.getElementById('flower-learn-link').href).toBe('https://www.inaturalist.org/taxa/9');

        document.body.innerHTML = '<div id="flower-box-image-container"></div>';
        expect(() => panel.displayFlower({ url: 'https://static.inaturalist.org/x.jpg' })).not.toThrow();
    });

    it('uses I18n strings, Japanese dates and re-renders on localechange', () => {
        window.I18n = {
            locale: 'ja',
            t: (key) => ({ 'flower.fallbackTitle': 'きょうのはな', 'panel.flowerTitle': 'きょうのはな', 'panel.loading': 'よみこみちゅう...' }[key] || key),
        };
        const panel = new window.FlowerPanelClass();
        const localeSpy = vi.spyOn(Date.prototype, 'toLocaleDateString');
        panel.displayFlower({ url: 'https://static.inaturalist.org/x.jpg', date: '2026-01-15' });
        expect(localeSpy).toHaveBeenCalledWith('ja-JP', expect.objectContaining({ month: 'long' }));
        expect(document.getElementById('flower-box-title').textContent).toBe('きょうのはな');
        expect(document.getElementById('flower-title').textContent).toBe('きょうのはな');

        const display = vi.spyOn(panel, 'displayFlower');
        document.dispatchEvent(new CustomEvent('localechange'));
        expect(display).toHaveBeenCalledWith(panel.lastData);
        panel.showError();
        expect(document.querySelector('.flower-error').textContent).toBe('よみこみちゅう...');
        window.I18n = undefined;
    });

    it('skips the localechange re-render before any flower is shown', () => {
        const panel = new window.FlowerPanelClass();
        const display = vi.spyOn(panel, 'displayFlower');
        document.dispatchEvent(new CustomEvent('localechange'));
        expect(display).not.toHaveBeenCalled();
    });

    it('wires the image, close buttons, backdrop and Escape', () => {
        vi.useFakeTimers();
        vi.stubGlobal('requestAnimationFrame', (cb) => cb());
        const panel = new window.FlowerPanelClass();
        const popup = document.getElementById('flower-popup');

        document.getElementById('flower-box-image-container').click();
        expect(popup.style.display).toBe('flex');
        expect(document.body.style.overflow).toBe('hidden');
        popup.click();
        expect(popup.style.display).toBe('none');
        expect(document.body.style.overflow).toBe('');

        panel.showPopup();
        document.getElementById('flower-close').click();
        expect(popup.style.display).toBe('none');

        panel.showPopup();
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
        expect(popup.style.display).toBe('none');

        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
        panel.showBox({ reload: false });
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
        vi.advanceTimersByTime(400);
        expect(document.getElementById('flower-box').style.display).toBe('none');

        panel.showBox({ reload: false });
        document.getElementById('flower-box-close').click();
        vi.advanceTimersByTime(400);
        expect(document.getElementById('flower-box').style.display).toBe('none');
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    });

    it('toggles, centres on phones, and a quick reopen cancels the pending hide', () => {
        vi.useFakeTimers();
        vi.stubGlobal('requestAnimationFrame', (cb) => cb());
        const panel = new window.FlowerPanelClass();
        const box = document.getElementById('flower-box');
        const load = vi.spyOn(panel, 'loadFlower').mockResolvedValue();

        panel.toggleVisibility();
        expect(box.style.display).toBe('block');
        expect(load).toHaveBeenCalledTimes(1);
        panel.toggleVisibility();
        panel.toggleVisibility(); // clicked again during the fade: reopens
        vi.advanceTimersByTime(400);
        expect(box.style.display).toBe('block');
        expect(load).toHaveBeenCalledTimes(2);

        vi.spyOn(panel, 'isMobile').mockReturnValue(true);
        panel.showBox({ reload: false });
        expect(box.style.transform).toMatch(/^translate\(-50%, -50%\) translateY\(0(px)?\) scale\(1\)$/);
        panel.hideBox();
        expect(box.style.transform).toContain('translate(-50%, -50%)');
    });

    it('openFlowerWindow toggles the panel and is safe before it exists', () => {
        const panel = new window.FlowerPanelClass();
        window.FlowerPanel = panel;
        const spy = vi.spyOn(panel, 'toggleVisibility').mockImplementation(() => {});
        window.openFlowerWindow();
        expect(spy).toHaveBeenCalled();
        window.FlowerPanel = undefined;
        expect(() => window.openFlowerWindow()).not.toThrow();
    });

    it('helpers no-op when nodes are missing and storage fails', () => {
        document.body.innerHTML = '';
        const panel = new window.FlowerPanelClass();
        expect(() => panel.showPopup()).not.toThrow();
        expect(() => panel.hidePopup()).not.toThrow();
        expect(() => panel.showError('x')).not.toThrow();
        expect(() => panel.toggleVisibility()).not.toThrow();
        expect(() => panel.showBox()).not.toThrow();
        expect(() => panel.hideBox()).not.toThrow();
        localStorage.setItem('flower_cache', '{bad');
        expect(panel.getCachedFlower()).toBeNull();
        vi.spyOn(localStorage, 'setItem').mockImplementation(() => { throw new Error('quota'); });
        expect(() => panel.cacheFlower({ url: 'x' })).not.toThrow();
    });
});
