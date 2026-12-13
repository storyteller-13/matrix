/**
 * Flower of the Day proxy – method handling, the daily pick, enrichment, and failure paths.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import handler from '../api/flower.js';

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

const ok = (body) => ({ ok: true, status: 200, json: async () => body });

const counts = {
    results: [{
        count: 5339,
        taxon: {
            id: 53414,
            name: 'Rosa rugosa',
            preferred_common_name: 'rugosa rose',
            wikipedia_url: 'http://en.wikipedia.org/wiki/Rosa_rugosa',
            default_photo: {
                url: 'https://static.inaturalist.org/photos/74197363/square.jpg',
                medium_url: 'https://static.inaturalist.org/photos/74197363/medium.jpg',
                attribution: '(c) someone, some rights reserved (CC BY)',
            },
        },
    }],
};

const wiki = {
    extract: 'a species of rose native to eastern asia',
    content_urls: { desktop: { page: 'https://en.wikipedia.org/wiki/Rosa_rugosa' } },
};

describe('api/flower', () => {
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

    it('returns the day\'s flowering species with photo sizes, credit and wikipedia summary', async () => {
        const fetchMock = vi.fn().mockResolvedValueOnce(ok(counts)).mockResolvedValueOnce(ok(wiki));
        vi.stubGlobal('fetch', fetchMock);

        const res = mockRes();
        await handler({ method: 'GET', query: { date: '2026-09-12' } }, res);
        expect(res.statusCode).toBe(200);
        expect(res.body).toEqual({
            title: 'rugosa rose',
            scientific_name: 'Rosa rugosa',
            url: 'https://static.inaturalist.org/photos/74197363/medium.jpg',
            hdurl: 'https://static.inaturalist.org/photos/74197363/large.jpg',
            photo_attribution: '(c) someone, some rights reserved (CC BY)',
            date: '2026-09-12',
            wikipedia_url: 'https://en.wikipedia.org/wiki/Rosa_rugosa',
            inaturalist_url: 'https://www.inaturalist.org/taxa/53414',
            explanation: 'a species of rose native to eastern asia',
        });
        expect(res.headers['Cache-Control']).toMatch(/s-maxage=3600/);

        const countsUrl = new URL(fetchMock.mock.calls[0][0]);
        expect(countsUrl.pathname).toBe('/v1/observations/species_counts');
        expect(countsUrl.searchParams.get('taxon_id')).toBe('47125');
        expect(countsUrl.searchParams.get('term_id')).toBe('12');
        expect(countsUrl.searchParams.get('term_value_id')).toBe('13');
        expect(countsUrl.searchParams.get('page')).toBe(String((255 % 40) + 1));
        expect(fetchMock.mock.calls[1][0]).toBe('https://en.wikipedia.org/api/rest_v1/page/summary/Rosa%20rugosa');
    });

    it('uses Eastern today when the date is missing', async () => {
        vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(ok(counts)).mockResolvedValueOnce(ok(wiki)));
        const res = mockRes();
        await handler({ method: 'GET', query: {} }, res);
        expect(res.statusCode).toBe(200);
        expect(res.body.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });

    it('rejects out-of-range dates before calling upstream', async () => {
        const fetchMock = vi.fn();
        vi.stubGlobal('fetch', fetchMock);
        const res = mockRes();
        await handler({ method: 'GET', query: { date: '2999-01-01' } }, res);
        expect(res.statusCode).toBe(400);
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('still returns the flower when wikipedia fails', async () => {
        vi.stubGlobal('fetch', vi.fn()
            .mockResolvedValueOnce(ok(counts))
            .mockResolvedValueOnce({ ok: false, status: 503, statusText: 'Unavailable' }));
        const res = mockRes();
        await handler({ method: 'GET', query: { date: '2026-09-12' } }, res);
        expect(res.statusCode).toBe(200);
        expect(res.body.title).toBe('rugosa rose');
        expect(res.body.explanation).toBe('');
        expect(res.body.wikipedia_url).toBe('https://en.wikipedia.org/wiki/Rosa_rugosa');
    });

    it('skips wikipedia when the flower has no usable title', async () => {
        const fetchMock = vi.fn().mockResolvedValue(ok({
            results: [{ taxon: { default_photo: { url: 'https://static.inaturalist.org/photos/1/square.png' } } }],
        }));
        vi.stubGlobal('fetch', fetchMock);
        const res = mockRes();
        await handler({ method: 'GET', query: { date: '2026-09-12' } }, res);
        expect(res.statusCode).toBe(200);
        expect(res.body.url).toBe('https://static.inaturalist.org/photos/1/medium.png');
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('returns 500 when upstream fails or has no usable flower', async () => {
        for (const response of [
            { ok: false, status: 503, statusText: 'Unavailable' },
            ok({ results: [] }),
            ok({ results: [{ taxon: { name: 'Ghost', default_photo: {} } }] }),
        ]) {
            vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response));
            const res = mockRes();
            await handler({ method: 'GET', query: { date: '2026-09-12' } }, res);
            expect(res.statusCode).toBe(500);
            expect(res.body.error).toMatch(/failed to fetch flower/i);
            expect(res.body.message).toMatch(/unexpected error/i);
        }
    });
});
