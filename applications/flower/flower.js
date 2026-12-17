import { isNarrowViewport, isPanelOpen, markPanelClosing } from '../../core/env.js';
import { easternDateString } from '../../core/date.js';
import { safeImageUrl, safeLinkUrl } from '../../core/safe-url.js';
import {
    pickFlower,
    speciesCountsUrl,
    wikipediaSummaryUrl,
    withWikipediaSummary,
} from './flower-source.js';

/**
 * Flower of the Day Module
 * Daily flowering plant panel (companion to the bird of the day), sourced from iNaturalist + Wikipedia.
 */

const FALLBACK_LEARN_URL = 'https://www.inaturalist.org/taxa/47125-Angiospermae';

class FlowerPanel {
    constructor() {
        this.apiBase = window.Env && window.Env.getApiBase('flower');
        this.cacheKey = 'flower_cache';
        this.cacheExpiry = 24 * 60 * 60 * 1000;
        this.lastData = null;
        this.init();
    }

    t(key, fallback) {
        return window.I18n ? window.I18n.t(key) : fallback;
    }

    buildApiUrl(dateStr) {
        return this.apiBase ? `${this.apiBase}?date=${dateStr}` : null;
    }

    init() {
        this.setupEventListeners();
        document.addEventListener('localechange', () => {
            if (this.lastData) this.displayFlower(this.lastData);
        });
        // Like the other daily panels, today's flower opens with the page on desktop.
        if (this.shouldAutoOpen()) this.showBox();
    }

    isMobile() {
        return isNarrowViewport();
    }

    /** Open on load on desktop; on phones and touch devices it waits for the tray, the menu or a link. */
    shouldAutoOpen() {
        if (window.Env && typeof window.Env.shouldAutoOpenDesktopPanels === 'function') {
            return window.Env.shouldAutoOpenDesktopPanels();
        }
        return !this.isMobile();
    }

    setupEventListeners() {
        const imageContainer = document.getElementById('flower-box-image-container');
        const box = document.getElementById('flower-box');
        const closeBtn = document.getElementById('flower-box-close');
        const popup = document.getElementById('flower-popup');
        const popupCloseBtn = document.getElementById('flower-close');

        imageContainer?.addEventListener('click', () => this.showPopup());
        closeBtn?.addEventListener('click', () => this.hideBox());
        popupCloseBtn?.addEventListener('click', () => this.hidePopup());
        popup?.addEventListener('click', (e) => {
            if (e.target === popup) this.hidePopup();
        });

        document.addEventListener('keydown', (e) => {
            if (e.key !== 'Escape') return;
            if (popup && popup.style.display !== 'none') {
                this.hidePopup();
            } else if (box && box.style.display !== 'none') {
                this.hideBox();
            }
        });
    }

    async loadFlower() {
        const cached = this.getCachedFlower();
        if (cached) {
            this.displayFlower(cached);
            this.fetchFlower().then((data) => {
                if (data) {
                    this.cacheFlower(data);
                    if (data.date !== cached.date || data.url !== cached.url) {
                        this.displayFlower(data);
                    }
                }
            }).catch(() => {});
            return;
        }

        const data = await this.fetchFlower();
        if (data) {
            this.cacheFlower(data);
            this.displayFlower(data);
            return;
        }

        const stale = this.getCachedFlower(true);
        if (stale) this.displayFlower(stale);
        else this.showError();
    }

    async fetchFlower() {
        const dateStr = easternDateString();
        const proxyUrl = this.buildApiUrl(dateStr);

        if (proxyUrl) {
            try {
                const response = await fetch(proxyUrl);
                if (response.status === 429) return this.getCachedFlower(true);
                if (response.ok) {
                    const data = await response.json();
                    if (data && data.url) return data;
                }
            } catch (_) {}
            return this.getCachedFlower(true);
        }

        try {
            return await this.fetchFlowerDirect(dateStr);
        } catch (_) {
            return this.getCachedFlower(true);
        }
    }

