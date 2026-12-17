/**
 * Environment utilities – centralize host/API detection for local vs production.
 * Use isLocalhost() to choose direct API URLs (localhost) vs /api proxy (production).
 */

function isLocalhost() {
    const h = window.location.hostname;
    return h === 'localhost' || h === '127.0.0.1' || h === '';
}

function getApiBase(path) {
    return isLocalhost() ? null : '/api/' + path.replace(/^\//, '');
}

function matchesMedia(query) {
    return typeof window.matchMedia === 'function' && window.matchMedia(query).matches;
}

export function isNarrowViewport() {
    return matchesMedia('(max-width: 768px), (max-height: 500px)');
}

function isCoarsePointer() {
    return matchesMedia('(pointer: coarse)');
}

function isConstrainedDevice() {
    return isNarrowViewport() || isCoarsePointer();
}

function shouldAutoOpenDesktopPanels() {
    return !isConstrainedDevice();
}

/**
 * Daily panels fade out for a moment before they are hidden. While a panel is fading out it is marked
 * `data-closing`, and it counts as closed: clicking its opener again then reopens it instead of closing it twice.
 */
export function markPanelClosing(box, closing) {
    if (!box) return;
    if (closing) box.dataset.closing = 'true';
    else delete box.dataset.closing;
}

/** True when the panel is on screen and not fading out (`data-closing` or the `is-closing` class). */
export function isPanelOpen(box) {
    return Boolean(box) && box.style.display !== 'none' && window.getComputedStyle(box).display !== 'none' &&
        box.dataset.closing !== 'true' && !box.classList.contains('is-closing');
}

window.Env = {
    isLocalhost,
    getApiBase,
    matchesMedia,
    isNarrowViewport,
    isCoarsePointer,
    isConstrainedDevice,
    shouldAutoOpenDesktopPanels,
    isPanelOpen,
    markPanelClosing,
};
