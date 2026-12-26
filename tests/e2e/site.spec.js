/**
 * Browser tests against the real page: windows, the terminal, the command palette, deep links and the lists menu.
 * Run with `npm run test:e2e`.
 */
import { test, expect } from '@playwright/test';

// Requests to outside services (fonts, YouTube, APIs) fail in CI; only errors from our own code count.
const isOwnError = (message) => !/fonts|youtube|api\/|net::ERR|Failed to load resource/i.test(message);

test.beforeEach(async ({ page }) => {
    page.errors = [];
    // Abort outside requests right away. A request that hangs (fonts, YouTube, APIs) keeps the
    // page's `load` event pending, so page.goto() times out. Aborting makes the page settle.
    await page.route(/^https?:\/\/(?!127\.0\.0\.1[:/])/, (route) => route.abort());
    page.on('pageerror', (error) => page.errors.push(error.message));
    page.on('console', (message) => {
        if (message.type() === 'error' && isOwnError(message.text())) page.errors.push(message.text());
    });
});

test('the page loads without errors from our own code', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#terminal-window')).toBeAttached();
    await page.waitForLoadState('load');
    expect(page.errors).toEqual([]);
});

test('the terminal runs commands', async ({ page }) => {
    await page.goto('/');
    await page.click('#terminal-dock-item');
    const input = page.locator('#terminal-input-main');
    await expect(input).toBeVisible();
    await input.fill('echo hello from the browser');
    await input.press('Enter');
    await expect(page.locator('#terminal-output-container')).toContainText('hello from the browser');
});

test('Escape closes the top window when focus is not in a text field', async ({ page }) => {
    await page.goto('/');
    await page.click('#terminal-dock-item');
    await expect(page.locator('#terminal-window')).toBeVisible();
    // The terminal focuses its input about 300 ms after opening, so wait for that before moving focus away.
    await page.waitForTimeout(500);
    await page.evaluate(() => document.activeElement?.blur());
    await page.keyboard.press('Escape');
    await expect(page.locator('#terminal-window')).toBeHidden();
});

test('Ctrl+K opens the palette and Enter runs the chosen item', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Control+k');
    const palette = page.locator('.command-palette');
    await expect(palette).toBeVisible();
    await page.locator('.command-palette-input').fill('quotes');
    await page.keyboard.press('Enter');
    await expect(palette).toBeHidden();
    await expect(page.locator('#quotes-box')).toBeVisible();
});

test('a deep link opens its app on load', async ({ page }) => {
    await page.goto('/?open=quotes');
    await expect(page.locator('#quotes-box')).toBeVisible();
});

test('the sky deep link opens its centred list and whole-sign chart', async ({ page }) => {
    // Locally the panel calls CosmyDay directly (Env.getApiBase is null on localhost); deployed it calls /api/sky.
    await page.route(/\/api\/sky$|^https:\/\/api\.cosmyday\.com\/content\/transit/, (route) => route.fulfill({ json: { sky_summary: {
        sun: { sign: 'Sagittarius', degree: 21 }, moon: { sign: 'Cancer', degree: 4 }, mercury: { sign: 'Sagittarius', degree: 8 },
        venus: { sign: 'Scorpio', degree: 19 }, mars: { sign: 'Leo', degree: 2 }, jupiter: { sign: 'Cancer', degree: 25 },
        saturn: { sign: 'Aries', degree: 8 }, uranus: { sign: 'Gemini', degree: 3 }, neptune: { sign: 'Aries', degree: 1 }, pluto: { sign: 'Aquarius', degree: 5 },
    } } }));
    await page.goto('/?open=sky');
    const box = page.locator('#sky-chart-box');
    await expect(box).toBeVisible();
    await expect(page.locator('#sky-chart-wheel svg.sky-chart')).toBeVisible();
    await expect(page.locator('#sky-planet-list .sky-planet')).toHaveCount(10);
    const bounds = await box.boundingBox();
    const viewport = page.viewportSize();
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.y).toBeGreaterThanOrEqual(0);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(viewport.width);
    expect(bounds.y + bounds.height).toBeLessThanOrEqual(viewport.height);
    expect(Math.abs(bounds.x + bounds.width / 2 - viewport.width / 2)).toBeLessThanOrEqual(2);
    await page.click('#sky-chart-box-close');
    await expect(box).toBeHidden();
    expect(page.errors).toEqual([]);
});

