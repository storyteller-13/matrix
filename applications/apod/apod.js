import { isNarrowViewport, isPanelOpen, markPanelClosing } from '../../core/env.js';
import { easternDateString } from '../../core/date.js';
import { safeImageUrl, safeLinkUrl } from '../../core/safe-url.js';

/**
 * APOD (Astronomy Picture of the Day) Module
 * Fetches and displays NASA's Astronomy Picture of the Day
 * Updated with WordPress normalization and a "check it out" link fallback.
 */

const APOD_ERROR_TEXT = "(unable to load today's universe)";

class APODPanel {
    constructor() {
        // Always the proxy: the dev server runs api/ too, and NASA's own API rate-limits the shared DEMO_KEY.
        this.apiBase = '/api/apod';
        this.cacheKey = 'apod_cache';
        this.cacheExpiry = 24 * 60 * 60 * 1000; // 24 hours
        this.lastData = null;
        this.init();
    }

    /**
     * NASA APOD dates are US Eastern, not UTC. Using toISOString() requests
     * tomorrow's unpublished image for much of the evening in the Americas
     * (and morning in Asia).
     */
    easternDateString(offsetDays = 0) {
        return easternDateString(offsetDays);
    }

    /** Build API URL for a given date (YYYY-MM-DD). */
    buildApiUrl(dateStr) {
        return `${this.apiBase}?date=${dateStr}`;
    }

    init() {
        this.setupEventListeners();
        if (this.shouldAutoOpen()) {
            this.loadAPOD();
            this.showBox({ reload: false });
        }
        document.addEventListener('localechange', () => {
            if (this.lastData) this.displayAPOD(this.lastData);
        });
    }

    isMobile() {
        return isNarrowViewport();
    }

    shouldAutoOpen() {
        if (window.Env && typeof window.Env.shouldAutoOpenDesktopPanels === 'function') {
            return window.Env.shouldAutoOpenDesktopPanels();
        }
        return !this.isMobile();
    }

