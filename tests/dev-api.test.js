/**
 * scripts/dev-api.mjs – runs api/ functions for the local dev server
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { runApi } from '../scripts/dev-api.mjs';

describe('dev api runner', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it.each(['', '../package', 'api/xkcd', 'XKCD', '_lib/http', 'nope'])('answers 404 for %j', async (name) => {
        const result = await runApi(name);
        expect(result.status).toBe(404);
        expect(JSON.parse(result.body)).toEqual({ error: 'not found' });
    });

    it('runs a function with the query and returns its status, headers and JSON body', async () => {
        const comic = (num) => ({
            num,
            title: `comic ${num}`,
            safe_title: `comic ${num}`,
            alt: 'alt text',
            img: `https://imgs.xkcd.com/comics/c${num}.png`,
            year: '2024', month: '1', day: '2',
        });
        vi.stubGlobal('fetch', vi.fn(async (url) => {
            const match = String(url).match(/xkcd\.com\/(\d+)\/info/);
            return { ok: true, status: 200, json: async () => comic(match ? Number(match[1]) : 3000) };
        }));

        const result = await runApi('xkcd', '');
        expect(result.status).toBe(200);
        expect(result.headers['Content-Type']).toContain('application/json');
        const body = JSON.parse(result.body);
        expect(body.url).toBe(`https://xkcd.com/${body.num}/`);
        expect(body.img).toMatch(/^https:\/\/imgs\.xkcd\.com\//);
    });
});
