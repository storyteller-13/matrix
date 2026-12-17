/**
 * Calendar panel – month grid, events, navigation, badges, stacking
 */
import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest';
import { readFileSync } from 'fs';
import { join } from 'path';

const calendarDom = () => `
    <div id="calendar-box" style="display: none;">
        <button id="calendar-box-close"></button>
        <button id="calendar-prev" type="button">‹</button>
        <span id="calendar-box-title"></span>
        <button id="calendar-next" type="button">›</button>
        <div id="calendar-weekdays"></div>
        <div id="calendar-grid"></div>
        <div id="calendar-day-detail" hidden></div>
    </div>
`;
let defaultCalendarEvents;

describe('CalendarPanel', () => {
    beforeAll(async () => {
        window.matchMedia = window.matchMedia || (() => ({
            matches: false,
            addListener() {},
            removeListener() {},
        }));
        document.body.innerHTML = calendarDom();
        await import('../core/env.js');
        await import('../applications/calendar/calendar-events.js');
        await import('../applications/calendar/calendar.js');
        defaultCalendarEvents = window.CALENDAR_EVENTS;
    });

    beforeEach(() => {
        document.body.innerHTML = calendarDom();
        window.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {} });
        window.I18n = undefined;
        window.CALENDAR_EVENTS = defaultCalendarEvents;
        delete window.bringToFront;
        delete window.WindowManager;
        vi.stubGlobal('requestAnimationFrame', (cb) => cb());
        vi.useFakeTimers();
        vi.setSystemTime(new Date('2026-09-13T12:00:00'));
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        vi.useRealTimers();
    });

    it('renders the current month grid with events inside day cells', () => {
        const panel = new window.CalendarPanelClass();
        expect(document.getElementById('calendar-box').style.display).toBe('none');
        panel.showBox();
        expect(document.getElementById('calendar-box').style.display).toBe('block');
        expect(document.getElementById('calendar-box-title').textContent).toContain('september');
        expect(document.getElementById('calendar-box-title').textContent).toContain('2026');
        expect(document.querySelectorAll('.calendar-day:not(.calendar-day-empty)').length).toBe(30);
        expect(document.querySelector('.calendar-day-today')).toBeTruthy();
        const newMoon = document.querySelector('.calendar-day-new-moon .calendar-day-event-new-moon');
        const fullMoon = document.querySelector('.calendar-day-full-moon .calendar-day-event-full-moon');
        expect(newMoon?.querySelector('.calendar-day-event-text')?.textContent).toMatch(/new moon/i);
        expect(newMoon?.querySelector('.calendar-day-event-icon')?.textContent).toBeTruthy();
        expect(fullMoon?.querySelector('.calendar-day-event-text')?.textContent).toMatch(/full moon/i);
    });

    it('uses event labels directly when they have no translation key', () => {
        const panel = new window.CalendarPanelClass();
        const event = window.CALENDAR_EVENTS.find((entry) => entry.type === 'worldSnowDay');

        expect(window.CALENDAR_EVENTS.some((entry) => entry.labelKey === 'calendar.event.newEvent')).toBe(false);
        expect(event.labelKey).toBeUndefined();
        expect(panel.eventLabel(event)).toBe('world snow day');
    });

    it('starts minimized on load', () => {
        new window.CalendarPanelClass();
        expect(document.getElementById('calendar-box').style.display).toBe('none');
    });

    it('stays open when reopened while its close is still fading out', () => {
        const panel = new window.CalendarPanelClass();
        panel.showBox();
        panel.hideBox();
        panel.showBox();
        vi.advanceTimersByTime(400);
        expect(document.getElementById('calendar-box').style.display).toBe('block');
    });

    it('reopens when its opener is clicked again while its close is still fading out', () => {
        const panel = new window.CalendarPanelClass();
        panel.showBox();
        panel.hideBox();
        panel.toggleVisibility();
        vi.advanceTimersByTime(400);
        expect(document.getElementById('calendar-box').style.display).toBe('block');
    });

    it('shiftMonth crosses year boundaries', () => {
        const panel = new window.CalendarPanelClass();
        panel.viewDate = new Date(2026, 11, 1);
        panel.shiftMonth(1);
        expect(document.getElementById('calendar-box-title').textContent).toContain('january');
        expect(document.getElementById('calendar-box-title').textContent).toContain('2027');
        panel.shiftMonth(-1);
        expect(document.getElementById('calendar-box-title').textContent).toContain('december');
        expect(document.getElementById('calendar-box-title').textContent).toContain('2026');
    });

    it('showBox and pointerdown bring the calendar to the front', () => {
        const bringToFront = vi.fn();
        window.bringToFront = bringToFront;
        const panel = new window.CalendarPanelClass();
        panel.showBox();
        expect(bringToFront).toHaveBeenCalledWith(document.getElementById('calendar-box'));

        bringToFront.mockClear();
        document.getElementById('calendar-box').dispatchEvent(new Event('pointerdown'));
        expect(bringToFront).toHaveBeenCalledWith(document.getElementById('calendar-box'));
    });

    it('bringToFront falls back to WindowManager when global helper is missing', () => {
        window.WindowManager = { bringToFront: vi.fn() };
        const panel = new window.CalendarPanelClass();
        panel.bringToFront();
        expect(window.WindowManager.bringToFront).toHaveBeenCalledWith(document.getElementById('calendar-box'));
    });

    it('bringToFront no-ops when the box is missing', () => {
        document.body.innerHTML = '';
        const panel = new window.CalendarPanelClass();
        expect(() => panel.bringToFront()).not.toThrow();
    });

    it('caps badge text at 99+ and hides badges when empty', () => {
        document.body.innerHTML = `
            ${calendarDom()}
            <span id="calendar-count-badge" style="display: none;">0</span>
            <span id="calendar-menu-count" style="display: none;">0</span>
        `;
        const panel = new window.CalendarPanelClass();
        panel.updateBadge(120);
        expect(document.getElementById('calendar-count-badge').textContent).toBe('99+');
        expect(document.getElementById('calendar-count-badge').style.display).toBe('flex');
        panel.updateBadge(0);
        expect(document.getElementById('calendar-count-badge').style.display).toBe('none');
        expect(document.getElementById('calendar-menu-count').style.display).toBe('none');
    });

    it('uses I18n labels and re-renders on localechange', () => {
        window.I18n = {
            t: (key) => ({
                'calendar.month.9': '9がつ',
                'calendar.weekday.sun': '日',
                'calendar.event.newMoon': 'しんげつ',
                'calendar.event.fullMoon': 'まんげつ',
                'calendar.event.DDay': 'd-day',
                'calendar.event.newPost': 'あたらしい投稿',
            }[key] || key)
        };
        const panel = new window.CalendarPanelClass();
        panel.showBox();
        expect(document.getElementById('calendar-box-title').textContent).toContain('9がつ');
        expect(document.querySelector('.calendar-weekday')?.textContent).toBe('日');
        expect(document.querySelector('.calendar-day-new-moon .calendar-day-event-text')?.textContent).toBe('しんげつ');

        window.I18n = {
            t: (key) => ({
                'calendar.month.9': 'september',
                'calendar.weekday.sun': 's',
                'calendar.event.newMoon': 'new moon',
                'calendar.event.fullMoon': 'full moon',
                'calendar.event.DDay': 'd-day',
            }[key] || key)
        };
        document.dispatchEvent(new CustomEvent('localechange', { detail: { locale: 'en' } }));
        expect(document.getElementById('calendar-box-title').textContent).toContain('september');
    });

    it('falls back to default event icon for unknown types', () => {
        const panel = new window.CalendarPanelClass();
        expect(panel.eventIcon('unknown')).toBe('\u2022');
        expect(panel.eventIcon('new-moon')).toBe('🌑');
        expect(panel.eventIcon('full-moon')).toBe('🌕');
        expect(panel.eventIcon('post')).toBe('📖');
    });

    it('shrinks a grid label until its longest word fits, never below the minimum', () => {
        const panel = window.CalendarPanel;
        const grid = document.getElementById('calendar-grid');
        const label = document.createElement('span');
        label.className = 'calendar-day-event-text';
        grid.appendChild(label);
        const computed = vi.spyOn(window, 'getComputedStyle').mockReturnValue({ fontSize: '10px' });
        // The word overflows until the inline size drops to 8px.
        Object.defineProperty(label, 'clientWidth', { value: 50, configurable: true });
        Object.defineProperty(label, 'scrollWidth', {
            configurable: true,
            get: () => (parseFloat(label.style.fontSize || '10') > 8 ? 100 : 40),
        });
        panel.fitEventText();
        expect(label.style.fontSize).toBe('8px');

        // A word that never fits stops at the minimum size.
        Object.defineProperty(label, 'scrollWidth', { configurable: true, get: () => 100 });
        panel.fitEventText();
        expect(label.style.fontSize).toBe('6px');

        computed.mockRestore();
        label.remove();
    });

    it('refits the grid labels after the window is resized', () => {
        vi.useFakeTimers();
        try {
            const spy = vi.spyOn(window.CalendarPanel, 'fitEventText');
            window.dispatchEvent(new Event('resize'));
            window.dispatchEvent(new Event('resize'));
            expect(spy).not.toHaveBeenCalled();
            vi.advanceTimersByTime(150);
            expect(spy).toHaveBeenCalledTimes(1);
            spy.mockRestore();
        } finally {
            vi.useRealTimers();
        }
    });

    it('gives every event type in the calendar data its own icon and colour class', () => {
        const panel = new window.CalendarPanelClass();
        const types = [...new Set(window.CALENDAR_EVENTS.map((ev) => ev.type))];
        const css = readFileSync(join(__dirname, '../styles/tray-boxes-sky-calendar.css'), 'utf8');
        const icons = types.map((type) => panel.eventIcon(type));
        types.forEach((type, i) => {
            expect(icons[i], `icon for ${type}`).not.toBe('\u2022');
            expect(css, `colour for ${type}`).toContain(`.calendar-day-event-${type} {`);
        });
        expect(new Set(icons).size).toBe(icons.length);
    });

    it('labels only november stories as zeitgeist awards, with the award icon', () => {
        const posts = window.CALENDAR_EVENTS.filter((ev) => ev.type === 'post');
        const november = posts.filter((ev) => ev.date.slice(5, 7) === '11');
        const others = posts.filter((ev) => ev.date.slice(5, 7) !== '11' && ev.labelKey !== 'calendar.event.mymatrixLaunch');
        expect(november.length).toBe(5);
        november.forEach((ev) => {
            expect(ev.label).toBe('new story + zeitgeist awards');
            expect(ev.labelKey).toBe('calendar.event.newPostZeitgeist');
            expect(ev.icon).toBe('🏆');
        });
        others.forEach((ev) => {
            expect(ev.label).toBe('new story');
            expect(ev.icon).toBeUndefined();
        });
    });

    it('marks the mymatrix.fun launch story on 2026-12-25', () => {
        const launch = window.CALENDAR_EVENTS.filter((ev) => ev.labelKey === 'calendar.event.mymatrixLaunch');
        expect(launch).toEqual([{
            date: '2026-12-25',
            type: 'post',
            labelKey: 'calendar.event.mymatrixLaunch',
            label: 'mymatrix.fun launch',
            icon: '🌞',
        }]);
    });

    it('shows a sparkle for special days', () => {
        expect(window.CalendarPanelClass.prototype.eventIcon('special')).toBe('✨');
    });

    it('renders an event-level icon instead of the type icon', () => {
        vi.setSystemTime(new Date('2026-11-05T12:00:00'));
        const panel = new window.CalendarPanelClass();
        panel.showBox();
        const icons = [...document.querySelectorAll('.calendar-day-event-post .calendar-day-event-icon')];
        expect(icons.map((el) => el.textContent)).toEqual(['🏆']);
    });

    it('tapping a day shows its events below the grid and tapping again hides them', () => {
        vi.setSystemTime(new Date('2026-11-05T12:00:00'));
        const panel = new window.CalendarPanelClass();
        panel.showBox();
        const detail = document.getElementById('calendar-day-detail');
        expect(detail.hidden).toBe(true);
        const cell = () => document.querySelector('.calendar-day-post');
        expect(cell().getAttribute('aria-label')).toBe('13: new story + zeitgeist awards');

        cell().click();
        expect(detail.hidden).toBe(false);
        expect(detail.textContent).toBe('13 · 🏆 new story + zeitgeist awards');
        expect(cell().classList.contains('calendar-day-selected')).toBe(true);

        cell().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        expect(detail.hidden).toBe(true);
        expect(cell().classList.contains('calendar-day-selected')).toBe(false);
    });

    it('hides the day detail after moving to another month', () => {
        vi.setSystemTime(new Date('2026-11-05T12:00:00'));
        const panel = new window.CalendarPanelClass();
        panel.showBox();
        document.querySelector('.calendar-day-post').click();
        document.getElementById('calendar-next').click();
        expect(document.getElementById('calendar-day-detail').hidden).toBe(true);
    });

    it('isMobile follows matchMedia', () => {
        window.matchMedia = () => ({ matches: true, addListener() {}, removeListener() {} });
        const panel = new window.CalendarPanelClass();
        expect(panel.isMobile()).toBe(true);
        delete window.matchMedia;
        expect(panel.isMobile()).toBe(false);
    });

    it('close button and Escape hide the box', () => {
        const panel = new window.CalendarPanelClass();
        document.getElementById('calendar-box-close').click();
        vi.advanceTimersByTime(400);
        expect(document.getElementById('calendar-box').style.display).toBe('none');

        panel.showBox();
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        vi.advanceTimersByTime(400);
        expect(document.getElementById('calendar-box').style.display).toBe('none');
    });

    it('marks the calendar dock icon as selected while open, like the other dock icons', () => {
        document.body.insertAdjacentHTML('beforeend', `
            <a class="dock-item active" id="notes-dock-item"></a>
            <a class="dock-item" id="calendar-dock-item"></a>
        `);
        const panel = new window.CalendarPanelClass();
        const dockItem = document.getElementById('calendar-dock-item');

        panel.toggleVisibility();
        expect(dockItem.classList.contains('active')).toBe(true);
        expect(document.getElementById('notes-dock-item').classList.contains('active')).toBe(false);

        panel.toggleVisibility();
        expect(dockItem.classList.contains('active')).toBe(false);

        panel.showBox();
        document.getElementById('calendar-box-close').click();
        expect(dockItem.classList.contains('active')).toBe(false);

        vi.advanceTimersByTime(400);
        panel.showBox();
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
        expect(dockItem.classList.contains('active')).toBe(false);
    });

    it('show and hide work without a calendar dock icon', () => {
        const panel = new window.CalendarPanelClass();
        expect(() => panel.showBox()).not.toThrow();
        expect(() => panel.hideBox()).not.toThrow();
    });

    it('toggleVisibility shows and hides the box', () => {
        const panel = new window.CalendarPanelClass();
        expect(document.getElementById('calendar-box').style.display).toBe('none');
        panel.toggleVisibility();
        expect(document.getElementById('calendar-box').style.display).toBe('block');
        panel.toggleVisibility();
        vi.advanceTimersByTime(400);
        expect(document.getElementById('calendar-box').style.display).toBe('none');
    });

    it('openCalendarWindow toggles the panel', () => {
        const panel = new window.CalendarPanelClass();
        window.CalendarPanel = panel;
        const spy = vi.spyOn(panel, 'toggleVisibility');
        window.openCalendarWindow();
        expect(spy).toHaveBeenCalled();
    });

    it('openCalendarWindow no-ops when the panel is missing', () => {
        window.CalendarPanel = undefined;
        expect(() => window.openCalendarWindow()).not.toThrow();
    });

    it('handles optional calendar markup, malformed events, and space-key selection', () => {
        window.CALENDAR_EVENTS = [];
        document.body.innerHTML = '<div id="calendar-grid"></div>';
        const panel = new window.CalendarPanelClass();
        panel.events = null;
        expect(panel.getEventCount()).toBe(0);
        expect(document.querySelectorAll('.calendar-day').length).toBeGreaterThan(0);
        expect(panel.getBox()).toBeNull();
        panel.showBox();
        panel.hideBox();
        panel.toggleVisibility();
        panel.fitEventText();

        window.CALENDAR_EVENTS = [{
            date: '2026-09-04', type: 'unknown', label: 'a note',
        }];
        document.body.innerHTML = '<div id="calendar-grid"></div><div id="calendar-day-detail" hidden></div>';
        new window.CalendarPanelClass();
        const day = document.querySelector('.calendar-day-unknown');
        expect(day.getAttribute('aria-label')).toBe('4: a note');
        day.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }));
        expect(document.getElementById('calendar-day-detail').hidden).toBe(false);
        window.CALENDAR_EVENTS = defaultCalendarEvents;
    });

    it('renders without title and weekday elements and skips bring-to-front when the box is missing', () => {
        document.body.innerHTML = '<div id="calendar-grid"></div>';
        const panel = new window.CalendarPanelClass();
        expect(() => panel.render()).not.toThrow();
        expect(() => panel.bringToFront()).not.toThrow();
        expect(() => panel.updateBadge()).not.toThrow();
        document.body.innerHTML = '';
        expect(() => panel.render()).not.toThrow();
    });

    it('defaults missing event data to an empty list and allows blank event labels', () => {
        const events = window.CALENDAR_EVENTS;
        delete window.CALENDAR_EVENTS;
        document.body.innerHTML = '<div id="calendar-grid"></div>';
        const panel = new window.CalendarPanelClass();
        expect(panel.events).toEqual([]);
        window.CALENDAR_EVENTS = [{ date: '2026-09-04', type: 'unknown' }];
        document.body.innerHTML = '<div id="calendar-grid"></div>';
        new window.CalendarPanelClass();
        expect(document.querySelector('.calendar-day-unknown').getAttribute('aria-label')).toBe('4: ');
        window.CALENDAR_EVENTS = events;
    });

    it('exposes CALENDAR_EVENTS with moon and post markers', () => {
        expect(window.CALENDAR_EVENTS).toEqual(
            expect.arrayContaining([
                expect.objectContaining({ date: '2026-09-10', type: 'new-moon' }),
                expect.objectContaining({ date: '2026-09-26', type: 'full-moon' })
            ])
        );
    });
});
