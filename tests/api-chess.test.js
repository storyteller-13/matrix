/**
 * Chess.com puzzle proxy – method handling, random flag, and error paths
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import handler from '../api/chess.js';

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

describe('api/chess', () => {
    beforeEach(() => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
    });

    it('handles OPTIONS preflight', async () => {
        const res = mockRes();
        await handler({ method: 'OPTIONS', query: {} }, res);
        expect(res.statusCode).toBe(200);
        expect(res.headers['Access-Control-Allow-Origin']).toBe('*');
    });

    it('rejects non-GET methods', async () => {
        const res = mockRes();
        await handler({ method: 'POST', query: {} }, res);
        expect(res.statusCode).toBe(405);
        expect(res.body.error).toMatch(/method not allowed/i);
    });

    // Trimmed reply of GET https://api.chess.com/pub/puzzle.
    const FEN = '5K1k/6pp/5p2/3p3P/p2P4/2P2P1p/pB6/b7 w - - 0 1';
    const PUZZLE = {
        title: 'Push, Zigzag to Mate in 8',
        url: 'https://www.chess.com/daily/2026-12-21',
        publish_time: 1797840000,
        fen: FEN,
        pgn: `[Result "1-0"]\n[FEN "${FEN}"]\n\n1. h6 g5 2. Ba3 Bb2`,
        image: 'https://www.chess.com/dynboard?fen=5K1k&size=2',
    };

    function stubPuzzle(body) {
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => body }));
    }

    async function get() {
        const res = mockRes();
        await handler({ method: 'GET', query: {} }, res);
        return res;
    }

    it('returns only the fen of the daily puzzle, cached at the edge', async () => {
        stubPuzzle(PUZZLE);
        const res = await get();
        expect(res.statusCode).toBe(200);
        expect(res.body).toEqual({ fen: FEN });
        expect(res.headers['Cache-Control']).toMatch(/s-maxage=3600/);
        expect(String(fetch.mock.calls[0][0])).toMatch(/\/puzzle$/);
    });

    it('falls back to the PGN FEN tag when the fen field is missing', async () => {
        stubPuzzle({ ...PUZZLE, fen: undefined });
        const res = await get();
        expect(res.statusCode).toBe(200);
        expect(res.body).toEqual({ fen: FEN });
    });

    it.each([
        ['no body', null],
        ['an array', [FEN]],
        ['no fen and no pgn', { title: 'Mate in 2' }],
        ['a placement-only fen', { fen: '8/8/8/8/8/8/8/8' }],
        ['a rank with nine squares', { fen: '9/8/8/8/8/8/8/8 w - - 0 1' }],
        ['a rank with seven squares', { fen: '7/8/8/8/8/8/8/8 w - - 0 1' }],
        ['adjacent digits', { fen: '44/8/8/8/8/8/8/8 w - - 0 1' }],
        ['markup', { fen: '<img src=x>/8/8/8/8/8/8/8 w - - 0 1' }],
        ['an empty castling field', { fen: '8/8/8/8/8/8/8/8 w  - 0 1' }],
        ['a bad side to move', { fen: '8/8/8/8/8/8/8/8 x - - 0 1' }],
        ['a non-string fen', { fen: 42 }],
        ['an overlong fen', { fen: `${FEN}${' '.repeat(100)}` }],
        ['a bad fen even with a good pgn', { ...PUZZLE, fen: 'nope' }],
        ['a pgn whose FEN tag is malformed', { pgn: '[FEN "nope"]' }],
        ['an overlong pgn', { pgn: `[FEN "${FEN}"]${'x'.repeat(10001)}` }],
    ])('treats %s as an upstream failure (500, not cached)', async (_label, body) => {
        stubPuzzle(body);
        const res = await get();
        expect(res.statusCode).toBe(500);
        expect(res.body).toEqual({ error: 'failed to fetch puzzle', message: 'an unexpected error occurred' });
        expect(res.headers['Cache-Control']).toBeUndefined();
    });

    it('accepts castling rights and an en passant square', async () => {
        const fen = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1';
        stubPuzzle({ fen });
        expect((await get()).body).toEqual({ fen });
    });

    it('returns 500 when Chess.com is unavailable', async () => {
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
            ok: false,
            status: 503,
            statusText: 'Unavailable',
        }));
        const res = mockRes();
        await handler({ method: 'GET', query: {} }, res);
        expect(res.statusCode).toBe(500);
        expect(res.body.error).toMatch(/failed to fetch puzzle/i);
    });

    it('uses a fallback message when the thrown error has no message', async () => {
        vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('')));
        const res = mockRes();
        await handler({ method: 'GET', query: {} }, res);
        expect(res.statusCode).toBe(500);
        expect(res.body.message).toMatch(/unexpected error/i);
    });
});
