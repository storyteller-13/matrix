/**
 * About window – render copy, desktop icon, and open helper
 */
import { describe, it, expect, beforeAll, beforeEach, vi } from 'vitest';

const aboutDom = () => `
    <div id="about-window" class="window about-window" style="display: none;">
        <div class="about-name"></div>
        <div class="about-role"></div>
        <div class="about-text"></div>
        <div class="about-disclaimer"></div>
    </div>
    <div id="about-dock-item" class="dock-item"></div>
    <a id="about-desktop-icon" class="desktop-icon"></a>
`;

describe('AboutApp', () => {
    beforeAll(async () => {
        document.body.innerHTML = aboutDom();
        await import('../core/base-app.js');
        await import('../applications/about/about.js');
    });

    beforeEach(() => {
        document.body.innerHTML = aboutDom();
        delete window.WindowManager;
        window.I18n = undefined;
    });

    it('renders about copy into the window', () => {
        new window.AboutAppClass();
        expect(document.querySelector('.about-name').textContent).toMatch(/marina/i);
        // no tags under the name: the sticker row is hidden
        expect(document.querySelector('.about-role').hidden).toBe(true);
        expect(document.querySelector('.about-text').textContent.length).toBeGreaterThan(0);
        expect(window.ABOUT.name).toMatch(/marina/i);
    });
    
    it('re-renders when the locale changes', () => {
        window.I18n = { locale: 'en' };
        new window.AboutAppClass();
        expect(document.querySelector('.about-name').textContent).toMatch(/marina/i);
        window.I18n = { locale: 'ja' };
        document.dispatchEvent(new CustomEvent('localechange', { detail: { locale: 'ja' } }));
        expect(document.querySelector('.about-name').textContent).toMatch(/マリーナ/);
    });

    it('desktop icon click opens the about window', () => {
        const app = new window.AboutAppClass();
        const openSpy = vi.spyOn(app, 'open');
        document.getElementById('about-desktop-icon').dispatchEvent(new MouseEvent('click', { bubbles: true }));
        expect(openSpy).toHaveBeenCalled();
    });

    it('openAboutWindow opens AboutApp when present', () => {
        const app = new window.AboutAppClass();
        window.AboutApp = app;
        const openSpy = vi.spyOn(app, 'open');
        window.openAboutWindow();
        expect(openSpy).toHaveBeenCalled();
    });

    it('openAboutWindow no-ops when AboutApp is missing', () => {
        window.AboutApp = undefined;
        expect(() => window.openAboutWindow()).not.toThrow();
    });

    it('init returns early when the window is missing', () => {
        document.body.innerHTML = '<div id="about-dock-item"></div>';
        const app = new window.AboutAppClass();
        expect(app.window).toBeNull();
    });

    it('setupEventListeners skips desktop icon when it is missing', () => {
        document.body.innerHTML = `
            <div id="about-window" class="window about-window">
                <div class="about-name"></div>
            </div>
            <div id="about-dock-item" class="dock-item"></div>
        `;
        expect(() => new window.AboutAppClass()).not.toThrow();
    });

    it('render skips missing copy nodes', () => {
        document.body.innerHTML = `
            <div id="about-window" class="window about-window"></div>
            <div id="about-dock-item" class="dock-item"></div>
        `;
        expect(() => new window.AboutAppClass()).not.toThrow();
    });

    it('draws NULLSTAR in capitals with the rainbow and the triangle A, as text, in both languages', () => {
        for (const locale of ['en', 'ja']) {
            window.I18n = { locale };
            new window.AboutAppClass();
            const brands = [...document.querySelectorAll('.about-text .brand')];
            expect(brands.length, locale).toBe(1);
            expect(brands[0].textContent).toBe('NULLSTAR');
            expect(brands[0].classList.contains('brand-caps')).toBe(true);
            expect(brands[0].querySelector('.brand-a > span').textContent).toBe('A');
        }
        expect(document.querySelector('.about-text').textContent).toContain('NULLSTAR');
    });

    it('shows each role word as its own sticker', () => {
        const app = new window.AboutAppClass();
        const role = document.querySelector('.about-role');
        app.renderRole(role, 'curious · brave ');
        const chips = [...role.querySelectorAll('.about-role-chip')].map((chip) => chip.textContent);
        expect(role.hidden).toBe(false);
        expect(role.getAttribute('role')).toBe('list');
        expect(chips).toEqual(['curious', 'brave']);
        app.renderRole(role, '');
        expect(role.hidden).toBe(true);
        expect(role.hasAttribute('role')).toBe(false);
        expect(role.childElementCount).toBe(0);
    });

    it('splits the text into paragraphs, keeps every word, and marks the last as the sign-off', () => {
        new window.AboutAppClass();
        const paragraphs = [...document.querySelectorAll('.about-text p')];
        expect(paragraphs.at(-1).classList.contains('about-signoff')).toBe(true);
        expect(paragraphs[0].classList.contains('about-signoff')).toBe(false);
    });

    it('turns link markers into safe links', () => {
        const original = window.ABOUT.text;
        window.ABOUT.text = 'see «a:https://example.com»<b>here</b>«/a» now';
        try {
            new window.AboutAppClass();
            const link = document.querySelector('.about-text a');
            expect(link.href).toBe('https://example.com/');
            expect(link.rel).toBe('noopener noreferrer');
            expect(link.textContent).toBe('<b>here</b>');
            expect(document.querySelector('.about-text b')).toBeNull();
            expect(document.querySelector('.about-text p').classList.contains('about-signoff')).toBe(false);
        } finally {
            window.ABOUT.text = original;
        }
    });
});
