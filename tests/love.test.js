/**
 * Love Lapse panel – elapsed time maths, ticking counter, open/close and the menu wiring
 */
import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const loveDom = () => `
    <div id="love-box" style="display: none;">
        <button id="love-box-close"></button>
        <span data-love-unit="days">0</span>
        <span data-love-unit="hours">00</span>
        <span data-love-unit="minutes">00</span>
        <span data-love-unit="seconds">00</span>
    </div>
`;

const unit = (name) => document.querySelector(`[data-love-unit="${name}"]`).textContent;
const box = () => document.getElementById('love-box');

describe('Love Lapse', () => {
    let love;

    beforeAll(async () => {
        document.body.innerHTML = loveDom();
        love = await import('../applications/love/love.js');
    });

    beforeEach(() => {
        document.body.innerHTML = loveDom();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('counts from july 22, 2024', () => {
        expect(new Date(love.LAST_KISS).toISOString()).toBe('2024-07-22T07:00:00.000Z');
    });

    it('splits elapsed time into days, hours, minutes and seconds', () => {
        const start = Date.parse(love.LAST_KISS);
        const ms = ((3 * 24 + 5) * 60 + 7) * 60000 + 9000;
        expect(love.elapsedSince(start, start + ms)).toEqual({ days: 3, hours: 5, minutes: 7, seconds: 9 });
        expect(love.elapsedSince(start, start - 1000)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 });
    });

    it('shows 872 days on december 11, 2026 at midnight in california', () => {
        const start = Date.parse(love.LAST_KISS);
        expect(love.elapsedSince(start, Date.parse('2026-12-11T00:00:00-08:00'))).toEqual({
            days: 872, hours: 1, minutes: 0, seconds: 0,
        });
    });

    it('starts hidden and opens with a ticking counter', () => {
        vi.useFakeTimers();
        const start = Date.parse(love.LAST_KISS);
        vi.setSystemTime(start + 2 * 86400000 + 3 * 3600000 + 4 * 60000 + 58000);
        const panel = new window.LovePanelClass();
        expect(box().style.display).toBe('none');

        panel.showBox();
        expect(box().style.display).toBe('block');
        expect([unit('days'), unit('hours'), unit('minutes'), unit('seconds')]).toEqual(['2', '03', '04', '58']);

        vi.advanceTimersByTime(2000);
        expect([unit('minutes'), unit('seconds')]).toEqual(['05', '00']);
        panel.hideBox();
    });

    it('in matrix mode, opening it directly (terminal, deep link) marks it matrix-open, closing clears it', () => {
        vi.useFakeTimers();
        const panel = new window.LovePanelClass();
        document.documentElement.classList.add('matrix-theme');
        panel.showBox();
        expect(box().classList.contains('matrix-open')).toBe(true);
        panel.hideBox();
        vi.runAllTimers();
        expect(box().classList.contains('matrix-open')).toBe(false);
        document.documentElement.classList.remove('matrix-theme');
        panel.showBox();
        expect(box().classList.contains('matrix-open')).toBe(false);
        panel.hideBox();
        vi.runAllTimers();
    });

    it('stops ticking when closed by the button or Escape', () => {
        vi.useFakeTimers();
        const panel = new window.LovePanelClass();
        panel.showBox();
        document.getElementById('love-box-close').click();
        expect(panel.timer).toBeNull();
        expect(box().classList.contains('is-closing')).toBe(true);
        vi.advanceTimersByTime(250);
        expect(box().style.display).toBe('none');
        expect(box().classList.contains('is-closing')).toBe(false);

        panel.showBox();
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        vi.advanceTimersByTime(250);
        expect(box().style.display).toBe('none');
    });

    it('toggles, and reopening mid-close keeps it open', () => {
        vi.useFakeTimers();
        const panel = new window.LovePanelClass();
        panel.toggleVisibility();
        expect(panel.isOpen()).toBe(true);
        panel.toggleVisibility();
        expect(panel.isOpen()).toBe(false);
        panel.toggleVisibility();
        vi.advanceTimersByTime(500);
        expect(box().style.display).toBe('block');
        expect(panel.isOpen()).toBe(true);
        panel.hideBox();
    });

    it('does nothing without its markup', () => {
        document.body.innerHTML = '';
        const panel = new window.LovePanelClass();
        expect(() => { panel.showBox(); panel.hideBox(); panel.render(); }).not.toThrow();
        expect(panel.isOpen()).toBe(false);
    });

    it('openLoveWindow toggles the panel and no-ops when it is missing', () => {
        const panel = new window.LovePanelClass();
        window.LovePanel = panel;
        const spy = vi.spyOn(panel, 'toggleVisibility');
        window.openLoveWindow();
        expect(spy).toHaveBeenCalled();
        panel.stopTicking();
        window.LovePanel = undefined;
        expect(() => window.openLoveWindow()).not.toThrow();
    });

    it('opens from the menu right below "my status" and from the tray diamond', () => {
        const html = readFileSync(join(root, 'index.html'), 'utf8');
        const status = html.indexOf('data-action="openStatusWindow"');
        const loveItem = html.indexOf('data-action="openLoveWindow"');
        expect(status).toBeGreaterThan(-1);
        expect(loveItem).toBeGreaterThan(status);
        expect(html.slice(status, loveItem).match(/<button/g)).toHaveLength(1);
        expect(html).toMatch(/id="love-icon-tray"[^>]*data-action="openLoveWindow"/);
        for (const name of ['days', 'hours', 'minutes', 'seconds']) {
            expect(html).toContain(`data-love-unit="${name}"`);
        }
    });

    it('keeps the counter plain: gray units, no corner sparkle, no per-unit pastels', () => {
        const css = readFileSync(join(root, 'styles/love.css'), 'utf8');
        expect(css).not.toMatch(/\.love-quote::after|clip-path/);
        expect(css).not.toMatch(/\.love-tile:nth-child|\.love-tile-seconds|#DB2777/);
        expect(css).toMatch(/\.love-num \{[^}]*color: #978089;/);
        expect(css).toMatch(/--pill-ink: #75606A;/);
    });
});
