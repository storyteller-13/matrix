import { isNarrowViewport, isPanelOpen, markPanelClosing } from '../../core/env.js';

/**
 * Calendar Panel – current-month grid with moon / post markers.
 */

/** Smallest size a grid label shrinks to before it is allowed to overflow. */
const MIN_EVENT_TEXT_PX = 6;

/** One glyph per event type; each type also has its own colour in tray-boxes-sky-calendar.css. */
const EVENT_ICONS = {
    'new-moon': '🌑',
    'full-moon': '🌕',
    'post': '📖',
    'd-day': '🌞',
    'christmas': '🎄',
    'free': '🕊',
    'earthDay': '🌍',
    'equinox': '⚖',
    'fibonacciDay': '🌀',
    'halloween': '💀',
    'meteorShower': '☄',
    'moonDay': '🌙',
    'solstice': '☀',
    'starWarsDay': '★',
    'valentines': '♥',
    'worldSnowDay': '❄',
    'special': '✨',
};

class CalendarPanel {
    constructor() {
        this.events = typeof window.CALENDAR_EVENTS !== 'undefined' ? window.CALENDAR_EVENTS : [];
        this.viewDate = new Date();
        this.selectedDateKey = null;
        this.elements = {
            badge: null,
            menuCount: null,
            dockItem: null
        };
        this.init();
    }