    /**
     * Sets up event listeners for the APOD box
     */
    setupEventListeners() {
        const imageContainer = document.getElementById('apod-box-image-container');
        const box = document.getElementById('apod-box');
        const closeBtn = document.getElementById('apod-box-close');
        const popup = document.getElementById('apod-popup');
        const popupCloseBtn = document.getElementById('apod-close');

        // Click on image container to show popup
        if (imageContainer) {
            imageContainer.addEventListener('click', (e) => {
                // Prevent opening popup if clicking the "check it out" link directly
                if (e.target.tagName === 'A') return;
                this.showPopup();
            });
        }

        // Close box button
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.hideBox());
        }

        // Close popup button
        if (popupCloseBtn) {
            popupCloseBtn.addEventListener('click', () => this.hidePopup());
        }

        // Close popup when clicking outside
        if (popup) {
            popup.addEventListener('click', (e) => {
                if (e.target === popup) {
                    this.hidePopup();
                }
            });
        }

        // Close on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                if (popup && popup.style.display !== 'none') {
                    this.hidePopup();
                } else if (box && box.style.display !== 'none') {
                    this.hideBox();
                }
            }
        });
    }

    /**
     * Loads APOD data, checking cache first
     */
    async loadAPOD() {
        const cached = this.getCachedAPOD();
        if (cached) {
            this.displayAPOD(cached);
            this.fetchAPOD().then(data => {
                if (data) {
                    this.cacheAPOD(data);
                    if (data.date !== cached.date) this.displayAPOD(data);
                }
            }).catch(() => {});
            return;
        }

        const data = await this.fetchAPOD();
        if (data) {
            this.cacheAPOD(data);
            this.displayAPOD(data);
            return;
        }

        const stale = this.getCachedAPOD(true);
        if (stale) this.displayAPOD(stale);
        else this.showError();
    }

    /**
     * Normalizes APOD response data to handle NASA's WordPress migration.
     */
    normalizeApodData(data) {
        if (!data) return null;
        const item = Array.isArray(data) ? data[0] : data;
        // A corrupt cache entry or odd payload (a string, a number) is not a picture; setting
        // properties on it below would throw in a module and leave the panel stuck.
        if (!item || typeof item !== 'object' || Array.isArray(item)) return null;

        // Preserve original permalink/article URL
        item.permalink = item.permalink || item.url;

        // Ensure url points to valid image asset
        if (item.hdurl && typeof item.hdurl === 'string' && item.hdurl.startsWith('http')) {
            item.url = item.hdurl;
        } else if (typeof item.url === 'string' && item.url.includes('image-article')) {
            if (typeof item.basic_html === 'string') {
                const match = item.basic_html.match(/src="(https:\/\/assets\.science\.nasa\.gov\/[^"]+)"/);
                if (match && match[1]) {
                    item.url = match[1];
                }
            }
        }

        return item;
    }

    /**
     * Fetches the latest image APOD, walking back past unpublished dates and videos.
     */
    async fetchAPOD() {
        for (let i = 0; i < 8; i++) {
            let response;
            try {
                response = await fetch(this.buildApiUrl(this.easternDateString(-i)));
            } catch (_) {
                continue;
            }

            if (!response) continue;
            if (response.status === 429) return this.getCachedAPOD(true);

            if (!response.ok) continue;

            try {
                const rawData = await response.json();
                const data = this.normalizeApodData(rawData);
                if (data && data.media_type === 'image' && data.url) return data;
            } catch (_) {}
        }
        return this.getCachedAPOD(true);
    }

    /**
     * Displays APOD data in the box
     */
    displayAPOD(data) {
        const imageContainer = document.getElementById('apod-box-image-container');
        const titleElement = document.getElementById('apod-box-title');
        const popupImage = document.getElementById('apod-popup-image');
        const popupTitle = document.getElementById('apod-title');
        const popupExplanation = document.getElementById('apod-explanation');
        const popupDate = document.getElementById('apod-date');

        if (!imageContainer) return;

        // Upstream urls are only used when they are https on NASA's hosts.
        const imageUrl = safeImageUrl(data.url);
        if (!imageUrl) {
            this.showError();
            return;
        }

        this.lastData = data;

        // Clear container state
        imageContainer.innerHTML = '';

        // Create image element
        const img = document.createElement('img');
        img.src = imageUrl;
        const fallbackTitle = window.I18n ? window.I18n.t('apod.fallbackTitle') : 'astronomy picture of the day';
        img.alt = data.title || fallbackTitle;
        img.className = 'apod-box-image';
        
        // If image fails to load, show error text
        img.onerror = () => this.showError();

        imageContainer.appendChild(img);

        // Add "check it out" link for direct original image/permalink access
        const link = document.createElement('a');
        link.href = safeLinkUrl(data.permalink) || safeLinkUrl(data.url) || 'https://apod.nasa.gov/apod/';
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.className = 'apod-check-it-out-link';
        link.textContent = '→';
        link.style.cssText = 'display: block; text-align: left; margin-top: 6px; margin-right: 4px; font-size: 12px; color:#1E7F47; text-decoration: none; cursor: pointer; font-weight: bold;';
        imageContainer.appendChild(link);

        if (titleElement) {
            titleElement.textContent = window.I18n
                ? window.I18n.t('panel.universeTitle')
                : "TODAY'S UNIVERSE";
            titleElement.title = data.title || fallbackTitle;
        }

        // Update popup content
        if (popupImage) popupImage.src = imageUrl;
        if (popupTitle) popupTitle.textContent = data.title || fallbackTitle;
        if (popupExplanation) popupExplanation.textContent = data.explanation || '';
        if (popupDate) {
            const date = new Date(data.date);
            popupDate.textContent = date.toLocaleDateString(window.I18n?.locale === 'ja' ? 'ja-JP' : 'en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        }
    }

    /**
     * Shows the popup with full APOD details
     */
    showPopup() {
        const popup = document.getElementById('apod-popup');
        if (popup) {
            popup.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        }
    }

    /**
     * Hides the popup
     */
    hidePopup() {
        const popup = document.getElementById('apod-popup');
        if (popup) {
            popup.style.display = 'none';
            document.body.style.overflow = '';
        }
    }

    /**
     * Shows error state
     */
    showError(message) {
        const imageContainer = document.getElementById('apod-box-image-container');
        if (imageContainer) {
            // Not "loading...": when the picture can't be fetched, say so instead of spinning forever.
            const i18n = window.I18n;
            const text = message || (i18n?.has?.('apod.error') ? i18n.t('apod.error') : APOD_ERROR_TEXT);
            const errorNode = document.createElement('div');
            errorNode.className = 'apod-error';
            errorNode.textContent = text;
            imageContainer.replaceChildren(errorNode);
        }
    }

    /**
     * Toggles the visibility of the APOD box
     */
    toggleVisibility() {
        const box = document.getElementById('apod-box');
        if (!box) return;

        if (isPanelOpen(box)) {
            this.hideBox();
        } else {
            this.showBox();
        }
    }

    /**
     * Shows the APOD box
     */
    showBox(options = {}) {
        const box = document.getElementById('apod-box');
        if (!box) return;

        // A close still fading out must not hide the panel again once it has been reopened.
        clearTimeout(this.hideTimer);
        markPanelClosing(box, false);
        const center = this.isMobile() ? 'translate(-50%, -50%) ' : '';
        box.style.display = 'block';
        box.style.opacity = '0';
        box.style.transform = center + 'translateY(-10px) scale(0.95)';
        void box.offsetHeight; // Force reflow
        requestAnimationFrame(() => {
            box.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
            box.style.opacity = '1';
            box.style.transform = center + 'translateY(0) scale(1)';
        });

        if (options.reload !== false) {
            this.loadAPOD();
        }
    }

    /**
     * Hides the APOD box
     */
    hideBox() {
        const box = document.getElementById('apod-box');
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

    /**
     * Gets cached APOD data. If allowExpired is true, returns data even when expired (stale fallback).
     */
    getCachedAPOD(allowExpired = false) {
        const data = window.TimedCache.read(this.cacheKey, this.cacheExpiry, { allowExpired });
        return data === null ? null : this.normalizeApodData(data);
    }

    /**
     * Caches APOD data
     */
    cacheAPOD(data) {
        window.TimedCache.write(this.cacheKey, data);
    }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.APODPanel = new APODPanel();
    });
} else {
    window.APODPanel = new APODPanel();
}

// Expose class for testing
window.APODPanelClass = APODPanel;

// Expose open function globally for onclick handlers
window.openApodWindow = () => {
    if (window.APODPanel) {
        window.APODPanel.toggleVisibility();
    }
};

