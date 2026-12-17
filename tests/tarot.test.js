/**
 * Today's tarot – the deck, the daily draw, the card art and the panel (open, flip, close, language)
 */
import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const tarotDom = () => `
    <div id="tarot-box" style="display: none;">
        <button id="tarot-box-close"></button>
        <button id="tarot-card" aria-pressed="false">
            <span id="tarot-card-face"></span>
            <span id="tarot-card-back"></span>
        </button>
        <p id="tarot-name"></p>
        <p id="tarot-kind"></p>
        <ul id="tarot-pros"></ul>
        <ul id="tarot-cons"></ul>
    </div>
`;

const box = () => document.getElementById('tarot-box');
const text = (id) => document.getElementById(id).textContent;

describe("today's tarot", () => {
    let data;
    let art;
    let tarot;

    beforeAll(async () => {
        document.body.innerHTML = tarotDom();
        data = await import('../applications/tarot/tarot-data.js');
        art = await import('../applications/tarot/tarot-card.js');
        tarot = await import('../applications/tarot/tarot.js');
    });

    beforeEach(() => {
        document.body.innerHTML = tarotDom();
        window.I18n = undefined;
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    describe('the deck', () => {
        it('has all 78 cards with unique ids: 22 major arcana and 14 of each suit', () => {
            const deck = data.TAROT_DECK;
            expect(deck).toHaveLength(78);
            expect(new Set(deck.map((c) => c.id)).size).toBe(78);
            expect(deck.filter((c) => c.arcana === 'major')).toHaveLength(22);
            for (const suit of Object.keys(data.SUITS)) {
                expect(deck.filter((c) => c.suit === suit)).toHaveLength(14);
            }
            expect(window.TAROT_DECK).toBe(deck);
        });

        it('names every card and gives two pros and two cons, in english and japanese, with no reversed meanings', () => {
            for (const card of data.TAROT_DECK) {
                expect(card.name.en).toBe(card.name.en.toLowerCase());
                expect(card.name.ja).toBeTruthy();
                for (const side of ['pros', 'cons']) {
                    expect(card[side].en).toHaveLength(2);
                    expect(card[side].ja).toHaveLength(2);
                    for (const item of [...card[side].en, ...card[side].ja]) expect(item.trim()).toBe(item);
                    for (const item of card[side].en) expect(item).toBe(item.toLowerCase());
                }
                expect(card).not.toHaveProperty('reversed');
                expect(card).not.toHaveProperty('upright');
            }
            expect(data.TAROT_DECK[17].name).toEqual({ en: 'the star', ja: '星' });
            expect(data.TAROT_DECK.find((c) => c.id === 'cups-queen').name).toEqual({ en: 'queen of cups', ja: 'カップのクイーン' });
        });
    });

    describe('the daily draw', () => {
        it('formats the local date', () => {
            expect(tarot.localDateString(new Date(2026, 11, 3, 23, 59))).toBe('2026-12-03');
        });

        it('hashes strings stably (fnv-1a)', () => {
            expect(tarot.hashString('')).toBe(0x811c9dc5);
            expect(tarot.hashString('a')).toBe(0xe40c292c);
        });

        it('draws the same card all day and varies across days', () => {
            const a = tarot.drawForDate('2026-12-13');
            expect(tarot.drawForDate('2026-12-13')).toEqual(a);
            const ids = new Set();
            for (let d = 1; d <= 365; d += 1) {
                const date = new Date(Date.UTC(2027, 0, d)).toISOString().slice(0, 10);
                const draw = tarot.drawForDate(date);
                ids.add(draw.card.id);
                expect(draw).not.toHaveProperty('reversed');
            }
            expect(ids.size).toBeGreaterThan(60);
        });

        it('describes the card kind in both languages', () => {
            const star = data.TAROT_DECK[17];
            const cups = data.TAROT_DECK.find((c) => c.id === 'cups-two');
            const fool = data.TAROT_DECK[0];
            expect(tarot.cardKind(star)).toBe('major arcana · xvii · \u2652\uFE0E');
            expect(tarot.cardKind(star, 'ja')).toBe('大アルカナ · xvii · \u2652\uFE0E');
            expect(tarot.cardKind(fool)).toBe('major arcana · 0');
            expect(tarot.cardKind(cups)).toBe('water');
            expect(tarot.cardKind(cups, 'ja')).toBe('水');
        });

        it('gives the twelve zodiac majors their sign', () => {
            const signs = data.TAROT_DECK.filter((c) => c.sign).map((c) => [c.number, c.sign.en]);
            expect(signs).toEqual([[4, 'aries'], [5, 'taurus'], [6, 'gemini'], [7, 'cancer'], [8, 'leo'], [9, 'virgo'],
                [11, 'libra'], [13, 'scorpio'], [14, 'sagittarius'], [15, 'capricorn'], [17, 'aquarius'], [18, 'pisces']]);
            expect(data.TAROT_DECK.filter((c) => c.arcana === 'minor' && c.sign)).toEqual([]);
        });

        it('draws a triangle per element, crossed for air and earth', () => {
            const paths = ['fire', 'water', 'air', 'earth'].map((e) => tarot.elementSymbol(e).querySelector('path').getAttribute('d'));
            expect(new Set(paths).size).toBe(4);
            expect(paths[2]).toContain(paths[0]);
            expect(paths[3]).toContain(paths[1]);
        });
    });

    describe('the card art', () => {
        it('draws every card face as an svg with its own gradients and name', () => {
            for (const card of data.TAROT_DECK) {
                const svg = art.renderCardFace(card);
                expect(svg).toContain('<svg');
                expect(svg).toContain(`id="tarot-bg-${card.id}"`);
                expect(svg).toContain(`>${card.name.en}</text>`);
            }
            expect(art.renderCardFace(data.TAROT_DECK[0], { locale: 'ja' })).toContain('愚者');
            expect(art.renderCardBack()).toContain('tarot-back-svg');
            expect(art.renderCardBack()).toContain('tc-face');
            // Every path in the art is plain numbers (a string coordinate once glued two numbers together).
            for (const svg of [art.renderCardBack(), ...data.TAROT_DECK.map((c) => art.renderCardFace(c))]) {
                for (const [, d] of svg.matchAll(/ d="([^"]*)"/g)) expect(d).not.toMatch(/\d\.\d+\.\d/);
            }
            expect(art.renderCardFace(data.TAROT_DECK.find((c) => c.id === 'pentacles-queen'))).toContain('textLength="64"');
            expect(art.renderCardFace(data.TAROT_DECK[19])).not.toContain('textLength');
        });

        it('numbers majors in roman and minors by rank', () => {
            const byId = (id) => data.TAROT_DECK.find((c) => c.id === id);
            expect(art.toRoman(0)).toBe('0');
            expect(art.toRoman(21)).toBe('xxi');
            expect(art.toRoman(99)).toBe('99');
            expect(art.cardNumeral(byId('major-12'))).toBe('xii');
            expect(art.cardNumeral(byId('wands-ace'))).toBe('a');
            expect(art.cardNumeral(byId('swords-seven'))).toBe('7');
            expect(['page', 'knight', 'queen', 'king'].map((r) => art.cardNumeral(byId(`pentacles-${r}`)))).toEqual(['p', 'kn', 'q', 'k']);
        });

        it('escapes text it prints', () => {
            const svg = art.renderCardFace({ id: 'x', arcana: 'major', number: 99, name: { en: '<b>&' } });
            expect(svg).toContain('&lt;b&gt;&amp;');
            expect(svg).not.toContain('<b>');
        });
    });

    describe('the panel', () => {
        const fixed = () => new Date(2026, 11, 13, 9, 0);

        it('in matrix mode, opening it directly marks it matrix-open, closing clears it', () => {
            vi.useFakeTimers();
            const panel = new window.TarotPanelClass({ now: fixed });
            document.documentElement.classList.add('matrix-theme');
            panel.showBox();
            expect(box().classList.contains('matrix-open')).toBe(true);
            panel.hideBox();
            vi.runAllTimers();
            expect(box().classList.contains('matrix-open')).toBe(false);
            document.documentElement.classList.remove('matrix-theme');
        });

        it('starts hidden, opens with today\'s card, then turns it face up', () => {
            vi.useFakeTimers();
            const panel = new window.TarotPanelClass({ now: fixed });
            expect(box().style.display).toBe('none');
            panel.showBox();
            const { card } = tarot.drawForDate('2026-12-13');
            const items = (id) => [...document.querySelectorAll(`#${id} li`)].map((li) => li.textContent);
            expect(box().style.display).toBe('block');
            expect(box().dataset.card).toBe(card.id);
            expect(box().classList.contains('is-reversed')).toBe(false);
            expect(text('tarot-name')).toBe(card.name.en);
            expect(items('tarot-pros')).toEqual(card.pros.en);
            expect(items('tarot-cons')).toEqual(card.cons.en);
            expect(document.getElementById('tarot-pros').getAttribute('aria-label')).toBe('pros');
            expect(document.getElementById('tarot-cons').getAttribute('aria-label')).toBe('cons');
            expect(document.querySelector('#tarot-card-face svg')).not.toBeNull();
            expect(document.querySelector('#tarot-card-back svg')).not.toBeNull();
            const cardEl = document.getElementById('tarot-card');
            expect(cardEl.classList.contains('is-face-up')).toBe(false);
            vi.advanceTimersByTime(400);
            expect(cardEl.classList.contains('is-face-up')).toBe(true);
            expect(cardEl.getAttribute('aria-label')).toContain(card.name.en);
            expect(cardEl.getAttribute('aria-label')).not.toMatch(/upright|reversed/);
        });

        it('flips the card on click', () => {
            const panel = new window.TarotPanelClass({ now: fixed });
            panel.render();
            const cardEl = document.getElementById('tarot-card');
            cardEl.click();
            expect(cardEl.classList.contains('is-face-up')).toBe(true);
            expect(cardEl.getAttribute('aria-pressed')).toBe('false');
            cardEl.click();
            expect(cardEl.classList.contains('is-face-up')).toBe(false);
            expect(cardEl.getAttribute('aria-pressed')).toBe('true');
        });

        it('closes with the button or Escape, and toggles', () => {
            vi.useFakeTimers();
            const panel = new window.TarotPanelClass({ now: fixed });
            panel.showBox();
            document.getElementById('tarot-box-close').click();
            expect(box().classList.contains('is-closing')).toBe(true);
            vi.advanceTimersByTime(250);
            expect(box().style.display).toBe('none');

            panel.toggleVisibility();
            expect(panel.isOpen()).toBe(true);
            document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
            vi.advanceTimersByTime(250);
            expect(panel.isOpen()).toBe(false);
            panel.toggleVisibility();
            panel.toggleVisibility();
            vi.advanceTimersByTime(250);
            expect(box().style.display).toBe('none');
        });

        it('rewrites the reading in japanese when the language changes', () => {
            const panel = new window.TarotPanelClass({ now: fixed });
            panel.render();
            window.I18n = { locale: 'ja', t: (key) => ({ 'tarot.pros': '長所', 'tarot.cons': '短所' }[key] ?? key) };
            document.dispatchEvent(new CustomEvent('localechange', { detail: { locale: 'ja' } }));
            const { card } = tarot.drawForDate('2026-12-13');
            expect(text('tarot-name')).toBe(card.name.ja);
            expect(document.querySelector('#tarot-pros li').textContent).toBe(card.pros.ja[0]);
            expect(document.querySelector('#tarot-cons li').textContent).toBe(card.cons.ja[0]);
            expect(document.getElementById('tarot-pros').getAttribute('aria-label')).toBe('長所');
            expect(document.getElementById('tarot-cons').getAttribute('aria-label')).toBe('短所');
        });

        it('shows the element triangle for a minor and the sign for a zodiac major', () => {
            const dateFor = (test) => {
                for (let d = 1; d < 3000; d += 1) {
                    const date = new Date(2026, 0, d);
                    if (test(tarot.drawForDate(tarot.localDateString(date)).card)) return date;
                }
                throw new Error('no date draws such a card');
            };
            const kind = document.getElementById('tarot-kind');

            const minorDay = dateFor((c) => c.suit === 'pentacles');
            new window.TarotPanelClass({ now: () => minorDay }).render();
            expect(kind.textContent).toBe(' earth');
            expect(kind.querySelector('svg.tarot-element path').getAttribute('d')).toContain('M3.6 6.5');
            expect(kind.hasAttribute('title')).toBe(false);

            const signDay = dateFor((c) => c.sign);
            const signCard = tarot.drawForDate(tarot.localDateString(signDay)).card;
            new window.TarotPanelClass({ now: () => signDay }).render();
            expect(kind.textContent).toContain(signCard.sign.glyph);
            expect(kind.querySelector('.tarot-sign').textContent).toBe(signCard.sign.glyph);
            expect(kind.querySelector('svg')).toBeNull();
            expect(kind.title).toBe(signCard.sign.en);

            const plainDay = dateFor((c) => c.arcana === 'major' && !c.sign);
            new window.TarotPanelClass({ now: () => plainDay }).render();
            expect(kind.hasAttribute('title')).toBe(false);
        });

        it('does nothing without its markup', () => {
            document.body.innerHTML = '';
            const panel = new window.TarotPanelClass();
            expect(() => { panel.showBox(); panel.hideBox(); panel.render(); panel.flip(); }).not.toThrow();
            expect(panel.isOpen()).toBe(false);
        });

        it('openTarotWindow toggles the panel and no-ops when it is missing', () => {
            const panel = new window.TarotPanelClass({ now: fixed });
            window.TarotPanel = panel;
            const spy = vi.spyOn(panel, 'toggleVisibility');
            window.openTarotWindow();
            expect(spy).toHaveBeenCalled();
            window.TarotPanel = undefined;
            expect(() => window.openTarotWindow()).not.toThrow();
        });
    });

    it('opens from the daily sublime menu right after today\'s sky, from the tray and by name', () => {
        const html = readFileSync(join(root, 'index.html'), 'utf8');
        const sky = html.indexOf('data-action="openSkyWindow"');
        const menuItem = html.indexOf('data-action="openTarotWindow"');
        expect(sky).toBeGreaterThan(-1);
        expect(menuItem).toBeGreaterThan(sky);
        expect(html.slice(sky, menuItem).match(/<button/g)).toHaveLength(1);
        expect(html).toMatch(/id="tarot-icon-tray"[^>]*data-action="openTarotWindow"/);
        expect(html).toContain('href="styles/tarot.css"');
        const catalog = readFileSync(join(root, 'core/app-catalog.js'), 'utf8');
        expect(catalog).toMatch(/id: 'tarot'.*fn: 'openTarotWindow'/);
    });
});
