/**
 * core/safe-url.js – only https links/images on expected hosts reach the page
 */
import { describe, it, expect } from 'vitest';
import { safeHttpsUrl, safeImageUrl, safeLinkUrl } from '../core/safe-url.js';

describe('safe upstream urls', () => {
    it('keeps https urls on allowed hosts and subdomains', () => {
        expect(safeImageUrl('https://static.inaturalist.org/photos/1/medium.jpeg')).toBe('https://static.inaturalist.org/photos/1/medium.jpeg');
        expect(safeImageUrl('https://assets.science.nasa.gov/a/b.jpg')).toBe('https://assets.science.nasa.gov/a/b.jpg');
        expect(safeLinkUrl('https://en.wikipedia.org/wiki/Rosa_rugosa')).toBe('https://en.wikipedia.org/wiki/Rosa_rugosa');
        expect(safeLinkUrl('  https://www.inaturalist.org/taxa/1  ')).toBe('https://www.inaturalist.org/taxa/1');
    });

    it('upgrades plain http on an allowed host', () => {
        expect(safeLinkUrl('http://en.wikipedia.org/wiki/Common_sandpiper')).toBe('https://en.wikipedia.org/wiki/Common_sandpiper');
    });

    it.each([
        'javascript:alert(1)',
        'data:image/png;base64,AAAA',
        'https://evil.example/wiki',
        'https://en.wikipedia.org.evil.example/wiki/x',
        'https://notnasa.gov/x.jpg',
        'https://nasa.gov/x.jpg',
        'https://user:pass@en.wikipedia.org/wiki/x',
        'https://en.wikipedia.org:8443/wiki/x',
        'ftp://en.wikipedia.org/x',
        '//en.wikipedia.org/wiki/x',
        'not a url',
        '',
        null,
        undefined,
        42,
        `https://en.wikipedia.org/${'a'.repeat(2100)}`,
    ])('drops %j', (value) => {
        expect(safeLinkUrl(value)).toBeNull();
        expect(safeImageUrl(value)).toBeNull();
    });

    it('keeps image and link hosts apart', () => {
        expect(safeLinkUrl('https://static.inaturalist.org/photos/1/medium.jpeg')).toBeNull();
        expect(safeImageUrl('https://en.wikipedia.org/wiki/x')).toBeNull();
        expect(safeHttpsUrl('https://a.example/x', ['a.example'])).toBe('https://a.example/x');
    });
});
