/**
 * Terminal countdown – next Monday 01:37 in San Francisco time, and a timer that runs only
 * while the terminal is open in matrix mode.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
    nextMatrixUpdate,
    formatCountdown,
    countdownText,
    initTerminalCountdown,
} from '../applications/terminal/terminal-countdown.js';

const at = (iso) => new Date(iso).getTime();
const iso = (ms) => new Date(ms).toISOString();

describe('nextMatrixUpdate', () => {
    it('lands on the coming Monday 01:37 pacific from midweek', () => {
        // Friday 2026-12-18 12:00 PST.
        expect(iso(nextMatrixUpdate(at('2026-12-18T20:00:00Z')))).toBe('2026-12-21T09:37:00.000Z');
        expect(iso(nextMatrixUpdate(new Date('2026-12-18T20:00:00Z')))).toBe('2026-12-21T09:37:00.000Z');
    });

    it('counts a late sunday night as sunday, even when it is already monday in UTC', () => {
        // Sunday 2026-12-20 21:00 PST = Monday 05:00 UTC.
        expect(iso(nextMatrixUpdate(at('2026-12-21T05:00:00Z')))).toBe('2026-12-21T09:37:00.000Z');
        // Sunday 23:59:59 PST: 1 h 37 min 1 s to go.
        const now = at('2026-12-21T07:59:59Z');
        expect(iso(nextMatrixUpdate(now))).toBe('2026-12-21T09:37:00.000Z');
        expect(formatCountdown(nextMatrixUpdate(now) - now)).toBe('0d 01:37:01');
    });

    it('resets to the following monday exactly at 01:37:00', () => {
        // Monday 2026-12-21 01:36:59 PST and 01:37:00 PST.
        expect(iso(nextMatrixUpdate(at('2026-12-21T09:36:59Z')))).toBe('2026-12-21T09:37:00.000Z');
        expect(iso(nextMatrixUpdate(at('2026-12-21T09:36:59.999Z')))).toBe('2026-12-21T09:37:00.000Z');
        expect(iso(nextMatrixUpdate(at('2026-12-21T09:37:00Z')))).toBe('2026-12-28T09:37:00.000Z');
        // Later on monday morning too.
        expect(iso(nextMatrixUpdate(at('2026-12-21T18:00:00Z')))).toBe('2026-12-28T09:37:00.000Z');
    });

    it('follows daylight saving time when it starts (2027-03-14)', () => {
        // Sunday 2027-03-14 00:30 PST, before the clocks spring forward: monday is 01:37 PDT (UTC-7).
        expect(iso(nextMatrixUpdate(at('2027-03-14T08:30:00Z')))).toBe('2027-03-15T08:37:00.000Z');
        // The monday before is still PST (UTC-8).
        expect(iso(nextMatrixUpdate(at('2027-03-07T12:00:00Z')))).toBe('2027-03-08T09:37:00.000Z');
        // Reset instant in PDT.
        expect(iso(nextMatrixUpdate(at('2027-03-15T08:36:59Z')))).toBe('2027-03-15T08:37:00.000Z');
        expect(iso(nextMatrixUpdate(at('2027-03-15T08:37:00Z')))).toBe('2027-03-22T08:37:00.000Z');
    });

    it('follows daylight saving time when it ends (2027-11-07)', () => {
        // Sunday 2027-11-07 00:30 PDT, before the clocks fall back: monday is 01:37 PST (UTC-8).
        expect(iso(nextMatrixUpdate(at('2027-11-07T07:30:00Z')))).toBe('2027-11-08T09:37:00.000Z');
        // A countdown across the change is one hour longer than the wall clock difference suggests.
        const now = at('2027-11-07T07:30:00Z');
        expect(formatCountdown(nextMatrixUpdate(now) - now)).toBe('1d 02:07:00');
        // The monday before is PDT.
        expect(iso(nextMatrixUpdate(at('2027-10-31T12:00:00Z')))).toBe('2027-11-01T08:37:00.000Z');
    });

    it('defaults to the current time', () => {
        const next = nextMatrixUpdate();
        expect(next).toBeGreaterThan(Date.now());
        expect(next - Date.now()).toBeLessThanOrEqual(7 * 24 * 3600 * 1000 + 3600 * 1000);
    });
});

describe('formatCountdown', () => {
    it('prints days and a zero-padded clock', () => {
        expect(formatCountdown(((3 * 24 + 4) * 3600 + 12 * 60 + 9) * 1000 + 999)).toBe('3d 04:12:09');
        expect(formatCountdown(0)).toBe('0d 00:00:00');
        expect(formatCountdown(-5000)).toBe('0d 00:00:00');
    });

    it('builds the line through a translator, with an english fallback', () => {
        const now = at('2026-12-21T07:59:59Z');
        expect(countdownText(now)).toBe('next system payload in 0d 01:37:01');
        const seen = [];
        const text = countdownText(new Date(now), (key, vars) => {
            seen.push(key);
            return `[${vars.time}]`;
        });
        expect(text).toBe('[0d 01:37:01]');
        expect(seen).toEqual(['terminal.countdown']);
    });
});

describe('initTerminalCountdown', () => {
    const dom = () => `
        <div class="window terminal-window" id="terminal-window" style="display: none;">
            <div class="window-content">
                <div class="terminal-countdown" id="terminal-countdown"></div>
            </div>
        </div>`;
    let stop;
    const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

    beforeEach(() => {
        document.body.innerHTML = dom();
        document.documentElement.classList.remove('matrix-theme');
        window.I18n = undefined;
    });

    afterEach(() => {
        stop?.();
        stop = undefined;
        vi.restoreAllMocks();
        document.documentElement.classList.remove('matrix-theme');
    });

    it('does nothing without the terminal markup', () => {
        document.body.innerHTML = '';
        const undo = initTerminalCountdown();
        expect(typeof undo).toBe('function');
        undo();
    });

    it('ticks only while the terminal is open in matrix mode', async () => {
        const setSpy = vi.spyOn(window, 'setInterval');
        const clearSpy = vi.spyOn(window, 'clearInterval');
        let now = at('2026-12-21T07:59:59Z');
        stop = initTerminalCountdown({ now: () => now });
        const label = document.getElementById('terminal-countdown');
        const terminal = document.getElementById('terminal-window');

        // Closed, pink: no timer.
        expect(setSpy).not.toHaveBeenCalled();

        // Open in pink mode: still no timer.
        terminal.style.display = 'block';
        await flush();
        expect(setSpy).not.toHaveBeenCalled();

        // Matrix mode on: renders and starts one interval.
        document.documentElement.classList.add('matrix-theme');
        await flush();
        expect(setSpy).toHaveBeenCalledTimes(1);
        expect(label.textContent).toBe('next system payload in 0d 01:37:01');

        // A second unrelated mutation does not start another timer.
        terminal.classList.add('active');
        await flush();
        expect(setSpy).toHaveBeenCalledTimes(1);

        // Each tick recomputes, and passing 01:37 resets to next week.
        const tick = setSpy.mock.calls[0][0];
        now = at('2026-12-21T09:37:00Z');
        tick();
        expect(label.textContent).toBe('next system payload in 7d 00:00:00');

        // Closing the terminal stops it.
        terminal.style.display = 'none';
        await flush();
        expect(clearSpy).toHaveBeenCalledTimes(1);

        // Reopen, then leave matrix mode: stops again.
        terminal.style.display = 'block';
        await flush();
        expect(setSpy).toHaveBeenCalledTimes(2);
        document.documentElement.classList.remove('matrix-theme');
        await flush();
        expect(clearSpy).toHaveBeenCalledTimes(2);
    });

    it('uses the site language and redraws when it changes', async () => {
        const strings = {
            en: 'next system payload in {time}',
            ja: 'つぎのシステムペイロードまで {time}',
        };
        window.I18n = { locale: 'en', t: (key, vars) => strings[window.I18n.locale].replace('{time}', vars.time) };
        document.documentElement.classList.add('matrix-theme');
        document.getElementById('terminal-window').style.display = 'block';
        stop = initTerminalCountdown({ now: () => at('2026-12-21T07:59:59Z') });
        const label = document.getElementById('terminal-countdown');
        expect(label.textContent).toBe('next system payload in 0d 01:37:01');

        window.I18n.locale = 'ja';
        document.dispatchEvent(new CustomEvent('localechange'));
        expect(label.textContent).toBe('つぎのシステムペイロードまで 0d 01:37:01');

        // Not running: a language change leaves the text alone.
        stop();
        stop = undefined;
        window.I18n.locale = 'en';
        document.dispatchEvent(new CustomEvent('localechange'));
        expect(label.textContent).toBe('つぎのシステムペイロードまで 0d 01:37:01');
    });

    it('the label has english and japanese strings', async () => {
        await import('../core/i18n.js');
        expect(window.I18N_STRINGS.en['terminal.countdown']).toBe('next system payload in {time}');
        expect(window.I18N_STRINGS.ja['terminal.countdown']).toContain('{time}');
        expect(window.I18N_STRINGS.en['terminal.countdownLink']).toBe('load up your matrix');
        expect(window.I18N_STRINGS.ja['terminal.countdownLink']).toBeTruthy();
    });

    it('the countdown line links to mymatrix.fun in a new tab', async () => {
        const { readFileSync } = await import('node:fs');
        const html = readFileSync(`${__dirname}/../index.html`, 'utf8');
        const line = html.slice(html.indexOf('<div class="terminal-countdown">'), html.indexOf('id="main-terminal"'));
        expect(line).toContain('id="terminal-countdown"');
        // The arrow stays outside the link, so only "load up your matrix" is underlined.
        expect(line).toMatch(/-&gt; <a class="terminal-countdown-link" href="https:\/\/mymatrix\.fun\/" target="_blank" rel="noopener noreferrer" data-i18n="terminal\.countdownLink">load up your matrix<\/a>/);
    });
});