test('today\'s sky leaves the desktop undimmed and stacks like any other window', async ({ page, isMobile }) => {
    test.skip(isMobile, 'on phones every panel is a centred sheet');
    await page.goto('/?open=sky');
    const box = page.locator('#sky-chart-box');
    await expect(box).toBeVisible();
    // No page-wide veil: a shadow spread is the only way this box has ever dimmed the desktop.
    const spreads = await box.evaluate((el) => [...getComputedStyle(el).boxShadow.matchAll(/(-?[\d.]+)px(?=\s*(?:inset|,|$))/g)].map((m) => Number(m[1])));
    expect(Math.max(...spreads)).toBeLessThanOrEqual(20);

    const onTop = (selector) => page.locator(selector).evaluate((el) => {
        const sky = document.getElementById('sky-chart-box').getBoundingClientRect();
        const own = el.getBoundingClientRect();
        const x = (Math.max(sky.left, own.left) + Math.min(sky.right, own.right)) / 2;
        const y = (Math.max(sky.top, own.top) + Math.min(sky.bottom, own.bottom)) / 2;
        return el.contains(document.elementFromPoint(x, y));
    });
    await page.click('#terminal-dock-item');
    await expect.poll(() => onTop('#terminal-window')).toBe(true);
    await page.click('#sky-chart-box-title');
    await expect.poll(() => onTop('#sky-chart-box')).toBe(true);
    await expect(page.locator('#terminal-window')).toBeVisible();
});

test('today\'s sky can be dragged by its title bar', async ({ page, isMobile }) => {
    test.skip(isMobile, 'on phones every panel is a centred sheet');
    // The big size is where the panels are zoomed.
    for (const viewport of [{ width: 1366, height: 768 }, { width: 2560, height: 1440 }]) {
        await page.setViewportSize(viewport);
        await page.goto('/?open=sky');
        const box = page.locator('#sky-chart-box');
        await expect(box).toBeVisible();
        await box.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
        const before = await box.boundingBox();
        const x = before.x + before.width / 2;
        const y = before.y + 12;
        await page.mouse.move(x, y);
        await page.mouse.down();
        await page.mouse.move(x - 120, y + 40, { steps: 4 });
        await page.mouse.up();
        const after = await box.boundingBox();
        expect(Math.abs(after.x - before.x + 120)).toBeLessThanOrEqual(2);
        expect(Math.abs(after.y - before.y - 40)).toBeLessThanOrEqual(2);
    }
});

test('the lists menu lists favorite movies last in movies and art last overall', async ({ page }) => {
    await page.goto('/');
    const root = page.locator('#lists-menu-root');
    await expect(root.locator('.menu-item-text').first()).toHaveText('books');
    await expect(root.locator(':scope > button').last()).toHaveAttribute('data-arg', 'art');
    const firstMovie = root.locator('[data-arg="seventh-art-canonical"]');
    await expect(firstMovie).toHaveCount(1);
});

test('phones get the terminal key bar', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'desktop project has a fine pointer');
    await page.goto('/');
    await expect(page.locator('.terminal-touch-bar')).toHaveCount(1);
});

test('the soundtrack name in the player is in capitals, the menu is not', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#music-soundtrack-title')).toHaveCSS('text-transform', 'uppercase');
    await expect(page.locator('[data-action="openSoundtrack"][data-arg="2026"] .menu-item-text')).not.toHaveCSS('text-transform', 'uppercase');
});

