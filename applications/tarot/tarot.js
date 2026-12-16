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

/** The small line under the card name: "major arcana · xvii" or "cups · water". */
export function cardKind(card, locale = 'en') {
    if (card.arcana === 'major') {
        const label = locale === 'ja' ? '大アルカナ' : 'major arcana';
        return `${label} · ${toRoman(card.number)}`;
    }
    const suit = SUITS[card.suit];
    return `${suit[locale] || suit.en} · ${suit.element[locale] || suit.element.en}`;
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
        set('tarot-kind', cardKind(card, locale));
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
            box.classList.remove('is-closing');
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
