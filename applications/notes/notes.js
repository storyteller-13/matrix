/**
 * Notes Application Module
 * Self-contained notes application for creating and managing notes
 */

// Unread mark: a small outlined envelope. Pink in the normal theme; matrix-theme.css turns it green.
// The empty-folder message draws the same envelope in CSS (.notes-folder-empty::before).
const UNREAD_ENVELOPE = `<svg class="notes-envelope" viewBox="0 0 24 18" width="22" height="17" aria-hidden="true" focusable="false">
    <rect x="2" y="2" width="20" height="14" rx="3" fill="none" stroke="#E879A9" stroke-width="1.6"/>
    <path d="M3.5 4.2 12 10 20.5 4.2" fill="none" stroke="#E879A9" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

class NotesApp extends BaseApp {
    constructor() {
        super({ windowId: 'notes-window', dockItemId: 'notes-dock-item' });
        this.storage = new NotesStorage();
        this.entries = [];
        this.entriesByDate = {};
        this.entriesByFolder = {};
        this.elements = {};
        this.activeLetterEntry = null;
        this.shareResetTimer = null;
        this.syncingFromUrl = false;
        this.init();
    }

    init() {
        super.init();
        if (!this.window) return;
        this.cacheElements();
        this.loadEntries();
        this.setupShareRouting();
        this.render();
        this.updateBadge();
        document.addEventListener('localechange', () => {
            this.render();
            if (this.activeLetterEntry) {
                this.populateLetterContent(this.activeLetterEntry);
                this.resetShareButton();
            }
        });
        this.openNoteFromUrl();
    }

    cacheElements() {
        this.elements.notesFooter = document.getElementById('notes-footer');
        this.elements.notesCount = document.getElementById('notes-count');
        this.elements.badge = document.getElementById('notes-count-badge');
        this.elements.menuCount = document.getElementById('notes-menu-count');
        this.elements.shareButton = document.getElementById('letter-share');
    }

    setupShareRouting() {
        window.addEventListener('popstate', () => this.openNoteFromUrl());

        const letterWindow = document.getElementById('notes-letter-window');
        if (letterWindow) {
            // The window manager fires "windowclose" for every close (close button, Enter on it, Escape).
            const onClose = () => {
                this.activeLetterEntry = null;
                this.clearNoteFromUrl();
                this.resetShareButton();
            };
            letterWindow.addEventListener('click', (e) => {
                if (e.target.closest('.control.close')) onClose();
            }, true);
            letterWindow.addEventListener('windowclose', onClose);
        }

        const { shareButton } = this.elements;
        if (shareButton) {
            shareButton.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.copyShareUrl();
            });
        }
    }

    getNoteIdFromUrl() {
        try {
            return new URLSearchParams(window.location.search).get('note');
        } catch {
            return null;
        }
    }

    findEntryByShareId(shareId) {
        if (!shareId) return null;
        const needle = String(shareId).toLowerCase();
        return this.entries.find(entry => String(entry.id).toLowerCase() === needle) || null;
    }

    getShareUrl(entry) {
        const url = new URL(window.location.href);
        url.searchParams.set('note', entry.id);
        return url.toString();
    }

    setNoteInUrl(entry) {
        if (this.syncingFromUrl) return;
        try {
            const url = new URL(window.location.href);
            const nextId = entry?.id || null;
            const currentId = url.searchParams.get('note');
            if (nextId) {
                if (currentId === nextId) return;
                url.searchParams.set('note', nextId);
            } else {
                if (!currentId) return;
                url.searchParams.delete('note');
            }
            history.replaceState(null, '', url);
        } catch {
            // Ignore URL update failures in non-browser test hosts
        }
    }

    clearNoteFromUrl() {
        this.setNoteInUrl(null);
    }

    openNoteFromUrl() {
        const shareId = this.getNoteIdFromUrl();
        if (!shareId) {
            return;
        }
        const entry = this.findEntryByShareId(shareId);
        if (!entry) return;
        if (this.activeLetterEntry && this.activeLetterEntry.id === entry.id) return;

        this.syncingFromUrl = true;
        try {
            this.openLetterWindow(entry);
        } finally {
            this.syncingFromUrl = false;
        }
    }

    async copyShareUrl() {
        if (!this.activeLetterEntry) return;
        const shareUrl = this.getShareUrl(this.activeLetterEntry);
        let copied = false;

        try {
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(shareUrl);
                copied = true;
            }
        } catch {
            copied = false;
        }

        if (!copied) {
            copied = this.copyShareUrlFallback(shareUrl);
        }
        if (copied) {
            this.showShareCopied();
        }
    }

    copyShareUrlFallback(text) {
        try {
            const input = document.createElement('textarea');
            input.value = text;
            input.setAttribute('readonly', '');
            input.style.position = 'fixed';
            input.style.opacity = '0';
            document.body.appendChild(input);
            input.select();
            const ok = document.execCommand('copy');
            document.body.removeChild(input);
            return ok;
        } catch {
            return false;
        }
    }

    showShareCopied() {
        const { shareButton } = this.elements;
        if (!shareButton) return;
        const label = shareButton.querySelector('.letter-share-label');
        const copied = this.i18nLabel('notes.shareCopied', 'copied');
        shareButton.classList.add('copied');
        if (label) label.textContent = copied;
        shareButton.setAttribute('title', copied);
        shareButton.setAttribute('aria-label', copied);
        clearTimeout(this.shareResetTimer);
        this.shareResetTimer = setTimeout(() => this.resetShareButton(), 1600);
    }

    resetShareButton() {
        const { shareButton } = this.elements;
        if (!shareButton) return;
        const label = shareButton.querySelector('.letter-share-label');
        const share = this.i18nLabel('notes.share', 'share');
        shareButton.classList.remove('copied');
        if (label) label.textContent = share;
        shareButton.setAttribute('title', share);
        shareButton.setAttribute('aria-label', share);
    }

    loadEntries() {
        // Always load default entries (cache is disabled)
        this.entries = this.storage.load();

        // Sort by date, newest first
        this.sortEntries();
    }

    sortEntries() {
        this.entries.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    open() {
        super.open();
        this.render();
    }

    render() {
        const entriesList = document.getElementById('notes-entries-list');
        if (!entriesList) return;

        const count = this.entries.length;
        const { notesFooter, notesCount } = this.elements;

        if (notesCount) {
            const key = count === 1 ? 'notes.entry' : 'notes.entries';
            notesCount.textContent = window.I18n
                ? window.I18n.t(key, { count })
                : `${count} ${count === 1 ? 'entry' : 'entries'}`;
        }
        if (notesFooter) {
            notesFooter.style.display = count > 0 ? 'flex' : 'none';
        }

        if (this.entries.length === 0) {
            this.renderEmptyState(entriesList);
            this.updateBadge();
            return;
        }

        this.groupEntriesByDate();
        const folders = this.getFolderNames().map((folder) => {
            const entriesByDate = this.entriesByFolder[folder] || {};
            const count = Object.values(entriesByDate).flat().length;
            const items = count > 0
                ? this.renderDateItems(this.getSortedDates(entriesByDate), entriesByDate, folder)
                : `<div class="notes-folder-empty">${window.I18n ? window.I18n.t('notes.empty') : 'no entries yet'}</div>`;
            const archived = this.isArchivedFolder(folder);
            return `
            <details class="notes-folder${archived ? ' notes-folder--archived' : ''}" data-folder="${this.escapeHtml(folder)}">
                <summary class="notes-folder-title" data-count="${count}">${this.renderFolderTitle(this.getFolderTitle(folder))}</summary>
                ${items}
            </details>
        `;
        }).join('');
        entriesList.innerHTML = `${this.renderDateItems(this.getSortedDates())}${folders}`;
        this.attachDateItemListeners(entriesList);
        this.updateBadge();
    }

    /** Declared folders first (they show even when empty), then any other folder a note names. */
    getFolderNames() {
        const declared = typeof this.storage.getFolders === 'function' ? this.storage.getFolders() : [];
        return [...new Set([...declared, ...Object.keys(this.entriesByFolder)])];
    }

    isArchivedFolder(folder) {
        return typeof this.storage.getArchivedFolders === 'function' && this.storage.getArchivedFolders().includes(folder);
    }

    getFolderTitle(folder) {
        return typeof this.storage.getFolderTitle === 'function' ? this.storage.getFolderTitle(folder) : folder;
    }

    /** A leading year gets its own span so it can be colored apart from the rest of the title. */
    renderFolderTitle(title) {
        const match = String(title).match(/^(\d{4})(\s+)([\s\S]*)$/);
        if (!match) return `<span class="notes-folder-name">${this.escapeHtml(title)}</span>`;
        const [, year, space, rest] = match;
        return `<span class="notes-folder-name"><span class="notes-folder-year">${year}</span>${space}${this.escapeHtml(rest)}</span>`;
    }

    renderEmptyState(container) {
        container.innerHTML = `
            <div class="notes-empty">
                <div class="empty-icon">📔</div>
                <div class="empty-text">${window.I18n ? window.I18n.t('notes.empty') : 'no entries yet'}</div>
            </div>
        `;
    }

    groupEntriesByDate() {
        this.entriesByDate = {};
        this.entriesByFolder = {};
        this.entries.forEach(entry => {
            const dateKey = this.storage.getDateKey(entry.createdAt);
            const entriesByDate = entry.folder
                ? (this.entriesByFolder[entry.folder] ||= {})
                : this.entriesByDate;
            if (!entriesByDate[dateKey]) {
                entriesByDate[dateKey] = [];
            }
            entriesByDate[dateKey].push(entry);
        });
    }

    getSortedDates(entriesByDate = this.entriesByDate) {
        // Keys are YYYY-MM-DD, so string order lists the notes ascending: oldest date first
        return Object.keys(entriesByDate).sort((a, b) => a.localeCompare(b));
    }

    renderDateItems(sortedDates, entriesByDate = this.entriesByDate, folder = null) {
        return sortedDates.map((dateKey) => {
            const dateEntries = entriesByDate[dateKey];
            const firstEntry = dateEntries[0];
            const date = this.storage.formatDate(firstEntry.createdAt);
            const title = this.localizeEntry(firstEntry).title || '';
            const isRead = dateEntries.some(entry => entry.read === true);

            // Show '✓' if read, otherwise a small envelope
            const indicator = isRead ? '✓' : UNREAD_ENVELOPE;

            return `
                <div class="notes-date-item ${isRead ? 'read' : ''}" data-date-key="${dateKey}"${folder ? ` data-folder="${this.escapeHtml(folder)}"` : ''} data-note-id="${this.escapeHtml(firstEntry.id)}">
                    <div class="notes-read-indicator">${indicator}</div>
                    <span class="notes-date-text">${this.escapeHtml(date)}</span>
                    ${title ? `<span class="notes-date-title">${this.escapeHtml(title)}</span>` : ''}
                </div>
            `;
        }).join('');
    }

    attachDateItemListeners(container) {
        container.querySelectorAll('.notes-date-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.stopPropagation();
                const dateKey = item.getAttribute('data-date-key');
                const folder = item.getAttribute('data-folder');
                const entriesByDate = folder ? this.entriesByFolder[folder] : this.entriesByDate;
                const dateEntries = entriesByDate?.[dateKey];
                if (dateEntries && dateEntries.length > 0) {
                    this.openLetterWindow(dateEntries[0]);
                }
            });
        });
    }

    openLetterWindow(entry) {
        const letterWindow = document.getElementById('notes-letter-window');
        if (!letterWindow) return;

        // Mark entry as read
        entry.read = true;
        this.activeLetterEntry = entry;

        // Populate letter content
        this.populateLetterContent(entry);
        this.resetShareButton();
        this.setNoteInUrl(entry);

        // Show letter window
        if (window.WindowManager) {
            this.openLetterWindowWithManager(letterWindow);
        } else {
            this.openLetterWindowFallback(letterWindow);
        }

        // Scroll to top of the letter content
        this.scrollLetterToTop(letterWindow);

        // Re-render to update read status
        this.render();
    }

    localizeEntry(entry) {
        if (!entry) return entry;
        return {
            ...entry,
            title: this.i18nLabel(entry.titleKey, entry.title),
            content: this.i18nLabel(entry.contentKey, entry.content),
        };
    }

    i18nLabel(key, fallback) {
        if (!key || !window.I18n) return fallback || '';
        const translated = window.I18n.t(key);
        return !translated || translated === key ? (fallback || '') : translated;
    }

    populateLetterContent(entry) {
        const localized = this.localizeEntry(entry);
        const date = this.storage.formatDate(localized.createdAt);
        const dateEl = document.getElementById('letter-date');
        const titleEl = document.getElementById('letter-title');
        const contentEl = document.getElementById('letter-content');
        const containerEl = document.querySelector('.letter-container');

        if (dateEl) dateEl.textContent = date;
        if (titleEl) titleEl.textContent = localized.title || '';
        if (contentEl) {
            this.currentAsciiArt = entry.asciiArt === true;
            contentEl.innerHTML = this.formatContent(localized.content || '');
            contentEl.classList.toggle('letter-content--italic', entry.italic === true);
        }
        if (containerEl) {
            containerEl.classList.toggle('letter-container--ascii', entry.asciiArt === true);
        }
    }

    openLetterWindowWithManager(letterWindow) {
        window.WindowManager.open(letterWindow, null);
        // Explicitly bring to front multiple times to ensure it's above all windows
        requestAnimationFrame(() => {
            window.WindowManager.bringToFront(letterWindow);
            setTimeout(() => {
                window.WindowManager.bringToFront(letterWindow);
            }, 50);
        });
    }

    openLetterWindowFallback(letterWindow) {
        letterWindow.style.top = '50%';
        letterWindow.style.left = '50%';
        letterWindow.style.display = 'block';
        letterWindow.style.opacity = '0';
        letterWindow.style.transform = 'translate(-50%, -50%) scale(0.9)';

        void letterWindow.offsetHeight;

        requestAnimationFrame(() => {
            letterWindow.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
            letterWindow.style.opacity = '1';
            letterWindow.style.transform = 'translate(-50%, -50%) scale(1)';
        });

        if (window.bringToFront) {
            window.bringToFront(letterWindow);
        }
    }

    scrollLetterToTop(letterWindow) {
        requestAnimationFrame(() => {
            const windowContent = letterWindow.querySelector('.window-content');
            if (windowContent) {
                windowContent.scrollTop = 0;
            }
        });
    }

    formatContent(content) {
        // Escape first; the «» markers contain no HTML-special characters, so they survive escaping.
        // «i»...«/i» → inline italic (multiline allowed)
        // «a:https://...»words«/a» → link on the words (http/https only)
        // «q»...«/q» → a one-line headline card (the dashed frame needs two lines for a card)
        const processed = this.escapeHtml(content)
            .replace(/\n*«q»([\s\S]*?)«\/q»\n*/g, '<span class="letter-epigraph letter-headline">$1</span>')
            .replace(/«i»([\s\S]*?)«\/i»/g, '<em>$1</em>')
            .replace(/«a:(https?:\/\/[^»\s"<>]+)»([\s\S]*?)«\/a»/g,
                (_, url, text) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${text}</a>`)
            // The page is lowercased by body text-transform; keep the brand names (NULLSTAR, LOGIC-13) in capitals.
            // Tags and bare URLs are skipped so hrefs and addresses stay as written.
            .replace(/(<[^>]+>)|(https?:\/\/[^\s<]+)|\b(?:nullstar|logic-13)\b/gi,
                (match, tag, url) => {
                    if (tag || url) return match;
                    const name = match.toUpperCase();
                    // NULLSTAR also gets the rainbow and the triangle A it wears on nullstar.games (.brand in styles/base.css).
                    if (name === 'NULLSTAR') return '<span class="brand-caps brand">NULLST<span class="brand-a"><span>A</span></span>R</span>';
                    return `<span class="brand-caps">${name}</span>`;
                });
        return this.formatDashedBlocks(processed).replace(/\n/g, '<br>');
    }

    /**
     * Text framed by lines of dashes becomes a styled block: one line is a section heading,
     * a single line starting with "ps:" a postscript (same framing, smaller, not a heading),
     * several lines (a quote and its author) an epigraph card. Surrounding blank lines are
     * dropped since the blocks carry their own spacing. ASCII art notes keep the raw dashes.
     * The line sits in one inner span: the section is a flex row, so a bare line holding a tag
     * (the NULLSTAR brand, a link) would split into side-by-side columns.
     */
    formatDashedBlocks(html) {
        if (this.currentAsciiArt) return html;
        const framed = /\n*^[ \t]*-{3,}[ \t]*\n((?:[ \t]*(?!-{3,})\S[^\n]*\n?){1,4}?)[ \t]*-{3,}[ \t]*$\n*/gm;
        return html.replace(framed, (_, inner) => {
            const lines = inner.split('\n').map((line) => line.trim()).filter(Boolean);
            if (lines.length === 1 && /^p\.?s\.?:/i.test(lines[0])) {
                return `<span class="letter-section letter-ps"><span class="letter-section-text">${lines[0]}</span></span>`;
            }
            if (lines.length === 1) {
                return `<span class="letter-section" role="heading" aria-level="3"><span class="letter-section-text">${lines[0]}</span></span>`;
            }
            return `<span class="letter-epigraph">${lines.join('<br>')}</span>`;
        });
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    updateBadge() {
        const { badge, menuCount } = this.elements;
        const count = this.entries.length;
        const text = count > 99 ? '99+' : count.toString();

        if (badge) {
            if (count > 0) {
                badge.textContent = text;
                badge.style.display = 'flex';
            } else {
                badge.style.display = 'none';
            }
        }
        if (menuCount) {
            if (count > 0) {
                menuCount.textContent = text;
                menuCount.style.display = 'flex';
            } else {
                menuCount.style.display = 'none';
            }
        }
    }
}

// Expose class constructor for testing
window.NotesAppClass = NotesApp;

// Initialize when DOM is ready
const initNotesApp = () => {
    window.NotesApp = new NotesApp();
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNotesApp);
} else {
    initNotesApp();
}

// Expose open function globally for onclick handlers
window.openNotesWindow = function() {
    if (window.NotesApp) {
        window.NotesApp.open();
    }
};