    init() {
        this.elements.badge = document.getElementById('calendar-count-badge');
        this.elements.menuCount = document.getElementById('calendar-menu-count');
        this.elements.dockItem = document.getElementById('calendar-dock-item');

        const closeBtn = document.getElementById('calendar-box-close');
        if (closeBtn) closeBtn.addEventListener('click', () => this.hideBox());

        const prevBtn = document.getElementById('calendar-prev');
        const nextBtn = document.getElementById('calendar-next');
        if (prevBtn) prevBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.shiftMonth(-1);
        });
        if (nextBtn) nextBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.shiftMonth(1);
        });

        const box = this.getBox();
        if (box) {
            box.addEventListener('pointerdown', () => this.bringToFront());
        }

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.getBox() && window.getComputedStyle(this.getBox()).display !== 'none') {
                this.hideBox();
            }
        });
        document.addEventListener('localechange', () => this.render());
        let resizeTimer = null;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => this.fitEventText(), 150);
        });
        this.render();
        this.updateBadge();
    }

    getBox() {
        return document.getElementById('calendar-box');
    }

    isMobile() {
        return isNarrowViewport();
    }

    bringToFront() {
        const box = this.getBox();
        if (!box) return;
        if (window.bringToFront) window.bringToFront(box);
        else if (window.WindowManager) window.WindowManager.bringToFront(box);
    }

    shiftMonth(delta) {
        this.viewDate = new Date(this.viewDate.getFullYear(), this.viewDate.getMonth() + delta, 1);
        this.render();
    }

    t(key, fallback) {
        if (window.I18n) {
            const translated = window.I18n.t(key);
            if (translated && translated !== key) return translated;
        }
        return fallback;
    }

    monthLabel(year, monthIndex) {
        const key = `calendar.month.${monthIndex + 1}`;
        const names = [
            'january', 'february', 'march', 'april', 'may', 'june',
            'july', 'august', 'september', 'october', 'november', 'december'
        ];
        return `${this.t(key, names[monthIndex])} ${year}`;
    }

    weekdayLabels() {
        const keys = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
        const fallback = ['s', 'm', 't', 'w', 't', 'f', 's'];
        return keys.map((k, i) => this.t(`calendar.weekday.${k}`, fallback[i]));
    }

    dateKey(year, monthIndex, day) {
        const m = String(monthIndex + 1).padStart(2, '0');
        const d = String(day).padStart(2, '0');
        return `${year}-${m}-${d}`;
    }

    eventsForDay(year, monthIndex, day) {
        const key = this.dateKey(year, monthIndex, day);
        return this.events.filter((ev) => ev.date === key);
    }

    eventLabel(ev) {
        if (!ev.labelKey) return ev.label || '';
        return this.t(ev.labelKey, ev.label || '');
    }

    eventIcon(type) {
        return EVENT_ICONS[type] || '\u2022';
    }

    getEventCount() {
        if (!Array.isArray(this.events)) return 0;
        const now = new Date();
        const prefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        return this.events.filter((ev) => typeof ev.date === 'string' && ev.date.startsWith(prefix)).length;
    }

    updateBadge(countArg) {
        const count = countArg ?? this.getEventCount();
        const text = count > 99 ? '99+' : String(count);
        const show = count > 0;
        for (const el of [this.elements.badge, this.elements.menuCount]) {
            if (!el) continue;
            el.textContent = text;
            el.style.display = show ? 'flex' : 'none';
        }
    }

    render() {
        const titleEl = document.getElementById('calendar-box-title');
        const weekdaysEl = document.getElementById('calendar-weekdays');
        const gridEl = document.getElementById('calendar-grid');
        if (!gridEl) return;

        const now = new Date();
        const year = this.viewDate.getFullYear();
        const monthIndex = this.viewDate.getMonth();

        if (titleEl) {
            titleEl.textContent = this.monthLabel(year, monthIndex);
        }

        if (weekdaysEl) {
            weekdaysEl.innerHTML = '';
            this.weekdayLabels().forEach((label) => {
                const cell = document.createElement('span');
                cell.className = 'calendar-weekday';
                cell.textContent = label;
                weekdaysEl.appendChild(cell);
            });
        }

        gridEl.innerHTML = '';
        const firstDow = new Date(year, monthIndex, 1).getDay();
        const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

        for (let i = 0; i < firstDow; i++) {
            const empty = document.createElement('div');
            empty.className = 'calendar-day calendar-day-empty';
            empty.setAttribute('aria-hidden', 'true');
            gridEl.appendChild(empty);
        }

        for (let day = 1; day <= daysInMonth; day++) {
            const cell = document.createElement('div');
            const dayEvents = this.eventsForDay(year, monthIndex, day);
            const isToday =
                now.getFullYear() === year &&
                now.getMonth() === monthIndex &&
                now.getDate() === day;

            cell.className = 'calendar-day';
            if (isToday) cell.classList.add('calendar-day-today');
            if (dayEvents.length) cell.classList.add('calendar-day-has-event');
            dayEvents.forEach((ev) => cell.classList.add(`calendar-day-${ev.type}`));

            const num = document.createElement('span');
            num.className = 'calendar-day-num';
            num.textContent = String(day);
            cell.appendChild(num);

            if (dayEvents.length) {
                const key = this.dateKey(year, monthIndex, day);
                const labels = dayEvents.map((ev) => this.eventLabel(ev)).join(', ');
                cell.setAttribute('role', 'button');
                cell.setAttribute('tabindex', '0');
                cell.setAttribute('aria-label', `${day}: ${labels}`);
                if (this.selectedDateKey === key) cell.classList.add('calendar-day-selected');
                cell.addEventListener('click', () => this.selectDay(key));
                cell.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        this.selectDay(key);
                    }
                });

                const eventsWrap = document.createElement('div');
                eventsWrap.className = 'calendar-day-events';
                dayEvents.forEach((ev) => {
                    const label = document.createElement('span');
                    label.className = `calendar-day-event calendar-day-event-${ev.type}`;

                    const icon = document.createElement('span');
                    icon.className = 'calendar-day-event-icon';
                    icon.setAttribute('aria-hidden', 'true');
                    icon.textContent = ev.icon || this.eventIcon(ev.type);

                    const text = document.createElement('span');
                    text.className = 'calendar-day-event-text';
                    text.textContent = this.eventLabel(ev);

                    label.appendChild(icon);
                    label.appendChild(text);
                    eventsWrap.appendChild(label);
                });
                cell.appendChild(eventsWrap);
            }

            gridEl.appendChild(cell);
        }

        this.renderDayDetail();
        this.updateBadge();
        this.fitEventText();
    }

    /**
     * Shrinks grid labels until no single word is wider than its cell. Text only wraps between words,
     * so a long word such as "fibonacci" gets a smaller size rather than being split across lines.
     */
    fitEventText() {
        const grid = document.getElementById('calendar-grid');
        if (!grid) return;
        grid.querySelectorAll('.calendar-day-event-text').forEach((el) => {
            el.style.fontSize = '';
            let size = parseFloat(window.getComputedStyle(el).fontSize);
            while (el.scrollWidth > el.clientWidth && size > MIN_EVENT_TEXT_PX) {
                size = Math.max(MIN_EVENT_TEXT_PX, size - 0.5);
                el.style.fontSize = `${size}px`;
            }
        });
    }

    /** Tap a day to read its events below the grid; tap again to close. Phones show icons only in the grid. */
    selectDay(key) {
        this.selectedDateKey = this.selectedDateKey === key ? null : key;
        this.render();
    }

    renderDayDetail() {
        const detail = document.getElementById('calendar-day-detail');
        if (!detail) return;
        const dayEvents = this.selectedDateKey
            ? this.events.filter((ev) => ev.date === this.selectedDateKey)
            : [];
        const year = this.viewDate.getFullYear();
        const monthIndex = this.viewDate.getMonth();
        const inView = this.selectedDateKey?.startsWith(this.dateKey(year, monthIndex, 1).slice(0, 8));
        detail.textContent = '';
        detail.hidden = !dayEvents.length || !inView;
        if (detail.hidden) return;
        dayEvents.forEach((ev) => {
            const line = document.createElement('div');
            line.className = 'calendar-day-detail-line';
            line.textContent = `${Number(ev.date.slice(8))} · ${ev.icon || this.eventIcon(ev.type)} ${this.eventLabel(ev)}`;
            detail.appendChild(line);
        });
    }

    /** Show the dock icon as selected while the calendar is open, like the window apps do. */
    setDockActive(active) {
        const { dockItem } = this.elements;
        if (!dockItem) return;
        if (active) {
            document.querySelectorAll('.dock-item').forEach((item) => item.classList.remove('active'));
        }
        dockItem.classList.toggle('active', active);
    }

    toggleVisibility() {
        const box = this.getBox();
        if (!box) return;
        if (isPanelOpen(box)) this.hideBox();
        else this.showBox();
    }

    showBox() {
        const box = this.getBox();
        if (!box) return;
        // A close still fading out must not hide the panel again once it has been reopened.
        clearTimeout(this.hideTimer);
        markPanelClosing(box, false);
        this.render();
        box.style.display = 'block';
        this.setDockActive(true);
        this.bringToFront();
        box.style.opacity = '0';
        box.style.transform = 'translate(-50%, -50%) translateY(-10px) scale(0.95)';
        void box.offsetHeight;
        requestAnimationFrame(() => {
            box.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
            box.style.opacity = '1';
            box.style.transform = 'translate(-50%, -50%) scale(1)';
        });
    }

    hideBox() {
        const box = this.getBox();
        if (!box) return;
        this.setDockActive(false);
        box.style.opacity = '0';
        box.style.transform = 'translate(-50%, -50%) translateY(-10px) scale(0.95)';
        markPanelClosing(box, true);
        clearTimeout(this.hideTimer);
        this.hideTimer = setTimeout(() => { box.style.display = 'none'; markPanelClosing(box, false); }, 400);
    }
}

window.CalendarPanelClass = CalendarPanel;

const initCalendar = () => { window.CalendarPanel = new CalendarPanel(); };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initCalendar);
else initCalendar();

window.openCalendarWindow = () => window.CalendarPanel?.toggleVisibility();
