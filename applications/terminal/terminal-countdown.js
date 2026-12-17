/**
 * Matrix mode only: a line at the top of the terminal counting down to the next system payload (the weekly matrix update),
 * every Monday at 01:37 in San Francisco time (America/Los_Angeles, daylight saving included).
 * At 01:37:00 the countdown resets to the following Monday, every week, forever.
 * It ticks once a second only while the terminal is open and matrix mode is on.
 * Visibility is CSS (html.matrix-theme .terminal-countdown); this file only fills in the text.
 */

const TIME_ZONE = 'America/Los_Angeles';
const UPDATE_HOUR = 1;
const UPDATE_MINUTE = 37;
const WEEKDAYS = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

const partsFormat = new Intl.DateTimeFormat('en-US', {
    timeZone: TIME_ZONE,
    hourCycle: 'h23',
    weekday: 'short',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
});

// The wall clock in San Francisco at an instant.
function pacificParts(ms) {
    const parts = {};
    for (const { type, value } of partsFormat.formatToParts(new Date(ms))) parts[type] = value;
    return {
        weekday: WEEKDAYS[parts.weekday],
        year: Number(parts.year),
        month: Number(parts.month),
        day: Number(parts.day),
        hour: Number(parts.hour),
        minute: Number(parts.minute),
        second: Number(parts.second),
    };
}

// How far San Francisco's wall clock is from UTC at an instant, in ms (e.g. -7 h in summer).
function pacificOffset(ms) {
    const p = pacificParts(ms);
    const wall = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
    return wall - Math.floor(ms / 1000) * 1000;
}

/** The instant (epoch ms) of the next Monday 01:37 in San Francisco strictly after `now`. */
export function nextMatrixUpdate(now = Date.now()) {
    const nowMs = now instanceof Date ? now.getTime() : Number(now);
    const p = pacificParts(nowMs);
    let days = (WEEKDAYS.Mon - p.weekday + 7) % 7;
    const secondsIntoDay = p.hour * 3600 + p.minute * 60 + p.second;
    if (days === 0 && secondsIntoDay >= UPDATE_HOUR * 3600 + UPDATE_MINUTE * 60) days = 7;
    // That Monday's 01:37 as if it were UTC, then shifted by the offset in force then.
    // 01:37 on a Monday never falls in a daylight-saving gap or overlap (those are Sunday 02:00).
    const wall = Date.UTC(p.year, p.month - 1, p.day + days, UPDATE_HOUR, UPDATE_MINUTE);
    let target = wall - pacificOffset(wall);
    target = wall - pacificOffset(target);
    return target;
}

const pad = (n) => String(n).padStart(2, '0');

/** Time left as "3d 04:12:09". */
export function formatCountdown(ms) {
    const total = Math.max(0, Math.floor(ms / 1000));
    const days = Math.floor(total / 86400);
    const hours = Math.floor((total % 86400) / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    return `${days}d ${pad(hours)}:${pad(minutes)}:${pad(total % 60)}`;
}

/** The full line, in the site's language. */
export function countdownText(now = Date.now(), translate = (key, vars) => `next system payload in ${vars.time}`) {
    const nowMs = now instanceof Date ? now.getTime() : Number(now);
    return translate('terminal.countdown', { time: formatCountdown(nextMatrixUpdate(nowMs) - nowMs) });
}

/**
 * Wires the countdown to the terminal window. Returns a function that undoes it.
 * Exported for tests; it runs on load in the page.
 */
export function initTerminalCountdown({ doc = document, win = window, now = () => Date.now() } = {}) {
    const terminalWindow = doc.getElementById('terminal-window');
    const label = doc.getElementById('terminal-countdown');
    if (!terminalWindow || !label) return () => {};

    let timer = null;
    const translate = (key, vars) => (win.I18n ? win.I18n.t(key, vars) : `next system payload in ${vars.time}`);

    const isMatrix = () => doc.documentElement.classList.contains('matrix-theme');
    const isOpen = () => terminalWindow.style.display !== 'none'
        && win.getComputedStyle(terminalWindow).display !== 'none';

    function render() {
        label.textContent = countdownText(now(), translate);
    }

    function sync() {
        const shouldRun = isMatrix() && isOpen();
        if (shouldRun && timer === null) {
            render();
            timer = win.setInterval(render, 1000);
        } else if (!shouldRun && timer !== null) {
            win.clearInterval(timer);
            timer = null;
        }
    }

    const observer = new win.MutationObserver(sync);
    observer.observe(doc.documentElement, { attributes: true, attributeFilter: ['class'] });
    observer.observe(terminalWindow, { attributes: true, attributeFilter: ['style', 'class'] });
    const onLocale = () => {
        if (timer !== null) render();
    };
    doc.addEventListener('localechange', onLocale);
    sync();

    return () => {
        observer.disconnect();
        doc.removeEventListener('localechange', onLocale);
        if (timer !== null) win.clearInterval(timer);
        timer = null;
    };
}

if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => initTerminalCountdown(), { once: true });
    } else {
        initTerminalCountdown();
    }
}
