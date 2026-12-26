import { isNarrowViewport, isPanelOpen } from '../../core/env.js';
import { ascendant, buildChart, longitudeOf, SAN_FRANCISCO } from './sky-chart.js';

/**
 * Today's Sky panel – CosmyDay transit sky_summary (planet, sign, angle).
 */

const API_URL = 'https://api.cosmyday.com/content/transit'

const PLANET_ORDER = [
    'sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter',
    'saturn', 'uranus', 'neptune', 'pluto',
    'north_node', 'chiron', 'southnode', 'south_node',
];

const PLANET_GLYPHS = {
    sun: '\u2609',
    moon: '\u263D',
    mercury: '\u263F',
    venus: '\u2640',
    mars: '\u2642',
    jupiter: '\u2643',
    saturn: '\u2644',
    uranus: '\u2645',
    neptune: '\u2646',
    pluto: '\u2647',
    north_node: '\u260A',
    southnode: '\u260B',
    south_node: '\u260B',
    chiron: '\u26B7',
};

const PLANET_LABELS = {
    north_node: 'n. node',
    southnode: 's. node',
    south_node: 's. node',
};

const SIGN_GLYPHS = {
    aries: '\u2648',
    taurus: '\u2649',
    gemini: '\u264A',
    cancer: '\u264B',
    leo: '\u264C',
    virgo: '\u264D',
    libra: '\u264E',
    scorpio: '\u264F',
    sagittarius: '\u2650',
    capricorn: '\u2651',
    aquarius: '\u2652',
    pisces: '\u2653',
};

const SIGN_ORDER = Object.keys(SIGN_GLYPHS);

const SIGN_ELEMENTS = {
    aries: 'fire', leo: 'fire', sagittarius: 'fire',
    taurus: 'earth', virgo: 'earth', capricorn: 'earth',
    gemini: 'air', libra: 'air', aquarius: 'air',
    cancer: 'water', scorpio: 'water', pisces: 'water',
};

/** Eight moon phases, one per 45° of sun–moon elongation, starting at new moon. */
const MOON_PHASES = [
    'new', 'waxing-crescent', 'first-quarter', 'waxing-gibbous',
    'full', 'waning-gibbous', 'last-quarter', 'waning-crescent',
];

/** Variation selector 15: asks for the plain text glyph, not a colour emoji, so CSS can tint it. */
const TEXT_STYLE = '\uFE0E';
const SKY_PLACE = SAN_FRANCISCO;
const SKY_ZONE = 'America/Los_Angeles';
const NATAL_URL = 'https://api.cosmyday.com/natal';
const MIN_SKY_DATE = '1900-01-01';
const MAX_SKY_DATE = '2100-12-31';

const SKIP_KEYS = new Set(['stelliums', 'top_aspects']);

class SkyPanel {
    constructor() {
        this.apiBase = window.Env && window.Env.getApiBase('sky');
        this.directUrl = API_URL;
        this.cacheKey = 'sky_cache';
        this.cacheExpiry = 24 * 60 * 60 * 1000;
        this.lastSky = null;
        this.selectedDate = this.todayDateKey();
        this.dayCache = new Map();
        this.requestSequence = 0;
        this.dragX = 0;
        this.dragY = 0;
        this.init();
    }

    buildApiUrl() {
        return this.apiBase || this.directUrl;
    }

