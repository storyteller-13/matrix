/**
 * Today's humor proxy (xkcd) – the latest comic, validation of upstream data, and failures.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import handler, {
    normalizeComic,
    comicImageUrl,
    comicDate,
    cleanText,
    fixMojibake,
} from '../api/xkcd.js';

function mockRes() {
    return {
        headers: {},
        statusCode: 200,
        body: undefined,
        setHeader(key, value) { this.headers[key] = value; return this; },
        status(code) { this.statusCode = code; return this; },
        json(data) { this.body = data; return this; },
        end() { return this; },
    };
}

const ok = (body) => ({ ok: true, status: 200, statusText: 'OK', json: async () => body });

const LATEST = 3336;
const raw = (num, extra = {}) => ({
    num,
    title: 'Ten Thousand',
    safe_title: 'Ten Thousand',
    alt: "Saying 'what kind of an idiot doesn't know' is boring.",
    img: 'https://imgs.xkcd.com/comics/ten_thousand.png',
    year: '2012',
    month: '4',
    day: '25',
    link: '',
    news: '',
    transcript: '',
    ...extra,
});

describe('api/xkcd', () => {
    beforeEach(() => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
    });

    it('handles OPTIONS preflight and rejects non-GET methods', async () => {
        const pre = mockRes();
        await handler({ method: 'OPTIONS', query: {} }, pre);
        expect(pre.statusCode).toBe(200);
        expect(pre.headers['Access-Control-Allow-Methods']).toContain('GET');

        const post = mockRes();
        await handler({ method: 'POST', query: {} }, post);
        expect(post.statusCode).toBe(405);
    });

    it('returns the latest comic in one request, normalised and edge-cached', async () => {
        const fetchMock = vi.fn().mockResolvedValue(ok(raw(LATEST)));
        vi.stubGlobal('fetch', fetchMock);

        const res = mockRes();
        await handler({ method: 'GET', query: {} }, res);

        expect(res.statusCode).toBe(200);
        expect(fetchMock).toHaveBeenCalledTimes(1);
        expect(fetchMock.mock.calls[0][0]).toBe('https://xkcd.com/info.0.json');
        expect(fetchMock.mock.calls[0][1].headers['User-Agent']).toContain('matrix.nullstar.fun');
        expect(res.body).toEqual({
            num: LATEST,
            title: 'Ten Thousand',
            safe_title: 'Ten Thousand',
            alt: "Saying 'what kind of an idiot doesn't know' is boring.",
            img: 'https://imgs.xkcd.com/comics/ten_thousand.png',
            date: '2012-04-25',
            url: `https://xkcd.com/${LATEST}/`,
        });
        expect(res.headers['Cache-Control']).toContain('s-maxage=');
        expect(res.headers['Access-Control-Allow-Origin']).toBe('*');
    });

    it('accepts no query parameters (a date no longer picks a comic)', async () => {
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue(ok(raw(LATEST))));
        const res = mockRes();
        await handler({ method: 'GET', query: { date: '2026-12-13' } }, res);
        expect(res.statusCode).toBe(400);
        expect(res.headers['Cache-Control']).toBeUndefined();
    });

    it('answers a generic 500 when xkcd fails or sends an unusable latest comic', async () => {
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 503, statusText: 'Unavailable' }));
        const down = mockRes();
        await handler({ method: 'GET', query: {} }, down);
        expect(down.statusCode).toBe(500);
        expect(down.body).toEqual({ error: 'failed to fetch xkcd', message: 'an unexpected error occurred' });

        for (const latest of [{ num: 'lots' }, raw(LATEST, { img: 'https://evil.example.com/x.png' })]) {
            vi.stubGlobal('fetch', vi.fn().mockResolvedValue(ok(latest)));
            const bad = mockRes();
            await handler({ method: 'GET', query: {} }, bad);
            expect(bad.statusCode).toBe(500);
            expect(bad.headers['Cache-Control']).toBeUndefined();
        }

        vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('reset')));
        const reset = mockRes();
        await handler({ method: 'GET', query: {} }, reset);
        expect(reset.statusCode).toBe(500);
        expect(console.error).toHaveBeenCalled();
    });
});

describe('upstream validation', () => {
    it('keeps only https image URLs on imgs.xkcd.com (upgrading http)', () => {
        expect(comicImageUrl('https://imgs.xkcd.com/comics/a.png')).toBe('https://imgs.xkcd.com/comics/a.png');
        expect(comicImageUrl(' http://imgs.xkcd.com/comics/b.jpg ')).toBe('https://imgs.xkcd.com/comics/b.jpg');
        expect(comicImageUrl('https://imgs.xkcd.com.evil.com/comics/a.png')).toBeNull();
        expect(comicImageUrl('https://evil.com/imgs.xkcd.com/a.png')).toBeNull();
        expect(comicImageUrl('https://user:pw@imgs.xkcd.com/comics/a.png')).toBeNull();
        expect(comicImageUrl('https://imgs.xkcd.com:8443/comics/a.png')).toBeNull();
        expect(comicImageUrl('javascript:alert(1)')).toBeNull();
        expect(comicImageUrl('data:image/png;base64,AAAA')).toBeNull();
        expect(comicImageUrl('ftp://imgs.xkcd.com/comics/a.png')).toBeNull();
        expect(comicImageUrl('https://imgs.xkcd.com/comics/')).toBeNull();
        expect(comicImageUrl('not a url')).toBeNull();
        expect(comicImageUrl('')).toBeNull();
        expect(comicImageUrl(42)).toBeNull();
    });

    it('builds a real y-m-d date or null', () => {
        expect(comicDate('2012', '4', '25')).toBe('2012-04-25');
        expect(comicDate(2006, 1, 1)).toBe('2006-01-01');
        expect(comicDate('2023', '2', '30')).toBeNull();
        expect(comicDate('x', '1', '1')).toBeNull();
        expect(comicDate(undefined, '1', '1')).toBeNull();
    });

    it('cleans text: control characters, whitespace, length and mojibake', () => {
        expect(cleanText('  a\n\tb\u0000c  ', 100)).toBe('a b c');
        expect(cleanText('x'.repeat(50), 10)).toBe(`${'x'.repeat(9)}…`);
        expect(cleanText(null, 10)).toBe('');
        expect(cleanText({ toString: () => 'x' }, 10)).toBe('');
        expect(fixMojibake('donâ\u0080\u0099t')).toBe('don’t');
        expect(fixMojibake('café')).toBe('café');
        expect(fixMojibake('â\u0080 broken')).toBe('â\u0080 broken');
        expect(fixMojibake('â\u0080\u0099 and 日本')).toBe('â\u0080\u0099 and 日本');
    });

    it('keeps markup as inert text (the panel sets it with textContent)', () => {
        const comic = normalizeComic(raw(7, {
            title: '<img src=x onerror=alert(1)>',
            safe_title: '<b>bold</b>',
            alt: '<script>alert(1)</script>',
        }), 7);
        expect(comic.title).toBe('<img src=x onerror=alert(1)>');
        expect(comic.safe_title).toBe('<b>bold</b>');
        expect(comic.alt).toBe('<script>alert(1)</script>');
    });

    it('rejects comics with the wrong number, no usable image or no title', () => {
        expect(normalizeComic(raw(7), 8)).toBeNull();
        expect(normalizeComic(raw(7, { img: 'http://evil.com/a.png' }), 7)).toBeNull();
        expect(normalizeComic(raw(7, { title: '', safe_title: '  ' }), 7)).toBeNull();
        expect(normalizeComic(null, 7)).toBeNull();
        expect(normalizeComic('comic', 7)).toBeNull();
    });

    it('fills a missing title from the other one and tolerates a missing alt or date', () => {
        const comic = normalizeComic(raw(7, { title: undefined, safe_title: 'Safe', alt: undefined, year: undefined }), 7);
        expect(comic).toMatchObject({ num: 7, title: 'Safe', safe_title: 'Safe', alt: '', date: null, url: 'https://xkcd.com/7/' });
        expect(normalizeComic(raw(7, { safe_title: '' }), 7).safe_title).toBe('Ten Thousand');
    });
});