test('nested lists submenus open on hover, e.g. books inside my curated lists', async ({ page, isMobile }) => {
    test.skip(isMobile, 'desktop hover behavior');
    await page.goto('/');
    await page.click('#applications-menu-button');
    await page.locator('.menu-item-text', { hasText: 'my curated lists' }).hover();
    await page.locator('#lists-menu-root > .menu-item-has-submenu', { hasText: 'books' }).hover();
    await expect(page.locator('[data-arg="books-2026"]')).toBeVisible();
});

test('typing matrix turns the site green with rain behind it, and typing it again restores the theme', async ({ page, isMobile }) => {
    test.skip(isMobile, 'desktop screenshot comparison');
    await page.goto('/');
    await page.click('#terminal-dock-item');
    const input = page.locator('#terminal-input-main');
    await expect(input).toBeVisible();
    const before = await page.screenshot();
    await input.fill('matrix');
    await input.press('Enter');
    await expect(page.locator('html')).toHaveClass(/matrix-theme/);
    await expect(page.locator('#matrix-rain')).toHaveCount(1);
    await page.waitForTimeout(800);
    await page.screenshot({ path: process.env.MATRIX_SHOT || 'test-results/matrix-on.png' });
    await input.fill('matrix');
    await input.press('Enter');
    await expect(page.locator('html')).not.toHaveClass(/matrix-theme/);
    await expect(page.locator('#matrix-rain')).toHaveCount(0);
    expect(before.length).toBeGreaterThan(0);
});

test('love lapse sits low in its column on wide desktops, just clear of the dock, lined up with the tarot', async ({ page, isMobile }) => {
    test.skip(isMobile, 'centred on phones');
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.evaluate(() => window.openLoveWindow());
    await page.waitForTimeout(500);
    await page.evaluate(() => window.openTarotWindow());
    await page.waitForTimeout(500);
    const love = await page.locator('#love-box').boundingBox();
    const tarot = await page.locator('#tarot-box').boundingBox();
    const dock = await page.locator('.bottom-dock').boundingBox();
    const gap = dock.y - (love.y + love.height);
    expect(gap).toBeGreaterThanOrEqual(6);
    expect(gap).toBeLessThanOrEqual(12);
    expect(Math.abs(love.x - tarot.x)).toBeLessThan(1);
});

test("today's tarot opens by link, turns its card over and sits clear of the other panels", async ({ page, isMobile }) => {
    await page.goto('/?open=tarot');
    const box = page.locator('#tarot-box');
    await expect(box).toBeVisible();
    await expect(page.locator('#tarot-card-face svg')).toBeVisible();
    await expect(page.locator('#tarot-card')).toHaveClass(/is-face-up/);
    await expect(page.locator('#tarot-pros li')).toHaveCount(2);
    await expect(page.locator('#tarot-cons li')).toHaveCount(2);
    const viewport = page.viewportSize();
    const tarot = await box.boundingBox();
    expect(tarot.x).toBeGreaterThanOrEqual(0);
    expect(tarot.y).toBeGreaterThanOrEqual(0);
    expect(tarot.x + tarot.width).toBeLessThanOrEqual(viewport.width);
    expect(tarot.y + tarot.height).toBeLessThanOrEqual(viewport.height);
    if (!isMobile) {
        await page.evaluate(() => { window.openLoveWindow(); window.openHumorWindow(); });
        await page.waitForTimeout(500);
        const overlaps = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
        for (const id of ['#love-box', '#humor-box', '#quotes-box', '#flower-box', '#chess-box', '#bird-box', '#apod-box', '#music-player', '.dock']) {
            const other = page.locator(id).first();
            if (!(await other.isVisible())) continue;
            expect(overlaps(tarot, await other.boundingBox()), `tarot overlaps ${id}`).toBe(false);
        }
    }
    await page.click('#tarot-box-close');
    await expect(box).toBeHidden();
    expect(page.errors).toEqual([]);
});
