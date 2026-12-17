/**
 * Link previews: the Open Graph / Twitter tags in index.html and the image they point at.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const meta = (attr, name) => html.match(new RegExp(`<meta ${attr}="${name}" content="([^"]*)">`))?.[1];

describe('link previews', () => {
    it('shows a large image card with the same title everywhere', () => {
        expect(meta('name', 'twitter:card')).toBe('summary_large_image');
        expect(meta('property', 'og:title')).toBe("matrix.nullstar.fun - marina von steinkirch's matrix");
        expect(meta('name', 'twitter:title')).toBe(meta('property', 'og:title'));
        expect(meta('property', 'og:image:alt')).toBeTruthy();
        expect(meta('name', 'twitter:image:alt')).toBe(meta('property', 'og:image:alt'));
    });

    it('points og:image and twitter:image at the 1200x630 assets/og-image.png', () => {
        const url = 'https://matrix.nullstar.fun/assets/og-image.png';
        expect(meta('property', 'og:image')).toBe(url);
        expect(meta('name', 'twitter:image')).toBe(url);
        expect(meta('property', 'og:image:width')).toBe('1200');
        expect(meta('property', 'og:image:height')).toBe('630');

        const png = readFileSync(join(root, 'assets/og-image.png'));
        expect(png.subarray(1, 4).toString()).toBe('PNG');
        expect(png.readUInt32BE(16)).toBe(1200);
        expect(png.readUInt32BE(20)).toBe(630);
        expect(png.length).toBeLessThan(300 * 1024);
    });
});
