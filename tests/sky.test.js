/**
 * Sky panel – CosmyDay sky_summary planets, cache, and visibility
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

const SAMPLE = {
    date: '2026-09-11',
    sky_summary: {
        sun: { sign: 'Virgo', degree: 18.8 },
        moon: { sign: 'Virgo', degree: 23.3 },
        mercury: { sign: 'Libra', degree: 1.4 },
        saturn: { sign: 'Aries', degree: 13.0, retrograde: true },
        stelliums: [],
        top_aspects: [{ planet1: 'Sun', planet2: 'Mars', type: 'sextile', orb: 1.19 }],
        mystery: { sign: 'Leo', degree: 4.2 },
    },
};

// Reply shape of POST https://api.cosmyday.com/natal (trimmed): camelCase keys, `lon` and `degInSign`.
const COSMYDAY_NATAL = {
    houseSystem: 'Placidus',
    ascendant: 342.3,
    planets: {
        Sun: { lon: 260.8068, retrograde: false, sign: 'Sagittarius', degInSign: 20.8068 },
        NorthNode: { lon: 322.2597, retrograde: true, sign: 'Aquarius', degInSign: 22.2597 },
        SouthNode: { lon: 142.2597, retrograde: true, sign: 'Leo', degInSign: 22.2597 },
    },
};

const skyDom = () => `
    <div id="sky-chart-box" style="display: none;">
        <button id="sky-chart-box-close"></button>
        <div id="sky-chart-wheel"></div><p id="sky-chart-asc"></p>
        <button id="sky-chart-day-previous"></button><time id="sky-chart-date"></time><button id="sky-chart-day-next"></button>
        <ul id="sky-planet-list"><li class="sky-error">loading...</li></ul>
    </div>
`;

describe('SkyPanel', () => {
    beforeAll(async () => {
        vi.stubGlobal('localStorage', makeFakeStorage());
        window.matchMedia = window.matchMedia || (() => ({
            matches: false,
            addListener() {},
            removeListener() {},
        }));
        global.fetch = vi.fn().mockResolvedValue({ ok: false, status: 404, json: async () => ({}) });
        document.body.innerHTML = skyDom();
        await import('../core/env.js');
        await import('../applications/sky/sky.js');
    });

    beforeEach(() => {
        vi.stubGlobal('localStorage', makeFakeStorage());
        document.body.innerHTML = skyDom();
        window.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {} });
        global.fetch = vi.fn().mockResolvedValue({
            ok: true,
            json: async () => SAMPLE,
        });
        window.I18n = undefined;
        vi.stubGlobal('requestAnimationFrame', (cb) => cb());
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        vi.useRealTimers();
    });

    it('formats degrees as sign angles and rounds minutes', () => {
        const panel = new window.SkyPanelClass();
        expect(panel.formatDegree(18.8)).toBe('18°48′');
        expect(panel.formatDegree(0.7)).toBe('0°42′');
        expect(panel.formatDegree(20)).toBe('20°00′');
        expect(panel.formatDegree(19.999)).toBe('20°00′');
        expect(panel.formatDegree('nope')).toBe('');
        expect(panel.formatDegree(NaN)).toBe('');
    });

    it('extracts planet items and skips non-planet keys', () => {
        const panel = new window.SkyPanelClass();
        const planets = panel.extractPlanets(SAMPLE.sky_summary);
        expect(planets.map((p) => p.key)).toEqual([
            'sun', 'moon', 'mercury', 'saturn', 'mystery',
        ]);
        expect(planets[0]).toMatchObject({
            name: 'sun',
            signShort: 'vir',
            degree: '18°48′',
            retrograde: false,
        });
        expect(planets.find((p) => p.key === 'saturn').retrograde).toBe(true);
        expect(panel.extractPlanets(null)).toEqual([]);
        expect(panel.extractPlanets('nope')).toEqual([]);
    });

    it('labels nodes and unknown keys', () => {
        const panel = new window.SkyPanelClass();
        expect(panel.planetLabel('north_node')).toBe('n. node');
        expect(panel.planetLabel('southnode')).toBe('s. node');
        expect(panel.planetLabel('south_node')).toBe('s. node');
        expect(panel.planetLabel('true_node')).toBe('true node');
        expect(panel.planetLabel('')).toBe('');
    });

    it('renders each sky_summary planet with sign and angle', async () => {
        const panel = new window.SkyPanelClass();
        await panel.loadSky();
        const rows = document.querySelectorAll('.sky-planet');
        expect(rows.length).toBe(5);
        expect(document.querySelector('.sky-planet-name').textContent).toBe('sun');
        expect(document.querySelector('.sky-planet-sign').textContent).toBe('vir');
        expect(document.querySelector('.sky-planet-angle').textContent).toBe('18°48′');
        expect(document.querySelector('.sky-planet-house')).toBeNull();
        expect(document.querySelector('#sky-chart-wheel svg.sky-chart')).toBeTruthy();
        expect(document.querySelector('#sky-chart-asc').textContent).toContain('san francisco');
        expect(document.querySelectorAll('.sky-planet-rx').length).toBe(5);
        expect(document.querySelector('.sky-planet--saturn .sky-planet-rx').textContent).toBe('rx');
        expect(document.querySelector('.sky-planet--sun .sky-planet-rx').textContent).toBe('');
    });

    it('renders the chart captions in Japanese', () => {
        window.I18n = { has: (key) => key.startsWith('sky.') || key === 'panel.loading', t: (key) => ({
            'sky.chartLabel': 'きょうのそらのチャート（ホールサインハウス）', 'sky.ascendant': 'ASC',
            'sky.wholeSign': 'ホールサインハウス', 'sky.place': 'サンフランシスコ',
            'sky.planet.sun': 'たいよう', 'sky.sign.virgo': 'おとめ', 'sky.rx': '逆行', 'sky.retrograde': '逆行',
        })[key] || key };
        const panel = new window.SkyPanelClass();
        panel.displaySky(SAMPLE);
        expect(document.querySelector('#sky-chart-asc').textContent).toContain('サンフランシスコ');
    });

    it('moves one day at a time and requests historic positions for San Francisco noon', async () => {
        const panel = new window.SkyPanelClass();
        const today = panel.todayDateKey();
        const previous = panel.shiftDateKey(today, -1);
        global.fetch = vi.fn().mockResolvedValue({
            ok: true,
            json: async () => ({ planets: { sun: { sign: 'Libra', degree: 2.5, retrograde: false } } }),
        });
        document.getElementById('sky-chart-day-previous').click();
        expect(panel.selectedDate).toBe(previous);
        expect(document.getElementById('sky-chart-date').dateTime).toBe(previous);
        await vi.waitFor(() => expect(document.querySelector('.sky-planet-name')?.textContent).toBe('sun'));
        const [url, options] = global.fetch.mock.calls[0];
        expect(url).toBe('https://api.cosmyday.com/natal');
        expect(options.method).toBe('POST');
        expect(JSON.parse(options.body)).toMatchObject({
            year: Number(previous.slice(0, 4)), month: Number(previous.slice(5, 7)), day: Number(previous.slice(8, 10)),
            hour: 12, minute: 0, lat: 37.7749, lon: -122.4194,
        });
        document.getElementById('sky-chart-day-next').click();
        expect(panel.selectedDate).toBe(today);
    });

    it('normalizes array and nested natal positions, and refuses dates outside the supported range', () => {
        const panel = new window.SkyPanelClass();
        const normalized = panel.normalizeNatalData({ positions: [
            { planet: 'moon', longitude: 35.5, speed: -0.1 },
            { name: 'south node', sign: 'Virgo', degree: 2, isRetrograde: true },
            { name: 'unknown' },
        ] });
        expect(normalized.sky_summary.moon).toMatchObject({ sign: 'taurus', degree: 5.5, retrograde: true });
        expect(normalized.sky_summary.south_node).toMatchObject({ sign: 'Virgo', degree: 2, retrograde: true });
        const nested = panel.normalizeNatalData({ chart: { planets: { mars: { position: { sign: 'Aries', degree: 3 }, retrograde: false } } } });
        expect(nested.sky_summary.mars).toMatchObject({ sign: 'Aries', degree: 3, retrograde: false });
        const cosmyday = panel.normalizeNatalData(COSMYDAY_NATAL);
        expect(cosmyday.sky_summary.sun).toMatchObject({ sign: 'Sagittarius', degree: 20.8068, retrograde: false });
        expect(cosmyday.sky_summary.north_node).toMatchObject({ sign: 'Aquarius', degree: 22.2597, retrograde: true });
        expect(cosmyday.sky_summary.south_node).toMatchObject({ sign: 'Leo', degree: 22.2597, retrograde: true });
        expect(panel.normalizeNatalData({ planets: { Sun: { lon: 260.8068 } } }).sky_summary.sun)
            .toMatchObject({ sign: 'sagittarius' });

        panel.selectedDate = '1900-01-01';
        panel.shiftSelectedDate(-1);
        expect(panel.selectedDate).toBe('1900-01-01');
        panel.selectedDate = '2100-12-31';
        panel.shiftSelectedDate(1);
        expect(panel.selectedDate).toBe('2100-12-31');
        for (let i = 0; i < 16; i += 1) panel.cacheDay(`2026-01-${String(i + 1).padStart(2, '0')}`, SAMPLE);
        expect(panel.dayCache.size).toBe(14);
    });

    it('renders the previous day from the real CosmyDay natal reply shape', async () => {
        const panel = new window.SkyPanelClass();
        global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => COSMYDAY_NATAL });
        document.getElementById('sky-chart-day-previous').click();
        await vi.waitFor(() => expect(document.querySelectorAll('.sky-planet-name').length).toBe(3));
        expect(document.querySelector('.sky-error')).toBeNull();
        expect([...document.querySelectorAll('.sky-planet-name')].map((el) => el.textContent))
            .toEqual(['sun', 'n. node', 's. node']);
        expect(panel.dayCache.get(panel.selectedDate).sky_summary.north_node.retrograde).toBe(true);
    });

    it('shows a translated error when an archived-day request fails', async () => {
        const panel = new window.SkyPanelClass();
        panel.selectedDate = panel.shiftDateKey(panel.todayDateKey(), -1);
        global.fetch = vi.fn().mockResolvedValue({ ok: false, status: 503 });
        await panel.loadSky();
        expect(document.querySelector('.sky-error').textContent).toBe('unable to load sky for this date');
    });

    it('shows a loading error when sky_summary is empty', () => {
        const panel = new window.SkyPanelClass();
        panel.displaySky({ sky_summary: {} });
        expect(document.querySelector('.sky-error').textContent).toBe('loading...');
        panel.displaySky(null);
        expect(document.querySelector('.sky-error')).toBeTruthy();
    });

    it('uses cached sky then refreshes in the background', async () => {
        localStorage.setItem('sky_cache', JSON.stringify({
            data: { sky_summary: { sun: { sign: 'Leo', degree: 1 } } },
            timestamp: Date.now(),
        }));
        let resolveFetch;
        global.fetch = vi.fn().mockReturnValue(new Promise((resolve) => { resolveFetch = resolve; }));
        new window.SkyPanelClass();
        expect(document.querySelector('.sky-planet-sign').textContent).toBe('leo');
        resolveFetch({ ok: true, json: async () => SAMPLE });
        await vi.waitFor(() => {
            expect(document.querySelector('.sky-planet-sign').textContent).toBe('vir');
        });
    });

    it('falls back to stale cache when fetch fails', async () => {
        localStorage.setItem('sky_cache', JSON.stringify({
            data: { sky_summary: { moon: { sign: 'Cancer', degree: 10 } } },
            timestamp: Date.now() - 48 * 60 * 60 * 1000,
        }));
        global.fetch = vi.fn().mockResolvedValue({ ok: false, status: 500, json: async () => ({}) });
        const panel = new window.SkyPanelClass();
        await panel.loadSky();
        expect(document.querySelector('.sky-planet-name').textContent).toBe('moon');
    });

    it('shows an error when there is no cache and fetch fails', async () => {
        global.fetch = vi.fn().mockRejectedValue(new Error('offline'));
        const panel = new window.SkyPanelClass();
        await panel.loadSky();
        expect(document.querySelector('.sky-error').textContent).toBe('loading...');
    });

    it('ignores responses without sky_summary', async () => {
        global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ date: '2026-09-11' }) });
        const panel = new window.SkyPanelClass();
        await panel.loadSky();
        expect(document.querySelector('.sky-error')).toBeTruthy();
    });

    it('returns stale cache from fetchSky when the request is not ok', async () => {
        localStorage.setItem('sky_cache', JSON.stringify({
            data: { sky_summary: { venus: { sign: 'Taurus', degree: 2 } } },
            timestamp: Date.now() - 48 * 60 * 60 * 1000,
        }));
        global.fetch = vi.fn().mockResolvedValue({ ok: false, status: 429, json: async () => ({}) });
        const panel = new window.SkyPanelClass();
        const data = await panel.fetchSky();
        expect(data.sky_summary.venus.sign).toBe('Taurus');
    });

    it('getCachedSky rejects expired entries unless allowed', () => {
        const panel = new window.SkyPanelClass();
        expect(panel.getCachedSky()).toBeNull();
        localStorage.setItem('sky_cache', '{not json');
        expect(panel.getCachedSky(true)).toBeNull();
        localStorage.setItem('sky_cache', JSON.stringify({
            data: { sky_summary: { sun: { sign: 'Aries', degree: 1 } } },
            timestamp: Date.now() - 48 * 60 * 60 * 1000,
        }));
        expect(panel.getCachedSky()).toBeNull();
        expect(panel.getCachedSky(true).sky_summary.sun.sign).toBe('Aries');
    });

    it('cacheSky swallows storage errors', () => {
        const panel = new window.SkyPanelClass();
        vi.stubGlobal('localStorage', {
            getItem() { return null; },
            setItem() { throw new Error('quota'); },
        });
        expect(() => panel.cacheSky({ sky_summary: {} })).not.toThrow();
    });

    it('starts minimized and close, Escape, and toggle hide and show the box', () => {
        vi.useFakeTimers();
        const panel = new window.SkyPanelClass();
        expect(document.getElementById('sky-chart-box').style.display).toBe('none');
        panel.toggleVisibility();
        expect(document.getElementById('sky-chart-box').style.display).toBe('block');
        panel.toggleVisibility();
        vi.advanceTimersByTime(250);
        expect(document.getElementById('sky-chart-box').style.display).toBe('none');
        panel.toggleVisibility();
        expect(document.getElementById('sky-chart-box').style.display).toBe('block');
        document.getElementById('sky-chart-box-close').click();
        vi.advanceTimersByTime(250);
        expect(document.getElementById('sky-chart-box').style.display).toBe('none');

        panel.toggleVisibility();
        expect(document.getElementById('sky-chart-box').style.display).toBe('block');
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        vi.advanceTimersByTime(250);
        expect(document.getElementById('sky-chart-box').style.display).toBe('none');
        panel.toggleVisibility();
        expect(document.getElementById('sky-chart-box').style.display).toBe('block');
    });

    describe('dragging by the title bar', () => {
        const setup = () => {
            const box = document.getElementById('sky-chart-box');
            box.insertAdjacentHTML('afterbegin', '<div class="sky-chart-box-header"><span>sky</span><button>x</button></div>');
            const panel = new window.SkyPanelClass();
            window.innerWidth = 1366;
            window.innerHeight = 768;
            // Laid out at (300, 60), 780x500, plus whatever it has been dragged by.
            box.getBoundingClientRect = () => ({ left: 300 + panel.dragX, top: 60 + panel.dragY, width: 780, height: 500 });
            panel.showBox({ reload: false });
            const header = box.querySelector('.sky-chart-box-header');
            const fire = (type, x, y, target = header) => target.dispatchEvent(
                Object.assign(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 }), { pointerId: 1 }));
            return { box, panel, header, fire };
        };

        it('follows the pointer, stops on release and stays inside the screen', () => {
            const { box, fire } = setup();
            fire('pointerdown', 400, 70);
            fire('pointermove', 450, 100);
            expect(box.style.transform).toBe('translate(50px, 30px)');
            fire('pointermove', 9000, 9000);
            expect(box.style.transform).toBe('translate(274px, 196px)');
            fire('pointerup', 9000, 9000);
            fire('pointermove', 400, 70);
            expect(box.style.transform).toBe('translate(274px, 196px)');
            window.innerWidth = 1300;
            window.dispatchEvent(new Event('resize'));
            expect(box.style.transform).toBe('translate(208px, 196px)');
        });

        it('opens centred again after being closed', () => {
            vi.useFakeTimers();
            const { box, panel, fire } = setup();
            fire('pointerdown', 400, 70);
            fire('pointermove', 450, 100);
            panel.hideBox();
            vi.advanceTimersByTime(250);
            panel.showBox({ reload: false });
            expect(box.style.transform).toBe('');
        });

        it('does not drag from the close button or on phones, and a phone-size resize recentres it', () => {
            const { box, header, fire } = setup();
            fire('pointerdown', 400, 70, header.querySelector('button'));
            fire('pointermove', 450, 100);
            expect(box.style.transform).toBe('');
            fire('pointerdown', 400, 70);
            fire('pointermove', 450, 100);
            fire('pointerup', 450, 100);
            window.matchMedia = () => ({ matches: true });
            window.dispatchEvent(new Event('resize'));
            expect(box.style.transform).toBe('');
            fire('pointerdown', 400, 70);
            fire('pointermove', 450, 100);
            expect(box.style.transform).toBe('');
        });
    });

    it('stays open when reopened while its close is still fading out', () => {
        vi.useFakeTimers();
        vi.stubGlobal('requestAnimationFrame', (cb) => cb());
        const panel = new window.SkyPanelClass();
        panel.showBox({ reload: false });
        panel.hideBox();
        panel.showBox({ reload: false });
        vi.advanceTimersByTime(250);
        expect(document.getElementById('sky-chart-box').style.display).not.toBe('none');
    });

    it('reopens when its opener is clicked again while its close is still fading out', () => {
        vi.useFakeTimers();
        vi.stubGlobal('requestAnimationFrame', (cb) => cb());
        const panel = new window.SkyPanelClass();
        panel.showBox({ reload: false });
        panel.hideBox();
        panel.toggleVisibility();
        vi.advanceTimersByTime(250);
        expect(document.getElementById('sky-chart-box').style.display).not.toBe('none');
    });

    it('openSkyWindow toggles the panel and no-ops when missing', () => {
        const panel = new window.SkyPanelClass();
        window.SkyPanel = panel;
        const spy = vi.spyOn(panel, 'toggleVisibility');
        window.openSkyWindow();
        expect(spy).toHaveBeenCalled();
        window.SkyPanel = undefined;
        expect(() => window.openSkyWindow()).not.toThrow();
    });

    it('marks the panel matrix-open when shown in matrix mode, so direct opens are visible', () => {
        vi.useFakeTimers();
        document.documentElement.classList.add('matrix-theme');
        try {
            const panel = new window.SkyPanelClass();
            const box = document.getElementById('sky-chart-box');
            panel.showBox({ reload: false });
            expect(box.classList.contains('matrix-open')).toBe(true);
            panel.hideBox();
            vi.advanceTimersByTime(250);
            expect(box.classList.contains('matrix-open')).toBe(false);
            expect(box.style.display).toBe('none');
        } finally {
            document.documentElement.classList.remove('matrix-theme');
            vi.useRealTimers();
        }
    });

    it('does not mark the panel matrix-open outside matrix mode', () => {
        const panel = new window.SkyPanelClass();
        panel.showBox({ reload: false });
        expect(document.getElementById('sky-chart-box').classList.contains('matrix-open')).toBe(false);
    });

    it('uses responsive CSS positioning on mobile', () => {
        window.matchMedia = () => ({ matches: true, addListener() {}, removeListener() {} });
        const panel = new window.SkyPanelClass();
        expect(panel.isMobile()).toBe(true);
        expect(document.getElementById('sky-chart-box').style.display).toBe('none');
        panel.showBox({ reload: false });
        expect(document.getElementById('sky-chart-box').classList.contains('is-closing')).toBe(false);
    });

    it('isMobile is false when matchMedia is missing', () => {
        const original = window.matchMedia;
        delete window.matchMedia;
        const panel = new window.SkyPanelClass();
        expect(panel.isMobile()).toBe(false);
        window.matchMedia = original;
    });

    it('helpers no-op without required nodes', () => {
        document.body.innerHTML = '';
        const panel = new window.SkyPanelClass();
        expect(() => panel.displaySky(SAMPLE)).not.toThrow();
        expect(() => panel.showError()).not.toThrow();
        expect(() => panel.toggleVisibility()).not.toThrow();
        expect(() => panel.showBox()).not.toThrow();
        expect(() => panel.hideBox()).not.toThrow();
    });

    it('init skips the close button when it is missing', () => {
        document.body.innerHTML = `<div id="sky-chart-box"><div id="sky-chart-wheel"></div><p id="sky-chart-asc"></p><ul id="sky-planet-list"></ul></div>`;
        expect(() => new window.SkyPanelClass()).not.toThrow();
    });

    it('uses the proxy API URL off localhost', () => {
        const orig = window.Env;
        window.Env = { getApiBase: () => '/api/sky' };
        const panel = new window.SkyPanelClass();
        expect(panel.buildApiUrl()).toBe('/api/sky');
        window.Env = orig;
    });

    it('uses the direct CosmyDay URL on localhost', () => {
        const orig = window.Env;
        window.Env = { getApiBase: () => null };
        const panel = new window.SkyPanelClass();
        expect(panel.buildApiUrl()).toBe('https://api.cosmyday.com/content/transit');
        window.Env = orig;
    });

    it('background refresh ignores failures after a cache hit', async () => {
        localStorage.setItem('sky_cache', JSON.stringify({
            data: { sky_summary: { sun: { sign: 'Leo', degree: 1 } } },
            timestamp: Date.now(),
        }));
        global.fetch = vi.fn().mockRejectedValue(new Error('later'));
        const panel = new window.SkyPanelClass();
        await panel.loadSky();
        await Promise.resolve();
        expect(document.querySelector('.sky-planet-sign').textContent).toBe('leo');
    });

    it('translates planets and re-renders on localechange', () => {
        window.I18n = {
            has: (key) => key.startsWith('sky.') || key === 'panel.loading',
            t(key) {
                if (key === 'sky.planet.sun') return 'たいよう';
                if (key === 'sky.sign.virgo') return 'おとめ';
                if (key === 'sky.rx') return '逆行';
                if (key === 'sky.retrograde') return '逆行';
                if (key === 'panel.loading') return 'よみこみちゅう...';
                return key;
            },
        };
        const panel = new window.SkyPanelClass();
        panel.displaySky(SAMPLE);
        expect(document.querySelector('.sky-planet-name').textContent).toBe('たいよう');
        expect(document.querySelector('.sky-planet-sign').textContent).toBe('おとめ');
        expect(document.querySelector('.sky-planet--saturn .sky-planet-rx').textContent).toBe('逆行');
        document.dispatchEvent(new CustomEvent('localechange'));
        expect(document.querySelector('.sky-planet-name').textContent).toBe('たいよう');
        panel.lastSky = null;
        document.dispatchEvent(new CustomEvent('localechange'));
        expect(document.querySelector('.sky-error').textContent).toBe('よみこみちゅう...');
        window.I18n = undefined;
    });

    it('falls back to short planet and sign labels when I18n has no key', () => {
        window.I18n = {
            has: () => false,
            t: () => 'よみこみちゅう...',
        };
        const panel = new window.SkyPanelClass();
        expect(panel.signLabel('Virgo')).toBe('vir');
        expect(panel.signLabel('')).toBe('');
        expect(panel.planetLabel('north_node')).toBe('n. node');
        expect(panel.planetLabel('true_node')).toBe('true node');
        panel.showError();
        expect(document.querySelector('.sky-error').textContent).toBe('よみこみちゅう...');
        window.I18n = undefined;
    });

    it('tags each sign pill with its element', () => {
        const panel = new window.SkyPanelClass();
        const planets = panel.extractPlanets({
            sun: { sign: 'Leo', degree: 1 },
            moon: { sign: 'Taurus', degree: 1 },
            mars: { sign: 'Libra', degree: 1 },
            venus: { sign: 'Pisces', degree: 1 },
            pluto: { sign: 'Nowhere', degree: 1 },
        });
        expect(planets.map((p) => p.element)).toEqual(['fire', 'earth', 'water', 'air', '']);
        panel.displaySky({ sky_summary: { sun: { sign: 'Leo', degree: 1 }, pluto: { degree: 3 } } });
        expect(document.querySelector('.sky-planet--sun .sky-planet-place').className)
            .toBe('sky-planet-place sky-element--fire');
        expect(document.querySelector('.sky-planet--pluto .sky-planet-place').className).toBe('sky-planet-place');
        expect(document.querySelector('.sky-planet--pluto .sky-planet-sign-glyph').textContent).toBe('');
    });

    it('works out the moon phase from the sun and moon positions', () => {
        const panel = new window.SkyPanelClass();
        const phase = (sun, moon) => panel.moonPhase({ sun, moon });
        expect(phase({ sign: 'Aries', degree: 10 }, { sign: 'Aries', degree: 12 })).toMatchObject({ name: 'new', waxing: true });
        expect(phase({ sign: 'Aries', degree: 0 }, { sign: 'Taurus', degree: 15 }).name).toBe('waxing-crescent');
        expect(phase({ sign: 'Aries', degree: 0 }, { sign: 'Cancer', degree: 0 }).name).toBe('first-quarter');
        expect(phase({ sign: 'Aries', degree: 0 }, { sign: 'Libra', degree: 0 })).toMatchObject({ name: 'full', lit: 1 });
        expect(phase({ sign: 'Aries', degree: 0 }, { sign: 'Capricorn', degree: 0 })).toMatchObject({ name: 'last-quarter', waxing: false });
        expect(phase({ sign: 'Pisces', degree: 20 }, { sign: 'Pisces', degree: 5 }).name).toBe('new');
        expect(phase({ sign: 'Aries', degree: 0 }, { sign: 'Aquarius', degree: 15 }).name).toBe('waning-crescent');
        expect(phase(null, { sign: 'Leo', degree: 1 })).toBeNull();
        expect(phase({ sign: 'Leo', degree: 'x' }, { sign: 'Leo', degree: 1 })).toBeNull();
        expect(phase({ sign: 'Nowhere', degree: 1 }, { sign: 'Leo', degree: 1 })).toBeNull();
        expect(panel.moonPhase(null)).toBeNull();
    });

    it('draws the moon: lit side and shadow follow the phase', () => {
        const panel = new window.SkyPanelClass();
        const shift = (moon) => moon.style.getPropertyValue('--moon-shift');
        const crescent = panel.buildMoon({ lit: 0.25, waxing: true });
        expect(crescent.className).toBe('sky-moon');
        expect(shift(crescent)).toBe('-0.25');
        const waningCrescent = panel.buildMoon({ lit: 0.25, waxing: false });
        expect(shift(waningCrescent)).toBe('0.25');
        const gibbous = panel.buildMoon({ lit: 0.75, waxing: true });
        expect(gibbous.className).toBe('sky-moon sky-moon--bright');
        expect(shift(gibbous)).toBe('0.25');
        expect(shift(panel.buildMoon({ lit: 0.75, waxing: false }))).toBe('-0.25');
    });

    it('shows the moon phase in the moon row, labelled and translated', () => {
        const panel = new window.SkyPanelClass();
        panel.displaySky({ sky_summary: { sun: { sign: 'Aries', degree: 0 }, moon: { sign: 'Libra', degree: 0 } } });
        const glyph = document.querySelector('.sky-planet--moon .sky-planet-glyph');
        expect(document.querySelector('.sky-planet--moon').dataset.phase).toBe('full');
        expect(glyph.querySelector('.sky-moon--bright')).toBeTruthy();
        expect(glyph.getAttribute('role')).toBe('img');
        expect(glyph.getAttribute('aria-label')).toBe('full');
        expect(document.querySelector('.sky-planet--sun .sky-planet-glyph').textContent).toBe('\u2609\uFE0E');
        window.I18n = { has: (k) => k === 'sky.phase.waxing-crescent', t: () => '三日月' };
        expect(panel.phaseLabel('waxing-crescent')).toBe('三日月');
        expect(panel.phaseLabel('last-quarter')).toBe('last quarter');
        window.I18n = undefined;
        panel.displaySky({ sky_summary: { moon: { sign: 'Leo', degree: 3 } } });
        const plain = document.querySelector('.sky-planet--moon .sky-planet-glyph');
        expect(plain.textContent).toBe('\u263D\uFE0E');
        expect(plain.getAttribute('aria-hidden')).toBe('true');
    });
});