    init() {
        const closeBtn = document.getElementById('sky-chart-box-close');
        if (closeBtn) closeBtn.addEventListener('click', () => this.hideBox());
        document.getElementById('sky-chart-day-previous')?.addEventListener('click', () => this.shiftSelectedDate(-1));
        document.getElementById('sky-chart-day-next')?.addEventListener('click', () => this.shiftSelectedDate(1));
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.getBox() && window.getComputedStyle(this.getBox()).display !== 'none') {
                this.hideBox();
            }
        });
        document.addEventListener('localechange', () => {
            this.updateDateControls();
            if (this.lastSky) this.displaySky(this.lastSky, this.ascendantDate(this.selectedDate));
            else this.showError();
        });
        this.setupDragging();
        this.updateDateControls();
        this.loadSky();
    }

    getBox() {
        return document.getElementById('sky-chart-box');
    }

    getList() {
        return document.getElementById('sky-planet-list');
    }

    getChart() { return document.getElementById('sky-chart-wheel'); }
    getAscLine() { return document.getElementById('sky-chart-asc'); }
    getDateLabel() { return document.getElementById('sky-chart-date'); }

    todayDateKey(now = new Date()) {
        const parts = new Intl.DateTimeFormat('en-US', {
            timeZone: SKY_ZONE, year: 'numeric', month: '2-digit', day: '2-digit',
        }).formatToParts(now);
        const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
        return `${values.year}-${values.month}-${values.day}`;
    }

    shiftDateKey(dateKey, amount) {
        const date = new Date(`${dateKey}T12:00:00Z`);
        date.setUTCDate(date.getUTCDate() + amount);
        return date.toISOString().slice(0, 10);
    }

    ascendantDate(dateKey) {
        if (dateKey === this.todayDateKey()) return new Date();
        const utcNoon = new Date(`${dateKey}T12:00:00Z`);
        const zoneName = new Intl.DateTimeFormat('en-US', {
            timeZone: SKY_ZONE, timeZoneName: 'shortOffset',
        }).formatToParts(utcNoon).find((part) => part.type === 'timeZoneName')?.value || 'GMT';
        const offset = /^GMT([+-])(\d{1,2})(?::(\d{2}))?$/.exec(zoneName);
        if (!offset) return utcNoon;
        const minutes = (Number(offset[2]) * 60 + Number(offset[3] || 0)) * (offset[1] === '+' ? 1 : -1);
        return new Date(utcNoon.getTime() - minutes * 60000);
    }

    updateDateControls() {
        const label = this.getDateLabel();
        if (label) {
            const locale = window.I18n?.locale === 'ja' ? 'ja-JP' : 'en-US';
            label.textContent = new Intl.DateTimeFormat(locale, {
                dateStyle: 'full', timeZone: 'UTC',
            }).format(new Date(`${this.selectedDate}T12:00:00Z`));
            label.dateTime = this.selectedDate;
        }
        const previous = document.getElementById('sky-chart-day-previous');
        const next = document.getElementById('sky-chart-day-next');
        if (previous) previous.disabled = this.selectedDate <= MIN_SKY_DATE;
        if (next) next.disabled = this.selectedDate >= MAX_SKY_DATE;
    }

    shiftSelectedDate(amount) {
        const nextDate = this.shiftDateKey(this.selectedDate, amount);
        if (nextDate < MIN_SKY_DATE || nextDate > MAX_SKY_DATE) return;
        this.selectedDate = nextDate;
        this.updateDateControls();
        this.loadSky();
    }

    cacheDay(dateKey, data) {
        this.dayCache.delete(dateKey);
        this.dayCache.set(dateKey, data);
        if (this.dayCache.size > 14) this.dayCache.delete(this.dayCache.keys().next().value);
    }

    isMobile() {
        return isNarrowViewport();
    }

    /** Drag by the title bar, like the windows. Phones keep the centred sheet. */
    setupDragging() {
        const box = this.getBox();
        const header = box?.querySelector('.sky-chart-box-header');
        if (!header) return;
        let last = null;
        header.addEventListener('pointerdown', (e) => {
            if (e.button !== 0 || this.isMobile() || e.target.closest('button, a')) return;
            e.preventDefault();
            last = { id: e.pointerId, x: e.clientX, y: e.clientY, offsetX: this.dragX, offsetY: this.dragY };
            header.setPointerCapture?.(e.pointerId);
        });
        header.addEventListener('pointermove', (e) => {
            if (!last || e.pointerId !== last.id) return;
            this.moveBox(last.offsetX + e.clientX - last.x, last.offsetY + e.clientY - last.y);
        });
        const end = (e) => { if (e.pointerId === last?.id) last = null; };
        header.addEventListener('pointerup', end);
        header.addEventListener('pointercancel', end);
        window.addEventListener('resize', () => {
            if (this.isMobile()) this.resetPosition();
            else if (this.isOpen() && (this.dragX || this.dragY)) this.moveBox(this.dragX, this.dragY);
        });
    }

    /** Moves the box to an offset (screen pixels) from its centred place, kept between the top bar, the dock and the sides. */
    moveBox(x, y) {
        const box = this.getBox();
        if (!box) return;
        const rect = box.getBoundingClientRect();
        const homeX = rect.left - this.dragX;
        const homeY = rect.top - this.dragY;
        const wm = window.WindowManager;
        const padding = wm?.viewportPadding ?? 12;
        const top = wm?.getSafeTopY() ?? padding;
        const bottom = wm?.getSafeBottomY() ?? window.innerHeight - padding;
        const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
        this.dragX = clamp(x, padding - homeX, window.innerWidth - padding - rect.width - homeX);
        this.dragY = clamp(y, top - homeY, bottom - rect.height - homeY);
        // Big screens zoom the panels, and a transform is drawn in zoomed pixels.
        const zoom = box.currentCSSZoom || 1;
        box.style.transform = `translate(${this.dragX / zoom}px, ${this.dragY / zoom}px)`;
    }

    /** Back to the centre, as windows do each time they open. */
    resetPosition() {
        this.dragX = 0;
        this.dragY = 0;
        const box = this.getBox();
        if (box) box.style.transform = '';
    }

    planetLabel(key) {
        const i18nKey = `sky.planet.${key}`;
        if (window.I18n?.has(i18nKey)) return window.I18n.t(i18nKey);
        if (PLANET_LABELS[key]) return PLANET_LABELS[key];
        return String(key || '').replace(/_/g, ' ');
    }

    signLabel(sign) {
        const slug = String(sign || '').toLowerCase();
        const i18nKey = `sky.sign.${slug}`;
        if (window.I18n?.has(i18nKey)) return window.I18n.t(i18nKey);
        return slug.slice(0, 3);
    }

    formatDegree(deg) {
        const n = Number(deg);
        if (!Number.isFinite(n)) return '';
        const abs = Math.abs(n);
        let degrees = Math.floor(abs);
        let minutes = Math.round((abs - degrees) * 60);
        if (minutes === 60) {
            degrees += 1;
            minutes = 0;
        }
        return `${degrees}\u00B0${String(minutes).padStart(2, '0')}\u2032`;
    }

    isPlanetEntry(value) {
        return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
            && (value.sign != null || value.degree != null);
    }

    extractPlanets(summary) {
        if (!summary || typeof summary !== 'object') return [];
        const items = [];
        const seen = new Set();
        const pushKey = (key) => {
            if (seen.has(key) || SKIP_KEYS.has(key)) return;
            const value = summary[key];
            if (!this.isPlanetEntry(value)) return;
            seen.add(key);
            const sign = String(value.sign || '');
            const lon = longitudeOf(value);
            items.push({
                key,
                safeKey: key.replace(/_/g, '-').replace(/[^a-z0-9-]/gi, ''),
                lon,
                name: this.planetLabel(key),
                glyph: PLANET_GLYPHS[key] || '\u2726',
                sign,
                signGlyph: SIGN_GLYPHS[sign.toLowerCase()] || '',
                signShort: this.signLabel(sign),
                element: SIGN_ELEMENTS[sign.toLowerCase()] || '',
                degree: this.formatDegree(value.degree),
                retrograde: Boolean(value.retrograde),
            });
        };
        PLANET_ORDER.forEach(pushKey);
        Object.keys(summary).forEach(pushKey);
        return items;
    }

    /** Ecliptic longitude (0–360°) from a sign and the degree within it, or null when unknown. */
    eclipticLongitude(entry) {
        if (!this.isPlanetEntry(entry)) return null;
        return longitudeOf(entry);
    }

    /**
     * Moon phase from the sun and moon positions: elongation picks one of eight phases,
     * and `lit` is the illuminated fraction of the disc (0 new, 1 full).
     */
    moonPhase(summary) {
        const sun = this.eclipticLongitude(summary && summary.sun);
        const moon = this.eclipticLongitude(summary && summary.moon);
        if (sun == null || moon == null) return null;
        const angle = (((moon - sun) % 360) + 360) % 360;
        return {
            name: MOON_PHASES[Math.round(angle / 45) % 8],
            angle,
            lit: (1 - Math.cos((angle * Math.PI) / 180)) / 2,
            waxing: angle < 180,
        };
    }

    phaseLabel(name) {
        const i18nKey = `sky.phase.${name}`;
        if (window.I18n?.has(i18nKey)) return window.I18n.t(i18nKey);
        return name.replace(/-/g, ' ');
    }

    /**
     * A tiny drawn moon: a disc with an inset shadow slid sideways. Up to half lit, the disc is dark
     * and the shadow is the lit crescent; past half, the disc is lit and the shadow is the dark part.
     * `--moon-shift` is the shadow's offset as a fraction of the disc (negative = right side).
     */
    buildMoon(phase) {
        const moon = document.createElement('span');
        const bright = phase.lit > 0.5;
        const band = bright ? 1 - phase.lit : phase.lit;
        const litOnRight = phase.waxing;
        const shadowOnRight = bright ? !litOnRight : litOnRight;
        moon.className = `sky-moon${bright ? ' sky-moon--bright' : ''}`;
        moon.style.setProperty('--moon-shift', String(Number((shadowOnRight ? -band : band).toFixed(3))));
        return moon;
    }

    async loadSky() {
        if (this.selectedDate !== this.todayDateKey()) {
            await this.loadSelectedDate(this.selectedDate);
            return;
        }
        const requestDate = this.selectedDate;
        const cached = this.getCachedSky();
        if (cached) {
            this.cacheDay(requestDate, cached);
            this.displaySky(cached, this.ascendantDate(requestDate));
            this.fetchSky().then((data) => {
                if (data && this.selectedDate === requestDate) {
                    this.cacheSky(data);
                    this.cacheDay(requestDate, data);
                    this.displaySky(data, this.ascendantDate(requestDate));
                }
            }).catch(() => {});
            return;
        }

        const data = await this.fetchSky();
        if (data) {
            this.cacheSky(data);
            this.cacheDay(requestDate, data);
            if (this.selectedDate === requestDate) this.displaySky(data, this.ascendantDate(requestDate));
            return;
        }

        const stale = this.getCachedSky(true);
        if (stale && this.selectedDate === requestDate) this.displaySky(stale, this.ascendantDate(requestDate));
        else if (this.selectedDate === requestDate) this.showError();
    }

    async loadSelectedDate(dateKey) {
        const request = ++this.requestSequence;
        const cached = this.dayCache.get(dateKey);
        if (cached) this.displaySky(cached, this.ascendantDate(dateKey));
        else this.showError(window.I18n?.t('panel.loading') || 'loading...');
        if (cached) return;
        try {
            const response = await fetch(NATAL_URL, {
                method: 'POST',
                headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    year: Number(dateKey.slice(0, 4)),
                    month: Number(dateKey.slice(5, 7)),
                    day: Number(dateKey.slice(8, 10)),
                    hour: 12,
                    minute: 0,
                    ...SKY_PLACE,
                }),
            });
            if (!response.ok) throw new Error(`sky request failed: ${response.status}`);
            const data = this.normalizeNatalData(await response.json());
            if (!data) throw new Error('sky response had no planet positions');
            if (request !== this.requestSequence || dateKey !== this.selectedDate) return;
            this.cacheDay(dateKey, data);
            this.displaySky(data, this.ascendantDate(dateKey));
        } catch (_) {
            if (request === this.requestSequence && dateKey === this.selectedDate && !cached) {
                this.showError(window.I18n?.t('sky.dateError') || 'unable to load sky for this date');
            }
        }
    }

    normalizeNatalData(data) {
        if (data?.sky_summary) return data;
        const source = data?.planets || data?.positions || data?.planet_positions || data?.chart?.planets;
        if (!source || typeof source !== 'object') return null;
        const entries = Array.isArray(source)
            ? source.map((entry) => [entry.key || entry.id || entry.planet || entry.name, entry])
            : Object.entries(source);
        const summary = {};
        entries.forEach(([rawKey, entry]) => {
            if (!rawKey || !entry || typeof entry !== 'object') return;
            const key = String(rawKey).replace(/([a-z])([A-Z])/g, '$1_$2').toLowerCase().replace(/[\s-]+/g, '_');
            const position = entry.position && typeof entry.position === 'object' ? entry.position : {};
            let sign = entry.sign?.name || entry.sign || position.sign?.name || position.sign;
            let degree = entry.degree ?? entry.degree_in_sign ?? entry.degreeInSign ?? entry.degInSign ?? position.degree;
            if (degree && typeof degree === 'object') {
                degree = degree.value ?? degree.degree ?? (Number(degree.degrees) + Number(degree.minutes || 0) / 60);
            }
            const longitude = Number(entry.longitude ?? entry.lon ?? entry.ecliptic_longitude ?? position.longitude);
            if (!sign && Number.isFinite(longitude)) {
                sign = SIGN_ORDER[Math.floor((((longitude % 360) + 360) % 360) / 30)];
            }
            if (degree == null && Number.isFinite(longitude)) degree = (((longitude % 30) + 360) % 30);
            if (!sign || degree == null) return;
            summary[key] = {
                sign: String(sign),
                degree: Number(degree),
                retrograde: Boolean(entry.retrograde ?? entry.is_retrograde ?? entry.isRetrograde ?? (Number(entry.speed) < 0)),
            };
        });
        return Object.keys(summary).length ? { sky_summary: summary } : null;
    }

    async fetchSky() {
        try {
            const response = await fetch(this.buildApiUrl(), {
                headers: { Accept: 'application/json' },
            });
            if (!response.ok) return this.getCachedSky(true);
            const data = await response.json();
            if (data && data.sky_summary) return data;
        } catch (_) {}
        return this.getCachedSky(true);
    }

    displaySky(data, now = new Date()) {
        this.lastSky = data;
        const list = this.getList();
        if (!list) return;
        const summary = data && data.sky_summary;
        this.currentAscLon = ascendant(now);
        const planets = this.extractPlanets(summary);
        const phase = this.moonPhase(summary);
        list.replaceChildren();
        if (!planets.length) {
            this.showError();
            this.getChart()?.replaceChildren();
            if (this.getAscLine()) this.getAscLine().textContent = '';
            return;
        }
        const tr = (key, fallback) => window.I18n?.has(key) ? window.I18n.t(key) : fallback;
        this.getChart()?.replaceChildren(buildChart({ planets, ascLon: this.currentAscLon, label: tr('sky.chartLabel', "today's sky chart, whole sign houses"), ascLabel: tr('sky.ascendant', 'asc') }));
        const ascSign = SIGN_ORDER[Math.floor(this.currentAscLon / 30)];
        if (this.getAscLine()) {
            const signGlyph = document.createElement('span');
            signGlyph.className = 'sky-chart-asc-sign';
            signGlyph.textContent = SIGN_GLYPHS[ascSign] + TEXT_STYLE;
            this.getAscLine().replaceChildren(
                document.createTextNode(`${tr('sky.ascendant', 'asc')} `),
                signGlyph,
                document.createTextNode(` ${this.formatDegree(this.currentAscLon % 30)} · ${tr('sky.wholeSign', 'whole sign houses')} · ${tr('sky.place', 'san francisco')}`),
            );
        }
        planets.forEach((planet) => {
            const row = document.createElement('li');
            row.className = `sky-planet sky-planet--${planet.safeKey}`;

            const glyph = document.createElement('span');
            glyph.className = 'sky-planet-glyph';
            if (planet.key === 'moon' && phase) {
                const label = this.phaseLabel(phase.name);
                row.dataset.phase = phase.name;
                glyph.append(this.buildMoon(phase));
                glyph.setAttribute('role', 'img');
                glyph.setAttribute('aria-label', label);
                glyph.title = label;
            } else {
                glyph.textContent = planet.glyph + TEXT_STYLE;
                glyph.setAttribute('aria-hidden', 'true');
            }

            const name = document.createElement('span');
            name.className = 'sky-planet-name';
            name.textContent = planet.name;

            const place = document.createElement('span');
            place.className = planet.element
                ? `sky-planet-place sky-element--${planet.element}`
                : 'sky-planet-place';
            const signGlyph = document.createElement('span');
            signGlyph.className = 'sky-planet-sign-glyph';
            signGlyph.textContent = planet.signGlyph ? planet.signGlyph + TEXT_STYLE : '';
            signGlyph.setAttribute('aria-hidden', 'true');
            const signName = document.createElement('span');
            signName.className = 'sky-planet-sign';
            signName.textContent = planet.signShort;
            place.append(signGlyph, signName);

            const angle = document.createElement('span');
            angle.className = 'sky-planet-angle';
            angle.textContent = planet.degree;

            const rx = document.createElement('span');
            rx.className = 'sky-planet-rx';
            if (planet.retrograde) {
                rx.textContent = window.I18n ? window.I18n.t('sky.rx') : 'rx';
                rx.title = window.I18n ? window.I18n.t('sky.retrograde') : 'retrograde';
            } else {
                rx.setAttribute('aria-hidden', 'true');
            }

            row.append(glyph, name, place, angle, rx);
            list.append(row);
        });
    }

    showError(message) {
        const list = this.getList();
        if (!list) return;
        list.replaceChildren();
        const item = document.createElement('li');
        item.className = 'sky-error';
        item.textContent = message || (window.I18n ? window.I18n.t('panel.loading') : 'loading...');
        list.append(item);
        this.getChart()?.replaceChildren();
        if (this.getAscLine()) this.getAscLine().replaceChildren();
    }

    toggleVisibility() {
        const box = this.getBox();
        if (!box) return;
        const isVisible = this.isOpen();
        if (isVisible) this.hideBox();
        else this.showBox();
    }

    isOpen() { return isPanelOpen(this.getBox()); }

    showBox(options = {}) {
        const box = this.getBox();
        if (!box) return;
        // A close still fading out must not hide the panel again once it has been reopened.
        clearTimeout(this.hideTimer);
        if (!this.isOpen()) this.resetPosition();
        box.style.display = 'block';
        box.classList.remove('is-closing');
        // Matrix mode hides today's panels unless they carry matrix-open; the menu click adds it, but
        // the terminal, command palette and ?open=sky call openSkyWindow directly, so add it here too.
        if (document.documentElement.classList.contains('matrix-theme')) box.classList.add('matrix-open');
        if (this.lastSky) this.displaySky(this.lastSky, this.ascendantDate(this.selectedDate));
        if (options.reload !== false) this.loadSky();
    }

    hideBox() {
        const box = this.getBox();
        if (!box) return;
        box.classList.add('is-closing');
        clearTimeout(this.hideTimer);
        this.hideTimer = setTimeout(() => { box.style.display = 'none'; box.classList.remove('is-closing', 'matrix-open'); }, 250);
    }

    getCachedSky(allowExpired = false) {
        return window.TimedCache.read(this.cacheKey, this.cacheExpiry, { allowExpired });
    }

    cacheSky(data) {
        window.TimedCache.write(this.cacheKey, data);
    }
}

window.SkyPanelClass = SkyPanel;

const initSky = () => { window.SkyPanel = new SkyPanel(); };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initSky);
else initSky();

window.openSkyWindow = () => window.SkyPanel?.toggleVisibility();