    /** Local development has no /api: ask iNaturalist and Wikipedia directly, the same way. */
    async fetchFlowerDirect(dateStr) {
        const countsRes = await fetch(speciesCountsUrl(dateStr));
        if (!countsRes.ok) throw new Error(`inaturalist ${countsRes.status}`);
        const flower = pickFlower(await countsRes.json(), dateStr);

        const summaryUrl = wikipediaSummaryUrl(flower);
        if (!summaryUrl) return flower;
        try {
            const wikiRes = await fetch(summaryUrl);
            return wikiRes.ok ? withWikipediaSummary(flower, await wikiRes.json()) : flower;
        } catch (_) {
            return flower;
        }
    }

    displayFlower(data) {
        const imageContainer = document.getElementById('flower-box-image-container');
        const titleElement = document.getElementById('flower-box-title');
        const popupImage = document.getElementById('flower-popup-image');
        const popupTitle = document.getElementById('flower-title');
        const popupSci = document.getElementById('flower-scientific');
        const popupExplanation = document.getElementById('flower-explanation');
        const popupCredit = document.getElementById('flower-credit');
        const popupDate = document.getElementById('flower-date');
        const popupLink = document.getElementById('flower-learn-link');

        if (!imageContainer) return;

        // Upstream urls are only used when they are https on the hosts we expect.
        const imageUrl = safeImageUrl(data.url);
        if (!imageUrl) {
            this.showError();
            return;
        }

        this.lastData = data;
        const fallbackTitle = this.t('flower.fallbackTitle', "today's flower");
        const name = data.title || fallbackTitle;

        const img = document.createElement('img');
        img.src = imageUrl;
        img.alt = name;
        img.className = 'flower-box-image';
        img.decoding = 'async';
        img.onerror = () => this.showError(this.t('panel.loading', 'loading...'));
        imageContainer.replaceChildren(img);

        if (titleElement) {
            titleElement.textContent = this.t('panel.flowerTitle', "TODAY'S FLOWER");
            titleElement.title = name;
        }

        if (popupImage) {
            popupImage.src = safeImageUrl(data.hdurl) || imageUrl;
            popupImage.alt = name;
        }
        if (popupTitle) popupTitle.textContent = name;
        if (popupSci) {
            popupSci.textContent = data.scientific_name || '';
            popupSci.style.display = data.scientific_name ? '' : 'none';
        }
        if (popupExplanation) popupExplanation.textContent = data.explanation || '';
        if (popupCredit) {
            popupCredit.textContent = data.photo_attribution || '';
            popupCredit.style.display = data.photo_attribution ? '' : 'none';
        }
        if (popupDate && data.date) {
            const date = new Date(`${data.date}T12:00:00`);
            popupDate.textContent = date.toLocaleDateString(window.I18n?.locale === 'ja' ? 'ja-JP' : 'en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        }
        if (popupLink) {
            popupLink.href = safeLinkUrl(data.wikipedia_url) || safeLinkUrl(data.inaturalist_url) || FALLBACK_LEARN_URL;
        }
    }

    showPopup() {
        const popup = document.getElementById('flower-popup');
        if (popup) {
            popup.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        }
    }

    hidePopup() {
        const popup = document.getElementById('flower-popup');
        if (popup) {
            popup.style.display = 'none';
            document.body.style.overflow = '';
        }
    }

    showError(message) {
        const imageContainer = document.getElementById('flower-box-image-container');
        if (imageContainer) {
            const errorNode = document.createElement('div');
            errorNode.className = 'flower-error';
            errorNode.textContent = message || this.t('panel.loading', 'loading...');
            imageContainer.replaceChildren(errorNode);
        }
    }

    toggleVisibility() {
        const box = document.getElementById('flower-box');
        if (!box) return;

        if (isPanelOpen(box)) this.hideBox();
        else this.showBox();
    }

    showBox(options = {}) {
        const box = document.getElementById('flower-box');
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

        if (options.reload !== false) {
            this.loadFlower();
        }
    }

    hideBox() {
        const box = document.getElementById('flower-box');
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

    getCachedFlower(allowExpired = false) {
        return window.TimedCache.read(this.cacheKey, this.cacheExpiry, { allowExpired });
    }

    cacheFlower(data) {
        window.TimedCache.write(this.cacheKey, data);
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.FlowerPanel = new FlowerPanel();
    });
} else {
    window.FlowerPanel = new FlowerPanel();
}

window.FlowerPanelClass = FlowerPanel;

window.openFlowerWindow = () => {
    if (window.FlowerPanel) {
        window.FlowerPanel.toggleVisibility();
    }
};
