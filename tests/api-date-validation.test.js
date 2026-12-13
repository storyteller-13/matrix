/**
 * Date query validation for the APOD and bird proxies: bad or out-of-range dates are rejected before any upstream call.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import apod from '../api/apod.js';
import bird from '../api/bird.js';

function mockRes() {
    const res = {
        headers: {},
        statusCode: 200,
        body: undefined,
        setHeader(key, value) { res.headers[key] = value; },
        status(code) { res.statusCode = code; return res; },
        json(body) { res.body = body; return res; },
        end() { return res; },
    };
    return res;
}

describe('date query validation', () => {
    beforeEach(() => {
        vi.stubGlobal('fetch', vi.fn(() => {
            throw new Error('upstream must not be called for a rejected date');
        }));
    });

    it('rejects impossible calendar dates with 400 and no upstream call', async () => {
        for (const handler of [apod, bird]) {
            const res = mockRes();
            await handler({ method: 'GET', query: { date: '2026-02-31' } }, res);
            expect(res.statusCode).toBe(400);
            expect(res.body.message).toMatch(/not a real date/);
        }
        expect(fetch).not.toHaveBeenCalled();
    });

    it('rejects dates before the APOD archive and far in the future', async () => {
        const early = mockRes();
        await apod({ method: 'GET', query: { date: '1900-01-01' } }, early);
        expect(early.statusCode).toBe(400);
        expect(early.body.message).toMatch(/outside the supported range/);

        const late = mockRes();
        await bird({ method: 'GET', query: { date: '2999-01-01' } }, late);
        expect(late.statusCode).toBe(400);
        expect(late.body.message).toMatch(/outside the supported range/);
        expect(fetch).not.toHaveBeenCalled();
    });

    it('rejects malformed values with 400 instead of a fresh cache entry, and no upstream call', async () => {
        for (const date of ['soon', '', '2026-1-2', '2026-12-13x']) {
            for (const handler of [apod, bird]) {
                const res = mockRes();
                await handler({ method: 'GET', query: { date } }, res);
                expect(res.statusCode).toBe(400);
                expect(res.headers['Cache-Control']).toBeUndefined();
            }
        }
        expect(fetch).not.toHaveBeenCalled();
    });

    it('rejects unknown and repeated query parameters with 400, before any upstream call', async () => {
        for (const query of [{ zz: '1' }, { date: '2026-12-13', cachebust: 'x' }, { date: ['2026-12-12', '2026-12-13'] }]) {
            for (const handler of [apod, bird]) {
                const res = mockRes();
                await handler({ method: 'GET', query }, res);
                expect(res.statusCode).toBe(400);
                expect(res.body.message).toMatch(/unsupported query parameter/);
                expect(res.headers['Cache-Control']).toBeUndefined();
            }
        }
        expect(fetch).not.toHaveBeenCalled();
    });
});
