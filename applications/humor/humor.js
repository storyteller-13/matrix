import { isNarrowViewport, isPanelOpen, markPanelClosing } from '../../core/env.js';
import { easternDateString } from '../../core/date.js';

/**
 * Today's Humor panel – the latest xkcd comic, read through /api/xkcd (xkcd sends no CORS headers,
 * so there is no direct fetch, even on localhost). Like today's sky and love lapse it stays closed
 * until the tray, the menu, the palette, the terminal or ?open=humor opens it.
 * Upstream text is only ever set with textContent; links and images are checked before use.
 */

const API_PATH = '/api/xkcd';
const XKCD_HOME = 'https://xkcd.com/';
/** Height-to-width ratio above which the preview shows the top of the comic instead of all of it. */
export const TALL_RATIO = 1.6;

const IMAGE_PATTERN = /^https:\/\/imgs\.xkcd\.com\/[^\s"'<>]+$/;
const PAGE_PATTERN = /^https:\/\/xkcd\.com\/\d+\/$/;

/** The comic from a payload or cache entry, or null when it is not one we can show safely. */
export function validComic(data) {
    if (!data || typeof data !== 'object') return null;
    if (!Number.isInteger(data.num) || data.num < 1) return null;
    if (typeof data.img !== 'string' || !IMAGE_PATTERN.test(data.img)) return null;
    const text = (value) => (typeof value === 'string' ? value : '');
    const title = text(data.safe_title) || text(data.title);
    return {
        num: data.num,
        title,
        alt: text(data.alt),
        img: data.img,
        date: typeof data.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data.date) ? data.date : null,
        url: typeof data.url === 'string' && PAGE_PATTERN.test(data.url) ? data.url : `${XKCD_HOME}${data.num}/`,
    };
}

class HumorPanel {
    constructor() {
        this.apiBase = API_PATH;
        this.cacheKey = 'humor_cache';
        this.cacheExpiry = 24 * 60 * 60 * 1000;
        this.lastComic = null;
        this.loading = null;
        this.init();
    }

    t(key, fallback) {
        return window.I18n ? window.I18n.t(key) : fallback;
    }

    buildApiUrl() {
        return this.apiBase;
    }

