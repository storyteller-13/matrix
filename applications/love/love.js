/**
 * Love Lapse panel – how long it has been since the last kiss, ticking every second.
 * Opens from the menu (under "my status") and the diamond in the top-right tray; sits top centre.
 */

/** The last kiss: july 22, 2024, counted from midnight in california. */
export const LAST_KISS = '2024-07-22T00:00:00-07:00';

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** How long the close animation runs before the box is hidden. Matches love.css. */
const CLOSE_MS = 250;

/** Whole days, hours, minutes and seconds from `start` to `now` (both in ms); never negative. */
export function elapsedSince(start, now = Date.now()) {
    const ms = Math.max(0, now - start);
    return {
        days: Math.floor(ms / DAY),
        hours: Math.floor((ms % DAY) / HOUR),
        minutes: Math.floor((ms % HOUR) / MINUTE),
        seconds: Math.floor((ms % MINUTE) / SECOND),
    };
}

const pad = (n) => String(n).padStart(2, '0');

class LovePanel {
    constructor({ start = LAST_KISS } = {}) {
        this.start = Date.parse(start);
        this.timer = null;
        this.closeTimer = null;
        this.init();
    }

    init() {
        const closeBtn = document.getElementById('love-box-close');
        if (closeBtn) closeBtn.addEventListener('click', () => this.hideBox());
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isOpen()) this.hideBox();
        });
    }

    getBox() {
        return document.getElementById('love-box');
    }

    isOpen() {
        const box = this.getBox();
        return Boolean(box) && box.style.display !== 'none' && !box.classList.contains('is-closing');
    }

    render(now = Date.now()) {
        const box = this.getBox();
        if (!box) return;
        const { days, hours, minutes, seconds } = elapsedSince(this.start, now);
        const values = { days: String(days), hours: pad(hours), minutes: pad(minutes), seconds: pad(seconds) };
        box.querySelectorAll('[data-love-unit]').forEach((el) => {
            const value = values[el.dataset.loveUnit];
            if (value !== undefined && el.textContent !== value) el.textContent = value;
        });
    }

    startTicking() {
        this.stopTicking();
        this.render();
        this.timer = setInterval(() => this.render(), SECOND);
    }

    stopTicking() {
        clearInterval(this.timer);
        this.timer = null;
    }

    showBox() {
        const box = this.getBox();
        if (!box) return;
        clearTimeout(this.closeTimer);
        box.classList.remove('is-closing');
        box.style.display = 'block';
        // Matrix mode hides today's panels unless they carry matrix-open; the menu click adds it, but the
        // terminal, command palette and deep links call the opener directly, so add it here too (as sky does).
        if (document.documentElement.classList.contains('matrix-theme')) box.classList.add('matrix-open');
        this.startTicking();
    }

    hideBox() {
        const box = this.getBox();
        if (!box) return;
        this.stopTicking();
        box.classList.add('is-closing');
        clearTimeout(this.closeTimer);
        this.closeTimer = setTimeout(() => {
            box.style.display = 'none';
            box.classList.remove('is-closing', 'matrix-open');
        }, CLOSE_MS);
    }

    toggleVisibility() {
        if (this.isOpen()) this.hideBox();
        else this.showBox();
    }
}

window.LovePanelClass = LovePanel;

const initLove = () => { window.LovePanel = new LovePanel(); };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initLove);
else initLove();

window.openLoveWindow = () => window.LovePanel?.toggleVisibility();
