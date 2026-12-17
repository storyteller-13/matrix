/**
 * CosmyDay transit proxy – method handling and error paths
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import handler from '../api/sky.js';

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

describe('api/sky', () => {
    beforeEach(() => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
    });

    it('handles OPTIONS preflight', async () => {
        const res = mockRes();
        await handler({ method: 'OPTIONS' }, res);
        expect(res.statusCode).toBe(200);
        expect(res.headers['Access-Control-Allow-Methods']).toContain('GET');
    });

    it('rejects non-GET methods', async () => {
        const res = mockRes();
        await handler({ method: 'POST' }, res);
        expect(res.statusCode).toBe(405);
        expect(res.body.error).toMatch(/method not allowed/i);
    });

    // Trimmed reply of GET https://api.cosmyday.com/content/transit.
    const TRANSIT = {
        date: '2026-12-21',
        generated_at: '2026-12-21T03:01:38.653476+00:00',
        sky_summary: {
            sun: { sign: 'Sagittarius', degree: 29.6 },
            moon: { sign: 'Taurus', degree: 23.6 },
            jupiter: { sign: 'Leo', degree: 26.9, retrograde: true },
            north_node: { sign: 'Aquarius', degree: 21.9, retrograde: true },
            southnode: { sign: 'Leo', degree: 21.9, retrograde: false },
            stelliums: [],
            top_aspects: [{ planet1: 'Jupiter', planet2: 'Chiron', type: 'trine', orb: 0.52 }],
        },
        content: 'today brings a central theme into sharp focus',
        validation: { valid: false, flags: ['TOO_SHORT'] },
    };

    function stubTransit(body) {
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => body }));
    }

    async function get() {
        const res = mockRes();
        await handler({ method: 'GET' }, res);
        return res;
    }

    const withPlanet = (planet) => ({ sky_summary: { sun: { sign: 'Leo', degree: 1 }, ...planet } });

    it('returns only the planets of sky_summary, cached at the edge', async () => {
        stubTransit(TRANSIT);
        const res = await get();
        expect(res.statusCode).toBe(200);
        expect(res.body).toEqual({
            sky_summary: {
                sun: { sign: 'Sagittarius', degree: 29.6 },
                moon: { sign: 'Taurus', degree: 23.6 },
                jupiter: { sign: 'Leo', degree: 26.9, retrograde: true },
                north_node: { sign: 'Aquarius', degree: 21.9, retrograde: true },
                southnode: { sign: 'Leo', degree: 21.9 },
            },
        });
        expect(res.headers['Cache-Control']).toMatch(/s-maxage=3600/);
        expect(String(fetch.mock.calls[0][0])).toMatch(/content\/transit$/);
    });

    it('strips extra fields inside a planet entry', async () => {
        stubTransit(withPlanet({ moon: { sign: 'cancer', degree: 0, house: 4, note: '<b>hi</b>' } }));
        const res = await get();
        expect(res.statusCode).toBe(200);
        expect(res.body.sky_summary.moon).toEqual({ sign: 'cancer', degree: 0 });
    });

    it.each([
        ['no body', null],
        ['no sky_summary', { date: '2026-12-21' }],
        ['an array sky_summary', { sky_summary: [] }],
        ['a summary without planets', { sky_summary: { stelliums: [], top_aspects: [] } }],
        ['an unknown sign', withPlanet({ moon: { sign: 'Ophiuchus', degree: 3 } })],
        ['a non-string sign', withPlanet({ moon: { sign: 7, degree: 3 } })],
        ['a missing degree', withPlanet({ moon: { sign: 'Leo' } })],
        ['a string degree', withPlanet({ moon: { sign: 'Leo', degree: '3' } })],
        ['a negative degree', withPlanet({ moon: { sign: 'Leo', degree: -1 } })],
        ['a degree of 30', withPlanet({ moon: { sign: 'Leo', degree: 30 } })],
        ['a NaN degree', withPlanet({ moon: { sign: 'Leo', degree: Number.NaN } })],
        ['a non-boolean retrograde', withPlanet({ moon: { sign: 'Leo', degree: 1, retrograde: 'yes' } })],
        ['a planet key with markup', withPlanet({ '<img>': { sign: 'Leo', degree: 1 } })],
        ['too many planets', { sky_summary: Object.fromEntries(Array.from({ length: 25 }, (_, i) => [`planet_${String.fromCharCode(97 + i)}`, { sign: 'Leo', degree: 1 }])) }],
    ])('treats %s as an upstream failure (500, not cached)', async (_label, body) => {
        stubTransit(body);
        const res = await get();
        expect(res.statusCode).toBe(500);
        expect(res.body).toEqual({ error: 'failed to fetch sky', message: 'an unexpected error occurred' });
        expect(res.headers['Cache-Control']).toBeUndefined();
    });

    it('returns 500 when CosmyDay is unavailable', async () => {
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
            ok: false,
            status: 503,
            statusText: 'Unavailable',
        }));
        const res = mockRes();
        await handler({ method: 'GET' }, res);
        expect(res.statusCode).toBe(500);
        expect(res.body.error).toMatch(/failed to fetch sky/i);
    });

    it('uses a fallback message when the thrown error has no message', async () => {
        vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('')));
        const res = mockRes();
        await handler({ method: 'GET' }, res);
        expect(res.statusCode).toBe(500);
        expect(res.body.message).toMatch(/unexpected error/i);
    });
});