    init() {
        const imageContainer = document.getElementById('humor-box-image-container');
        const closeBtn = document.getElementById('humor-box-close');
        const popup = this.getPopup();
        const popupCloseBtn = document.getElementById('humor-close');

        imageContainer?.addEventListener('click', () => this.showPopup());
        imageContainer?.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.showPopup();
            }
        });
        closeBtn?.addEventListener('click', () => this.hideBox());
        popupCloseBtn?.addEventListener('click', () => this.hidePopup());
        popup?.addEventListener('click', (e) => {
            if (e.target === popup) this.hidePopup();
        });

        document.addEventListener('keydown', (e) => {
            if (e.key !== 'Escape') return;
            if (this.isPopupOpen()) this.hidePopup();
            else if (this.isBoxOpen()) this.hideBox();
        });
        document.addEventListener('localechange', () => {
            if (this.lastComic) this.displayComic(this.lastComic);
        });
        // No auto-open and no fetch here: the comic loads the first time the panel opens.
    }

    getBox() {
        return document.getElementById('humor-box');
    }

    getPopup() {
        return document.getElementById('humor-popup');
    }

    isMobile() {
        return isNarrowViewport();
    }

    isBoxOpen() {
        return isPanelOpen(this.getBox());
    }

    isPopupOpen() {
        const popup = this.getPopup();
        return Boolean(popup) && popup.style.display !== 'none';
    }

    /** The latest comic: the cached one at once, then the proxy (a newer comic replaces it), else an error. */
    loadComic() {
        if (this.loading) return this.loading;
        this.loading = this.loadFresh().finally(() => {
            this.loading = null;
        });
        return this.loading;
    }

    async loadFresh() {
        const today = easternDateString();
        const cached = this.getCachedEntry();
        if (cached) this.displayComic(cached.comic);
        else if (!this.lastComic) this.showMessage(this.t('panel.loading', 'loading...'));

        // xkcd posts new comics during the day, so always ask; the edge caches the answer for an hour.
        const comic = await this.fetchComic();
        if (comic) {
            this.cacheComic(today, comic);
            if (comic.num !== this.lastComic?.num) this.displayComic(comic);
            return;
        }
        if (cached) return;
        const stale = this.getCachedEntry(true);
        if (stale) this.displayComic(stale.comic);
        else this.showMessage(this.t('humor.error', "(unable to load today's comic)"), true);
    }

    async fetchComic() {
        try {
            const response = await fetch(this.buildApiUrl(), { headers: { Accept: 'application/json' } });
            if (!response.ok) return null;
            return validComic(await response.json());
        } catch (_) {
            return null;
        }
    }

    displayComic(comic) {
        const imageContainer = document.getElementById('humor-box-image-container');
        if (!imageContainer) return;
        this.lastComic = comic;

        const label = comic.title || this.t('alt.humorComic', "today's xkcd comic");
        const img = document.createElement('img');
        img.className = 'humor-box-image';
        img.src = comic.img;
        img.alt = label;
        img.title = comic.alt;
        img.decoding = 'async';
        img.referrerPolicy = 'no-referrer';
        img.onerror = () => this.showMessage(this.t('humor.error', "(unable to load today's comic)"), true);
        // A very tall comic would shrink to an unreadable sliver: show its top at full width instead.
        imageContainer.classList.remove('is-tall');
        img.onload = () => {
            imageContainer.classList.toggle('is-tall', img.naturalHeight > img.naturalWidth * TALL_RATIO);
        };
        imageContainer.replaceChildren(img);
        imageContainer.setAttribute('aria-label', `${this.t('humor.openFull', 'open the full comic')}: ${label}`);

        const caption = document.getElementById('humor-box-caption');
        if (caption) {
            caption.textContent = comic.title ? `#${comic.num} · ${comic.title}` : `#${comic.num}`;
            caption.title = comic.title;
        }

        const popupImage = document.getElementById('humor-popup-image');
        if (popupImage) {
            popupImage.src = comic.img;
            popupImage.alt = label;
            popupImage.title = comic.alt;
            popupImage.referrerPolicy = 'no-referrer';
        }
        const popupTitle = document.getElementById('humor-title');
        if (popupTitle) popupTitle.textContent = comic.title || label;
        const popupNum = document.getElementById('humor-num');
        if (popupNum) popupNum.textContent = `#${comic.num}`;
        const alt = document.getElementById('humor-alt');
        if (alt) alt.textContent = comic.alt;
        const altBlock = document.getElementById('humor-alt-block');
        if (altBlock) altBlock.style.display = comic.alt ? '' : 'none';
        const date = document.getElementById('humor-date');
        if (date) date.textContent = comic.date ? this.formatDate(comic.date) : '';
        const link = document.getElementById('humor-link');
        if (link) link.href = comic.url;
    }

    formatDate(dateStr) {
        const date = new Date(`${dateStr}T12:00:00`);
        return date.toLocaleDateString(window.I18n?.locale === 'ja' ? 'ja-JP' : 'en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    }

    showMessage(message, isError = false) {
        const imageContainer = document.getElementById('humor-box-image-container');
        if (!imageContainer) return;
        const node = document.createElement('div');
        node.className = isError ? 'humor-error' : 'humor-loading';
        node.textContent = message;
        imageContainer.replaceChildren(node);
        imageContainer.removeAttribute('aria-label');
        if (isError) this.lastComic = null;
        const caption = document.getElementById('humor-box-caption');
        if (caption) caption.textContent = '';
    }

    showPopup() {
        const popup = this.getPopup();
        if (!popup || !this.lastComic) return;
        popup.style.display = 'flex';
        document.body.style.overflow = 'hidden';
        document.getElementById('humor-close')?.focus({ preventScroll: true });
    }

    hidePopup() {
        const popup = this.getPopup();
        if (!popup) return;
        popup.style.display = 'none';
        document.body.style.overflow = '';
    }

    toggleVisibility() {
        if (this.isBoxOpen()) this.hideBox();
        else this.showBox();
    }

    showBox(options = {}) {
        const box = this.getBox();
        if (!box) return;
        clearTimeout(this.hideTimer);
        markPanelClosing(box, false);
        const center = this.isMobile() ? 'translate(-50%, -50%) ' : '';
        box.style.display = 'block';
        box.style.opacity = '0';
        box.style.transform = center + 'translateY(-10px) scale(0.95)';
        void box.offsetHeight;
        requestAnimationFrame(() => {
            box.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
            box.style.opacity = '1';
            box.style.transform = center + 'translateY(0) scale(1)';
        });
        if (options.reload !== false) this.loadComic();
    }

    hideBox() {
        const box = this.getBox();
        if (!box) return;
        const center = this.isMobile() ? 'translate(-50%, -50%) ' : '';
        box.style.opacity = '0';
        box.style.transform = center + 'translateY(-10px) scale(0.95)';
        markPanelClosing(box, true);
        clearTimeout(this.hideTimer);
        this.hideTimer = setTimeout(() => {
            box.style.display = 'none';
            markPanelClosing(box, false);
        }, 400);
    }

    /** The cached { day, comic } entry, or null when it is missing, expired or not a valid comic. */
    getCachedEntry(allowExpired = false) {
        const entry = window.TimedCache.read(this.cacheKey, this.cacheExpiry, { allowExpired });
        const comic = validComic(entry?.comic);
        return comic ? { day: entry.day, comic } : null;
    }

    cacheComic(day, comic) {
        window.TimedCache.write(this.cacheKey, { day, comic });
    }
}

window.HumorPanelClass = HumorPanel;

const initHumor = () => { window.HumorPanel = new HumorPanel(); };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initHumor);
else initHumor();

window.openHumorWindow = () => window.HumorPanel?.toggleVisibility();
