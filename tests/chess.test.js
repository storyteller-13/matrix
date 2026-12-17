/**
 * Chess panel – FEN parsing, board render, fetch failures, and visibility
 */
import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest';

const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

const chessDom = () => `
    <div id="chess-box" style="display: none;">
        <button id="chess-box-close"></button>
        <div id="chess-loading"></div>
        <div id="chess-puzzle-content"></div>
        <div id="chess-error"></div>
        <div id="chess-board-wrap"></div>
    </div>
`;

describe('ChessPanel', () => {
    beforeAll(async () => {
        global.fetch = vi.fn().mockResolvedValue({ ok: false, status: 500, statusText: 'nope', json: async () => ({}) });
        document.body.innerHTML = chessDom();
        await import('../core/env.js');
        await import('../applications/chess/chess.js');
    });

    beforeEach(() => {
        document.body.innerHTML = chessDom();
        global.fetch = vi.fn().mockResolvedValue({
            ok: true,
            json: async () => ({ fen: START_FEN }),
        });
        vi.stubGlobal('requestAnimationFrame', (cb) => cb());
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        vi.useRealTimers();
    });

    it('parses FEN into an 8x8 board and ignores unknown characters', () => {
        const panel = new window.ChessPanelClass();
        const board = panel.fenToBoard(START_FEN);
        expect(board).toHaveLength(8);
        expect(board[0][0]).toBe('r');
        expect(board[7][4]).toBe('K');
        expect(panel.fenToBoard('')).toBeNull();
        expect(panel.fenToBoard('8/8')).toBeNull();
        const messy = panel.fenToBoard('8/8/8/8/8/8/8/4x3');
        expect(messy[7].filter(Boolean)).toEqual([]);
    });

    it('renderBoard draws 64 squares', () => {
        const panel = new window.ChessPanelClass();
        const wrap = document.getElementById('chess-board-wrap');
        panel.renderBoard(wrap, START_FEN);
        expect(wrap.querySelectorAll('.cell').length).toBe(64);
        expect(wrap.querySelector('.cell.light').textContent).toBeTruthy();
        panel.renderBoard(wrap, '');
        expect(wrap.querySelectorAll('.cell').length).toBe(64);
    });

    it('extractFen reads fen, nested puzzle, raw string, and PGN', () => {
        const panel = new window.ChessPanelClass();
        expect(panel.extractFen(null)).toBeNull();
        expect(panel.extractFen({ fen: 'abc' })).toBe('abc');
        expect(panel.extractFen({ puzzle: { fen: 'def' } })).toBe('def');
        expect(panel.extractFen('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w')).toBe('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR');
        expect(panel.extractFen({ pgn: '[FEN "4k3/8/8/8/8/8/8/4K3 w - - 0 1"]' })).toBe('4k3/8/8/8/8/8/8/4K3 w - - 0 1');
        expect(panel.extractFen({ pgn: 'no fen here' })).toBeNull();
        expect(panel.extractFen({ other: true })).toBeNull();
    });

    it('loadPuzzle renders a successful response', async () => {
        const panel = new window.ChessPanelClass();
        await panel.loadPuzzle();
        expect(document.getElementById('chess-board-wrap').querySelectorAll('.cell').length).toBe(64);
        expect(document.getElementById('chess-loading').style.display).toBe('none');
        expect(document.getElementById('chess-error').style.display).toBe('none');
    });

    it('loadPuzzle shows an error after the primary request fails without a proxy retry', async () => {
        const autoOpen = vi.spyOn(window.Env, 'shouldAutoOpenDesktopPanels').mockReturnValue(false);
        const panel = new window.ChessPanelClass();
        autoOpen.mockRestore();

        global.fetch = vi.fn()
            .mockRejectedValueOnce(new Error('primary'))
            .mockResolvedValueOnce({ ok: true, json: async () => ({ title: 'no fen' }) });
        await panel.loadPuzzle();
        expect(document.getElementById('chess-error').style.display).toBe('block');
        expect(document.getElementById('chess-puzzle-content').style.display).toBe('none');
        expect(fetch).toHaveBeenCalledTimes(1);
        expect(fetch).toHaveBeenCalledWith(panel.apiUrl, { headers: { Accept: 'application/json' } });
    });

    it('loadPuzzle shows the error, not an empty board, for a malformed FEN', async () => {
        const autoOpen = vi.spyOn(window.Env, 'shouldAutoOpenDesktopPanels').mockReturnValue(false);
        const panel = new window.ChessPanelClass();
        autoOpen.mockRestore();
        const wrap = document.getElementById('chess-board-wrap');

        expect(panel.fenToBoard(42)).toBeNull();
        expect(panel.renderBoard(wrap, '8/8/8')).toBe(false);
        for (const fen of ['8/8/8 w - - 0 1', 42]) {
            global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ fen }) });
            await panel.loadPuzzle();
            expect(document.getElementById('chess-error').style.display).toBe('block');
            expect(wrap.childElementCount).toBe(0);
        }
    });

    it('loadPuzzle returns early without wrap or content nodes', async () => {
        document.body.innerHTML = `<div id="chess-box"></div>`;
        const panel = new window.ChessPanelClass();
        await panel.loadPuzzle();
        expect(fetch).not.toHaveBeenCalled();
    });

    it('close button, Escape, and toggle hide and show the box', () => {
        vi.useFakeTimers();
        const panel = new window.ChessPanelClass();
        expect(document.getElementById('chess-box').style.display).toBe('block');
        document.getElementById('chess-box-close').click();
        vi.advanceTimersByTime(400);
        expect(document.getElementById('chess-box').style.display).toBe('none');

        panel.toggleVisibility();
        expect(document.getElementById('chess-box').style.display).toBe('block');
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        vi.advanceTimersByTime(400);
        expect(document.getElementById('chess-box').style.display).toBe('none');
        panel.toggleVisibility();
        expect(document.getElementById('chess-box').style.display).toBe('block');
    });

    it('stays open when reopened while its close is still fading out', () => {
        vi.useFakeTimers();
        const panel = new window.ChessPanelClass();
        panel.hideBox();
        panel.showBox();
        vi.advanceTimersByTime(400);
        expect(document.getElementById('chess-box').style.display).toBe('block');
    });

    it('reopens when its opener is clicked again while its close is still fading out', () => {
        vi.useFakeTimers();
        const panel = new window.ChessPanelClass();
        panel.hideBox();
        panel.toggleVisibility();
        vi.advanceTimersByTime(400);
        expect(document.getElementById('chess-box').style.display).toBe('block');
    });

    it('fetches the puzzle once when it opens on load (auto-open and showBox share the request)', async () => {
        const autoOpen = vi.spyOn(window.Env, 'shouldAutoOpenDesktopPanels').mockReturnValue(true);
        const panel = new window.ChessPanelClass();
        autoOpen.mockRestore();
        await panel.loadPuzzle();
        expect(fetch).toHaveBeenCalledTimes(1);
        expect(document.getElementById('chess-board-wrap').querySelectorAll('.cell').length).toBe(64);

        // Once the request is done, a later load fetches again.
        await panel.loadPuzzle();
        expect(fetch).toHaveBeenCalledTimes(2);
    });

    it('openChessWindow toggles the panel', () => {
        const panel = new window.ChessPanelClass();
        window.ChessPanel = panel;
        const spy = vi.spyOn(panel, 'toggleVisibility');
        window.openChessWindow();
        expect(spy).toHaveBeenCalled();
    });

    it('openChessWindow no-ops when the panel is missing', () => {
        window.ChessPanel = undefined;
        expect(() => window.openChessWindow()).not.toThrow();
    });

    it('uses a centered transform on mobile and stays closed on init', () => {
        window.matchMedia = () => ({ matches: true, addListener() {}, removeListener() {} });
        const panel = new window.ChessPanelClass();
        expect(panel.isMobile()).toBe(true);
        expect(panel.shouldAutoOpen()).toBe(false);
        expect(document.getElementById('chess-box').style.display).not.toBe('block');
        panel.showBox();
        expect(document.getElementById('chess-box').style.transform).toContain('translate(-50%, -50%)');
    });

    it('visibility helpers no-op without a box', () => {
        document.body.innerHTML = '';
        const panel = new window.ChessPanelClass();
        expect(() => panel.toggleVisibility()).not.toThrow();
        expect(() => panel.showBox()).not.toThrow();
        expect(() => panel.hideBox()).not.toThrow();
    });

    it('setLoading and setError tolerate missing nodes', () => {
        document.body.innerHTML = '';
        const panel = new window.ChessPanelClass();
        expect(() => panel.setLoading(true)).not.toThrow();
        expect(() => panel.setError()).not.toThrow();
    });

    it('always uses the /api/chess proxy, on localhost too', () => {
        const orig = window.Env;
        for (const local of [true, false]) {
            window.Env = { isLocalhost: () => local };
            expect(new window.ChessPanelClass().apiUrl).toBe('/api/chess');
        }
        window.Env = orig;
    });
});
