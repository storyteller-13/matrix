import { TAROT_DECK, SUITS } from './tarot-data.js';
import { renderCardFace, renderCardBack, toRoman } from './tarot-card.js';

/**
 * Today's tarot – one card a day from the full deck, the same for every visitor on the same date.
 * Opens from the menu ("the daily sublime") and the card in the top-right tray; closed on load.
 * The card flips over when the panel opens; clicking it turns it over again.
 * Cards are always read upright: the reading is the card's pros and cons, not a reversed meaning.
 */

/** How long the close animation runs before the box is hidden. Matches tarot.css. */
const CLOSE_MS = 250;

/** The visitor's calendar date as YYYY-MM-DD. */
export function localDateString(date = new Date()) {
    const pad = (n) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** FNV-1a, 32 bit: a small stable hash, so a date always draws the same card. */
export function hashString(text) {
    let hash = 0x811c9dc5;
    for (let i = 0; i < text.length; i += 1) {
        hash ^= text.charCodeAt(i);
        hash = Math.imul(hash, 0x01000193) >>> 0;
    }
    return hash >>> 0;
}

/** Today's card for a YYYY-MM-DD date: `{ card }`, always upright. */
export function drawForDate(dateString, deck = TAROT_DECK) {
    const hash = hashString(`tarot:${dateString}`);
    return { card: deck[hash % deck.length] };
}

/** Fills a list with one item per entry. */
function fillList(id, items) {
    const list = document.getElementById(id);
    if (!list) return;
    list.replaceChildren(...items.map((item) => {
        const li = document.createElement('li');
        li.textContent = item;
        return li;
    }));
}

const currentLocale = () => (window.I18n?.locale === 'ja' ? 'ja' : 'en');
const t = (key, fallback) => (window.I18n ? window.I18n.t(key) : fallback);

/** The small line under the card name: "major arcana · iv · ♈︎" or "water" (the suit is already in the name). */
export function cardKind(card, locale = 'en') {
    if (card.arcana === 'major') {
        const label = locale === 'ja' ? '大アルカナ' : 'major arcana';
        const sign = card.sign ? ` · ${card.sign.glyph}` : '';
        return `${label} · ${toRoman(card.number)}${sign}`;
    }
    const { element } = SUITS[card.suit];
    return element[locale] || element.en;
}

/** Alchemical element triangles in a 16×16 box: fire and air point up, water and earth down; air and earth are crossed. */
const ELEMENT_PATHS = {
    fire: 'M8 2 L14.5 13.5 H1.5 Z',
    air: 'M8 2 L14.5 13.5 H1.5 Z M3.6 9.5 H12.4',
    water: 'M8 14 L14.5 2.5 H1.5 Z',
    earth: 'M8 14 L14.5 2.5 H1.5 Z M3.6 6.5 H12.4',
};

/** The element's triangle as an inline svg, drawn in the text colour. */
export function elementSymbol(element) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'tarot-element');
    svg.setAttribute('viewBox', '0 0 16 16');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', ELEMENT_PATHS[element]);
    svg.append(path);
    return svg;
}

/** Fills the kind line: the element's triangle before its name for a minor, the sign glyph (named on hover) for a major. */
function renderKind(el, card, locale) {
    const text = cardKind(card, locale);
    if (card.arcana === 'minor') {
        el.replaceChildren(elementSymbol(SUITS[card.suit].element.en), document.createTextNode(` ${text}`));
        el.removeAttribute('title');
        return;
    }
    if (!card.sign) {
        el.textContent = text;
        el.removeAttribute('title');
        return;
    }
    // The glyph gets its own span and a symbol font, so browsers don't swap in a colour emoji.
    const glyph = document.createElement('span');
    glyph.className = 'tarot-sign';
    glyph.textContent = card.sign.glyph;
    el.replaceChildren(document.createTextNode(text.slice(0, -card.sign.glyph.length)), glyph);
    el.title = card.sign[locale] || card.sign.en;
}

class TarotPanel {
    constructor({ now = () => new Date() } = {}) {
        this.now = now;
        this.closeTimer = null;
        this.flipTimer = null;
        this.draw = null;
        this.init();
    }

    init() {
        document.getElementById('tarot-box-close')?.addEventListener('click', () => this.hideBox());
        this.getCard()?.addEventListener('click', () => this.flip());
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isOpen()) this.hideBox();
        });
        document.addEventListener('localechange', () => { if (this.draw) this.render(); });
    }

    getBox() {
        return document.getElementById('tarot-box');
    }

    getCard() {
        return document.getElementById('tarot-card');
    }

    isOpen() {
        const box = this.getBox();
        return Boolean(box) && box.style.display !== 'none' && !box.classList.contains('is-closing');
    }

    /** Draws today's card (again, if the date changed while the page stayed open) and fills the panel. */
    render() {
        const box = this.getBox();
        if (!box) return;
        this.draw = drawForDate(localDateString(this.now()));
        const { card } = this.draw;
        const locale = currentLocale();
        const set = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text; };

        const face = document.getElementById('tarot-card-face');
        const back = document.getElementById('tarot-card-back');
        if (face) face.innerHTML = renderCardFace(card, { locale });
        if (back && !back.firstChild) back.innerHTML = renderCardBack();

        const name = card.name[locale] || card.name.en;
        set('tarot-name', name);
        const kind = document.getElementById('tarot-kind');
        if (kind) renderKind(kind, card, locale);
        fillList('tarot-pros', card.pros[locale] || card.pros.en);
        fillList('tarot-cons', card.cons[locale] || card.cons.en);
        document.getElementById('tarot-pros')?.setAttribute('aria-label', t('tarot.pros', 'pros'));
        document.getElementById('tarot-cons')?.setAttribute('aria-label', t('tarot.cons', 'cons'));
        box.dataset.card = card.id;
        const cardEl = this.getCard();
        if (cardEl) {
            cardEl.setAttribute('aria-label', `${name}. ${t('tarot.flipHint', 'turn the card over')}`);
        }
    }

    /** Turns the card over; `faceUp` forces a side. */
    flip(faceUp) {
        const cardEl = this.getCard();
        if (!cardEl) return;
        const up = faceUp ?? !cardEl.classList.contains('is-face-up');
        cardEl.classList.toggle('is-face-up', up);
        cardEl.setAttribute('aria-pressed', up ? 'false' : 'true');
    }

    showBox() {
        const box = this.getBox();
        if (!box) return;
        clearTimeout(this.closeTimer);
        clearTimeout(this.flipTimer);
        this.render();
        box.classList.remove('is-closing');
        box.style.display = 'block';
        // Matrix mode hides today's panels unless they carry matrix-open; the menu click adds it, but the
        // terminal, command palette and deep links call the opener directly, so add it here too (as sky does).
        if (document.documentElement.classList.contains('matrix-theme')) box.classList.add('matrix-open');
        // Start face down, then turn the card over once the panel has popped in.
        this.flip(false);
        this.flipTimer = setTimeout(() => this.flip(true), 350);
    }

    hideBox() {
        const box = this.getBox();
        if (!box) return;
        clearTimeout(this.flipTimer);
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

window.TarotPanelClass = TarotPanel;

const initTarot = () => { window.TarotPanel = new TarotPanel(); };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initTarot);
else initTarot();

window.openTarotWindow = () => window.TarotPanel?.toggleVisibility();
