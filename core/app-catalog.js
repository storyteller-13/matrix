/**
 * Every app that can be opened by name: the command palette, the terminal's `open`, and ?open= links.
 * `fn` is the window function on window that shows the app.
 */
export const APPS = [
    { id: 'about', label: 'about me', labelKey: 'app.about', fn: 'openAboutWindow' },
    { id: 'apod', label: 'astronomy picture of the day', labelKey: 'app.apod', fn: 'openApodWindow', shown: 'apod-box' },
    { id: 'artwork', label: 'artwork', labelKey: 'app.artwork', fn: 'openArtworkWindow' },
    { id: 'bird', label: 'bird of the day', labelKey: 'app.bird', fn: 'openBirdWindow', shown: 'bird-box' },
    { id: 'list', label: 'list', labelKey: 'app.list', fn: 'openListWindow' },
    { id: 'building', label: 'building', labelKey: 'app.building', fn: 'openBuildingWindow' },
    { id: 'calendar', label: 'calendar', labelKey: 'app.calendar', fn: 'openCalendarWindow', shown: 'calendar-box' },
    { id: 'flower', label: 'flower of the day', labelKey: 'app.flower', fn: 'openFlowerWindow', shown: 'flower-box' },
    { id: 'chess', label: 'chess puzzle', labelKey: 'app.chess', fn: 'openChessWindow', shown: 'chess-box' },
    { id: 'humor', label: "today's humor", labelKey: 'app.humor', fn: 'openHumorWindow', shown: 'humor-box' },
    { id: 'home', label: 'home', labelKey: 'app.home', fn: 'openHomeWindow' },
    { id: 'love', label: 'love lapse', labelKey: 'app.love', fn: 'openLoveWindow', shown: 'love-box' },
    { id: 'lists', label: 'my curated lists', labelKey: 'app.lists', fn: 'openListsFolderWindow', shown: 'lists-folder-window' },
    { id: 'music', label: 'music player', labelKey: 'app.music', fn: 'openSoundtrack' },
    { id: 'notes', label: 'reflections', labelKey: 'app.notes', fn: 'openNotesWindow', shown: 'notes-window' },
    { id: 'quotes', label: 'quotes', labelKey: 'app.quotes', fn: 'openQuotesWindow', shown: 'quotes-box' },
    { id: 'sky', label: "today's sky", labelKey: 'app.sky', fn: 'openSkyWindow', shown: 'sky-chart-box' },
    { id: 'tarot', label: "today's tarot", labelKey: 'app.tarot', fn: 'openTarotWindow', shown: 'tarot-box' },
    { id: 'status', label: 'status', labelKey: 'app.status', fn: 'openStatusWindow' },
    { id: 'terminal', label: 'terminal', labelKey: 'app.terminal', fn: 'openTerminalWindow', shown: 'terminal-window' },
    { id: 'todo', label: 'todo', labelKey: 'app.todo', fn: 'openTodoWindow', shown: 'todo-window' },
];

/** Apps whose window function takes an item id (a list or a lists folder). */
const TAKES_ITEM = new Set(['list', 'lists']);

/**
 * Opens an app, or does nothing when its window is already showing. Item-taking apps still
 * receive the item so they can navigate within an already-open app. Returns false for unknown apps.
 */
export function openApp(id, item, { win = window, doc = document } = {}) {
    const app = APPS.find((entry) => entry.id === id);
    const fn = app && win[app.fn];
    if (typeof fn !== 'function') return false;
    const takesItem = item !== undefined && TAKES_ITEM.has(id);
    if (app.shown) {
        const element = doc.getElementById(app.shown);
        // A panel still fading out (data-closing / is-closing) counts as closed, so it opens again.
        const closing = element && (element.dataset.closing === 'true' || element.classList.contains('is-closing'));
        if (element && !closing && win.getComputedStyle(element).display !== 'none' && !takesItem) return true;
    }
    if (takesItem) fn(item);
    else fn();
    return true;
}
